import logging
import struct
from collections import Counter, defaultdict

from django.db import DatabaseError, connection, transaction
from django.utils import timezone

from backend.judge.models import Submission
from backend.contest_admin.services.audit_service import log_contest_audit
from backend.anti_cheat.models import AntiCheatCase, AntiCheatSettings, ScanJob, SimilarityResult, SubmissionFingerprint
from .similarity import ALGORITHM_VERSION, fingerprint_hashes, normalize_tokens, source_digest
from .similarity_client import compare

logger = logging.getLogger(__name__)


def enqueue_scan(contest, actor=None, submission=None):
    existing = ScanJob.objects.filter(contest=contest, target_submission=submission,
                                      status__in=['PENDING', 'RUNNING']).first()
    if existing:
        return existing, False
    job = ScanJob.objects.create(contest=contest, target_submission=submission, requested_by=actor)
    return job, True


def claim_scan():
    with transaction.atomic():
        pending = ScanJob.objects.filter(status='PENDING').order_by('created_at', 'pk')
        if connection.features.has_select_for_update_skip_locked:
            pending = pending.select_for_update(skip_locked=True)
        else:
            pending = pending.select_for_update()
        job = pending.first()
        if not job:
            return None
        job.status = 'RUNNING'
        job.started_at = timezone.now()
        job.error = ''
        job.save(update_fields=['status', 'started_at', 'error'])
        return job.pk


def _submission_data(submission, minimum, cached, missing):
    language = submission.language.key or submission.language.name
    digest = source_digest(submission.source)
    row = cached.get(submission.pk)
    if not row or (row.source_sha256, row.algorithm_version, row.language) != (digest, ALGORITHM_VERSION, language):
        tokens = normalize_tokens(submission.source, language)
        hashes = fingerprint_hashes(tokens)
        row = SubmissionFingerprint(
            submission=submission, source_sha256=digest, algorithm_version=ALGORITHM_VERSION,
            language=language, token_count=len(tokens), hashes=struct.pack(f'>{len(hashes)}Q', *hashes),
        )
        missing.append(row)
    if row.token_count < minimum:
        return None
    # Stored order keeps set iteration, and so ties in the candidate cap, the same as uncached.
    return set(struct.unpack(f'>{len(row.hashes) // 8}Q', row.hashes))


def _save_fingerprints(rows):
    # MySQL upserts on any unique key and rejects an explicit target.
    target = ['submission'] if connection.features.supports_update_conflicts_with_target else None
    try:
        with transaction.atomic():
            SubmissionFingerprint.objects.bulk_create(
                rows, batch_size=500, update_conflicts=True, unique_fields=target,
                update_fields=['source_sha256', 'algorithm_version', 'language', 'token_count', 'hashes'],
            )
    except DatabaseError:
        # Only a cache: a submission deleted mid-scan must not fail the scan.
        logger.warning('Could not cache %s anti-cheat fingerprints', len(rows), exc_info=True)


def _record_match(job, first, second, score, algorithm_version, evidence):
    a, b = sorted((first, second), key=lambda item: item.pk)
    result, _ = SimilarityResult.objects.update_or_create(
        submission_a=a, submission_b=b,
        defaults={
            'contest': job.contest, 'problem': a.problem, 'score': score,
            'algorithm_version': algorithm_version,
            'source_a_sha256': source_digest(a.source),
            'source_b_sha256': source_digest(b.source),
            'evidence': evidence,
        },
    )
    AntiCheatCase.objects.get_or_create(result=result, defaults={'contest': job.contest})


def process_scan(job_id):
    job = ScanJob.objects.select_related('contest', 'target_submission').get(pk=job_id)
    config, _ = AntiCheatSettings.objects.get_or_create(contest=job.contest)
    try:
        if not config.enabled:
            raise ValueError('Anti-cheat is disabled for this contest')
        submissions = list(Submission.objects.filter(contest=job.contest)
                           .select_related('language', 'user__user', 'problem')
                           .order_by('date', 'pk'))
        job.total = 1 if job.target_submission_id else len(submissions)
        job.save(update_fields=['total'])
        groups = defaultdict(list)
        for submission in submissions:
            groups[(submission.problem_id, submission.language_id)].append(submission)

        cached = {row.submission_id: row for row in
                  SubmissionFingerprint.objects.filter(submission__contest=job.contest)}
        processed = matches = 0
        for entries in groups.values():
            missing = []
            index = defaultdict(list)
            prepared = {}
            for submission in entries:
                try:
                    current = _submission_data(submission, config.min_tokens, cached, missing)
                except ValueError:
                    current = None
                if current:
                    candidate_counts = Counter(
                        prior_id for item in current for prior_id in index[item]
                    )
                    # Common templates can produce many candidates. Prioritize overlap,
                    # and keep the worker's work bounded for large contests.
                    for prior_id, _ in candidate_counts.most_common(100):
                        prior, previous = prepared[prior_id]
                        if prior.user_id == submission.user_id:
                            continue
                        if job.target_submission_id and job.target_submission_id not in (prior_id, submission.pk):
                            continue
                        score, algorithm_version, evidence = compare(
                            prior, submission, previous, current,
                        )
                        if score >= config.similarity_threshold:
                            _record_match(job, prior, submission, score, algorithm_version, evidence)
                            matches += 1
                    prepared[submission.pk] = (submission, current)
                    for item in current:
                        index[item].append(submission.pk)
                if not job.target_submission_id or submission.pk == job.target_submission_id:
                    processed += 1
                if processed and processed % 20 == 0:
                    ScanJob.objects.filter(pk=job_id).update(processed=processed, matches=matches)
            if missing:
                _save_fingerprints(missing)
        job.status = 'COMPLETED'
        job.processed = processed
        job.matches = matches
        job.finished_at = timezone.now()
        job.save(update_fields=['status', 'processed', 'matches', 'finished_at'])
        log_contest_audit(job.contest, job.requested_by, 'ANTI_CHEAT_SCAN_COMPLETE',
                          target_type='scan', target_id=job.pk,
                          details=f'{processed} submissions checked; {matches} matching pairs')
    except Exception as exc:
        job.status = 'FAILED'
        job.error = str(exc)[:1000]
        job.finished_at = timezone.now()
        job.save(update_fields=['status', 'error', 'finished_at'])
        raise
