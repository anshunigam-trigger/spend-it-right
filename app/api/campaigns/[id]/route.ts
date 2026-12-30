import { NextResponse } from "next/server";
import { archiveCampaign, duplicateCampaign, getCampaign, restoreCampaign, reviseCampaign, undoCampaign, updateCampaign } from "@/lib/campaigns";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  try {
    const campaign = await getCampaign(id);
    if (!campaign) return NextResponse.json({ error: "Campaign not found." }, { status: 404 });
    return NextResponse.json({ campaign });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Could not load campaign." }, { status: 500 });
  }
}

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  let body: unknown;
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Send a valid JSON request." }, { status: 400 }); }
  if (!body || typeof body !== "object") return NextResponse.json({ error: "Campaign changes are required." }, { status: 400 });
  const input = body as Record<string, unknown>;
  try {
    if (input.action === "archive") {
      const campaign = await archiveCampaign(id);
      return campaign ? NextResponse.json({ campaign, message: "Campaign archived." }) : NextResponse.json({ error: "Campaign not found." }, { status: 404 });
    }
    if (input.action === "restore") {
      const result = await restoreCampaign(id);
      return result.campaign ? NextResponse.json(result) : NextResponse.json({ error: result.message }, { status: result.message === "Campaign not found." ? 404 : 409 });
    }
    if (input.action === "duplicate") {
      const campaign = await duplicateCampaign(id);
      return campaign ? NextResponse.json({ campaign, message: "Campaign duplicated as a new draft." }, { status: 201 }) : NextResponse.json({ error: "Campaign not found." }, { status: 404 });
    }
    if (input.action === "undo") {
      const result = await undoCampaign(id);
      return result.campaign ? NextResponse.json(result) : NextResponse.json({ error: result.message }, { status: result.message === "Campaign not found." ? 404 : 409 });
    }
    if (typeof input.command === "string") {
      const result = await reviseCampaign(id, input.command.trim());
      return result.campaign ? NextResponse.json(result) : NextResponse.json({ error: result.message }, { status: result.message === "Campaign not found." ? 404 : 422 });
    }
    const update: Record<string, unknown> = {};
    for (const field of ["brief", "objective", "audience", "market"] as const) {
      if (input[field] !== undefined) {
        if (typeof input[field] !== "string" || input[field].trim().length > (field === "brief" ? 2000 : 160)) return NextResponse.json({ error: `Invalid ${field}.` }, { status: 400 });
        update[field] = input[field].trim();
      }
    }
    if (input.budgetInr !== undefined) {
      if (typeof input.budgetInr !== "number" || !Number.isFinite(input.budgetInr) || input.budgetInr < 1 || input.budgetInr > 1_000_000_000) return NextResponse.json({ error: "Enter a valid INR budget." }, { status: 400 });
      update.budgetInr = Math.round(input.budgetInr);
    }
    for (const field of ["platforms", "topics", "constraints"] as const) {
      if (input[field] !== undefined) {
        if (!Array.isArray(input[field]) || input[field].length > 20 || input[field].some((value) => typeof value !== "string" || value.length > 80)) return NextResponse.json({ error: `Invalid ${field}.` }, { status: 400 });
        update[field] = input[field].map((value: string) => value.trim()).filter(Boolean);
      }
    }
    if (!Object.keys(update).length) return NextResponse.json({ error: "No editable campaign fields were supplied." }, { status: 400 });
    if (typeof update.brief === "string" && update.brief.length < 12) return NextResponse.json({ error: "Write a campaign brief with at least 12 characters." }, { status: 400 });
    const result = await updateCampaign(id, update);
    return result.campaign ? NextResponse.json(result) : NextResponse.json({ error: result.message }, { status: result.message === "Campaign not found." ? 404 : 409 });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Could not update campaign." }, { status: 500 });
  }
}
