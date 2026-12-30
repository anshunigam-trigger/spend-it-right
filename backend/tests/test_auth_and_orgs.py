from __future__ import annotations

from datetime import datetime, timedelta, timezone

import jwt
import pytest
from cryptography.hazmat.primitives.asymmetric import rsa
from fastapi.testclient import TestClient

from backend.app.core.config import Settings
from backend.app.main import create_app
from backend.app.services.organization_service import can_approve_plan


def _make_rsa_keypair():
    private_key = rsa.generate_private_key(public_exponent=65537, key_size=2048)
    return private_key, private_key.public_key()


def _sign_token(
    private_key,
    *,
    sub: str,
    issuer: str = "https://clerk.example.test",
    azp: str = "http://localhost:3000",
    email: str | None = None,
    org_id: str | None = None,
    org_role: str | None = None,
    compact_org: dict | None = None,
    exp_delta_minutes: int = 15,
) -> str:
    now = datetime.now(timezone.utc)
    payload = {
        "sub": sub,
        "iss": issuer,
        "azp": azp,
        "iat": int(now.timestamp()),
        "nbf": int((now - timedelta(seconds=5)).timestamp()),
        "exp": int((now + timedelta(minutes=exp_delta_minutes)).timestamp()),
    }
    if email:
        payload["email"] = email
    if org_id:
        payload["org_id"] = org_id
    if org_role:
        payload["org_role"] = org_role
    if compact_org:
        payload["o"] = compact_org
    return jwt.encode(payload, private_key, algorithm="RS256")


@pytest.fixture()
def auth_env():
    private_key, public_key = _make_rsa_keypair()
    settings = Settings(
        APP_ENV="test",
        CLERK_ISSUER="https://clerk.example.test",
        CLERK_JWKS_URL="https://clerk.example.test/.well-known/jwks.json",
        CLERK_AUTHORIZED_PARTIES="http://localhost:3000",
    )
    app = create_app(settings=settings, signing_key_resolver=lambda _token: public_key)
    client = TestClient(app)
    return client, private_key, app


def test_healthz_is_public_and_protected_routes_require_bearer_jwt(auth_env):
    client, _key, _app = auth_env
    assert client.get("/healthz").status_code == 200
    assert client.get("/api/v1/auth/status").json()["auth_provider"] == "clerk"

    # Unauthenticated and forged header-only attempts must fail with 401.
    assert client.get("/api/v1/me").status_code == 401
    assert client.get("/api/v1/me", headers={"X-User-Id": "user_forged", "X-Organization-Id": "org_forged"}).status_code == 401
    assert client.get("/api/v1/organizations", headers={"Authorization": "Bearer not-a-jwt"}).status_code == 401


def test_invalid_expired_wrong_issuer_and_azp_tokens_are_rejected(auth_env):
    client, private_key, _app = auth_env
    other_private_key, _ = _make_rsa_keypair()

    expired = _sign_token(private_key, sub="user_1", exp_delta_minutes=-5)
    wrong_sig = _sign_token(other_private_key, sub="user_1")
    wrong_iss = _sign_token(private_key, sub="user_1", issuer="https://evil.example")
    wrong_azp = _sign_token(private_key, sub="user_1", azp="https://attacker.example")

    for tok in (expired, wrong_sig, wrong_iss, wrong_azp):
        assert client.get("/api/v1/me", headers={"Authorization": f"Bearer {tok}"}).status_code == 401


def test_production_startup_fails_closed_without_clerk_config():
    prod_missing = Settings(APP_ENV="production", CLERK_ISSUER="", CLERK_JWKS_URL="")
    with pytest.raises(RuntimeError, match="Clerk authentication"):
        prod_missing.validate_startup()

    prod_insecure = Settings(
        APP_ENV="production",
        CLERK_ISSUER="https://clerk.example.test",
        ALLOW_INSECURE_DEV_AUTH=True,
    )
    with pytest.raises(RuntimeError, match="ALLOW_INSECURE_DEV_AUTH"):
        prod_insecure.validate_startup()

    unconfigured_app = create_app(settings=Settings(APP_ENV="development", CLERK_ISSUER="", CLERK_JWKS_URL=""))
    client = TestClient(unconfigured_app)
    res = client.get("/api/v1/me", headers={"Authorization": "Bearer any.token.value"})
    assert res.status_code == 503
    assert res.json()["code"] == "AUTH_NOT_CONFIGURED"


def test_clerk_compact_org_bootstrap_and_multi_org_isolation(auth_env):
    client, private_key, _app = auth_env
    tok_a = _sign_token(
        private_key,
        sub="user_alice",
        email="alice@brand.in",
        compact_org={"id": "org_clerk_1", "rol": "org:admin", "slg": "acme-brand"},
    )
    me_a = client.get("/api/v1/me", headers={"Authorization": f"Bearer {tok_a}"})
    assert me_a.status_code == 200
    body = me_a.json()
    assert body["user_id"] == "user_alice"
    assert body["active_organization_id"] == "org_clerk_1"
    assert body["active_role"] == "owner"
    assert body["dual_control_enabled"] is True

    # Create a second org directly; Alice owns both.
    second = client.post(
        "/api/v1/organizations",
        json={"name": "Second Brand Org"},
        headers={"Authorization": f"Bearer {tok_a}"},
    )
    assert second.status_code == 201
    second_org_id = second.json()["id"]

    orgs_res = client.get("/api/v1/organizations", headers={"Authorization": f"Bearer {tok_a}"})
    assert len(orgs_res.json()) == 2

    # Bob is NOT a member of either org -> cross-tenant read/write must fail 403.
    tok_b = _sign_token(private_key, sub="user_bob", email="bob@other.in")
    assert client.get(f"/api/v1/organizations/{second_org_id}/members", headers={"Authorization": f"Bearer {tok_b}"}).status_code == 403
    assert (
        client.post(
            f"/api/v1/organizations/{second_org_id}/invitations",
            json={"email": "x@y.com", "role": "viewer"},
            headers={"Authorization": f"Bearer {tok_b}"},
        ).status_code
        == 403
    )
    assert (
        client.get(
            "/api/v1/me",
            headers={"Authorization": f"Bearer {tok_b}", "X-Organization-Id": second_org_id},
        ).status_code
        == 403
    )


