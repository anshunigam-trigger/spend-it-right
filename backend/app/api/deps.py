from __future__ import annotations

from fastapi import Header, Request

from backend.app.core.auth import ClerkTokenVerifier, VerifiedActor
from backend.app.core.errors import ApiError
from backend.app.services.organization_service import OrganizationService


def get_request_id(request: Request) -> str:
    return getattr(request.state, "request_id", "unknown")


def get_verifier(request: Request) -> ClerkTokenVerifier:
    return request.app.state.token_verifier


def get_org_service(request: Request) -> OrganizationService:
    return request.app.state.org_service


def get_current_actor(
    request: Request,
    authorization: str | None = Header(default=None),
) -> VerifiedActor:
    if not authorization or not authorization.lower().startswith("bearer "):
        raise ApiError(401, "AUTHENTICATION_REQUIRED", "Valid Bearer token is required.")
    token = authorization[7:].strip()
    if not token:
        raise ApiError(401, "AUTHENTICATION_REQUIRED", "Bearer token is empty.")
    return get_verifier(request).verify_bearer_token(token)
