from django.db import models
from django.contrib.auth.models import User

def upload_to(instance, filename):
    return f'uploads/{instance.user.id}/{filename}'

class RoomDesign(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    room_type = models.CharField(max_length=100)
    dimensions = models.CharField(max_length=100, help_text='e.g., 4m x 5m')
    style = models.CharField(max_length=100)
    budget = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True)
    uploaded_image = models.ImageField(upload_to=upload_to, null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f'{self.user.username} - {self.room_type} ({self.created_at.date()})'
