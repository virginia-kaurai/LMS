from rest_framework import serializers
from .models import Department,Programme

class DepartmentSerializer(serializers.ModelSerializer):
    class Meta:
        model=Department
        fields="__all__"

class ProgrammeSerializer(serializers.ModelSerializer):
    class Meta:
        model=Programme
        fields="__all__"

