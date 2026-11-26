# serializers.py

from rest_framework import serializers
from .models import CourseMaterial,Units


class CourseMaterialSerializer(serializers.ModelSerializer):

    class Meta:
        model = CourseMaterial
        fields = [
            "id",
            "course",
            "lecturer",
            "title",
            "file",
            "uploaded_at",
        ]

        read_only_fields = [
            "id",
            "lecturer",
            "uploaded_at",
        ]

class UnitSerializer(serializers.ModelSerializer):
    class Meta:
        model=Units
        fields=['id','code','name','description','course']        