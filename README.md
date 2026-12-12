# NOKUBI TODO — Full-Stack To-Do List Web Application

A clean, responsive, multi-user To-Do List web application built with **FastAPI**, **Jinja2**, **SQLAlchemy**, **Argon2 (`pwdlib[argon2]`)**, and **Google OAuth (`authlib`)**.

---

## Live Demo & Judge Credentials

- **Live URL:** `https://your-app-url.onrender.com` *(not yet deployed)*
- **Judge Test Account:**
  - **Email:** `judge@example.com` 
  - **Password:** `changeme123` 

---

## Features

- **Authentication & Security**
  - Email & password sign-up/login using Argon2 password hashing (`pwdlib[argon2]`).
  - Google OpenID Connect Sign-In (`authlib` + `httpx`), with graceful handling when OAuth credentials are not configured.
  - Signed HTTP-only session cookies via Starlette `SessionMiddleware` (`same_site="lax"`, 7-day `max_age`, `https_only=True` in production).
  - Protected dashboard and `/lists/*` routes that immediately redirect unauthenticated visitors to `/login`.
- **Lists & Tasks**
  - Create, rename, and delete lists (with browser confirmation before deletion).
  - Sidebar displays all user lists with live counts of open (`is_done=False`) tasks.
  - Add, inline-edit, toggle (done/open), and delete tasks.
  - Completed tasks are visually distinguished (strikethrough + muted styling) and sorted below open tasks.
  - Strict ownership enforcement on every database query (`TodoList.user_id == current_user.id`).
- **Responsive UI**
  - Zero-build-step CSS designed for both mobile viewports (375px+) and desktop browsers.

---

## Tech Stack

- **Backend:** Python 3.12, FastAPI, Starlette Sessions
- **Templating & UI:** Jinja2 HTML Templates, Vanilla CSS, Minimal Vanilla JS
- **Database & ORM:** SQLAlchemy 2.0 (SQLite locally, PostgreSQL in production)
- **Auth:** `pwdlib[argon2]`, `authlib`, `httpx`

---

