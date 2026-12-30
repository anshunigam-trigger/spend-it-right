from __future__ import annotations

import uuid
from contextlib import asynccontextmanager
from typing import Callable

from fastapi import FastAPI, Request, Response
from fastapi.middleware.cors import CORSMiddleware

from backend.app.api.v1.router import api_router
from backend.app.core.auth import ClerkTokenVerifier
from backend.app.core.config import Settings, get_settings
from backend.app.core.errors import register_exception_handlers
from backend.app.services.organization_service import OrganizationService


def create_app(
    settings: Settings | None = None,
    signing_key_resolver: Callable[[str], object] | None = None,
) -> FastAPI:
    cfg = settings or get_settings()

    @asynccontextmanager
    async def lifespan(_app: FastAPI):
        cfg.validate_startup()
        yield

    app = FastAPI(title=cfg.app_name, version="0.1.0", lifespan=lifespan)
    app.state.settings = cfg
    app.state.token_verifier = ClerkTokenVerifier(cfg, signing_key_resolver=signing_key_resolver)
    app.state.org_service = OrganizationService(dual_control_default=cfg.strict_dual_control_approval)

    app.add_middleware(
        CORSMiddleware,
        allow_origins=cfg.cors_origins,
        allow_credentials=True,
        allow_methods=["GET", "POST", "PATCH", "DELETE", "OPTIONS"],
        allow_headers=["Authorization", "Content-Type", "X-Organization-Id", "X-Request-ID"],
    )

    @app.middleware("http")
    async def attach_request_id(request: Request, call_next) -> Response:
        request_id = request.headers.get("X-Request-ID") or str(uuid.uuid4())
        request.state.request_id = request_id
        response = await call_next(request)
        response.headers["X-Request-ID"] = request_id
        return response

    register_exception_handlers(app)
    app.include_router(api_router)

    @app.get("/healthz", tags=["ops"])
    def healthz() -> dict[str, str]:
        return {"status": "ok", "service": "spend-it-right-api"}

    return app


app = create_app()
