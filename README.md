# AI-Powered Interior Designing System (Demo)

## Overview
A simple full-stack Django application that provides:
- User signup/login (Django auth)
- Home page with features
- Designer page (only for logged-in users) with:
  - Image upload
  - Room details form
  - AI placeholder design suggestion
  - Drag & drop / resize / rotate / delete furniture planner

> The AI module is a placeholder. Replace `ai_module/design_suggester.py` with your ML model later.

## Requirements
- Python 3.8+
- pip

## Setup

1. Clone or copy the project files into `interior_ai_project/`.

2. Create a virtual environment (recommended):
```bash
python -m venv venv
source venv/bin/activate   # on Windows: venv\Scripts\activate
