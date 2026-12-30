import Link from "next/link";
import { listCampaigns } from "@/lib/campaigns";
import CampaignsList from "./CampaignsList";
import GlobalSearch from "@/components/GlobalSearch";

export const dynamic = "force-dynamic";

export default async function CampaignsPage() {
  const campaigns = await listCampaigns();
  return <div className="app-frame"><main className="main-content"><header className="topbar"><div className="breadcrumbs"><Link href="/">Workspace</Link><span>/</span>Campaigns</div><GlobalSearch/><div className="top-actions"><span className="demo-pill"><i /> LOCAL WORKSPACE</span></div></header><CampaignsList initialCampaigns={campaigns} /></main></div>;
}
