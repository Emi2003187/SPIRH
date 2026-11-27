from rest_framework import viewsets
from ccp.models.ccp_Documento import ccp_Documento
from ccp.serializers.DocumentoSerializer import DocumentoSerializer

class DocumentoViewSet(viewsets.ModelViewSet):
    queryset = ccp_Documento.objects.all()
    serializer_class = DocumentoSerializer