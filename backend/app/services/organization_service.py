from __future__ import annotations

import hashlib
import re
import secrets
import uuid
from datetime import datetime, timedelta, timezone

from backend.app.core.auth import VerifiedActor
from backend.app.core.errors import ApiError
from backend.app.repositories.memory import (
    AuditEventEntity,
    InMemoryOrganizationStore,
    InvitationEntity,
    MembershipEntity,
    OrganizationEntity,
)
from backend.app.schemas.organization import (
    ActorContextResponse,
    AuditEventRecord,
    CreateInvitationResponse,
    InvitationRecord,
    MemberRecord,
    OrganizationSummary,
    Role,
)

ROLE_PERMISSIONS: dict[str, list[str]] = {
    "owner": [
        "campaigns.read",
        "campaigns.write",
        "plans.generate",
        "plans.submit",
        "plans.approve_peer",
        "datasets.register",
        "datasets.approve",
        "datasets.import",
        "datasets.delete",
        "models.train",
        "models.promote",
        "reports.export",
        "org.manage_members",
        "org.manage_admins",
        "org.manage_settings",
        "org.delete",
        "audit.read",
    ],
    "admin": [
        "campaigns.read",
        "campaigns.write",
        "plans.generate",
        "plans.submit",
        "plans.approve_peer",
        "datasets.register",
        "datasets.approve",
        "datasets.import",
        "datasets.delete",
        "models.train",
        "models.promote",
        "reports.export",
        "org.manage_members",
        "org.manage_settings",
        "audit.read",
    ],
    "manager": [
        "campaigns.read",
        "campaigns.write",
        "plans.generate",
        "plans.submit",
        "plans.approve_peer",
        "reports.export",
        "audit.read_campaign",
    ],
    "viewer": [
        "campaigns.read",
        "reports.export_permitted",
    ],
}


def can_approve_plan(
    role: Role,
    actor_user_id: str,
    submitted_by_user_id: str,
    dual_control_enabled: bool = True,
) -> tuple[bool, str]:
    if role not in {"owner", "admin", "manager"}:
        return False, "Viewers cannot approve campaign plans."
    if dual_control_enabled and actor_user_id == submitted_by_user_id:
        return False, "Dual-control policy blocks approving a plan version you submitted yourself."
    return True, "Eligible to approve plan version."


def _utc_now() -> datetime:
    return datetime.now(timezone.utc)


def _slugify(value: str) -> str:
    slug = re.sub(r"[^a-z0-9]+", "-", value.lower()).strip("-")
    return slug[:64] or f"org-{uuid.uuid4().hex[:8]}"


def _hash_token(raw_token: str) -> str:
    return hashlib.sha256(raw_token.encode("utf-8")).hexdigest()


