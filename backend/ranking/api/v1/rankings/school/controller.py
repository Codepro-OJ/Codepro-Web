from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from backend.ranking.services.ranking_service import RankingService

class SchoolRankingController(APIView):
    def get(self, request, school_name=None):
        if school_name:
            keys = ('rank', 'username', 'rating', 'solved', 'tier', 'school')
            students = [{key: row[key] for key in keys} for row in RankingService.rows(school=school_name)[:100]]
            return Response({'school': school_name, 'students': students}, status=status.HTTP_200_OK)

        groups = {}
        for row in RankingService.rows():
            if row['school']:
                groups.setdefault(row['school'], []).append(row)

        results = []
        for school, rows in groups.items():
            summary = RankingService.summarize(rows)
            results.append({
                'school': school,
                'students_count': len(rows),
                'total_solved': summary['total_solved'],
                'avg_rating': summary['avg_rating'],
                'top_student': summary['top']
            })
        results.sort(key=lambda item: (-(item['avg_rating'] or 0), -item['total_solved'], item['school']))
        return Response({'schools': results}, status=status.HTTP_200_OK)
