from django.shortcuts import get_object_or_404, render
from django.db import IntegrityError
from django.db.models import ProtectedError
from rest_framework.views import APIView
from rest_framework import status
from rest_framework.response import Response
from .models import Enrollment, CourseMaterial ,Units
from django.db import IntegrityError
from accounts.permissions import IsStudent, IsLecturerOrAdmin

from .serializers import CourseMaterialSerializer,UnitSerializer


class EnrollCourseView(APIView):
    permission_classes = [IsStudent]

    def post(self ,request ):
        student = request.user
        course_code = request.data.get('course_code')

        course = Units.objects.filter(code=course_code).first()
        


        try:
            Enrollment.objects.create(student=student ,course=course)
            return Response({'message': f"{course_code}Enrolled in course successfully"}, status=status.HTTP_201_CREATED)
        except IntegrityError:
            return Response({'error': 'You are already enrolled in this course'}, status=status.HTTP_400_BAD_REQUEST)



class UnEnrollCourseView(APIView):
    permission_classes = [IsStudent]

    def post(self, request):
        student = request.user
        course_code = request.data.get('course_code')

        course = Units.objects.filter(code=course_code).first()
        print(course)

        enrollment = Enrollment.objects.filter(student=student, course=course).first()
        if enrollment:
            enrollment.delete()
            return Response({'message': f"Unenrolled from {course_code} successfully"}, status=status.HTTP_200_OK)
        else:
            return Response({'error': 'You are not enrolled in this course'}, status=status.HTTP_400_BAD_REQUEST)


class CreateUnit(APIView):
    permission_classes = [IsLecturerOrAdmin]

    def post(self, request):
        serializer = UnitSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        try:
            serializer.save()
        except IntegrityError:
            return Response(
                {"error": "A unit with this code already exists"},
                status=status.HTTP_400_BAD_REQUEST,
            )

        return Response(
            {"message": "Unit created successfully"},
            status=status.HTTP_201_CREATED,
        )

class UpdateDeleteUnitView(APIView):








    def delete(self,request,pk):
        unit=get_object_or_404(Units,pk=pk) 
        try:
            unit.delete()
            return Response({'message':'unit deleted successfully'},status=status.HTTP_204_NO_CONTENT),
        except ProtectedError:
            return Response({'error':'Cannot delete a unit with an associated profile'},status=status.HTTP_409_CONFLICT)  
class TotalUnitsView(APIView):
   

    def get(self,request):
        total_units=Units.objects.all().count()
        return Response(total_units,status=status.HTTP_200_OK)

class UnitsListView(APIView):

    def get(self,request):
        units=Units.objects.all()
        serializer=UnitSerializer(units,many=True)
        return Response(serializer.data,status=status.HTTP_200_OK)    
