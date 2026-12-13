from contextlib import asynccontextmanager
from fastapi import FastAPI
from starlette.middleware.sessions import SessionMiddleware
from app.config import SECRET_KEY, IS_PRODUCTION
from app.database import Base, engine
from app import models  # noqa: F401  (registers the tables)


@asynccontextmanager
async def lifespan(app: FastAPI):
    Base.metadata.create_all(bind=engine)
    yield


app = FastAPI(title="Todo API", lifespan=lifespan)

app.add_middleware(
    SessionMiddleware,
    secret_key=SECRET_KEY,
    max_age=60 * 60 * 24 * 14,
    same_site="lax",
    https_only=IS_PRODUCTION,
)


@app.get("/api/health")
def health():
    return {"status": "ok"}


from app.routers import auth  # noqa: E402

app.include_router(auth.router)

from app.routers import items, lists  # noqa: E402

app.include_router(lists.router)
app.include_router(items.router)