def test_invitations_rbac_last_owner_invariant_and_audit_logging(auth_env):
    client, private_key, _app = auth_env
    tok_owner = _sign_token(private_key, sub="user_owner", email="owner@brand.in")
    org_res = client.post("/api/v1/organizations", json={"name": "Studio Alpha"}, headers={"Authorization": f"Bearer {tok_owner}"})
    org_id = org_res.json()["id"]

    # Last owner cannot demote or remove self.
    assert (
        client.patch(
            f"/api/v1/organizations/{org_id}/members/user_owner/role",
            json={"role": "admin"},
            headers={"Authorization": f"Bearer {tok_owner}"},
        ).status_code
        == 409
    )
    assert (
        client.delete(
            f"/api/v1/organizations/{org_id}/members/user_owner",
            headers={"Authorization": f"Bearer {tok_owner}"},
        ).status_code
        == 409
    )

    # Owner invites Manager and Viewer.
    inv_mgr = client.post(
        f"/api/v1/organizations/{org_id}/invitations",
        json={"email": "mgr@brand.in", "role": "manager"},
        headers={"Authorization": f"Bearer {tok_owner}"},
    )
    assert inv_mgr.status_code == 201
    mgr_token = inv_mgr.json()["invite_token"]

    inv_revoked = client.post(
        f"/api/v1/organizations/{org_id}/invitations",
        json={"email": "temp@brand.in", "role": "viewer"},
        headers={"Authorization": f"Bearer {tok_owner}"},
    )
    revoked_id = inv_revoked.json()["invitation"]["id"]
    revoked_token = inv_revoked.json()["invite_token"]
    assert (
        client.post(
            f"/api/v1/organizations/{org_id}/invitations/{revoked_id}/revoke",
            headers={"Authorization": f"Bearer {tok_owner}"},
        ).status_code
        == 200
    )

    # Revoked token cannot be accepted; mismatched email cannot accept manager invite.
    tok_wrong_email = _sign_token(private_key, sub="user_mgr", email="intruder@brand.in")
    assert client.post("/api/v1/invitations/accept", json={"token": mgr_token}, headers={"Authorization": f"Bearer {tok_wrong_email}"}).status_code == 403

    tok_mgr = _sign_token(private_key, sub="user_mgr", email="mgr@brand.in")
    assert client.post("/api/v1/invitations/accept", json={"token": revoked_token}, headers={"Authorization": f"Bearer {tok_mgr}"}).status_code == 409
    accepted = client.post("/api/v1/invitations/accept", json={"token": mgr_token}, headers={"Authorization": f"Bearer {tok_mgr}"})
    assert accepted.status_code == 200
    assert accepted.json()["role"] == "manager"

    # Single-use invite cannot be replayed.
    assert client.post("/api/v1/invitations/accept", json={"token": mgr_token}, headers={"Authorization": f"Bearer {tok_mgr}"}).status_code == 409

    # Manager cannot invite members, manage roles, or read org-wide audit logs.
    assert (
        client.post(
            f"/api/v1/organizations/{org_id}/invitations",
            json={"email": "another@brand.in", "role": "viewer"},
            headers={"Authorization": f"Bearer {tok_mgr}"},
        ).status_code
        == 403
    )
    assert client.get(f"/api/v1/organizations/{org_id}/audit-events", headers={"Authorization": f"Bearer {tok_mgr}"}).status_code == 403

    # Owner promotes manager to admin; admin can invite viewer, cannot invite admin or demote owner.
    assert (
        client.patch(
            f"/api/v1/organizations/{org_id}/members/user_mgr/role",
            json={"role": "admin"},
            headers={"Authorization": f"Bearer {tok_owner}"},
        ).status_code
        == 200
    )
    assert (
        client.post(
            f"/api/v1/organizations/{org_id}/invitations",
            json={"email": "newadmin@brand.in", "role": "admin"},
            headers={"Authorization": f"Bearer {tok_mgr}"},
        ).status_code
        == 403
    )
    assert (
        client.post(
            f"/api/v1/organizations/{org_id}/invitations",
            json={"email": "viewer@brand.in", "role": "viewer"},
            headers={"Authorization": f"Bearer {tok_mgr}"},
        ).status_code
        == 201
    )

    # Audit events exist and never expose raw invite tokens.
    audits = client.get(f"/api/v1/organizations/{org_id}/audit-events", headers={"Authorization": f"Bearer {tok_owner}"})
    assert audits.status_code == 200
    serialized = audits.text
    assert mgr_token not in serialized
    assert revoked_token not in serialized


def test_strict_dual_control_approval_policy():
    assert can_approve_plan("manager", "user_1", "user_1", dual_control_enabled=True)[0] is False
    assert can_approve_plan("owner", "user_1", "user_1", dual_control_enabled=True)[0] is False
    assert can_approve_plan("manager", "user_2", "user_1", dual_control_enabled=True)[0] is True
    assert can_approve_plan("admin", "user_2", "user_1", dual_control_enabled=True)[0] is True
    assert can_approve_plan("viewer", "user_3", "user_1", dual_control_enabled=True)[0] is False
