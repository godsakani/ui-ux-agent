from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.config import get_settings
from app.database import connect_db, disconnect_db
from app.routes import auth, chat, files, figma


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Manage app startup and shutdown."""
    await connect_db()
    yield
    await disconnect_db()


app = FastAPI(
    title="UI/UX Design Agent",
    description="AI-powered UI/UX design assistant",
    version="0.1.0",
    lifespan=lifespan,
)

# CORS — set CORS_ORIGINS in Railway (comma-separated) to include your frontend URL
_settings = get_settings()
_cors_origins = [
    o.strip() for o in _settings.cors_origins.split(",") if o.strip()
]
app.add_middleware(
    CORSMiddleware,
    allow_origins=_cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register routers
app.include_router(auth.router, prefix="/api/auth", tags=["auth"])
app.include_router(chat.router, prefix="/api/chat", tags=["chat"])
app.include_router(files.router, prefix="/api/files", tags=["files"])
app.include_router(figma.router, prefix="/api/figma", tags=["figma"])


@app.get("/api/health")
async def health_check():
    return {"status": "ok"}
