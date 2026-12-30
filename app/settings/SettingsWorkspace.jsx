"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { useAuth, useOrganization } from "@clerk/nextjs";
import { apiRequest } from "@/lib/fastapi-client";

function ClerkOrganizationPanel({ apiBaseUrl }) {
  const { isLoaded, isSignedIn, getToken } = useAuth();
  const { organization } = useOrganization();
  const [context, setContext] = useState(null);
  const [members, setMembers] = useState([]);
  const [invitations, setInvitations] = useState([]);
  const [orgName, setOrgName] = useState("");
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState("manager");
  const [acceptToken, setAcceptToken] = useState("");
  const [lastToken, setLastToken] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  const activeOrgId = organization?.id ?? context?.active_organization_id ?? undefined;

  const load = useCallback(async () => {
    if (!isLoaded || !isSignedIn) return;
    setError("");
    try {
      const token = await getToken();
      const me = await apiRequest("/api/v1/me", { token, organizationId: organization?.id });
      setContext(me);
      const targetOrg = organization?.id ?? me.active_organization_id;
      if (targetOrg) {
        const orgMembers = await apiRequest(`/api/v1/organizations/${targetOrg}/members`, { token });
        setMembers(orgMembers);
        if (me.active_role === "owner" || me.active_role === "admin") {
          const orgInvites = await apiRequest(`/api/v1/organizations/${targetOrg}/invitations`, { token });
          setInvitations(orgInvites);
        } else {
          setInvitations([]);
        }
      } else {
        setMembers([]);
        setInvitations([]);
      }
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not load organization context from FastAPI.");
    }
  }, [getToken, isLoaded, isSignedIn, organization?.id]);

  useEffect(() => {
    void load();
  }, [load]);

  async function handleCreateOrg(event) {
    event.preventDefault();
    if (!orgName.trim()) return;
    setBusy(true); setError(""); setNotice("");
    try {
      const token = await getToken();
      const created = await apiRequest("/api/v1/organizations", {
        method: "POST",
        token,
        body: { name: orgName.trim() },
      });
      setOrgName("");
      setNotice(`Organization "${created.name}" created with you as Owner.`);
      await load();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not create organization.");
    } finally {
      setBusy(false);
    }
  }

  async function handleInvite(event) {
    event.preventDefault();
    if (!activeOrgId || !inviteEmail.trim()) return;
    setBusy(true); setError(""); setNotice(""); setLastToken("");
    try {
      const token = await getToken();
      const created = await apiRequest(`/api/v1/organizations/${activeOrgId}/invitations`, {
        method: "POST",
        token,
        body: { email: inviteEmail.trim(), role: inviteRole },
      });
      setInviteEmail("");
      setLastToken(created.invite_token);
      setNotice(`Invitation created for ${created.invitation.email} (${created.invitation.role}).`);
      await load();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not send invitation.");
    } finally {
      setBusy(false);
    }
  }

  async function handleAccept(event) {
    event.preventDefault();
    if (!acceptToken.trim()) return;
    setBusy(true); setError(""); setNotice("");
    try {
      const token = await getToken();
      const joined = await apiRequest("/api/v1/invitations/accept", {
        method: "POST",
        token,
        body: { token: acceptToken.trim() },
      });
      setAcceptToken("");
      setNotice(`Joined organization "${joined.name}" as ${joined.role}.`);
      await load();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not accept invitation.");
    } finally {
      setBusy(false);
    }
  }

  async function handleRoleChange(memberUserId, role) {
    if (!activeOrgId) return;
    setBusy(true); setError(""); setNotice("");
    try {
      const token = await getToken();
      await apiRequest(`/api/v1/organizations/${activeOrgId}/members/${memberUserId}/role`, {
        method: "PATCH",
        token,
        body: { role },
      });
      setNotice(`Updated member role to ${role}.`);
      await load();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not update member role.");
    } finally {
      setBusy(false);
    }
  }

  async function handleRemove(memberUserId) {
    if (!activeOrgId) return;
    setBusy(true); setError(""); setNotice("");
    try {
      const token = await getToken();
      await apiRequest(`/api/v1/organizations/${activeOrgId}/members/${memberUserId}`, {
        method: "DELETE",
        token,
      });
      setNotice("Member removed from organization.");
      await load();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not remove member.");
    } finally {
      setBusy(false);
    }
  }

  if (!isLoaded) {
    return <section className="settings-card"><p className="settings-note">Loading Clerk session…</p></section>;
  }

  if (!isSignedIn) {
    return (
      <section className="settings-card">
        <div className="eyebrow">SIGN IN REQUIRED</div>
        <p className="settings-note">Sign in with Clerk to access organization membership and role controls via FastAPI ({apiBaseUrl}).</p>
        <Link className="text-link" href="/sign-in">Sign in →</Link>
      </section>
    );
  }

  const canManageMembers = context?.active_role === "owner" || context?.active_role === "admin";

  return (
    <>
      {notice && <p className="feedback success" role="status">{notice}</p>}
      {error && <p className="feedback error" role="alert">{error}</p>}

      <section className="settings-card">
        <div className="eyebrow">VERIFIED FASTAPI ACTOR & ORGANIZATION</div>
        <div className="settings-row"><span>User ID</span><b>{context?.user_id ?? "—"}</b></div>
        <div className="settings-row"><span>Active organization</span><b>{activeOrgId ?? "None selected"}</b></div>
        <div className="settings-row"><span>Role</span><b>{context?.active_role ?? "No membership"}</b></div>
        <div className="settings-row"><span>Plan approval policy</span><b>{context?.dual_control_enabled ? "Strict dual-control (no self-approval)" : "Standard"}</b></div>
      </section>

      <section className="settings-card">
        <div className="eyebrow">CREATE OR JOIN ORGANIZATION</div>
        <form onSubmit={handleCreateOrg} style={{ display: "flex", gap: "8px", marginTop: "8px", flexWrap: "wrap" }}>
          <input className="wide-input" style={{ flex: 1, minWidth: "200px" }} placeholder="New organization name" value={orgName} onChange={(e) => setOrgName(e.target.value)} minLength={2} maxLength={120} />
          <button className="button primary" type="submit" disabled={busy || orgName.trim().length < 2}>Create organization</button>
        </form>
        <form onSubmit={handleAccept} style={{ display: "flex", gap: "8px", marginTop: "10px", flexWrap: "wrap" }}>
          <input className="wide-input" style={{ flex: 1, minWidth: "200px" }} placeholder="Paste organization invite token…" value={acceptToken} onChange={(e) => setAcceptToken(e.target.value)} minLength={16} />
          <button className="button secondary" type="submit" disabled={busy || acceptToken.trim().length < 16}>Accept invitation</button>
        </form>
      </section>

      {activeOrgId && (
        <section className="settings-card">
          <div className="eyebrow">MEMBERS & ROLES ({members.length})</div>
          {members.map((member) => (
            <div className="settings-row" key={member.user_id} style={{ alignItems: "center" }}>
              <span>{member.email || member.user_id}</span>
              <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                {canManageMembers ? (
                  <>
                    <select className="wide-input" style={{ width: "auto" }} aria-label={`Role for ${member.user_id}`} value={member.role} disabled={busy} onChange={(e) => void handleRoleChange(member.user_id, e.target.value)}>
                      <option value="owner">owner</option>
                      <option value="admin">admin</option>
                      <option value="manager">manager</option>
                      <option value="viewer">viewer</option>
                    </select>
                    <button type="button" className="button secondary" disabled={busy} onClick={() => void handleRemove(member.user_id)}>Remove</button>
                  </>
                ) : (
                  <b>{member.role}</b>
                )}
              </div>
            </div>
          ))}
          {canManageMembers && (
            <form onSubmit={handleInvite} style={{ display: "flex", gap: "8px", marginTop: "12px", flexWrap: "wrap" }}>
              <input className="wide-input" style={{ flex: 1, minWidth: "200px" }} type="email" placeholder="Invite member email…" value={inviteEmail} onChange={(e) => setInviteEmail(e.target.value)} required />
              <select className="wide-input" style={{ width: "auto" }} value={inviteRole} onChange={(e) => setInviteRole(e.target.value)}>
                <option value="manager">manager</option>
                <option value="viewer">viewer</option>
                {context?.active_role === "owner" && <option value="admin">admin</option>}
              </select>
              <button className="button primary" type="submit" disabled={busy}>Invite member</button>
            </form>
          )}
          {lastToken && (
            <p className="settings-note" role="status">
              One-time invite token (share securely): <code>{lastToken}</code>
            </p>
          )}
          {invitations.length > 0 && (
            <p className="settings-note">
              Invitations: {invitations.map((inv) => `${inv.email} (${inv.role}: ${inv.status})`).join(" · ")}
            </p>
          )}
        </section>
      )}
    </>
  );
}

