from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from backend.ranking.services.ranking_service import RankingService
from .serializer import UserRankingDetailSerializer

class UserRankingController(APIView):
    def get(self, request, username_or_id):
        key = str(username_or_id)
        rows = RankingService.rows()
        row = (next((r for r in rows if str(r['user_id']) == key), None)
               or next((r for r in rows if r['username'] == key), None))
        if not row:
            return Response({'error': 'User not found'}, status=status.HTTP_404_NOT_FOUND)
        serializer = UserRankingDetailSerializer({**row, 'global_rank': row['rank']})
        return Response(serializer.data, status=status.HTTP_200_OK)
