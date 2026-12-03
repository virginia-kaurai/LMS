from rest_framework import serializers
from .models import Department,Programme, Student

class DepartmentSerializer(serializers.ModelSerializer):
    class Meta:
        model=Department
        fields="__all__"

class ProgrammeSerializer(serializers.ModelSerializer):
    class Meta:
        model=Programme
        fields="__all__"

class StudentSerializer(serializers.ModelSerializer):
    class Meta:
        model=Student
        fields="__all__"