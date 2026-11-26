from django.urls import path,include

from .views import CreateResultView,CreateExamView

urlpatterns =[
    path('create/exam/',CreateExamView.as_view() ),
      path('create/results/',CreateResultView.as_view() )

]