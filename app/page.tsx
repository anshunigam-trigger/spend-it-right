"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import type { Campaign } from "@/lib/campaigns";
import GlobalSearch from "@/components/GlobalSearch";
import CreatorHeroArt from "@/components/CreatorHeroArt";
import "./overview.css";

const money = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });
const starters = [
  "Launching an affordable sunscreen for Indian college students. We want credible beauty and lifestyle creators, strong engagement, and broad reach.",
  "Build awareness for our new specialty coffee range with food and everyday lifestyle creators across India.",
];

export default function HomePage() {
  const [brief, setBrief] = useState("");
  const [budget, setBudget] = useState("1000000");
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [loadingList, setLoadingList] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function refresh() {
    setLoadingList(true);
    setLoadError("");
    try {
      const response = await fetch("/api/campaigns");
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Could not load saved campaigns.");
      setCampaigns(result.campaigns ?? []);
    } catch (caught) {
      setLoadError(caught instanceof Error ? caught.message : "Could not load saved campaigns.");
    } finally {
      setLoadingList(false);
    }
  }

  useEffect(() => { void refresh(); }, []);
  const openCampaigns = campaigns.filter((campaign) => campaign.status !== "archived");
  const managerBudget = openCampaigns.reduce((total, campaign) => total + campaign.budgetInr, 0);

  async function create(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/campaigns", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ brief, budgetInr: Number(budget) }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Campaign could not be saved.");
      window.location.assign(`/campaigns/${result.campaign.id}`);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Campaign could not be saved.");
      setBusy(false);
    }
  }

  return <div className="app-frame">
    <main className="main-content" id="overview">
      <header className="topbar"><div className="breadcrumbs">Workspace <span>/</span> Overview</div><GlobalSearch/><div className="top-actions"><span className="demo-pill"><i /> LOCAL DATA</span><div className="avatar small">AN</div></div></header>
      <section className="page-wrap">
        <div className="welcome-row"><div><div className="eyebrow">YOUR CREATOR CAMPAIGN HQ</div><h1>Big idea.<br />Big creator energy. <span className="wave">✳</span></h1><p className="subtitle">Start with the brief. Keep every decision in view.</p></div><a href="#new-campaign" className="button primary"><span>＋</span> New campaign</a></div>
        <div className="overview-stats"><article><span>OPEN CAMPAIGNS</span><b>{openCampaigns.length}</b><small>Saved drafts and approved records</small></article><article><span>CAMPAIGN BUDGETS</span><b>{money.format(managerBudget)}</b><small>Manager supplied · not allocated spend</small></article><article><span>PLAN STATUS</span><b>Not configured</b><small>Validated model and optimizer required</small></article><article><span>PENDING APPROVALS</span><b>0</b><small>No plan can be approved yet</small></article></div>

        <div className="hero-card" id="new-campaign">
          <div className="hero-copy"><CreatorHeroArt /><span className="sparkle">✳</span><div className="eyebrow light">THE BRIEF DROP</div><h2>Drop the idea.<br />Set the budget.<br />Let’s get to work.</h2><p>Tell us what you’re launching and who you want to reach. Your campaign starts with the details that matter to you.</p><div className="hero-foot"><span className="status-dot" /> Your brief stays in this local workspace</div></div>
          <form className="brief-form" onSubmit={create}>
            <label htmlFor="brief">What’s the campaign idea?</label>
            <textarea id="brief" value={brief} onChange={(event) => setBrief(event.target.value)} placeholder="We’re dropping a new SPF for college students. Looking for beauty and lifestyle creators who can spark real conversation…" maxLength={2000} required minLength={12} />
            <div className="form-meta"><span>Be as specific as you like</span><span>{brief.length}/2,000</span></div>
            <div className="starter-row"><span>Try an example</span>{starters.map((starter, index) => <button type="button" key={starter} onClick={() => setBrief(starter)} className="starter-chip">{index === 0 ? "Beauty launch" : "Food & beverage"} <span>↗</span></button>)}</div>
            <div className="form-bottom"><label className="budget-field"><span>Campaign budget</span><span className="budget-input"><span>₹</span><input aria-label="Campaign budget in rupees" inputMode="numeric" type="number" min="1" max="1000000000" value={budget} onChange={(event) => setBudget(event.target.value)} /></span></label><button className="button primary create-button" disabled={busy || brief.trim().length < 12}>{busy ? "Saving…" : "Create campaign draft"}<span>→</span></button></div>
            {error && <p className="form-error" role="alert">{error}</p>}
            <div className="privacy-note"><span>◈</span> Manual brief entry is ready. Drafts are stored in this local workspace.</div>
          </form>
        </div>

        <section className="campaign-section" id="campaigns"><div className="section-heading"><div><div className="eyebrow">YOUR WORKSPACE</div><h2>Campaigns <span className="count-badge">{campaigns.length}</span></h2></div><Link href="/campaigns" className="text-link">View all campaigns <span>→</span></Link></div>
          {loadError ? <div className="empty-state" role="alert"><div className="empty-icon">!</div><div><b>Could not load campaigns</b><p>{loadError}</p></div><button type="button" className="button secondary" onClick={() => void refresh()}>Retry</button></div> : loadingList ? <div className="empty-state"><div className="empty-icon">▣</div><div><b>Loading workspace campaigns…</b><p>Reading locally saved campaign drafts.</p></div></div> : campaigns.length ? <div className="campaign-grid">{campaigns.slice(0, 4).map((campaign, index) => <Link className="campaign-card" href={`/campaigns/${campaign.id}`} key={campaign.id}><div className={`campaign-art art-${index % 4}`}><span>{campaign.objective === "Engagement" ? "◉" : "✳"}</span><span className="draft-tag">{campaign.status.toUpperCase()}</span></div><div className="campaign-info"><div className="campaign-title">{campaign.name}</div><div className="campaign-meta"><span>{campaign.objective}</span><span>{money.format(campaign.budgetInr)}</span></div><div className="campaign-date">Created {new Date(campaign.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}<span>Open campaign →</span></div></div></Link>)}</div> : <div className="empty-state"><div className="empty-icon">▣</div><div><b>Your next campaign starts here</b><p>Campaigns you create will show up in this space.</p></div><a className="text-link" href="#new-campaign">Create your first campaign <span>→</span></a></div>}
        </section>
        <footer className="page-footer"><span>Spend It Right <span className="brand-period">·</span> Make every creator investment count.</span><span>Demo workspace <i className="status-dot" /></span></footer>
      </section>
    </main>
  </div>;
}
