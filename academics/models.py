from django.db import models
from django.conf import settings
from units.models import Units , AcademicYear



class School(models.Model):
    name = models.CharField(max_length=200)
    code = models.CharField(max_length=20, unique=True)

    def __str__(self):
        return self.name


class Department(models.Model):

    school = models.ForeignKey(
        School,
        on_delete=models.CASCADE,
        related_name="departments"
    )

    name = models.CharField(max_length=200)
    code = models.CharField(max_length=20)

    def __str__(self):
        return self.name

class Programme(models.Model):

    department = models.ForeignKey(
        Department,
        on_delete=models.CASCADE,
        related_name="programmes"
    );

    name = models.CharField(max_length=200)
    code = models.CharField(max_length=30, unique=True)
    order=models.PositiveIntegerField(default=1)
    passmark=models.DecimalField(max_digits=5, decimal_places=2, default=50.00)

    def __str__(self):
        return self.name

class Classroom(models.Model):
    name = models.CharField(max_length=100)
    programme = models.ForeignKey(Programme, on_delete=models.CASCADE, related_name="classrooms")
    year = models.PositiveIntegerField()


    class Meta:
        unique_together = ("programme", "year", "name")

    def __str__(self):
        return f"{self.name} - {self.programme.name} - Year {self.year}"        

class Student(models.Model):
    first_name = models.CharField(max_length=100)    
    last_name = models.CharField(max_length=100)
    programme = models.ForeignKey(                  
        "academics.Programme", on_delete=models.PROTECT
    )
    is_graduated = models.BooleanField(default=False)  
    user = models.OneToOneField(
            settings.AUTH_USER_MODEL,
            on_delete=models.CASCADE,
            related_name="students",
            null=True,
            blank=True
        )   
    login_id=models.CharField(max_length=50, unique=True, null=True, blank=True) 
    gender = models.CharField(max_length=10,null=True,blank=True)
    
    date_of_birth = models.DateField(null=True, blank=True)
    
    class_name = models.ForeignKey(
        Classroom,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="students"
    )

    def __str__(self):
        return f"{self.first_name} {self.last_name}"       



class PromotionHistory(models.Model):
    STATUS = [
        ("promoted", "Promoted"),
        ("repeated", "Repeated"),
        ("graduated", "Graduated"),
        ("pending", "Pending review"),
    ]

    student = models.ForeignKey(Student, on_delete=models.CASCADE, related_name="promotions")
    academic_year = models.CharField(max_length=9)  # e.g. "2025/2026"
    from_programme = models.ForeignKey(Programme, on_delete=models.PROTECT, related_name="+")
    to_programme = models.ForeignKey(Programme, null=True, blank=True,
                                     on_delete=models.PROTECT, related_name="+")
    average_score = models.DecimalField(max_digits=5, decimal_places=2, null=True, blank=True)
    pass_mark = models.DecimalField(max_digits=5, decimal_places=2)
    status = models.CharField(max_length=10, choices=STATUS)
    promoted_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        constraints = [
            models.UniqueConstraint(fields=["student", "academic_year"],
                                    name="one_promotion_per_student_year")
        ]



class Activity(models.Model):
    performed_by=models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="activities",
        null=True
    )

    description=models.TextField()
    created_at=models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.descrription[:50]

class TeachingAssignment(models.Model):
    lecturer = models.ForeignKey(
        "accounts.LecturerProfile",
        on_delete=models.PROTECT,
        related_name="teaching_assignments"
    )

    unit = models.ForeignKey(
        Units,
        on_delete=models.PROTECT,
        related_name="teaching_assignments"
    )

    classroom = models.ForeignKey(
        Classroom,
        on_delete=models.PROTECT,
        related_name="teaching_assignments"
    )

    academic_year = models.ForeignKey(
        AcademicYear,
        on_delete=models.PROTECT,
        related_name="teaching_assignments"
    )

    is_active = models.BooleanField(default=True)

    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=["unit", "classroom", "academic_year"],
                name="unique_unit_class_year_assignment"
            )
        ]

    def __str__(self):
        return (
            f"{self.lecturer.user.login_id} - "
            f"{self.unit.name} - {self.classroom.name}"
        )
