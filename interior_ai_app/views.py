import json
from django.shortcuts import render, redirect
from django.contrib.auth import login, logout, authenticate
from django.contrib.auth.decorators import login_required
from django.http import JsonResponse, HttpResponseBadRequest
from django.views.decorators.csrf import csrf_exempt
from .forms import SignupForm
from .models import RoomDesign
from ai_module.design_suggester import suggest_design

# Home page
def home(request):
    return render(request, 'index.html')

# Signup view
def signup_view(request):
    if request.method == 'POST':
        form = SignupForm(request.POST)
        if form.is_valid():
            form.save()
            return redirect('login')
    else:
        form = SignupForm()
    return render(request, 'signup.html', {'form': form})

# Login view
def login_view(request):
    if request.method == 'POST':
        username = request.POST.get('username')
        password = request.POST.get('password')
        user = authenticate(request, username=username, password=password)
        if user:
            login(request, user)
            return redirect('designer')
        else:
            return render(request, 'login.html', {'error': 'Invalid credentials'})
    return render(request, 'login.html')

# Logout
def logout_view(request):
    logout(request)
    return redirect('home')

# Designer page (requires login)
@login_required
def designer_view(request):
    return render(request, 'designer.html')

# API to handle image upload (saves a RoomDesign with image)
@csrf_exempt
@login_required
def api_upload(request):
    if request.method != 'POST':
        return HttpResponseBadRequest('Only POST allowed')
    uploaded_image = request.FILES.get('image')
    if not uploaded_image:
        return JsonResponse({'error': 'No image uploaded'}, status=400)
    # create a bare RoomDesign entry (details may be added later)
    rd = RoomDesign.objects.create(user=request.user, room_type='Unknown', dimensions='', style='', uploaded_image=uploaded_image)
    return JsonResponse({'message': 'uploaded', 'id': rd.id, 'image_url': rd.uploaded_image.url})

# API to accept room details (type, dimensions, style, budget)
@csrf_exempt
def api_design(request):
    """
    Handle AI design generation.
    Accepts JSON with room_type, dimensions, style, and budget.
    Returns AI-generated design suggestion (layout, colors, decor, etc.).
    """
    if request.method == "POST":
        try:
            data = json.loads(request.body.decode("utf-8"))
            room_type = data.get("room_type", "")
            dimensions = data.get("dimensions", "")
            style = data.get("style", "")
            budget = data.get("budget", 0)

            # 🧠 Call the real AI suggester
            ai_response = suggest_design(room_type, dimensions, style, budget)

            return JsonResponse({"success": True, "suggestion": ai_response}, status=200)

        except Exception as e:
            print("AI Generation Error:", e)
            return JsonResponse({"success": False, "error": str(e)}, status=500)

    return JsonResponse({"error": "Invalid request method"}, status=400)
# API to generate a design suggestion via the (placeholder) AI module
@csrf_exempt
@login_required
def api_design(request):
    if request.method != 'POST':
        return HttpResponseBadRequest('Only POST allowed')
    data = json.loads(request.body.decode('utf-8'))
    room_type = data.get('room_type', '')
    dimensions = data.get('dimensions', '')
    style = data.get('style', '')
    budget = data.get('budget', '')
    # call placeholder AI (returns a dict in a JSON-serializable form)
    suggestion = suggest_design(room_type, dimensions, style, budget)
    return JsonResponse({'suggestion': suggestion})
