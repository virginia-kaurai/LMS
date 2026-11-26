from rest_framework import serializers
from .models import Result,Exam

class ResultSerializer(serializers.ModelSerializer):
    class Meta:
        model = Result
        fields = [
            "id",
            "exam",
            "student",
            "marks_obtained",
            "grade",
            "remarks",
            "created_at"
        ]
        read_only_fields = [
            "id",
            "student",
            "created_at"
        ]


class ExamSerializer(serializers.ModelSerializer):
    class Meta:
        model = Exam
        fields = [
            "id",
            "course",
            "lecturer",
            "title",
            "description",
            "total_marks",
            "exam_date",
            "created_at"
        ]
        read_only_fields = [
            "id",
            "lecturer",
            "created_at"
        ]        