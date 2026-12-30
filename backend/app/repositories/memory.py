from __future__ import annotations

from dataclasses import dataclass, field
from datetime import datetime
from threading import RLock


@dataclass
class OrganizationEntity:
    id: str
    name: str
    slug: str
    created_at: datetime
    dual_control_enabled: bool = True


@dataclass
class MembershipEntity:
    organization_id: str
    user_id: str
    email: str | None
    role: str
    joined_at: datetime


@dataclass
class InvitationEntity:
    id: str
    organization_id: str
    email: str
    role: str
    token_hash: str
    status: str
    invited_by_user_id: str
    created_at: datetime
    expires_at: datetime
    accepted_by_user_id: str | None = None
    accepted_at: datetime | None = None


@dataclass
class AuditEventEntity:
    event_id: str
    occurred_at: datetime
    organization_id: str | None
    actor_user_id: str
    actor_role: str | None
    request_id: str
    action: str
    resource_type: str
    resource_id: str
    outcome: str
    metadata: dict = field(default_factory=dict)


class InMemoryOrganizationStore:
    """Thread-safe Step 2 store; replaced by SQLAlchemy PostgreSQL repositories in Steps 4-5."""

    def __init__(self) -> None:
        self.lock = RLock()
        self.organizations: dict[str, OrganizationEntity] = {}
        self.memberships: dict[tuple[str, str], MembershipEntity] = {}
        self.invitations: dict[str, InvitationEntity] = {}
        self.invitation_by_hash: dict[str, str] = {}
        self.audit_events: list[AuditEventEntity] = []
