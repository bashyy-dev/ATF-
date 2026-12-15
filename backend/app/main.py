from contextlib import asynccontextmanager
from fastapi.middleware.cors import CORSMiddleware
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
    CORSMiddleware,
    allow_origins=[
        "https://nokubi-todo-frontend.onrender.com"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.add_middleware(
    SessionMiddleware,
    secret_key=SECRET_KEY,
    max_age=60 * 60 * 24 * 14,
    same_site="none" if IS_PRODUCTION else "lax",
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

from app.routers import google  # noqa: E402

app.include_router(google.router)

from pathlib import Path  # noqa: E402
from fastapi import HTTPException  # noqa: E402
from fastapi.responses import FileResponse  # noqa: E402
from fastapi.staticfiles import StaticFiles  # noqa: E402

DIST = Path(__file__).resolve().parents[2] / "frontend" / "dist"

if DIST.exists():
    app.mount("/assets", StaticFiles(directory=DIST / "assets"), name="assets")

    @app.get("/{full_path:path}", include_in_schema=False)
    def serve_frontend(full_path: str):
        if full_path.startswith("api/"):
            raise HTTPException(status_code=404, detail="Not found")
        file = (DIST / full_path).resolve()
        if file.is_file() and DIST in file.parents:
            return FileResponse(file)
        return FileResponse(DIST / "index.html")
