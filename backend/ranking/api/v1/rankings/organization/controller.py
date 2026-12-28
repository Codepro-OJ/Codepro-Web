from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from backend.judge.models import Organization
from backend.ranking.services.ranking_service import RankingService

class OrganizationRankingController(APIView):
    def get(self, request, org_id=None):
        if org_id:
            org = Organization.objects.filter(id=org_id).first()
            if not org:
                return Response({'error': 'Organization not found'}, status=status.HTTP_404_NOT_FOUND)
            keys = ('rank', 'username', 'rating', 'solved', 'tier')
            members = [{key: row[key] for key in keys} for row in RankingService.rows(org_id=org.id)[:100]]
            return Response({'organization': {'id': org.id, 'name': org.name}, 'members': members}, status=status.HTTP_200_OK)

        ranked = RankingService.rows()
        results = []
        for org in Organization.objects.all():
            rows = [row for row in ranked if org.id in row['organization_ids']]
            summary = RankingService.summarize(rows)
            results.append({
                'id': org.id,
                'name': org.name,
                'short_name': org.short_name,
                'members_count': len(rows),
                'total_solved': summary['total_solved'],
                'avg_rating': summary['avg_rating'],
                'top_member': summary['top']
            })
        results.sort(key=lambda item: (-(item['avg_rating'] or 0), -item['total_solved'], item['name']))
        return Response({'organizations': results}, status=status.HTTP_200_OK)
