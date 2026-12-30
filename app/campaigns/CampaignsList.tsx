"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import type { Campaign } from "@/lib/campaigns";
import "./list.css";

const money = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });
const filters = ["All", "Drafts", "Approved", "Archived"] as const;

export default function CampaignsList({ initialCampaigns }: { initialCampaigns: Campaign[] }) {
  const [campaigns, setCampaigns] = useState(initialCampaigns);
  const [filter, setFilter] = useState<(typeof filters)[number]>("All");
  const [query, setQuery] = useState("");
  const [busyId, setBusyId] = useState("");
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const filtered = useMemo(() => campaigns.filter((campaign) => (filter === "All" || (filter === "Drafts" && campaign.status === "draft") || (filter === "Approved" && campaign.status === "approved") || (filter === "Archived" && campaign.status === "archived")) && `${campaign.name} ${campaign.brief} ${campaign.objective}`.toLowerCase().includes(query.toLowerCase())), [campaigns, filter, query]);

  async function action(campaign: Campaign, type: "archive" | "duplicate" | "restore") {
    setBusyId(campaign.id); setNotice(""); setError("");
    try {
      const response = await fetch(`/api/campaigns/${campaign.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: type }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Campaign action failed.");
      if (type === "archive" || type === "restore") setCampaigns((items) => items.map((item) => item.id === campaign.id ? result.campaign : item));
      else setCampaigns((items) => [result.campaign, ...items]);
      setNotice(result.message);
    } catch (caught) { setError(caught instanceof Error ? caught.message : "Campaign action failed."); }
    finally { setBusyId(""); }
  }

  return <section className="page-wrap campaign-list-page"><div className="campaign-list-heading"><div><div className="eyebrow">WORKSPACE</div><h1>Campaigns</h1><p className="subtitle">Manage briefs, budgets, and plan versions in one place.</p></div><Link href="/#new-campaign" className="button primary"><span>＋</span> New campaign</Link></div><div className="campaign-list-controls"><div className="campaign-tabs" role="tablist" aria-label="Filter campaigns by status">{filters.map((item) => <button role="tab" aria-selected={filter === item} className={filter === item ? "active" : ""} key={item} onClick={() => setFilter(item)}>{item}<span>{item === "All" ? campaigns.length : campaigns.filter((campaign) => (item === "Drafts" && campaign.status === "draft") || (item === "Approved" && campaign.status === "approved") || (item === "Archived" && campaign.status === "archived")).length}</span></button>)}</div><input className="wide-input campaign-search" aria-label="Search campaigns" placeholder="Search campaigns…" value={query} onChange={(event) => setQuery(event.target.value)} /></div>{notice && <p className="feedback success" role="status">{notice}</p>}{error && <p className="feedback error" role="alert">{error}</p>}{filtered.length ? <div className="campaign-table-wrap"><table className="campaign-table"><thead><tr><th>Campaign</th><th>Objective</th><th>Budget</th><th>Status</th><th>Updated</th><th>Actions</th></tr></thead><tbody>{filtered.map((campaign, index) => <tr key={campaign.id}><td><Link href={`/campaigns/${campaign.id}`}><span className={`table-color table-color-${index % 4}`}>✳</span><span><b>{campaign.name}</b><small>{campaign.audience || "Audience not specified"}</small></span></Link></td><td>{campaign.objective}</td><td>{money.format(campaign.budgetInr)}</td><td><span className={`status-label status-${campaign.status}`}>{campaign.status}</span></td><td>{new Date(campaign.updatedAt ?? campaign.createdAt).toLocaleDateString("en-IN")}</td><td><div className="table-actions"><button disabled={busyId === campaign.id} onClick={() => void action(campaign, "duplicate")}>Duplicate</button>{campaign.status === "archived" ? <button disabled={busyId === campaign.id} onClick={() => void action(campaign, "restore")}>Restore</button> : <button disabled={busyId === campaign.id} onClick={() => void action(campaign, "archive")}>Archive</button>}</div></td></tr>)}</tbody></table></div> : <div className="empty-dataset"><div className="empty-dataset-icon">▣</div><h2>{query ? "No campaigns match this search" : "No campaigns in this view"}</h2><p>Create a brief to start a campaign. Drafts remain editable and can be exported from their detail page.</p><Link className="text-link" href="/#new-campaign">Create a campaign →</Link></div>}</section>;
}
