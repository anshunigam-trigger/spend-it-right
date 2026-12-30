from __future__ import annotations

from dataclasses import dataclass
from typing import Any, Callable

import jwt
from jwt import InvalidTokenError, PyJWKClient

from backend.app.core.config import Settings
from backend.app.core.errors import ApiError

ROLE_MAP: dict[str, str] = {
    "owner": "owner",
    "org:owner": "owner",
    "admin": "admin",
    "org:admin": "admin",
    "manager": "manager",
    "org:manager": "manager",
    "member": "manager",
    "org:member": "manager",
    "viewer": "viewer",
    "org:viewer": "viewer",
    "org:readonly": "viewer",
}


@dataclass(frozen=True)
class VerifiedActor:
    user_id: str
    email: str | None
    token_org_id: str | None
    token_org_role: str | None
    token_org_slug: str | None
    auth_mode: str


def normalize_clerk_role(raw_role: str | None) -> str | None:
    if raw_role is None:
        return None
    normalized = raw_role.strip().lower()
    if not normalized:
        return None
    mapped = ROLE_MAP.get(normalized)
    if mapped is None:
        raise ApiError(403, "UNSUPPORTED_ROLE", f"Unsupported organization role claim: {raw_role}")
    return mapped


class ClerkTokenVerifier:
    def __init__(
        self,
        settings: Settings,
        signing_key_resolver: Callable[[str], Any] | None = None,
    ) -> None:
        self._settings = settings
        self._signing_key_resolver = signing_key_resolver
        self._jwk_client: PyJWKClient | None = None

    def _get_signing_key(self, token: str) -> Any:
        if self._signing_key_resolver is not None:
            return self._signing_key_resolver(token)
        if self._jwk_client is None:
            self._jwk_client = PyJWKClient(self._settings.resolved_jwks_url, cache_keys=True, lifespan=3600)
        return self._jwk_client.get_signing_key_from_jwt(token).key

    def verify_bearer_token(self, token: str) -> VerifiedActor:
        if not self._settings.is_clerk_configured and self._signing_key_resolver is None:
            raise ApiError(
                503,
                "AUTH_NOT_CONFIGURED",
                "Clerk authentication is not configured on the backend.",
            )

        try:
            key = self._get_signing_key(token)
            decode_kwargs: dict[str, Any] = {
                "algorithms": ["RS256"],
                "issuer": self._settings.clerk_issuer,
                "options": {
                    "require": ["sub", "exp", "iat", "iss"],
                    "verify_signature": True,
                    "verify_exp": True,
                    "verify_nbf": True,
                    "verify_iat": True,
                    "verify_aud": bool(self._settings.clerk_audience.strip()),
                },
            }
            if self._settings.clerk_audience.strip():
                decode_kwargs["audience"] = self._settings.clerk_audience.strip()

            claims = jwt.decode(token, key, **decode_kwargs)
        except InvalidTokenError as exc:
            raise ApiError(401, "INVALID_TOKEN", "Authentication token is invalid or expired.") from exc
        except ApiError:
            raise
        except Exception as exc:
            raise ApiError(401, "AUTH_VERIFICATION_FAILED", "Could not verify authentication token.") from exc

        azp = claims.get("azp")
        allowed_azp = self._settings.clerk_authorized_parties
        if azp is not None and allowed_azp and azp not in allowed_azp:
            raise ApiError(401, "INVALID_AUTHORIZED_PARTY", "Token authorized party is not permitted.")

        user_id = claims.get("sub")
        if not isinstance(user_id, str) or not user_id.strip():
            raise ApiError(401, "INVALID_SUBJECT", "Authentication token is missing subject.")

        # Support both Clerk v1 (org_id/org_role/org_slug) and Clerk v2 compact ("o": {"id", "rol", "slg"}) claims.
        compact_org = claims.get("o") if isinstance(claims.get("o"), dict) else {}
        token_org_id = compact_org.get("id") or claims.get("org_id")
        raw_role = compact_org.get("rol") or claims.get("org_role")
        token_org_slug = compact_org.get("slg") or claims.get("org_slug")
        mapped_role = normalize_clerk_role(raw_role) if raw_role else None

        email = claims.get("email") if isinstance(claims.get("email"), str) else None
        return VerifiedActor(
            user_id=user_id.strip(),
            email=email,
            token_org_id=token_org_id.strip() if isinstance(token_org_id, str) and token_org_id.strip() else None,
            token_org_role=mapped_role,
            token_org_slug=token_org_slug.strip() if isinstance(token_org_slug, str) and token_org_slug.strip() else None,
            auth_mode="clerk_jwt",
        )
