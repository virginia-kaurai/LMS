from django.urls import path
from . import views

urlpatterns = [
    path('register/', views.RegisterView.as_view()),
    path('login/', views.LoginView.as_view()),
    path('logout/', views.LogoutView.as_view()),
    path('details/', views.UserDetailView.as_view()),
    path('admin/create/student/', views.AdminCreateStudentView.as_view()),
    path('admin/create/lecturer/', views.AdminCreateLetcturerView.as_view()),
    path('totallecturers/',views.TotalLecturersView.as_view(),name='total_lecturers'),
    path('assignclasses/' ,views.CreateClassAssignment.as_view(),name="assign classes")
]