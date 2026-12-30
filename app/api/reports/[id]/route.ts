import { NextResponse } from "next/server";
import { getCampaign } from "@/lib/campaigns";
import { getDataset } from "@/lib/dataset";
import { getModelReport } from "@/lib/model";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  try {
    const campaign = await getCampaign(id);
    if (!campaign) return NextResponse.json({ error: "Campaign not found." }, { status: 404 });
    const url = new URL(request.url);
    const format = url.searchParams.get("format") === "csv" ? "csv" : "json";
    const [dataset, model] = await Promise.all([getDataset(), getModelReport()]);
    const report = { generatedAt: new Date().toISOString(), campaign, plan: { status: "Unavailable", explanation: "Creator allocation, expected outcomes, and alternative-portfolio comparisons are unavailable until the evidence and optimizer are connected." }, evidence: { dataset: dataset ? { title: dataset.title, sourceUrl: dataset.sourceUrl, license: dataset.license, importedAt: dataset.importedAt, rowCount: dataset.rowCount } : null, influencerIntel: model ? { version: model.version, trainedAt: model.trainedAt, status: model.status, metrics: model.metrics } : null, trendForecast: "Not configured", campaignAuditor: "Descriptive review signals only" }, limitations: ["No creator allocation is included.", "No campaign outcome prediction is included.", "A trained candidate model is not automatically deployed.", "This report is a local workspace export and is not access-controlled."] };
    const csvCell = (value: unknown) => { const text = String(value ?? ""); const safe = /^[=+\-@\t\r]/.test(text) ? `'${text}` : text; return `"${safe.replaceAll('"', '""')}"`; };
    const safeFilenameId = campaign.id.replace(/[^a-zA-Z0-9_-]/g, "") || "campaign";
    const rows = [...campaign.history.map((item) => ({ version: item.version, objective: item.objective, budgetInr: item.budgetInr, brief: item.brief, status: "previous version" })), { version: campaign.version, objective: campaign.objective, budgetInr: campaign.budgetInr, brief: campaign.brief, status: campaign.status }];
    const body = format === "json" ? JSON.stringify(report, null, 2) : ["campaign,version,objective,budget_inr,status,brief,report_generated_at,evidence_status", ...rows.map((item) => [campaign.name, item.version, item.objective, item.budgetInr, item.status, item.brief, report.generatedAt, "No allocation or predicted outcomes"].map(csvCell).join(","))].join("\r\n");
    return new Response(body, { headers: { "Content-Type": format === "json" ? "application/json; charset=utf-8" : "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="${safeFilenameId}-decision-report.${format}"`, "Cache-Control": "no-store" } });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Could not generate report." }, { status: 500 });
  }
}
