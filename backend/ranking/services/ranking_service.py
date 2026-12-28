from django.db.models import Count, Q
from backend.judge.models import Profile
from backend.organizations.models import OrganizationMember
from ..models.ranking import GlobalRanking
from ..models.rating import UserRating, earned_rating_expr

class RankingService:
    @staticmethod
    def rows(country=None, school=None, org_id=None, search=None):
        """Every user ranked by earned rating, then solved problems, counted from the live tables.

        `rank` is the site-wide position; the filters only pick rows.
        shortcut: ranks all users on each request, cache it once there are thousands of them.
        """
        organizations = {}
        for member in OrganizationMember.objects.filter(status='active').select_related('organization').order_by('joined_at'):
            organizations.setdefault(member.user_id, {})[member.organization_id] = member.organization.name

        profiles = Profile.objects.select_related('user__rating_profile', 'user__user_profile').annotate(
            solved=Count('submissions__problem', filter=Q(submissions__result='AC'), distinct=True),
            total_submissions=Count('submissions', distinct=True),
        ).order_by(earned_rating_expr().desc(), '-solved', 'user__username')

        rows = []
        for rank, profile in enumerate(profiles, 1):
            user = profile.user
            info = getattr(user, 'user_profile', None)
            record = getattr(user, 'rating_profile', None)
            tier = UserRating.get_tier_info(profile.earned_rating)
            joined = organizations.get(user.id, {})
            rows.append({
                'rank': rank,
                'user_id': user.id,
                'username': user.username,
                'rating': profile.earned_rating,
                'max_rating': record.max_rating if profile.earned_rating else 0,
                'contests_count': record.contests_participated if record else 0,
                'score': profile.solved * 100.0,
                'solved': profile.solved,
                'submissions': profile.total_submissions,
                'country': info.country if info else '',
                'school': info.school if info else '',
                'organization': next(iter(joined.values()), None),
                'organization_ids': list(joined),
                'tier': tier['tier'],
                'tier_color': tier['color'],
                'badge': tier['badge'],
                'is_verified': profile.is_verified,
            })

        def matches(row):
            return ((not country or row['country'].lower() == country.lower())
                    and (not school or school.lower() in row['school'].lower())
                    and (not org_id or str(org_id) in map(str, row['organization_ids']))
                    and (not search or search.lower() in row['username'].lower() or search.lower() in row['school'].lower()))

        return [row for row in rows if matches(row)]

    @staticmethod
    def summarize(rows):
        """Totals of one country, school or organization. The average covers rated users only."""
        ratings = [row['rating'] for row in rows if row['rating']]
        return {
            'total_solved': sum(row['solved'] for row in rows),
            'avg_rating': round(sum(ratings) / len(ratings), 1) if ratings else None,
            'top': rows[0]['username'] if rows else None,
        }

    @staticmethod
    def get_global_rankings(page=1, page_size=50, country=None, school=None, org_id=None, search=None):
        rows = RankingService.rows(country, school, org_id, search)
        start = (page - 1) * page_size
        return {
            'page': page,
            'page_size': page_size,
            'total': len(rows),
            'items': rows[start:start + page_size]
        }

    @staticmethod
    def recalculate_all_global_rankings():
        """Stores the current ranking in GlobalRanking. The API reads the live rows, not this copy."""
        rows = RankingService.rows()
        for row in rows:
            GlobalRanking.objects.update_or_create(
                user_id=row['user_id'],
                defaults={key: row[key] for key in ('rank', 'rating', 'score', 'solved', 'submissions', 'tier')}
            )
        return len(rows)
