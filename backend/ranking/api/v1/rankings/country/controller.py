from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from backend.ranking.services.ranking_service import RankingService

class CountryRankingController(APIView):
    def get(self, request, country_name=None):
        if country_name:
            keys = ('rank', 'username', 'rating', 'solved', 'tier', 'school')
            users = [{key: row[key] for key in keys} for row in RankingService.rows(country=country_name)[:100]]
            return Response({'country': country_name, 'users': users}, status=status.HTTP_200_OK)

        groups = {}
        for row in RankingService.rows():
            if row['country']:
                groups.setdefault(row['country'], []).append(row)

        results = []
        for country, rows in groups.items():
            summary = RankingService.summarize(rows)
            results.append({
                'country': country,
                'users_count': len(rows),
                'total_solved': summary['total_solved'],
                'avg_rating': summary['avg_rating'],
                'top_user': summary['top']
            })
        results.sort(key=lambda item: (-(item['avg_rating'] or 0), -item['total_solved'], item['country']))
        return Response({'countries': results}, status=status.HTTP_200_OK)
