from datetime import timedelta
from unittest.mock import patch

from django.contrib.auth.models import User
from django.db import DatabaseError
from django.test import TestCase
from django.utils import timezone
from rest_framework.test import APIClient

from backend.judge.models import Contest, ContestParticipation, Language, Problem, Profile, Submission
from backend.contest_admin.models.models import ContestAdminRole
from .models import (
    AntiCheatAppeal, AntiCheatCase, AntiCheatPenalty, AntiCheatSettings, ScanJob, SimilarityResult,
    SubmissionFingerprint,
)
from .services.scanner import _save_fingerprints, process_scan
from .services.similarity import MAX_SOURCE_LENGTH, fingerprint, normalize_tokens


SOURCE = '''#include <bits/stdc++.h>
using namespace std;
int main() {
    int a, b, c;
    cin >> a >> b >> c;
    int answer = a + b - c;
    if (answer > 0) {
        cout << answer << endl;
    } else {
        cout << 0 << endl;
    }
    return 0;
}
'''


class AntiCheatFlowTests(TestCase):
    def setUp(self):
        now = timezone.now()
        self.contest = Contest.objects.create(
            key='AC_TEST', name='Anti-cheat test', start_time=now,
            end_time=now + timedelta(hours=2),
        )
        self.problem = Problem.objects.create(code='AC_TEST_P', name='Test problem', description='Test')
        self.language = Language.objects.create(
            key='CPP17_AC', name='C++17', short_name='C++17', common_name='C++',
        )
        self.admin = User.objects.create_user('ac_admin', password='test', is_staff=True)
        self.other_admin = User.objects.create_user('ac_admin_2', password='test', is_staff=True)
        self.alice = User.objects.create_user('ac_alice', password='test')
        self.bob = User.objects.create_user('ac_bob', password='test')
        for user in (self.alice, self.bob):
            profile, _ = Profile.objects.get_or_create(user=user)
            ContestParticipation.objects.create(contest=self.contest, user=profile)
        self.client = APIClient()
        with self.captureOnCommitCallbacks(execute=True):
            self.a = Submission.objects.create(
                contest=self.contest, problem=self.problem, language=self.language,
                user=self.alice.profile, source=SOURCE,
            )
            self.b = Submission.objects.create(
                contest=self.contest, problem=self.problem, language=self.language,
                user=self.bob.profile, source=SOURCE.replace('answer', 'result'),
            )

    def _admin_url(self, path):
        return f'/api/v1/admin/contests/{self.contest.key}/anti-cheat/{path}'

    def test_submission_event_queues_scan_and_match_needs_review(self):
        self.assertEqual(ScanJob.objects.filter(contest=self.contest, status='PENDING').count(), 2)
        job = ScanJob.objects.create(contest=self.contest, status='RUNNING')
        process_scan(job.pk)
        self.assertEqual(SimilarityResult.objects.filter(contest=self.contest).count(), 1)
        case = AntiCheatCase.objects.get(contest=self.contest)
        self.assertEqual(case.status, 'OPEN')
        self.assertFalse(ContestParticipation.objects.get(contest=self.contest, user=self.alice.profile).is_disqualified)
        self.assertFalse(AntiCheatPenalty.objects.exists())

    def test_evidence_is_private_and_appeal_cannot_erase_other_disqualification(self):
        job = ScanJob.objects.create(contest=self.contest, status='RUNNING')
        process_scan(job.pk)
        case = AntiCheatCase.objects.get(contest=self.contest)
        evidence = self._admin_url(f'cases/{case.pk}/evidence')
        self.client.force_authenticate(user=self.alice)
        self.assertEqual(self.client.get(evidence).status_code, 403)
        self.client.force_authenticate(user=self.admin)
        self.assertEqual(self.client.get(evidence).status_code, 200)
        response = self.client.post(self._admin_url(f'cases/{case.pk}/confirm'),
                                    {'reason': 'Manual review found matching structure.'}, format='json')
        self.assertEqual(response.status_code, 200)
        response = self.client.post(self._admin_url(f'cases/{case.pk}/penalties'), {
            'kind': 'DISQUALIFY', 'user_id': self.alice.pk,
            'reason': 'Manual review confirmed shared source.'
        }, format='json')
        self.assertEqual(response.status_code, 201)
        self.assertTrue(ContestParticipation.objects.get(contest=self.contest, user=self.alice.profile).is_disqualified)
        penalty = AntiCheatPenalty.objects.get(pk=response.data['id'])
        self.client.force_authenticate(user=self.bob)
        self.assertEqual(self.client.get('/api/v1/anti-cheat/penalties').data['penalties'], [])
        self.client.force_authenticate(user=self.alice)
        response = self.client.post('/api/v1/anti-cheat/appeals', {
            'penalty_id': penalty.pk, 'reason': 'Please review the source comparison.'
        }, format='json')
        self.assertEqual(response.status_code, 201)
        appeal = AntiCheatAppeal.objects.get(pk=response.data['id'])
        self.assertEqual(self.client.post('/api/v1/anti-cheat/appeals', {
            'penalty_id': penalty.pk, 'reason': 'Please review this decision again.'
        }, format='json').status_code, 400)
        self.client.force_authenticate(user=self.admin)
        self.assertEqual(self.client.post(self._admin_url(f'appeals/{appeal.pk}/resolve'), {
            'decision': 'UPHELD', 'explanation': 'Independent review found insufficient evidence.'
        }, format='json').status_code, 403)
        self.client.force_authenticate(user=self.other_admin)
        response = self.client.post(self._admin_url(f'appeals/{appeal.pk}/resolve'), {
            'decision': 'UPHELD', 'explanation': 'Independent review found insufficient evidence.'
        }, format='json')
        self.assertEqual(response.status_code, 200)
        self.assertTrue(response.data['manual_reinstatement_required'])
        penalty.refresh_from_db()
        self.assertIsNotNone(penalty.revoked_at)
        self.assertTrue(ContestParticipation.objects.get(contest=self.contest, user=self.alice.profile).is_disqualified)

    def test_security_boundaries_and_csrf(self):
        job = ScanJob.objects.create(contest=self.contest, status='RUNNING')
        process_scan(job.pk)
        case = AntiCheatCase.objects.get(contest=self.contest)
        self.client.force_authenticate(user=None)
        self.assertEqual(self.client.get(self._admin_url('dashboard')).status_code, 401)
        self.client.force_authenticate(user=self.alice)
        self.assertEqual(self.client.get(self._admin_url('dashboard')).status_code, 403)
        self.assertEqual(self.client.get(self._admin_url(f'cases/{case.pk}/evidence')).status_code, 403)
        self.assertEqual(self.client.post(self._admin_url('scans'), {}, format='json').status_code, 403)

        reviewer = User.objects.create_user('ac_reviewer', password='test')
        ContestAdminRole.objects.create(contest=self.contest, user=reviewer, role='jury_manager')
        self.client.force_authenticate(user=reviewer)
        self.assertEqual(self.client.get(self._admin_url(f'cases/{case.pk}/evidence')).status_code, 200)
        self.assertEqual(self.client.post(self._admin_url(f'cases/{case.pk}/penalties'), {
            'kind': 'DISQUALIFY', 'user_id': self.alice.pk,
            'reason': 'Insufficient authorization must be rejected.'
        }, format='json').status_code, 403)
        self.assertFalse(AntiCheatPenalty.objects.exists())

        other = Contest.objects.create(
            key='AC_OTHER', name='Other contest', start_time=timezone.now(),
            end_time=timezone.now() + timedelta(hours=2),
        )
        self.client.force_authenticate(user=self.admin)
        self.assertEqual(self.client.get(f'/api/v1/admin/contests/{other.key}/anti-cheat/cases/{case.pk}/evidence').status_code, 404)
        self.assertEqual(self.client.get(f'/api/v1/admin/contests/{other.key}/anti-cheat/scans/{job.pk}').status_code, 404)
        self.assertEqual(self.client.post(self._admin_url('penalties'), {}, format='json').status_code, 400)

        csrf_client = APIClient(enforce_csrf_checks=True)
        csrf_client.force_login(self.admin)
        self.assertEqual(csrf_client.post(self._admin_url('scans'), {}, format='json').status_code, 403)

    def test_audit_failure_rolls_back_case_decision(self):
        job = ScanJob.objects.create(contest=self.contest, status='RUNNING')
        process_scan(job.pk)
        case = AntiCheatCase.objects.get(contest=self.contest)
        self.client.force_authenticate(user=self.admin)
        with patch('backend.anti_cheat.api.views.ContestAuditLog.objects.create', side_effect=DatabaseError('audit unavailable')):
            with self.assertRaises(DatabaseError):
                self.client.post(self._admin_url(f'cases/{case.pk}/confirm'), {
                    'reason': 'Manual review found matching structure.'
                }, format='json')
        case.refresh_from_db()
        self.assertEqual(case.status, 'OPEN')

    def _scan(self):
        """Run a scan; return its outcome and how many sources were tokenized."""
        job = ScanJob.objects.create(contest=self.contest, status='RUNNING')
        with patch('backend.anti_cheat.services.scanner.normalize_tokens', wraps=normalize_tokens) as tokenizer:
            process_scan(job.pk)
        job.refresh_from_db()
        results = list(SimilarityResult.objects.order_by('pk').values(
            'submission_a', 'submission_b', 'score', 'algorithm_version',
            'source_a_sha256', 'source_b_sha256', 'evidence',
        ))
        return (job.status, job.processed, job.total, job.matches, results), tokenizer.call_count

    def test_warm_scan_reuses_fingerprints_with_equal_results(self):
        cold, tokenized = self._scan()
        self.assertEqual(tokenized, 2)
        self.assertEqual(cold[:4], ('COMPLETED', 2, 2, 1))
        SimilarityResult.objects.all().delete()
        warm, tokenized = self._scan()
        self.assertEqual(tokenized, 0)
        self.assertEqual(warm, cold)

        row = SubmissionFingerprint.objects.get(submission=self.a)
        stored = {int.from_bytes(row.hashes[i:i + 8], 'big') for i in range(0, len(row.hashes), 8)}
        expected = fingerprint(normalize_tokens(SOURCE, self.language.key))
        self.assertEqual(stored, expected)
        self.assertTrue(any(value >= 2 ** 63 for value in expected))

    def test_changed_inputs_recompute_fingerprint(self):
        self._scan()
        Submission.objects.filter(pk=self.b.pk).update(source='x = [1, 2, 3]; print(x)\n' * 10)
        SimilarityResult.objects.all().delete()
        outcome, tokenized = self._scan()
        self.assertEqual(tokenized, 1)
        self.assertEqual(outcome, ('COMPLETED', 2, 2, 0, []))
        self.assertEqual(self._scan()[1], 0)

        Language.objects.filter(pk=self.language.pk).update(key='PY_AC')
        self.assertEqual(self._scan()[1], 2)
        with patch('backend.anti_cheat.services.scanner.ALGORITHM_VERSION', 'next'):
            self.assertEqual(self._scan()[1], 2)
        self.assertEqual(SubmissionFingerprint.objects.count(), 2)

    def test_min_tokens_applies_to_warm_cache(self):
        self._scan()
        SimilarityResult.objects.all().delete()
        config = AntiCheatSettings.objects.get(contest=self.contest)
        for minimum, matches in ((1000, 0), (30, 1)):
            config.min_tokens = minimum
            config.save()
            outcome, tokenized = self._scan()
            self.assertEqual(tokenized, 0)
            self.assertEqual(outcome[:4], ('COMPLETED', 2, 2, matches))

    def test_oversized_source_is_processed_but_not_cached(self):
        Submission.objects.filter(pk=self.b.pk).update(source='x' * (MAX_SOURCE_LENGTH + 1))
        self.assertEqual(self._scan()[0], ('COMPLETED', 2, 2, 0, []))
        self.assertEqual(SubmissionFingerprint.objects.get().submission_id, self.a.pk)

    def test_concurrent_cache_write_does_not_fail(self):
        self._scan()
        row = SubmissionFingerprint.objects.get(submission=self.a)
        row.pk, row.token_count = None, 7
        _save_fingerprints([row])
        self.assertEqual(SubmissionFingerprint.objects.get(submission=self.a).token_count, 7)

        with patch.object(SubmissionFingerprint.objects, 'bulk_create', side_effect=DatabaseError('locked')):
            SubmissionFingerprint.objects.all().delete()
            self.assertEqual(self._scan()[0][:4], ('COMPLETED', 2, 2, 1))
