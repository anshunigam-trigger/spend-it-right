from __future__ import annotations

from fastapi import APIRouter, Depends, Header, Request

from backend.app.api.deps import get_current_actor, get_org_service, get_request_id
from backend.app.core.auth import VerifiedActor
from backend.app.schemas.organization import ActorContextResponse
from backend.app.services.organization_service import OrganizationService

router = APIRouter(tags=["auth"])


@router.get("/auth/status")
def auth_status(request: Request) -> dict[str, object]:
    settings = request.app.state.settings
    return {
        "auth_provider": "clerk",
        "configured": settings.is_clerk_configured,
        "app_env": settings.app_env,
        "dual_control_approval": settings.strict_dual_control_approval,
    }


@router.get("/me", response_model=ActorContextResponse)
def get_me(
    request: Request,
    actor: VerifiedActor = Depends(get_current_actor),
    x_organization_id: str | None = Header(default=None, alias="X-Organization-Id"),
    service: OrganizationService = Depends(get_org_service),
) -> ActorContextResponse:
    return service.get_actor_context(actor, x_organization_id, get_request_id(request))
