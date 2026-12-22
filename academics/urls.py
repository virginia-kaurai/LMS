from django.urls import path
from .views import ExecutePromotionView,PreviewPromotionView,ProgrammeListView,DepartmentListView,CreateProgrammeView,DeleteProgrammeView,ProgrammesView,StudentByClassFilterView,AllStudentsListView,RecentActivityView, StudentDetailView,SearchStudentByNameView

urlpatterns = [
    path("promotion/execute/", ExecutePromotionView.as_view(), name="execute_promotion"),
    path("promotion/preview/", PreviewPromotionView.as_view(), name="preview_promotion"),
    path("programmelist/", ProgrammesView.as_view(), name="programme_list"),
    path("departmentslist/",DepartmentListView.as_view(),name="departmentlist"),
    path("admin/create/programme/" ,CreateProgrammeView.as_view(),name="create_programme"),
    path("admin/delete/programme/",DeleteProgrammeView.as_view(),name="delete_programme"),
    path("Allstudents/",AllStudentsListView.as_view(),name="all_students"),
    path("students/filter/",StudentByClassFilterView.as_view(),name="filter_students"),
    path("recentactivity/",RecentActivityView.as_view(),name="recent_activity"),
    path("studentdetail/<int:pk>/", StudentDetailView.as_view(), name="student_detail"),
    path("programmes/", ProgrammeListView.as_view(), name="programme_list"),
    path("search/students/", SearchStudentByNameView.as_view(), name="search_students"),
     path("teachers/students/class/<int:class_id>/",StudentByClassFilterView.as_view(),name="filter_students"),
       path("teachers/studentdetail/<int:pk>/", StudentDetailView.as_view(), name="student_detail"),
        path("teachers/search/students/", SearchStudentByNameView.as_view(), name="search_students"),


]