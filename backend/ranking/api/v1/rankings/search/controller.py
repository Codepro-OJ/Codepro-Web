from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from backend.ranking.services.ranking_service import RankingService
from .serializer import SearchRankingItemSerializer

class RankingSearchController(APIView):
    def get(self, request):
        query = request.query_params.get('q', '').strip()
        rows = RankingService.rows(search=query)[:20] if query else []
        return Response({'results': SearchRankingItemSerializer(rows, many=True).data}, status=status.HTTP_200_OK)
