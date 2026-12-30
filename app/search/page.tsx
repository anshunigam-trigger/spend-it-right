import Link from "next/link";
import { listCampaigns } from "@/lib/campaigns";
import { listCreators, getDataset } from "@/lib/dataset";
import "./search.css";

export const dynamic = "force-dynamic";

export default async function SearchPage({ searchParams }: { searchParams: Promise<{ query?: string }> }) {
  const { query = "" } = await searchParams;
  const trimmed = query.trim();
  const needle = trimmed.toLowerCase();
  const [campaigns, creators, dataset] = needle.length >= 2 ? await Promise.all([listCampaigns(), listCreators(), getDataset()]) : [[], [], null];
  const matchedCampaigns = needle.length >= 2 ? campaigns.filter((campaign) => `${campaign.name} ${campaign.brief} ${campaign.objective}`.toLowerCase().includes(needle)) : [];
  const matchedCreators = needle.length >= 2 ? creators.filter((creator) => `${creator.id} ${creator.topTopics.join(" ")}`.toLowerCase().includes(needle)) : [];
  return <div className="app-frame"><main className="main-content"><header className="topbar"><div className="breadcrumbs"><Link href="/">Workspace</Link><span>/</span>Search</div><span className="demo-pill"><i /> LOCAL SEARCH</span></header><section className="page-wrap search-page"><Link className="back-link" href="/">← Back to overview</Link><div className="eyebrow">WORKSPACE SEARCH</div><h1>{trimmed ? `Results for “${trimmed}”` : "Search workspace"}</h1><p className="subtitle">Search is limited to this local workspace.</p>{needle.length < 2 ? <p className="search-empty">Enter at least 2 characters in the search bar to search saved campaigns and observed creators.</p> : <><div className="search-results-group"><h2>Campaigns <span className="count-badge">{matchedCampaigns.length}</span></h2>{matchedCampaigns.length ? matchedCampaigns.map((campaign) => <Link className="search-result" href={`/campaigns/${campaign.id}`} key={campaign.id}><span className="search-result-icon">▣</span><span><b>{campaign.name}</b><small>{campaign.objective} · Version {campaign.version} · {campaign.status}</small></span><i>→</i></Link>) : <p className="search-empty">No matching campaigns.</p>}</div><div className="search-results-group"><h2>Creators <span className="count-badge">{matchedCreators.length}</span></h2>{matchedCreators.length ? matchedCreators.slice(0, 50).map((creator) => <Link className="search-result" href={`/creators/${creator.id}`} key={creator.id}><span className="search-result-icon">◎</span><span><b>Creator · {creator.id.slice(0, 8)}</b><small>{creator.topTopics.map((topic) => `#${topic}`).join(" · ") || "Observed post history"} · {dataset?.title}</small></span><i>→</i></Link>) : <p className="search-empty">No matching creators{dataset ? "." : "; import authorized data to add creator records."}</p>}</div></>}</section></main></div>;
}
