from __future__ import annotations

from datetime import datetime
from typing import Any, Literal

from pydantic import BaseModel, Field

Role = Literal["owner", "admin", "manager", "viewer"]
InvitationStatus = Literal["pending", "accepted", "revoked", "expired"]


class OrganizationSummary(BaseModel):
    id: str
    name: str
    slug: str
    role: Role
    dual_control_enabled: bool = True
    created_at: datetime


class CreateOrganizationRequest(BaseModel):
    name: str = Field(min_length=2, max_length=120)
    slug: str | None = Field(default=None, min_length=2, max_length=80)


class MemberRecord(BaseModel):
    organization_id: str
    user_id: str
    email: str | None = None
    role: Role
    joined_at: datetime


class UpdateMemberRoleRequest(BaseModel):
    role: Role


class CreateInvitationRequest(BaseModel):
    email: str = Field(min_length=5, max_length=254)
    role: Literal["admin", "manager", "viewer"]
    expires_in_days: int = Field(default=7, ge=1, le=30)


class InvitationRecord(BaseModel):
    id: str
    organization_id: str
    email: str
    role: Literal["admin", "manager", "viewer"]
    status: InvitationStatus
    invited_by_user_id: str
    created_at: datetime
    expires_at: datetime
    accepted_by_user_id: str | None = None
    accepted_at: datetime | None = None


class CreateInvitationResponse(BaseModel):
    invitation: InvitationRecord
    invite_token: str


class AcceptInvitationRequest(BaseModel):
    token: str = Field(min_length=16, max_length=256)


class AuditEventRecord(BaseModel):
    event_id: str
    occurred_at: datetime
    organization_id: str | None
    actor_user_id: str
    actor_role: str | None
    request_id: str
    action: str
    resource_type: str
    resource_id: str
    outcome: Literal["success", "denied", "failure"]
    metadata: dict[str, Any] = Field(default_factory=dict)


class ActorContextResponse(BaseModel):
    user_id: str
    email: str | None = None
    auth_mode: str
    active_organization_id: str | None = None
    active_role: Role | None = None
    dual_control_enabled: bool = True
    permissions: list[str] = Field(default_factory=list)
    organizations: list[OrganizationSummary] = Field(default_factory=list)
