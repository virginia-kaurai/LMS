from django.db import transaction
from django.utils import timezone
from rest_framework import status
from rest_framework.permissions import IsAdminUser
from rest_framework.response import Response
from rest_framework.views import APIView
from django.db.models import ProtectedError
from rest_framework import status
from django.shortcuts import get_object_or_404
from .serializers import DepartmentSerializer, ProgrammeSerializer, StudentSerializer, RecentActivitySerializer
from .models import Activity
from .permissions import IsAdminUser

from .models import Programme, PromotionHistory, Student,Programme,Department
from .serializers import DepartmentSerializer,ProgrammeSerializer, StudentSerializer


def next_programme_for(current):
    return (
        Programme.objects
        .filter(department=current.department, order__gt=current.order)
        .order_by("order")
        .first()
    )



class ProgrammeListView(APIView):
    permission_classes = [IsAdminUser]

    def get(self, request):
        data = []
        for p in Programme.objects.all():
            nxt = next_programme_for(p)
            data.append({
                "id": p.id,
                "name": p.name,
                "code": p.code,
                "next_programme": nxt.name if nxt else None,
            })
        return Response(data, status=status.HTTP_200_OK)    

def calculate_student_average(student, academic_year):
    """Return the student's average as a Decimal, or None if no results.
    EDIT THIS to read from your assesments app, for example:
        from django.db.models import Avg
        from assesments.models import Result
        avg = Result.objects.filter(student=student).aggregate(a=Avg("score"))["a"]
        return avg
    """
    return None


class PreviewPromotionView(APIView):
    """Read-only. Mirrors ExecutePromotionView's rules but saves nothing."""
    permission_classes = [IsAdminUser]

    def post(self, request):
        academic_year = request.data.get("academic_year")
        programme_id = request.data.get("programme")

        if not academic_year or not programme_id:
            return Response({"error": "academic_year and programme are required."},
                            status=status.HTTP_400_BAD_REQUEST)

        current = Programme.objects.filter(pk=programme_id).first()
        if not current:
            return Response({"error": "Programme not found."},
                            status=status.HTTP_404_NOT_FOUND)

        next_programme = next_programme_for(current)
        counts = {"promoted": 0, "repeated": 0, "graduated": 0, "pending": 0}

        for student in Student.objects.filter(programme=current, is_graduated=False):
            if PromotionHistory.objects.filter(
                    student=student, academic_year=academic_year).exists():
                continue  # ExecutePromotionView skips these too

            average = calculate_student_average(student, academic_year)

            if average is None:
                decision = "pending"
            elif average < current.passmark:
                decision = "repeated"
            elif next_programme is None:
                decision = "graduated"
            else:
                decision = "promoted"

            counts[decision] += 1

        return Response({
            "from": current.name,
            "to": next_programme.name if next_programme else None,
            **counts,
        })
    
class ExecutePromotionView(APIView):
    permission_classes = [IsAdminUser]

    def post(self, request):
        academic_year = request.data.get("academic_year")
        programme_id = request.data.get("programme")

        if not academic_year or not programme_id:
            return Response({"error": "academic_year and programme are required."},
                            status=status.HTTP_400_BAD_REQUEST)

        current = Programme.objects.filter(pk=programme_id).first()
        if not current:
            return Response({"error": "Programme not found."},
                            status=status.HTTP_404_NOT_FOUND)

        # next stage = next higher order within the same department
        next_programme = (
            Programme.objects
            .filter(department=current.department, order__gt=current.order)
            .order_by("order")
            .first()
        )

        counts = {"promoted": 0, "repeated": 0, "graduated": 0, "pending": 0}
        processed = []

        with transaction.atomic():
            students = Student.objects.select_for_update().filter(
                programme=current, is_graduated=False
            )

            for student in students:
                if PromotionHistory.objects.filter(
                        student=student, academic_year=academic_year).exists():
                    continue

                average = calculate_student_average(student, academic_year)

                if average is None:
                    decision, destination = "pending", None
                elif average < current.passmark:
                    decision, destination = "repeated", None
                elif next_programme is None:
                    decision, destination = "graduated", None
                else:
                    decision, destination = "promoted", next_programme

                PromotionHistory.objects.create(
                    student=student,
                    academic_year=academic_year,
                    from_programme=current,
                    to_programme=destination,
                    average_score=average,
                    pass_mark=current.passmark,
                    status=decision,
                    promoted_at=timezone.now()
                    if decision in ("promoted", "graduated") else None,
                )

                if decision == "promoted":
                    student.programme = destination
                    student.save(update_fields=["programme"])
                elif decision == "graduated":
                    student.is_graduated = True
                    student.save(update_fields=["is_graduated"])

                counts[decision] += 1
                processed.append({
                    "student_id": student.pk,
                    "average_score": str(average) if average is not None else None,
                    "decision": decision,
                })

        return Response({
            "message": "Promotion processing completed.",
            "from": current.name,
            "to": next_programme.name if next_programme else None,
            **counts,
            "processed": processed,
        })
    
        return 
        Response({"error": "Profile type not recognized"}, status=status.HTTP_400_BAD_REQUEST)


