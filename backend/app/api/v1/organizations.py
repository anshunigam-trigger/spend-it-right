from __future__ import annotations

from fastapi import APIRouter, Depends, Request, Response, status

from backend.app.api.deps import get_current_actor, get_org_service, get_request_id
from backend.app.core.auth import VerifiedActor
from backend.app.schemas.organization import (
    AcceptInvitationRequest,
    AuditEventRecord,
    CreateInvitationRequest,
    CreateInvitationResponse,
    CreateOrganizationRequest,
    InvitationRecord,
    MemberRecord,
    OrganizationSummary,
    UpdateMemberRoleRequest,
)
from backend.app.services.organization_service import OrganizationService

router = APIRouter(tags=["organizations"])


@router.get("/organizations", response_model=list[OrganizationSummary])
def list_organizations(
    request: Request,
    actor: VerifiedActor = Depends(get_current_actor),
    service: OrganizationService = Depends(get_org_service),
) -> list[OrganizationSummary]:
    service.bootstrap_clerk_org_if_absent(actor, get_request_id(request))
    return service.list_organizations(actor)


@router.post("/organizations", response_model=OrganizationSummary, status_code=status.HTTP_201_CREATED)
def create_organization(
    payload: CreateOrganizationRequest,
    request: Request,
    actor: VerifiedActor = Depends(get_current_actor),
    service: OrganizationService = Depends(get_org_service),
) -> OrganizationSummary:
    return service.create_organization(actor, payload.name, payload.slug, get_request_id(request))


@router.get("/organizations/{org_id}/members", response_model=list[MemberRecord])
def list_members(
    org_id: str,
    request: Request,
    actor: VerifiedActor = Depends(get_current_actor),
    service: OrganizationService = Depends(get_org_service),
) -> list[MemberRecord]:
    return service.list_members(actor, org_id, get_request_id(request))


@router.patch("/organizations/{org_id}/members/{member_user_id}/role", response_model=MemberRecord)
def update_member_role(
    org_id: str,
    member_user_id: str,
    payload: UpdateMemberRoleRequest,
    request: Request,
    actor: VerifiedActor = Depends(get_current_actor),
    service: OrganizationService = Depends(get_org_service),
) -> MemberRecord:
    return service.update_member_role(actor, org_id, member_user_id, payload.role, get_request_id(request))


@router.delete("/organizations/{org_id}/members/{member_user_id}", status_code=status.HTTP_204_NO_CONTENT)
def remove_member(
    org_id: str,
    member_user_id: str,
    request: Request,
    actor: VerifiedActor = Depends(get_current_actor),
    service: OrganizationService = Depends(get_org_service),
) -> Response:
    service.remove_member(actor, org_id, member_user_id, get_request_id(request))
    return Response(status_code=status.HTTP_204_NO_CONTENT)


@router.post(
    "/organizations/{org_id}/invitations",
    response_model=CreateInvitationResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_invitation(
    org_id: str,
    payload: CreateInvitationRequest,
    request: Request,
    actor: VerifiedActor = Depends(get_current_actor),
    service: OrganizationService = Depends(get_org_service),
) -> CreateInvitationResponse:
    return service.create_invitation(
        actor,
        org_id,
        payload.email,
        payload.role,
        payload.expires_in_days,
        get_request_id(request),
    )


@router.get("/organizations/{org_id}/invitations", response_model=list[InvitationRecord])
def list_invitations(
    org_id: str,
    request: Request,
    actor: VerifiedActor = Depends(get_current_actor),
    service: OrganizationService = Depends(get_org_service),
) -> list[InvitationRecord]:
    return service.list_invitations(actor, org_id, get_request_id(request))


@router.post("/organizations/{org_id}/invitations/{invite_id}/revoke", response_model=InvitationRecord)
def revoke_invitation(
    org_id: str,
    invite_id: str,
    request: Request,
    actor: VerifiedActor = Depends(get_current_actor),
    service: OrganizationService = Depends(get_org_service),
) -> InvitationRecord:
    return service.revoke_invitation(actor, org_id, invite_id, get_request_id(request))


@router.post("/invitations/accept", response_model=OrganizationSummary)
def accept_invitation(
    payload: AcceptInvitationRequest,
    request: Request,
    actor: VerifiedActor = Depends(get_current_actor),
    service: OrganizationService = Depends(get_org_service),
) -> OrganizationSummary:
    return service.accept_invitation(actor, payload.token, get_request_id(request))


@router.get("/organizations/{org_id}/audit-events", response_model=list[AuditEventRecord])
def list_audit_events(
    org_id: str,
    request: Request,
    actor: VerifiedActor = Depends(get_current_actor),
    service: OrganizationService = Depends(get_org_service),
) -> list[AuditEventRecord]:
    return service.list_audit_events(actor, org_id, get_request_id(request))
