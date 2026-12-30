from rest_framework import serializers
from .models import Activity, Department,Programme, Student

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

class RecentActivitySerializer(serializers.ModelSerializer):
    class Meta:
        model=Activity
        fields="__all__"  
    def get_performed_by_name(self, obj):
        u = obj.performed_by
        if not u:
            return "System"
        return f"{u.first_name} {u.last_name}".strip() or u.login_id          

