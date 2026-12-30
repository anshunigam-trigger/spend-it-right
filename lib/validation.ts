export type CampaignInput = { brief: string; budgetInr: number };
export type ValidationResult = { ok: true; value: CampaignInput } | { ok: false; error: string };

export function validateCampaignInput(body: unknown): ValidationResult {
  if (!body || typeof body !== "object") return { ok: false, error: "Campaign details are required." };
  const { brief, budgetInr } = body as Record<string, unknown>;
  if (typeof brief !== "string" || brief.trim().length < 12 || brief.trim().length > 2000) {
    return { ok: false, error: "Write a campaign brief between 12 and 2,000 characters." };
  }
  if (typeof budgetInr !== "number" || !Number.isFinite(budgetInr) || budgetInr < 1 || budgetInr > 1_000_000_000) {
    return { ok: false, error: "Enter a budget from ₹1 to ₹1,00,00,00,000." };
  }
  return { ok: true, value: { brief: brief.trim(), budgetInr: Math.round(budgetInr) } };
}
