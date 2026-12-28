from rest_framework.views import APIView
from rest_framework.response import Response
from django.contrib.auth.models import User
from django.utils import timezone
from backend.judge.models import Problem, Contest, Submission, Profile
from backend.judge.contest_visibility import visible_contests
from backend.ranking.models.rating import earned_rating_expr

class HomeSummaryAPIView(APIView):
    authentication_classes = []
    permission_classes = []

    def get(self, request):
        now = timezone.now()

        # Stats
        total_users = User.objects.count()
        total_problems = Problem.objects.count()
        total_subs = Submission.objects.count()
        total_contests = Contest.objects.filter(visible_contests('web')).count()
        total_ac = Submission.objects.filter(result='AC').count()

        # Featured Contest (active or upcoming or most recent)
        featured_contest = None
        c = Contest.objects.filter(visible_contests('web')).order_by('-start_time').first()
        if c:
            is_running = c.start_time <= now <= c.end_time
            is_upcoming = c.start_time > now
            featured_contest = {
                'key': c.key,
                'name': c.name,
                'format': c.get_format_name_display(),
                'start_time': c.start_time.isoformat() if c.start_time else '',
                'end_time': c.end_time.isoformat() if c.end_time else '',
                'status': 'RUNNING' if is_running else ('UPCOMING' if is_upcoming else 'ENDED'),
                'status_display': 'Đang diễn ra' if is_running else ('Sắp diễn ra' if is_upcoming else 'Đã kết thúc'),
                'is_rated': c.is_rated,
                'problem_count': c.contest_problems.count()
            }

        # Featured Problems
        problems = Problem.objects.order_by('-id')[:6]
        prob_list = []
        for p in problems:
            total_p_subs = Submission.objects.filter(problem=p).count()
            ac_p_subs = Submission.objects.filter(problem=p, result='AC').count()
            ac_rate = round((ac_p_subs / total_p_subs * 100), 1) if total_p_subs > 0 else 0.0
            prob_list.append({
                'code': p.code,
                'name': p.name,
                'points': p.points,
                'difficulty': p.difficulty,
                'ac_count': ac_p_subs,
                'ac_rate': ac_rate
            })

        # Top Coders
        top_profiles = Profile.objects.select_related('user__rating_profile').order_by(earned_rating_expr().desc(), '-problem_count')[:5]
        top_users = []
        for prof in top_profiles:
            top_users.append({
                'username': prof.user.username,
                'display_name': prof.user.get_full_name() or prof.user.username,
                'rating': prof.earned_rating,
                'rank': prof.earned_rank,
                'solved_count': prof.problem_count or 0
            })

        # Recent Submissions
        recent_subs_qs = Submission.objects.select_related('problem', 'language', 'user__user').order_by('-date')[:6]
        recent_subs = []
        for s in recent_subs_qs:
            recent_subs.append({
                'id': s.id,
                'problem_code': s.problem.code if s.problem else (s.problem_code or ''),
                'problem_name': s.problem.name if s.problem else '',
                'user': s.user.user.username if s.user and s.user.user else 'Anonymous',
                'language': s.language.name if s.language else 'Code',
                'result': s.result or s.status,
                'score': s.points or 0,
                'time_ms': s.time,
                'date': s.date.strftime('%H:%M %d/%m/%Y') if s.date else ''
            })

        return Response({
            'status': 'success',
            'stats': {
                'users': total_users,
                'problems': total_problems,
                'submissions': total_subs,
                'contests': total_contests,
                'ac_count': total_ac
            },
            'featured_contest': featured_contest,
            'featured_problems': prob_list,
            'top_users': top_users,
            'recent_submissions': recent_subs
        })
