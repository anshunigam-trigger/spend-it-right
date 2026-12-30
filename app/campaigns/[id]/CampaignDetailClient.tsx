"use client";

import Link from "next/link";
import { useState } from "react";
import type { Campaign } from "@/lib/campaigns";
import "./detail.css";

const money = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });

export default function CampaignDetailClient({ initialCampaign }: { initialCampaign: Campaign }) {
  const [campaign, setCampaign] = useState(initialCampaign);
  const [brief, setBrief] = useState(initialCampaign.brief);
  const [budget, setBudget] = useState(String(initialCampaign.budgetInr));
  const [objective, setObjective] = useState(initialCampaign.objective);
  const [audience, setAudience] = useState(initialCampaign.audience || "");
  const [market, setMarket] = useState(initialCampaign.market || "");
  const [platforms, setPlatforms] = useState((initialCampaign.platforms ?? []).join(", "));
  const [topics, setTopics] = useState((initialCampaign.topics ?? []).join(", "));
  const [command, setCommand] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  async function request(payload: Record<string, unknown>) {
    setBusy(true); setError(""); setNotice("");
    try {
      const response = await fetch(`/api/campaigns/${campaign.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Could not update campaign.");
      const next = result.campaign as Campaign;
      setCampaign(next); setBrief(next.brief); setBudget(String(next.budgetInr)); setObjective(next.objective); setAudience(next.audience); setMarket(next.market); setPlatforms(next.platforms.join(", ")); setTopics(next.topics.join(", ")); setCommand(""); setNotice(result.message ?? "Saved.");
    } catch (caught) { setError(caught instanceof Error ? caught.message : "Could not update campaign."); }
    finally { setBusy(false); }
  }

  function download(format: "json" | "csv") {
    const csvCell = (value: unknown) => {
      const text = String(value ?? "");
      const safe = /^[=+\-@\t\r]/.test(text) ? `'${text}` : text;
      return `"${safe.replaceAll('"', '""')}"`;
    };
    const rows = [
      { version: campaign.version, campaign: campaign.name, objective: campaign.objective, budgetInr: campaign.budgetInr, market: campaign.market, audience: campaign.audience, topics: campaign.topics.join("; "), platforms: campaign.platforms.join("; "), brief: campaign.brief, status: campaign.status, createdAt: campaign.updatedAt ?? campaign.createdAt },
      ...campaign.history.map((item) => ({ version: item.version, campaign: campaign.name, objective: item.objective, budgetInr: item.budgetInr, market: item.market, audience: item.audience, topics: item.topics.join("; "), platforms: item.platforms.join("; "), brief: item.brief, status: "previous version", createdAt: item.createdAt })),
    ];
    const body = format === "json" ? JSON.stringify({ campaign, versions: rows }, null, 2) : [Object.keys(rows[0]).join(","), ...rows.map((row) => Object.values(row).map(csvCell).join(","))].join("\r\n");
    const slug = campaign.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || campaign.id;
    const url = URL.createObjectURL(new Blob([body], { type: format === "json" ? "application/json" : "text/csv" }));
    const anchor = document.createElement("a"); anchor.href = url; anchor.download = `${slug}.${format}`; anchor.click(); URL.revokeObjectURL(url);
  }

  const editable = campaign.status === "draft";

  return <div className="app-frame">
    <main className="main-content"><header className="topbar"><div className="breadcrumbs"><Link href="/">Workspace</Link><span>/</span><Link href="/campaigns">Campaigns</Link><span>/</span>{campaign.name}</div><div className="top-actions"><span className="demo-pill"><i /> LOCAL WORKSPACE</span><div className="avatar small">AN</div></div></header><section className="page-wrap detail-wrap"><Link className="back-link" href="/campaigns">← Back to campaigns</Link><div className="detail-heading"><div><div className="eyebrow">CAMPAIGN {campaign.status.toUpperCase()} · VERSION {campaign.version} · CREATED {new Date(campaign.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" }).toUpperCase()}</div><h1>{campaign.name}</h1><p className="subtitle">Review the campaign interpretation, edit constraints, and keep a clear version history.</p></div><span className="draft-status"><i /> {campaign.status}</span></div>
      <div className="detail-toolbar"><div><button className="button secondary" onClick={() => void request({ action: "undo" })} disabled={busy || !editable || campaign.history.length === 0}>↶ Undo change</button>{campaign.status === "archived" && <button className="button secondary" onClick={() => void request({ action: "restore" })} disabled={busy}>↺ Restore draft</button>}<button className="button secondary" onClick={() => download("csv")}>↓ Export CSV</button><button className="button secondary" onClick={() => download("json")}>↓ Export JSON</button></div><button className="button primary" disabled title="A validated evidence-backed plan is required before approval.">Approve plan · unavailable</button></div>
      {notice && <p className="feedback success" role="status">{notice}</p>}{error && <p className="feedback error" role="alert">{error}</p>}
      <div className="detail-layout"><div className="detail-main-column">
        <section className="detail-panel edit-panel"><div className="panel-header"><div><div className="eyebrow">CAMPAIGN FOUNDATION</div><h2>Review your brief</h2></div><span className="outline-tag">{editable ? "EDITABLE" : "READ ONLY"}</span></div><label className="field-label" htmlFor="campaign-brief">Natural-language brief</label><textarea className="wide-input brief-edit" id="campaign-brief" value={brief} maxLength={2000} disabled={!editable} onChange={(event) => setBrief(event.target.value)} /><div className="edit-grid"><label className="field-label">Budget in INR<input className="wide-input" type="number" min="1" value={budget} disabled={!editable} onChange={(event) => setBudget(event.target.value)} /></label><label className="field-label">Primary objective<select className="wide-input" value={objective} disabled={!editable} onChange={(event) => setObjective(event.target.value)}><option>Reach & awareness</option><option>Engagement</option><option>Conversions</option></select></label><label className="field-label">Audience<input className="wide-input" value={audience} disabled={!editable} onChange={(event) => setAudience(event.target.value)} placeholder="Not specified" /></label><label className="field-label">Market / region<input className="wide-input" value={market} disabled={!editable} onChange={(event) => setMarket(event.target.value)} placeholder="Not specified" /></label><label className="field-label">Platforms<input className="wide-input" value={platforms} disabled={!editable} onChange={(event) => setPlatforms(event.target.value)} placeholder="Instagram, YouTube" /></label><label className="field-label">Topics<input className="wide-input" value={topics} disabled={!editable} onChange={(event) => setTopics(event.target.value)} placeholder="Beauty, lifestyle" /></label></div><button className="button primary save-button" disabled={busy || !editable} onClick={() => void request({ brief, budgetInr: Number(budget), objective, audience, market, platforms: platforms.split(",").map((item) => item.trim()).filter(Boolean), topics: topics.split(",").map((item) => item.trim()).filter(Boolean) })}>{busy ? "Saving…" : "Save campaign changes"}<span>→</span></button></section>
        <section className="detail-panel revision-panel"><div className="eyebrow">CAMPAIGN REVISION</div><h2>Change the brief in plain language</h2><p className="panel-desc">Supported revisions update the saved campaign settings and version history. A creator allocation cannot be recalculated until validated creator data and a trained model are connected.</p><div className="revision-row"><input className="wide-input" value={command} disabled={!editable} onChange={(event) => setCommand(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter" && editable && command.trim()) void request({ command }); }} placeholder="e.g. Cut the budget to ₹6,00,000 and prioritize engagement" /><button className="button primary" disabled={busy || !editable || !command.trim()} onClick={() => void request({ command })}>Apply revision →</button></div><div className="suggestion-row"><button type="button" disabled={!editable} onClick={() => setCommand("Cut the budget to ₹6,00,000")}>Cut budget to ₹6,00,000</button><button type="button" disabled={!editable} onClick={() => setCommand("Prioritize engagement instead of reach")}>Prioritize engagement</button><button type="button" disabled={!editable} onClick={() => setCommand("Use more emerging creators and reduce concentration risk")}>Reduce concentration</button></div></section>
        <section className="setup-card evidence-card"><div className="setup-icon">◈</div><div><div className="eyebrow">PLAN GENERATION BLOCKED</div><h2>Evidence and model are not configured</h2><p>No lawful post dataset has been connected or evaluated for this workspace. Creator recommendations, performance ranges, trend forecasts, and predicted outcomes are unavailable. The plan cannot be approved while these outputs are missing.</p></div><span className="planned-badge">NO MODEL</span></section>
      </div><aside className="detail-side-column"><section className="detail-panel compact-panel"><div className="eyebrow">CAMPAIGN SNAPSHOT</div><div className="snapshot-line"><span>Budget</span><b>{money.format(campaign.budgetInr)}</b></div><div className="snapshot-line"><span>Objective</span><b>{campaign.objective}</b></div><div className="snapshot-line"><span>Audience</span><b>{campaign.audience || "Not specified"}</b></div><div className="snapshot-line"><span>Market</span><b>{campaign.market || "Not specified"}</b></div><div className="snapshot-line"><span>Topics</span><b>{campaign.topics.length ? campaign.topics.join(", ") : "Not specified"}</b></div>{campaign.constraints.length > 0 && <div className="snapshot-line"><span>Constraints</span><b>{campaign.constraints.join(" · ")}</b></div>}</section>
        <section className="detail-panel compact-panel"><div className="panel-header"><div><div className="eyebrow">VERSION HISTORY</div><h2>Saved changes</h2></div><span className="count-badge">{campaign.history.length + 1}</span></div><div className="version-list"><article><i className="version-dot current"/><div><b>Version {campaign.version} · Current</b><small>{new Date(campaign.updatedAt ?? campaign.createdAt).toLocaleString("en-IN")}</small><p>Current campaign settings · {money.format(campaign.budgetInr)} · {campaign.objective}</p></div></article>{[...campaign.history].reverse().map((version) => <article key={`${version.version}-${version.createdAt}`}><i className="version-dot"/><div><b>Version {version.version}</b><small>{new Date(version.createdAt).toLocaleString("en-IN")}</small><p>{version.change} · {money.format(version.budgetInr)} · {version.objective}</p></div></article>)}</div><details className="compare-details"><summary>Compare campaign versions</summary><div className="compare-table"><div><b>Version</b><b>Budget</b><b>Objective</b></div>{[...campaign.history].reverse().map((version) => <div key={`compare-${version.version}-${version.createdAt}`}><span>v{version.version}</span><span>{money.format(version.budgetInr)}</span><span>{version.objective}</span></div>)}<div><strong>v{campaign.version} current</strong><strong>{money.format(campaign.budgetInr)}</strong><strong>{campaign.objective}</strong></div></div></details></section>
        <section className="agent-status-panel"><div className="eyebrow">SPECIALIST EVIDENCE</div>{["Trend Scout", "Influencer Intel", "Campaign Auditor"].map((name) => <div className="agent-row" key={name}><span>{name}</span><b>Not configured</b></div>)}</section></aside></div>
    </section></main></div>;
}
