from collections import Counter
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from backend.ranking.models.rating import UserRating
from backend.ranking.services.ranking_service import RankingService
from backend.judge.models import Submission
from .serializer import RankingStatisticsSerializer

# The lowest rating of each tier, highest first.
TIERS = [UserRating.get_tier_info(rating)['tier'] for rating in (3000, 2600, 2400, 2300, 2100, 1900, 1600, 1400, 1200, 1)]

class RankingStatisticsController(APIView):
    def get(self, request):
        rows = RankingService.rows()
        tiers = Counter(row['tier'] for row in rows)
        countries = Counter(row['country'] for row in rows if row['country'])
        highest = rows[0] if rows and rows[0]['rating'] else None

        serializer = RankingStatisticsSerializer({
            'total_ranked_users': len(rows),
            'total_submissions': Submission.objects.count(),
            'total_solved': sum(row['solved'] for row in rows),
            'tier_distribution': {tier: tiers[tier] for tier in TIERS},
            'top_countries': [{'country': name, 'count': count} for name, count in countries.most_common(5)],
            'highest_rated': highest and {
                'username': highest['username'],
                'rating': highest['rating'],
                'tier': highest['tier'],
                'color': highest['tier_color']
            }
        })
        return Response(serializer.data, status=status.HTTP_200_OK)
