from django.urls import path
from . import views

urlpatterns = [
    path('', views.home, name='home'),
    path('signup/', views.signup_view, name='signup'),
    path('login/', views.login_view, name='login'),
    path('logout/', views.logout_view, name='logout'),
    path('designer/', views.designer_view, name='designer'),
    # API endpoints
    path('api/design/', views.api_design, name='api_design'),
]