class DepartmentListView(APIView):
    def get (self,request):
        departments=Department.objects.all()
        serializer=DepartmentSerializer(departments,many=True)

        return Response(serializer.data,status=status.HTTP_200_OK)
        


    

class CreateProgrammeView(APIView):
    permission_class = IsAdminUser

    def post(self, request):
        serializer = ProgrammeSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    
class DeleteProgrammeView(APIView):
    def delete(self, request, pk):
        programme = get_object_or_404(Programme, pk=pk)

        try:
            programme.delete()
        except ProtectedError:
            return Response(
                {"error": "Cannot delete a programme that has students or other records linked to it."},
                status=status.HTTP_409_CONFLICT,
            )

        return Response(
            {"message": "Programme deleted successfully"},
            status=status.HTTP_200_OK,
        )


class ProgrammesView(APIView):

    def get(self, request):

        programmes = Programme.objects.all()

        serializer = ProgrammeSerializer(programmes, many=True)

        return Response(serializer.data, status=status.HTTP_200_OK)


class AllStudentsListView(APIView):

    def get(self,request):
        students=Student.objects.all()
        serializer=StudentSerializer(students,many=True)

        return Response(serializer.data,status=status.HTTP_200_OK)

class StudentByClassFilterView(APIView):

    def get(self,request):
        students=Student.objects.all()
        class_name=request.query_params.get("class_name")
        if class_name:
            students=Student.objects.filter(class_name=class_name)
        serializer=StudentSerializer(students,many=True)    
        return Response(serializer.data,status=status.HTTP_200_OK)   

class StudentDetailView(APIView):

    permission_classes = [IsAdminUser]

    def get(self,request,pk):
        student=get_object_or_404(Student,pk=pk)
        serializer=StudentSerializer(student)
        return Response(serializer.data,status=status.HTTP_200_OK)

    def delete(self,request,pk):
        student=get_object_or_404(Student,pk=pk)
        
        student.delete()
        return Response({"message": "Student deleted successfully"}, status=status.HTTP_200_OK)
class UpdateStudentView(APIView):

    permission_classes= [IsAdminUser]

    def put(sel,request,id):
        student=get_object_or_404(student ,pk=id)
        serializer=StudentSerializer(student,data=request.data)    
        serializer.is_valid(raise_exception=True)
        return Response(serializer.data,status=status.HTTP_200_OK)


class RecentActivityView(APIView):

    permissionc_classes = [IsAdminUser]

    def get(self,request):
        activities = Activity.objects.order_by('created_at')[:10]
        serializer=RecentActivitySerializer(activities, many=True)
        return Response(serializer.data,status=status.HTTP_200_OK)

class SearchStudentByNameView(APIView):

    permission_classes= [IsAdminUser]

    def get(self,request):

        name=request.query_params.get('name','')
        student=Student.objects.filter(first_name__icontains=name)
        serializer=StudentSerializer(student,many=True)
        return Response(serializer.data,status=status.HTTP_200_OK)
