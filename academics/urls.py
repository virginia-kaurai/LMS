from django.urls import path
from .views import ExecutePromotionView,PreviewPromotionView,ProgrammeListView,DepartmentListView,CreateProgrammeView

urlpatterns = [
    path("promotion/execute/", ExecutePromotionView.as_view(), name="execute_promotion"),
    path("promotion/preview/", PreviewPromotionView.as_view(), name="preview_promotion"),
    path("programmelist/", ProgrammeListView.as_view(), name="programme_list"),
    path("departmentslist/",DepartmentListView.as_view(),name="departmentlist"),
    path("admin/create/programme/" ,CreateProgrammeView.as_view(),name="create_programme")

]