# ADR 0001: local JSON store for the first runnable workspace

- Status: accepted for local development only
- Context: the initial workspace had no application, package setup, database, or identity service. The first vertical slices needed to run without external services.
- Decision: persist campaign drafts and imported, pseudonymized post records under a configurable local directory ignored by Git.
- Consequences: setup is immediate and data persists across local restarts. There is no safe multi-process transaction, authentication, role enforcement, tenant isolation, production backup, or suitable shared deployment. PostgreSQL plus migrations and a real identity boundary are required before production use.
