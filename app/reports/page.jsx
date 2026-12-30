import Link from "next/link";
import { listCampaigns } from "@/lib/campaigns";
import "../campaigns/list.css";
import "./reports.css";

export const dynamic = "force-dynamic";

export default async function ReportsPage() {
  const campaigns = await listCampaigns();
  return <div className="app-frame"><main className="main-content"><header className="topbar"><div className="breadcrumbs"><Link href="/">Workspace</Link><span>/</span>Reports</div><div className="top-actions"><span className="demo-pill"><i /> LOCAL EXPORTS</span></div></header><section className="page-wrap campaign-list-page"><div className="eyebrow">DECISION HISTORY</div><h1 className="reports-title">Reports</h1><p className="subtitle">Export campaign briefs, assumptions, version history, and available evidence provenance.</p><div className="report-disclaimer">Exports contain the saved campaign record and evidence status. No creator allocation or outcome forecast is included while the model and optimizer are unavailable.</div>{campaigns.length ? <div className="report-list">{campaigns.map((campaign) => <article className="report-card" key={campaign.id}><div className="report-icon">▤</div><div className="report-summary"><b>{campaign.name}</b><span>{campaign.objective} · ₹{new Intl.NumberFormat("en-IN").format(campaign.budgetInr)} · Version {campaign.version} · {campaign.status}</span><small>Updated {new Date(campaign.updatedAt ?? campaign.createdAt).toLocaleString("en-IN")}</small></div><Link className="button secondary" href={`/campaigns/${campaign.id}`}>Open</Link><a className="button secondary" href={`/api/reports/${campaign.id}?format=csv`}>CSV ↓</a><a className="button secondary" href={`/api/reports/${campaign.id}?format=json`}>JSON ↓</a></article>)}</div> : <div className="empty-dataset"><h2>No campaign reports yet</h2><p>Saved campaign records appear here and can be exported as JSON or CSV.</p><Link className="text-link" href="/#new-campaign">Create a campaign →</Link></div>}</section></main></div>;
}
