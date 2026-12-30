import { notFound } from "next/navigation";
import { getCampaign } from "@/lib/campaigns";
import CampaignDetailClient from "./CampaignDetailClient";

export const dynamic = "force-dynamic";

export default async function CampaignDetailPage({ params }) {
  const { id } = await params;
  const campaign = await getCampaign(id);
  if (!campaign) notFound();
  return <CampaignDetailClient initialCampaign={campaign} />;
}
