from __future__ import annotations

from functools import lru_cache
from typing import Literal

from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=(".env", ".env.local"),
        env_file_encoding="utf-8",
        extra="ignore",
    )

    app_name: str = "Spend It Right API"
    app_env: Literal["development", "test", "production"] = Field(default="development", alias="APP_ENV")

    clerk_jwks_url: str = Field(default="", alias="CLERK_JWKS_URL")
    clerk_issuer: str = Field(default="", alias="CLERK_ISSUER")
    clerk_audience: str = Field(default="", alias="CLERK_AUDIENCE")
    clerk_authorized_parties_raw: str = Field(default="http://localhost:3000", alias="CLERK_AUTHORIZED_PARTIES")
    cors_origins_raw: str = Field(default="http://localhost:3000,http://127.0.0.1:3000", alias="CORS_ORIGINS")
    allow_insecure_dev_auth: bool = Field(default=False, alias="ALLOW_INSECURE_DEV_AUTH")
    strict_dual_control_approval: bool = True

    @property
    def resolved_jwks_url(self) -> str:
        if self.clerk_jwks_url.strip():
            return self.clerk_jwks_url.strip()
        issuer = self.clerk_issuer.strip().rstrip("/")
        return f"{issuer}/.well-known/jwks.json" if issuer else ""

    @property
    def is_clerk_configured(self) -> bool:
        return bool(self.clerk_issuer.strip() and self.resolved_jwks_url)

    @property
    def clerk_authorized_parties(self) -> list[str]:
        return [item.strip() for item in self.clerk_authorized_parties_raw.split(",") if item.strip()]

    @property
    def cors_origins(self) -> list[str]:
        return [item.strip() for item in self.cors_origins_raw.split(",") if item.strip()]

    def validate_startup(self) -> None:
        if self.app_env == "production":
            if self.allow_insecure_dev_auth:
                raise RuntimeError("ALLOW_INSECURE_DEV_AUTH must never be enabled in production.")
            if not self.is_clerk_configured:
                raise RuntimeError("Clerk authentication (CLERK_ISSUER / CLERK_JWKS_URL) must be configured in production.")


@lru_cache
def get_settings() -> Settings:
    return Settings()