class OrganizationService:
    def __init__(self, store: InMemoryOrganizationStore | None = None, dual_control_default: bool = True) -> None:
        self.store = store or InMemoryOrganizationStore()
        self.dual_control_default = dual_control_default

    def _record_audit(
        self,
        *,
        organization_id: str | None,
        actor_user_id: str,
        actor_role: str | None,
        request_id: str,
        action: str,
        resource_type: str,
        resource_id: str,
        outcome: str,
        metadata: dict | None = None,
    ) -> None:
        self.store.audit_events.append(
            AuditEventEntity(
                event_id=str(uuid.uuid4()),
                occurred_at=_utc_now(),
                organization_id=organization_id,
                actor_user_id=actor_user_id,
                actor_role=actor_role,
                request_id=request_id,
                action=action,
                resource_type=resource_type,
                resource_id=resource_id,
                outcome=outcome,
                metadata=metadata or {},
            )
        )

    def _require_membership(self, org_id: str, user_id: str, request_id: str, action: str) -> MembershipEntity:
        if org_id not in self.store.organizations:
            self._record_audit(
                organization_id=org_id,
                actor_user_id=user_id,
                actor_role=None,
                request_id=request_id,
                action=action,
                resource_type="organization",
                resource_id=org_id,
                outcome="denied",
                metadata={"reason": "organization_not_found_or_no_access"},
            )
            raise ApiError(403, "FORBIDDEN", "You do not have access to this organization.")
        membership = self.store.memberships.get((org_id, user_id))
        if membership is None:
            self._record_audit(
                organization_id=org_id,
                actor_user_id=user_id,
                actor_role=None,
                request_id=request_id,
                action=action,
                resource_type="organization",
                resource_id=org_id,
                outcome="denied",
                metadata={"reason": "not_a_member"},
            )
            raise ApiError(403, "FORBIDDEN", "You do not have access to this organization.")
        return membership

    def bootstrap_clerk_org_if_absent(self, actor: VerifiedActor, request_id: str) -> None:
        if not actor.token_org_id or not actor.token_org_role:
            return
        with self.store.lock:
            if actor.token_org_id in self.store.organizations:
                return
            now = _utc_now()
            # Clerk's default creator role is org:admin; first verified member bootstraps org ownership.
            initial_role: str = "owner" if actor.token_org_role in {"owner", "admin"} else actor.token_org_role
            slug = _slugify(actor.token_org_slug or actor.token_org_id)
            org = OrganizationEntity(
                id=actor.token_org_id,
                name=actor.token_org_slug or f"Organization {actor.token_org_id[:12]}",
                slug=slug,
                created_at=now,
                dual_control_enabled=self.dual_control_default,
            )
            self.store.organizations[org.id] = org
            self.store.memberships[(org.id, actor.user_id)] = MembershipEntity(
                organization_id=org.id,
                user_id=actor.user_id,
                email=actor.email,
                role=initial_role,
                joined_at=now,
            )
            self._record_audit(
                organization_id=org.id,
                actor_user_id=actor.user_id,
                actor_role=initial_role,
                request_id=request_id,
                action="organization.bootstrapped_from_clerk",
                resource_type="organization",
                resource_id=org.id,
                outcome="success",
            )

    def get_actor_context(self, actor: VerifiedActor, requested_org_id: str | None, request_id: str) -> ActorContextResponse:
        self.bootstrap_clerk_org_if_absent(actor, request_id)
        with self.store.lock:
            orgs = self.list_organizations(actor)
            active_org_id = requested_org_id or actor.token_org_id
            active_membership: MembershipEntity | None = None
            if active_org_id:
                active_membership = self._require_membership(active_org_id, actor.user_id, request_id, "actor.context")
            elif len(orgs) == 1:
                active_org_id = orgs[0].id
                active_membership = self.store.memberships.get((active_org_id, actor.user_id))

            active_role = active_membership.role if active_membership else None
            dual_control = (
                self.store.organizations[active_org_id].dual_control_enabled
                if active_org_id and active_org_id in self.store.organizations
                else self.dual_control_default
            )
            permissions = ROLE_PERMISSIONS.get(active_role, []) if active_role else []
            return ActorContextResponse(
                user_id=actor.user_id,
                email=actor.email,
                auth_mode=actor.auth_mode,
                active_organization_id=active_org_id if active_membership else None,
                active_role=active_role,
                dual_control_enabled=dual_control,
                permissions=permissions,
                organizations=orgs,
            )

    def list_organizations(self, actor: VerifiedActor) -> list[OrganizationSummary]:
        with self.store.lock:
            result: list[OrganizationSummary] = []
            for (org_id, user_id), membership in self.store.memberships.items():
                if user_id != actor.user_id:
                    continue
                org = self.store.organizations.get(org_id)
                if org is None:
                    continue
                result.append(
                    OrganizationSummary(
                        id=org.id,
                        name=org.name,
                        slug=org.slug,
                        role=membership.role,
                        dual_control_enabled=org.dual_control_enabled,
                        created_at=org.created_at,
                    )
                )
            return sorted(result, key=lambda item: item.created_at)

    def create_organization(self, actor: VerifiedActor, name: str, slug: str | None, request_id: str) -> OrganizationSummary:
        clean_name = name.strip()
        if len(clean_name) < 2:
            raise ApiError(400, "INVALID_ORG_NAME", "Organization name must contain at least 2 characters.")
        with self.store.lock:
            now = _utc_now()
            org_id = f"org_{uuid.uuid4().hex[:16]}"
            desired_slug = _slugify(slug or clean_name)
            if any(existing.slug == desired_slug for existing in self.store.organizations.values()):
                desired_slug = f"{desired_slug}-{uuid.uuid4().hex[:4]}"
            org = OrganizationEntity(
                id=org_id,
                name=clean_name,
                slug=desired_slug,
                created_at=now,
                dual_control_enabled=self.dual_control_default,
            )
            self.store.organizations[org.id] = org
            self.store.memberships[(org.id, actor.user_id)] = MembershipEntity(
                organization_id=org.id,
                user_id=actor.user_id,
                email=actor.email,
                role="owner",
                joined_at=now,
            )
            self._record_audit(
                organization_id=org.id,
                actor_user_id=actor.user_id,
                actor_role="owner",
                request_id=request_id,
                action="organization.created",
                resource_type="organization",
                resource_id=org.id,
                outcome="success",
                metadata={"name": org.name, "slug": org.slug},
            )
            return OrganizationSummary(
                id=org.id,
                name=org.name,
                slug=org.slug,
                role="owner",
                dual_control_enabled=org.dual_control_enabled,
                created_at=org.created_at,
            )

    def list_members(self, actor: VerifiedActor, org_id: str, request_id: str) -> list[MemberRecord]:
        self.bootstrap_clerk_org_if_absent(actor, request_id)
        with self.store.lock:
            self._require_membership(org_id, actor.user_id, request_id, "member.list")
            members = [
                MemberRecord(
                    organization_id=m.organization_id,
                    user_id=m.user_id,
                    email=m.email,
                    role=m.role,
                    joined_at=m.joined_at,
                )
                for (m_org_id, _), m in self.store.memberships.items()
                if m_org_id == org_id
            ]
            return sorted(members, key=lambda item: item.joined_at)

    def create_invitation(
        self,
        actor: VerifiedActor,
        org_id: str,
        email: str,
        role: str,
        expires_in_days: int,
        request_id: str,
    ) -> CreateInvitationResponse:
        self.bootstrap_clerk_org_if_absent(actor, request_id)
        normalized_email = email.strip().lower()
        if "@" not in normalized_email or "." not in normalized_email.split("@")[-1]:
            raise ApiError(400, "INVALID_EMAIL", "Enter a valid invitee email address.")
        with self.store.lock:
            actor_membership = self._require_membership(org_id, actor.user_id, request_id, "invitation.create")
            if actor_membership.role not in {"owner", "admin"}:
                self._record_audit(
                    organization_id=org_id,
                    actor_user_id=actor.user_id,
                    actor_role=actor_membership.role,
                    request_id=request_id,
                    action="invitation.create",
                    resource_type="invitation",
                    resource_id="new",
                    outcome="denied",
                    metadata={"reason": "insufficient_role"},
                )
                raise ApiError(403, "FORBIDDEN", "Only organization owners and admins can invite members.")
            if role == "admin" and actor_membership.role != "owner":
                raise ApiError(403, "FORBIDDEN", "Only an organization owner can invite an admin.")

            now = _utc_now()
            raw_token = secrets.token_urlsafe(24)
            invite = InvitationEntity(
                id=f"inv_{uuid.uuid4().hex[:16]}",
                organization_id=org_id,
                email=normalized_email,
                role=role,
                token_hash=_hash_token(raw_token),
                status="pending",
                invited_by_user_id=actor.user_id,
                created_at=now,
                expires_at=now + timedelta(days=expires_in_days),
            )
            self.store.invitations[invite.id] = invite
            self.store.invitation_by_hash[invite.token_hash] = invite.id
            self._record_audit(
                organization_id=org_id,
                actor_user_id=actor.user_id,
                actor_role=actor_membership.role,
                request_id=request_id,
                action="invitation.created",
                resource_type="invitation",
                resource_id=invite.id,
                outcome="success",
                metadata={"role": role},
            )
            return CreateInvitationResponse(
                invitation=self._to_invitation_record(invite),
                invite_token=raw_token,
            )

    def list_invitations(self, actor: VerifiedActor, org_id: str, request_id: str) -> list[InvitationRecord]:
        self.bootstrap_clerk_org_if_absent(actor, request_id)
        with self.store.lock:
            actor_membership = self._require_membership(org_id, actor.user_id, request_id, "invitation.list")
            if actor_membership.role not in {"owner", "admin"}:
                raise ApiError(403, "FORBIDDEN", "Only organization owners and admins can view invitations.")
            now = _utc_now()
            records: list[InvitationRecord] = []
            for inv in self.store.invitations.values():
                if inv.organization_id != org_id:
                    continue
                if inv.status == "pending" and now > inv.expires_at:
                    inv.status = "expired"
                records.append(self._to_invitation_record(inv))
            return sorted(records, key=lambda item: item.created_at, reverse=True)

    def revoke_invitation(self, actor: VerifiedActor, org_id: str, invite_id: str, request_id: str) -> InvitationRecord:
        self.bootstrap_clerk_org_if_absent(actor, request_id)
        with self.store.lock:
            actor_membership = self._require_membership(org_id, actor.user_id, request_id, "invitation.revoke")
            if actor_membership.role not in {"owner", "admin"}:
                raise ApiError(403, "FORBIDDEN", "Only organization owners and admins can revoke invitations.")
            invite = self.store.invitations.get(invite_id)
            if invite is None or invite.organization_id != org_id:
                raise ApiError(404, "INVITATION_NOT_FOUND", "Invitation not found.")
            if invite.status != "pending":
                raise ApiError(409, "INVITATION_NOT_PENDING", f"Invitation is already {invite.status}.")
            invite.status = "revoked"
            self._record_audit(
                organization_id=org_id,
                actor_user_id=actor.user_id,
                actor_role=actor_membership.role,
                request_id=request_id,
                action="invitation.revoked",
                resource_type="invitation",
                resource_id=invite.id,
                outcome="success",
            )
            return self._to_invitation_record(invite)

    def accept_invitation(self, actor: VerifiedActor, raw_token: str, request_id: str) -> OrganizationSummary:
        token_hash = _hash_token(raw_token.strip())
        with self.store.lock:
            invite_id = self.store.invitation_by_hash.get(token_hash)
            if not invite_id:
                raise ApiError(404, "INVITATION_NOT_FOUND", "Invitation token is invalid.")
            invite = self.store.invitations[invite_id]
            now = _utc_now()
            if invite.status == "revoked":
                raise ApiError(409, "INVITATION_REVOKED", "This invitation has been revoked.")
            if invite.status == "accepted":
                raise ApiError(409, "INVITATION_ALREADY_ACCEPTED", "This invitation has already been used.")
            if now > invite.expires_at or invite.status == "expired":
                invite.status = "expired"
                raise ApiError(410, "INVITATION_EXPIRED", "This invitation has expired.")
            if actor.email and actor.email.strip().lower() != invite.email:
                raise ApiError(403, "INVITATION_EMAIL_MISMATCH", "Signed-in account email does not match this invitation.")

            org = self.store.organizations.get(invite.organization_id)
            if org is None:
                raise ApiError(404, "ORG_NOT_FOUND", "Target organization does not exist.")

            existing = self.store.memberships.get((org.id, actor.user_id))
            if existing is None:
                self.store.memberships[(org.id, actor.user_id)] = MembershipEntity(
                    organization_id=org.id,
                    user_id=actor.user_id,
                    email=actor.email or invite.email,
                    role=invite.role,
                    joined_at=now,
                )
            invite.status = "accepted"
            invite.accepted_by_user_id = actor.user_id
            invite.accepted_at = now
            self._record_audit(
                organization_id=org.id,
                actor_user_id=actor.user_id,
                actor_role=existing.role if existing else invite.role,
                request_id=request_id,
                action="invitation.accepted",
                resource_type="invitation",
                resource_id=invite.id,
                outcome="success",
                metadata={"assigned_role": existing.role if existing else invite.role},
            )
            return OrganizationSummary(
                id=org.id,
                name=org.name,
                slug=org.slug,
                role=existing.role if existing else invite.role,
                dual_control_enabled=org.dual_control_enabled,
                created_at=org.created_at,
            )

    def update_member_role(
        self,
        actor: VerifiedActor,
        org_id: str,
        member_user_id: str,
        new_role: Role,
        request_id: str,
    ) -> MemberRecord:
        self.bootstrap_clerk_org_if_absent(actor, request_id)
        with self.store.lock:
            actor_membership = self._require_membership(org_id, actor.user_id, request_id, "member.role_update")
            if actor_membership.role not in {"owner", "admin"}:
                raise ApiError(403, "FORBIDDEN", "Only organization owners and admins can change member roles.")
            target = self.store.memberships.get((org_id, member_user_id))
            if target is None:
                raise ApiError(404, "MEMBER_NOT_FOUND", "Organization member not found.")
            if actor_membership.role == "admin":
                if target.role in {"owner", "admin"} or new_role in {"owner", "admin"}:
                    raise ApiError(403, "FORBIDDEN", "Only an organization owner can manage owner or admin roles.")

            if target.role == "owner" and new_role != "owner":
                owner_count = sum(
                    1 for (m_org_id, _), m in self.store.memberships.items() if m_org_id == org_id and m.role == "owner"
                )
                if owner_count <= 1:
                    raise ApiError(409, "LAST_OWNER_PROTECTED", "Cannot demote the last remaining owner of an organization.")

            previous_role = target.role
            target.role = new_role
            self._record_audit(
                organization_id=org_id,
                actor_user_id=actor.user_id,
                actor_role=actor_membership.role,
                request_id=request_id,
                action="member.role_updated",
                resource_type="membership",
                resource_id=f"{org_id}:{member_user_id}",
                outcome="success",
                metadata={"previous_role": previous_role, "new_role": new_role},
            )
            return MemberRecord(
                organization_id=target.organization_id,
                user_id=target.user_id,
                email=target.email,
                role=target.role,
                joined_at=target.joined_at,
            )

    def remove_member(self, actor: VerifiedActor, org_id: str, member_user_id: str, request_id: str) -> None:
        self.bootstrap_clerk_org_if_absent(actor, request_id)
        with self.store.lock:
            actor_membership = self._require_membership(org_id, actor.user_id, request_id, "member.remove")
            if actor_membership.role not in {"owner", "admin"}:
                raise ApiError(403, "FORBIDDEN", "Only organization owners and admins can remove members.")
            target = self.store.memberships.get((org_id, member_user_id))
            if target is None:
                raise ApiError(404, "MEMBER_NOT_FOUND", "Organization member not found.")
            if actor_membership.role == "admin" and target.role in {"owner", "admin"}:
                raise ApiError(403, "FORBIDDEN", "Only an organization owner can remove owners or admins.")
            if target.role == "owner":
                owner_count = sum(
                    1 for (m_org_id, _), m in self.store.memberships.items() if m_org_id == org_id and m.role == "owner"
                )
                if owner_count <= 1:
                    raise ApiError(409, "LAST_OWNER_PROTECTED", "Cannot remove the last remaining owner of an organization.")

            del self.store.memberships[(org_id, member_user_id)]
            self._record_audit(
                organization_id=org_id,
                actor_user_id=actor.user_id,
                actor_role=actor_membership.role,
                request_id=request_id,
                action="member.removed",
                resource_type="membership",
                resource_id=f"{org_id}:{member_user_id}",
                outcome="success",
                metadata={"removed_role": target.role},
            )

    def list_audit_events(self, actor: VerifiedActor, org_id: str, request_id: str) -> list[AuditEventRecord]:
        self.bootstrap_clerk_org_if_absent(actor, request_id)
        with self.store.lock:
            actor_membership = self._require_membership(org_id, actor.user_id, request_id, "audit.read")
            if actor_membership.role not in {"owner", "admin"}:
                raise ApiError(403, "FORBIDDEN", "Only organization owners and admins can inspect organization audit events.")
            return [
                AuditEventRecord(
                    event_id=evt.event_id,
                    occurred_at=evt.occurred_at,
                    organization_id=evt.organization_id,
                    actor_user_id=evt.actor_user_id,
                    actor_role=evt.actor_role,
                    request_id=evt.request_id,
                    action=evt.action,
                    resource_type=evt.resource_type,
                    resource_id=evt.resource_id,
                    outcome=evt.outcome,
                    metadata=evt.metadata,
                )
                for evt in reversed(self.store.audit_events)
                if evt.organization_id == org_id
            ]

    @staticmethod
    def _to_invitation_record(inv: InvitationEntity) -> InvitationRecord:
        return InvitationRecord(
            id=inv.id,
            organization_id=inv.organization_id,
            email=inv.email,
            role=inv.role,
            status=inv.status,
            invited_by_user_id=inv.invited_by_user_id,
            created_at=inv.created_at,
            expires_at=inv.expires_at,
            accepted_by_user_id=inv.accepted_by_user_id,
            accepted_at=inv.accepted_at,
        )
