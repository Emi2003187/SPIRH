from rest_framework import viewsets
from ccp.models.ccp_Evaluacion import ccp_Evaluacion
from ccp.serializers.EvaluacionSerializer import EvaluacionSerializer

class EvaluacionViewSet(viewsets.ModelViewSet):
    queryset = ccp_Evaluacion.objects.all()
    serializer_class = EvaluacionSerializer