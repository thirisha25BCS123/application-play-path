from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .config import settings
from .errors import register_error_handlers
from .routers import activities, auth, children, milestones, observations, reports


def create_app() -> FastAPI:
    app = FastAPI(
        title=settings.app_name,
        version=settings.app_version,
        description="Modular REST API for PlayPath (ages 0–5 developmental milestones).",
    )

    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origins,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    register_error_handlers(app)

    @app.get("/health", tags=["Health"])
    async def health_check() -> dict:
        return {
            "status": "ok",
            "service": settings.app_name,
            "version": settings.app_version,
            "supabase_configured": settings.supabase_configured,
        }

    app.include_router(auth.router)
    app.include_router(children.router)
    app.include_router(milestones.router)
    app.include_router(observations.router)
    app.include_router(activities.router)
    app.include_router(reports.router)

    return app


app = create_app()
