# exams/models.py
from django.conf import settings
from django.db import models
from units.models import Units


class Exam(models.Model):
    EXAM_TYPES = [
        ("cat", "CAT"),
        ("assignment", "Assignment"),
        ("final", "Final exam"),
    ]

    unit = models.ForeignKey(Units, on_delete=models.PROTECT, related_name="exams")
    title = models.CharField(max_length=200)
    exam_type = models.CharField(max_length=20, choices=EXAM_TYPES)
    date = models.DateField()
    max_marks = models.PositiveIntegerField(default=100)
    is_published = models.BooleanField(default=False)   # students see results only when True
    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL, null=True, on_delete=models.SET_NULL, related_name="created_exams"
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-date"]

    def __str__(self):
        return f"{self.unit} - {self.title}"


class Result(models.Model):
    exam = models.ForeignKey(Exam, on_delete=models.PROTECT, related_name="results")
    student = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.PROTECT, related_name="results"
    )
    marks = models.DecimalField(max_digits=5, decimal_places=2)
    remarks = models.CharField(max_length=200, blank=True)
    entered_by = models.ForeignKey(
        settings.AUTH_USER_MODEL, null=True, on_delete=models.SET_NULL, related_name="entered_results"
    )
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        constraints = [
            models.UniqueConstraint(fields=["exam", "student"], name="unique_result_per_exam_student")
        ]

    @property
    def grade(self):
        percent = (self.marks / self.exam.max_marks) * 100
        if percent >= 70: return "A"
        if percent >= 60: return "B"
        if percent >= 50: return "C"
        if percent >= 40: return "D"
        return "E"

    def __str__(self):
        return f"{self.student} - {self.exam}: {self.marks}"