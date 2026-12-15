# NOKUBI TODO

A multi-user to-do list app. Users can sign up with email and password or with Google, then create lists and tasks.

## Live demo

https://atf-todo.onrender.com

## Tech stack

- **Frontend:** React, Vite, React Router
- **Backend:** FastAPI, SQLAlchemy, Starlette sessions
- **Database:** SQLite locally, PostgreSQL in production
- **Auth:** Argon2 password hashing (`pwdlib`), Google OAuth (`authlib`)
- **Deployment:** Docker on Render (the backend serves the built frontend)

## Features

- Email/password and Google sign-in
- Create, rename and delete lists
- Add, edit, complete and delete tasks
- Each user only sees their own data
- Responsive layout for mobile and desktop

## Run locally

Backend:

    cd backend
    pip install -r requirements.txt
    uvicorn app.main:app --reload --port 8000

Frontend (in a second terminal):

    cd frontend
    npm install
    npm run dev

## Environment variables

- `ENVIRONMENT`: set to `production` on Render
- `SECRET_KEY`: long random string for signing sessions
- `DATABASE_URL`: PostgreSQL connection string
- `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`: from Google Cloud Console
- `GOOGLE_REDIRECT_URI`: `https://atf-todo.onrender.com/api/auth/google/callback`

## Deployment

One Docker web service on Render builds the React app and serves it from FastAPI, so the app and API share one origin.
