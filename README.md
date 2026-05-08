# DishCraft – Smart Recipe Management Platform

Modern full-stack recipe platform.

## Tech

- **Backend**: Django + Django REST Framework (REST APIs)
- **Auth**: JWT (access + refresh)
- **DB**: SQLite (dev)
- **Frontend**: React (Vite) + React Router

## Run (development)

### Backend

```bash
cd backend
python -m venv .venv
.\.venv\Scripts\pip install -r requirements.txt
.\.venv\Scripts\python manage.py migrate
.\.venv\Scripts\python manage.py createsuperuser
.\.venv\Scripts\python manage.py runserver
```

Backend runs on `http://127.0.0.1:8000/`.

### Frontend

```bash
cd frontend/dishcraft-web
npm install
copy .env.example .env
npm run dev
```

Frontend runs on `http://localhost:5173/`.

## Key API Endpoints

- **Auth**
  - `POST /api/accounts/signup/`
  - `POST /api/auth/token/`
  - `POST /api/auth/token/refresh/`
  - `GET/PATCH /api/accounts/me/`
- **Recipes**
  - `GET/POST /api/recipes/`
  - `GET/PATCH/DELETE /api/recipes/:id/`
  - `POST /api/recipes/:id/favorite/`, `POST /api/recipes/:id/unfavorite/`
  - `POST /api/recipes/:id/rate/`
  - `GET/POST /api/recipes/:id/comments/`
- **Favorites**
  - `GET /api/favorites/`
- **Categories**
  - `GET /api/categories/`

## Roles

- **admin**: can do everything (and can manage categories via Django admin)
- **creator**: can create recipes; can edit/delete own recipes
- **user**: read recipes, favorite, rate, comment

