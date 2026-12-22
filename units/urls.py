from django.urls import path, include
from . import views

urlpatterns = [

    path('enroll/', views.EnrollCourseView.as_view(), name='enroll_unit'),
    path('unenroll/', views.UnEnrollCourseView.as_view(), name='unenroll_unit'),
    
    path('totalunits/', views.TotalUnitsView.as_view(), name='total_units'),
    path('unitslist/',views.UnitsListView.as_view(),name='units_list')
]
 