export default function SettingsWorkspace({
  clerkConfigured,
  apiBaseUrl,
  llmProvider,
  llmConfigured,
}) {
  const [backendStatus, setBackendStatus] = useState(null);

  useEffect(() => {
    let active = true;
    apiRequest("/api/v1/auth/status")
      .then((res) => { if (active) setBackendStatus(res); })
      .catch(() => { if (active) setBackendStatus({ unreachable: true }); });
    return () => { active = false; };
  }, []);

  return (
    <section className="page-wrap settings-page">
      <div className="eyebrow">ADMINISTRATION</div>
      <h1>Settings</h1>
      <p className="subtitle">Current workspace configuration, authentication, and organization access.</p>

      <section className="settings-card">
        <div className="eyebrow">GENERAL</div>
        <div className="settings-row"><span>Frontend</span><b>Next.js App Router (JavaScript)</b></div>
        <div className="settings-row"><span>Backend / API target</span><b>{apiBaseUrl} (FastAPI)</b></div>
        <div className="settings-row">
          <span>FastAPI health</span>
          <b className={backendStatus && !backendStatus.unreachable ? "configured" : "unavailable"}>
            {!backendStatus ? "Checking…" : backendStatus.unreachable ? "Offline / not started" : `Online (${backendStatus.app_env})`}
          </b>
        </div>
        <div className="settings-row"><span>Default currency</span><b>INR (₹)</b></div>
      </section>

      <section className="settings-card">
        <div className="eyebrow">ACCESS AND PERMISSIONS</div>
        <div className="settings-row">
          <span>Clerk authentication</span>
          <b className={clerkConfigured ? "configured" : "unavailable"}>
            {clerkConfigured ? "Configured" : "Not configured"}
          </b>
        </div>
        <div className="settings-row">
          <span>FastAPI JWT verification</span>
          <b className={backendStatus?.configured ? "configured" : "unavailable"}>
            {backendStatus?.configured ? "Clerk JWKS active" : "Not configured"}
          </b>
        </div>
        <div className="settings-row">
          <span>Approval dual-control</span>
          <b className="configured">Strict (submitter cannot self-approve)</b>
        </div>
        {!clerkConfigured && (
          <p className="settings-note">
            Add Clerk credentials in <code>.env.local</code> and start FastAPI (<code>uvicorn backend.app.main:app</code>) to enable multi-tenant login, organization switching, and role enforcement.
          </p>
        )}
      </section>

      {clerkConfigured && <ClerkOrganizationPanel apiBaseUrl={apiBaseUrl} />}

      <section className="settings-card">
        <div className="eyebrow">INTEGRATIONS</div>
        <div className="settings-row"><span>Language model</span><b className={llmConfigured ? "configured" : "unavailable"}>{llmConfigured ? `${llmProvider} configured · server side` : "Not configured · manual brief mode available"}</b></div>
        <div className="settings-row"><span>Authorized data source</span><b className="unavailable">User-imported CSV only</b></div>
        <p className="settings-note">Provider secrets are read from server environment variables and are never shown here. No integration is assumed to work until configured and verified.</p>
        <Link className="text-link" href="/data">Review data source setup →</Link>
      </section>

      <section className="settings-card">
        <div className="eyebrow">AUDIT HISTORY</div>
        <p className="settings-note">Campaign edits, revisions, and undo actions are recorded in local campaign version history during Step 1–4. Organization auth, invitation, and role-change audit events are persisted in FastAPI.</p>
        <Link className="text-link" href="/campaigns">Open campaign history →</Link>
      </section>
    </section>
  );
}
