from django.shortcuts import render
from django.db import IntegrityError

from academics.models import Activity
from .permissions import IsLecturerOrAdmin

from .permissions import IsLecturerOrAdmin
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from .serializers import ExamSerializer,ResultSerializer


class CreateExamView(APIView):
    permission_classes = [IsLecturerOrAdmin]

    def post(self,request):
        serializer=ExamSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        try:
           
                exam=serializer.save()
                Activity.objects.create(
                     user=request.user,
                        description=f"Created exam {exam.name}"
                )
                return Response(serializer.data, status=status.HTTP_201_CREATED)
        except Exception as e:
            return Response({'error': str(e)}, status=status.HTTP_400_BAD_REQUEST)




class CreateResultView(APIView):

    def post(self, request):

        serializer = ResultSerializer(data=request.data)

        serializer.is_valid(raise_exception=True)

        try:
            serializer.save()

            return Response(
                serializer.data,
                status=status.HTTP_201_CREATED
            )

        except IntegrityError:
            return Response(
                {'error': 'This result already exists.'},
                status=status.HTTP_400_BAD_REQUEST
            )