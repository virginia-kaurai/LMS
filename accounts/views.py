from django.shortcuts import render
from django.db import  IntegrityError,transaction
from .models import User
from rest_framework.views import APIView
from rest_framework.permissions import IsAuthenticated
from .permissions import IsAdmin
from rest_framework import status
from rest_framework.response import Response
from .serializers import UserSerializer,UserCreateSerailizer,ClassAssignmentSerializer
from django.contrib.auth import authenticate, get_user_model
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework_simplejwt.authentication import JWTAuthentication
from django.shortcuts import get_object_or_404
from django.contrib.auth import get_user_model
from django.db.models import ProtectedError
from academics.models import Activity


class RegisterView(APIView):
    def post(self, request):
        serializedData = UserSerializer(data = request.data)
        if serializedData.is_valid():
            serializedData.save()
            return Response({'message': 'user created successfully, please login'}, status=status.HTTP_201_CREATED)
        return Response(serializedData.errors, status=status.HTTP_400_BAD_REQUEST)
    

def get_token_for_user(user):
    refresh = RefreshToken.for_user(user)
    return({
        'refresh': str(refresh),
        'access': str(refresh.access_token)
    })
    
class LoginView(APIView):
    def post(self, request):
        login_id = request.data.get('login_id')
        password = request.data.get('password')
        
        user =  authenticate(login_id=login_id, password=password)
        
        if user is not None:
            user_role = "ADMIN" if user.is_superuser else user.role
            token = get_token_for_user(user)
            response = Response({'message': 'logged in successfully', "user": user.id, "role": user_role.upper() if user_role else None})
            response.set_cookie(
                key='access_token',
                value=token['access'],
                httponly=True,
                samesite='None',
                secure=True
            )
            response.set_cookie(
                key='refresh_token',
                value=token['refresh'],
                httponly=True,
                samesite='None',
                secure=True
            )
            return response
        else:
            return Response({'error': 'Invalid Credentials'}, status=status.HTTP_401_UNAUTHORIZED)

        
        
class LogoutView(APIView):
    def post(self, request):
        response = Response()
        response.delete_cookie('access_token')
        response.delete_cookie('refresh_token')
        response.data = {'message': 'logged out'}
        return response
    


class UserDetailView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        user = request.user
        
       
        data = {
            "id": user.id,
            "login_id": getattr(user, 'login_id', getattr(user, 'username', '')), 
            "first_name": user.first_name,
            "last_name": user.last_name,
            "email": user.email,
            "role": "ADMIN" if user.is_superuser else user.role,
        }

       
        if user.is_superuser:
            return Response(data, status=status.HTTP_200_OK)
            
       
        if user.role == "STUDENT":
            try:
                student_profile = user.student_profile
                data.update({
                    "programme": student_profile.programme.name,
                    "current_year": student_profile.current_year,
                    "admission_year": student_profile.admission_year
                })
            except Exception:
                data.update({"programme": "N/A", "current_year": "N/A", "admission_year": "N/A"})
                
        
        elif user.role == "LECTURER":
            try:
                lecturer_profile = user.lecturer_profile
                data.update({
                    "department": lecturer_profile.department.name
                })
            except Exception:
                data.update({"department": "N/A"}) 
                
       
        elif user.role == "ADMIN":
            
            pass 
                
       
        return Response(data, status=status.HTTP_200_OK)





class AdminCreateUserBase(APIView):
    permission_classes = [IsAuthenticated, IsAdmin]
    role = None

    def post(self, request):
        serializer = UserCreateSerailizer(data=request.data)
        serializer.is_valid(raise_exception=True)
        try:
            with transaction.atomic():

                performed_by = serializer.save(role=self.role)
            Activity.objects.create(
                performed_by=request.user,
                description=f"Added {self.role.lower()} {performed_by.first_name} {performed_by.last_name}"
            )
        except IntegrityError:
            return Response(
                {"error": "User with this login_id already exists."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        return Response(serializer.data, status=status.HTTP_201_CREATED)
class AdminCreateStudentView(AdminCreateUserBase):
    role = "STUDENT"
    


class AdminCreateLetcturerView(AdminCreateUserBase):
    role = "LECTURER"
    


class AdminDeleteUserView(APIView):
    permission_classes = [IsAuthenticated, IsAdmin]

    def delete(self, request, pk):
        user = get_object_or_404(User, pk=pk, role__in=["lecturer", "student"])

        try:
            user.delete()
        except ProtectedError:
            return Response(
                {"error": "Cannot delete a user with an associated profile"},
                status=status.HTTP_409_CONFLICT,
            )

        return Response({"message": "User deleted successfully"}, status=status.HTTP_200_OK)

class AdminDeleteStudentView(AdminDeleteUserView):
    role = "STUDENT"

class AdminDeleteLecturerView(AdminDeleteUserView):
    role = "LECTURER"    



class TotalLecturersView(APIView):
    permission_classes = [IsAdmin]

    def get(self,request):   
        total_lecturers=User.objects.filter(role="LECTURER").count()
        return Response({"total_lecturers": total_lecturers},status=status.HTTP_200_OK )

class CreateClassAssignment(APIView):
   
    def post(self, request):
        serializer =ClassAssignmentSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    

