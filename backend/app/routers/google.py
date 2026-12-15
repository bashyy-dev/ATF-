from authlib.integrations.starlette_client import OAuth
from fastapi import APIRouter, Depends, Request
from fastapi.responses import RedirectResponse
from sqlalchemy import select
from sqlalchemy.orm import Session
from app.config import GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, GOOGLE_REDIRECT_URI
from app.database import get_db
from app.models import User

router = APIRouter(prefix="/api/auth/google", tags=["auth"])

oauth = OAuth()
oauth.register(
    name="google",
    client_id=GOOGLE_CLIENT_ID,
    client_secret=GOOGLE_CLIENT_SECRET,
    server_metadata_url="https://accounts.google.com/.well-known/openid-configuration",
    client_kwargs={"scope": "openid email profile"},
)


def configured() -> bool:
    return bool(GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET and GOOGLE_REDIRECT_URI)


@router.get("/login")
async def google_login(request: Request):
    if not configured():
        return RedirectResponse(
    "https://nokubi-todo-frontend.onrender.com/login?error=google_unavailable"
)
    return await oauth.google.authorize_redirect(request, GOOGLE_REDIRECT_URI)


@router.get("/callback")
async def google_callback(request: Request, db: Session = Depends(get_db)):
    if not configured():
        return RedirectResponse(
    "https://nokubi-todo-frontend.onrender.com/login?error=google_unavailable"
)
    try:
        token = await oauth.google.authorize_access_token(request)
    except Exception:
        return RedirectResponse(
    "https://nokubi-todo-frontend.onrender.com/login?error=google_failed"
)

    info = token.get("userinfo") or {}
    email = (info.get("email") or "").strip().lower()
    if not email or not info.get("email_verified"):
        return RedirectResponse(
    "https://nokubi-todo-frontend.onrender.com/login?error=google_failed"
)

    name = (info.get("name") or "").strip()[:100]
    user = db.scalar(select(User).where(User.email == email))
    if user is None:
        user = User(name=name, email=email, password_hash="")
        db.add(user)
        db.commit()
        db.refresh(user)
    elif not user.name and name:
        user.name = name
        db.commit()

    request.session["user_id"] = user.id
    return RedirectResponse("https://nokubi-todo-frontend.onrender.com/")
