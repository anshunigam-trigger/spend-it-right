import { randomUUID } from "node:crypto";
import { mkdir, readFile, rename, unlink, writeFile } from "node:fs/promises";
import path from "node:path";

export type Campaign = {
  id: string;
  name: string;
  brief: string;
  budgetInr: number;
  status: "draft" | "approved" | "archived";
  createdAt: string;
  updatedAt: string;
  objective: string;
  audience: string;
  market: string;
  platforms: string[];
  topics: string[];
  constraints: string[];
  version: number;
  history: CampaignSnapshot[];
  approvedAt?: string;
};

export type CampaignSnapshot = Pick<Campaign, "version" | "brief" | "budgetInr" | "objective" | "audience" | "market" | "platforms" | "topics" | "constraints" | "createdAt"> & { change: string };

function getDataDirectory() {
  return path.resolve(process.env.SPEND_IT_RIGHT_DATA_DIR ?? "./data/local");
}

function getDataFile() {
  return path.join(getDataDirectory(), "campaigns.json");
}

let campaignQueue: Promise<void> = Promise.resolve();

function withCampaignLock<T>(task: () => Promise<T>): Promise<T> {
  const next = campaignQueue.then(task, task);
  campaignQueue = next.then(() => undefined, () => undefined);
  return next;
}

async function readAll(): Promise<Campaign[]> {
  try {
    return JSON.parse(await readFile(getDataFile(), "utf8")) as Campaign[];
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return [];
    throw error;
  }
}

export async function listCampaigns(): Promise<Campaign[]> {
  return (await readAll()).map(migrateCampaign).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function getCampaign(id: string): Promise<Campaign | undefined> {
  const found = (await readAll()).find((campaign) => campaign.id === id);
  return found ? migrateCampaign(found) : undefined;
}

function migrateCampaign(campaign: Campaign): Campaign {
  return Object.assign({ audience: "", market: "India", platforms: [], topics: [], constraints: [], version: 1, history: [], updatedAt: campaign.createdAt }, campaign) as Campaign;
}

function snapshot(campaign: Campaign, change: string): CampaignSnapshot {
  return {
    version: campaign.version,
    brief: campaign.brief,
    budgetInr: campaign.budgetInr,
    objective: campaign.objective,
    audience: campaign.audience,
    market: campaign.market,
    platforms: campaign.platforms,
    topics: campaign.topics,
    constraints: campaign.constraints,
    createdAt: new Date().toISOString(),
    change,
  };
}

function scaleCurrency(raw: string, unit?: string): number | undefined {
  const normalizedUnit = unit?.toLowerCase();
  const multiplier = normalizedUnit === "crore" || normalizedUnit === "cr"
    ? 10_000_000
    : normalizedUnit === "lakh" || normalizedUnit === "lakhs" || normalizedUnit === "lac" || normalizedUnit === "lacs" || normalizedUnit === "l"
      ? 100_000
      : normalizedUnit === "thousand" || normalizedUnit === "k"
        ? 1_000
        : 1;
  const amount = Number(raw.replaceAll(",", "")) * multiplier;
  return Number.isFinite(amount) && amount >= 1 && amount <= 1_000_000_000 ? Math.round(amount) : undefined;
}

function parseCurrency(text: string): number | undefined {
  const explicitMatches = [...text.matchAll(/(?:₹|\bINR\s*|\bRs\.?\s*)\s*([\d,]+(?:\.\d+)?)\s*(crore|cr|lakhs?|lacs?|l|thousand|k)?\b/gi)];
  const explicit = explicitMatches.at(-1);
  if (explicit?.[1]) return scaleCurrency(explicit[1], explicit[2]);

  const unitMatches = [...text.matchAll(/\b([\d,]+(?:\.\d+)?)\s*(crore|cr|lakhs?|lacs?)\b/gi)];
  const unitMatch = unitMatches.at(-1);
  if (unitMatch?.[1]) return scaleCurrency(unitMatch[1], unitMatch[2]);

  const contextMatches = [...text.matchAll(/\b(?:budget|spend|cap|limit)\s+(?:to|at|of|=|:)?\s*([\d,]+(?:\.\d+)?)\s*(thousand|k)?\b/gi)];
  const contextMatch = contextMatches.at(-1);
  if (contextMatch?.[1]) return scaleCurrency(contextMatch[1], contextMatch[2]);

  return undefined;
}

function formatNameFromBrief(brief: string): string {
  const sentence = brief.split(/[.!?\n]/)[0]?.trim() ?? "";
  if (!sentence) return "New campaign";
  if (sentence.length <= 64) return sentence;
  const clipped = sentence.slice(0, 64);
  const lastSpace = clipped.lastIndexOf(" ");
  return (lastSpace >= 24 ? clipped.slice(0, lastSpace) : clipped).trim();
}

export function interpretRevision(command: string): { budgetInr?: number; objective?: string; constraint?: string; message: string } {
  const budgetInr = parseCurrency(command);
  const objective = /engagement|engage|community/i.test(command)
    ? "Engagement"
    : /conversion|convert|purchase|sales/i.test(command)
      ? "Conversions"
      : /reach|awareness/i.test(command)
        ? "Reach & awareness"
        : undefined;
  const exclude = command.match(/(?:exclude|avoid|remove)\s+(?:creator(?:s)?\s+)?([^.!?]+)/i)?.[1]?.trim();
  const addEmerging = /emerging|micro creators?|smaller creators?/i.test(command) ? "Prioritize emerging creators" : undefined;
  const reduceRisk = /concentration|diversif|spread.+budget/i.test(command) ? "Reduce portfolio concentration" : undefined;
  const constraint = exclude ? `Exclude: ${exclude}` : addEmerging ?? reduceRisk;
  const changes = [budgetInr ? `budget to ₹${new Intl.NumberFormat("en-IN").format(budgetInr)}` : "", objective ? `objective to ${objective}` : "", constraint ?? ""].filter(Boolean);
  return { budgetInr, objective, constraint, message: changes.length ? `Updated ${changes.join(", ")}.` : "I could not find a supported budget, objective, or creator constraint in that request. Edit the campaign fields directly or try: “Cut the budget to ₹6,00,000” or “Prioritize engagement.”" };
}

export function reviseCampaign(id: string, command: string): Promise<{ campaign?: Campaign; message: string }> {
  return withCampaignLock(async () => {
    const campaigns = (await readAll()).map(migrateCampaign);
    const index = campaigns.findIndex((campaign) => campaign.id === id);
    if (index < 0) return { message: "Campaign not found." };
    const campaign = campaigns[index];
    if (campaign.status === "approved") return { message: "Reopen this campaign as a new draft before changing an approved plan." };
    if (campaign.status === "archived") return { message: "Restore this campaign from the Campaigns page before editing." };
    const interpreted = interpretRevision(command);
    if (!interpreted.budgetInr && !interpreted.objective && !interpreted.constraint) return { message: interpreted.message };
    campaign.history.push(snapshot(campaign, command));
    campaign.version += 1;
    campaign.updatedAt = new Date().toISOString();
    if (interpreted.budgetInr) campaign.budgetInr = interpreted.budgetInr;
    if (interpreted.objective) campaign.objective = interpreted.objective;
    if (interpreted.constraint && !campaign.constraints.includes(interpreted.constraint)) campaign.constraints.push(interpreted.constraint);
    campaigns[index] = campaign;
    await writeAll(campaigns);
    return { campaign, message: interpreted.message };
  });
}

export function updateCampaign(id: string, update: Partial<Pick<Campaign, "brief" | "budgetInr" | "objective" | "audience" | "market" | "platforms" | "topics" | "constraints">>): Promise<{ campaign?: Campaign; message: string }> {
  return withCampaignLock(async () => {
    const campaigns = (await readAll()).map(migrateCampaign);
    const index = campaigns.findIndex((campaign) => campaign.id === id);
    if (index < 0) return { message: "Campaign not found." };
    const campaign = campaigns[index];
    if (campaign.status === "approved" || campaign.status === "archived") return { message: "Only an active draft campaign can be edited." };
    campaign.history.push(snapshot(campaign, "Edited campaign interpretation"));
    campaign.version += 1;
    campaign.updatedAt = new Date().toISOString();
    Object.assign(campaign, update);
    campaigns[index] = campaign;
    await writeAll(campaigns);
    return { campaign, message: "Campaign draft updated." };
  });
}

export function undoCampaign(id: string): Promise<{ campaign?: Campaign; message: string }> {
  return withCampaignLock(async () => {
    const campaigns = (await readAll()).map(migrateCampaign);
    const index = campaigns.findIndex((campaign) => campaign.id === id);
    if (index < 0) return { message: "Campaign not found." };
    const campaign = campaigns[index];
    if (campaign.status !== "draft") return { message: "Only a draft campaign can undo a saved change." };
    const previous = campaign.history.pop();
    if (!previous) return { message: "There is no earlier campaign version to restore." };
    campaign.version += 1;
    campaign.updatedAt = new Date().toISOString();
    campaign.brief = previous.brief;
    campaign.budgetInr = previous.budgetInr;
    campaign.objective = previous.objective;
    campaign.audience = previous.audience;
    campaign.market = previous.market;
    campaign.platforms = previous.platforms;
    campaign.topics = previous.topics;
    campaign.constraints = previous.constraints;
    campaigns[index] = campaign;
    await writeAll(campaigns);
    return { campaign, message: `Restored the previous campaign settings as version ${campaign.version}.` };
  });
}

async function writeAll(campaigns: Campaign[]) {
  await mkdir(getDataDirectory(), { recursive: true });
  const dataFile = getDataFile();
  const temporaryFile = `${dataFile}.${randomUUID()}.tmp`;
  try {
    await writeFile(temporaryFile, JSON.stringify(campaigns, null, 2), "utf8");
    await rename(temporaryFile, dataFile);
  } catch (error) {
    await unlink(temporaryFile).catch(() => undefined);
    throw error;
  }
}

function buildNewCampaign(input: { brief: string; budgetInr: number }): Campaign {
  const brief = input.brief.trim();
  const objective = /engage|engagement|community/i.test(brief)
    ? "Engagement"
    : /convert|sale|purchase/i.test(brief)
      ? "Conversions"
      : "Reach & awareness";
  const now = new Date().toISOString();
  return {
    id: randomUUID(),
    name: formatNameFromBrief(brief),
    brief,
    budgetInr: input.budgetInr,
    status: "draft",
    createdAt: now,
    updatedAt: now,
    objective,
    audience: /college|student|gen z|young adult/i.test(brief) ? "College students / young adults" : "Not specified",
    market: /india|indian/i.test(brief) ? "India" : "Not specified",
    platforms: [],
    topics: [...new Set(brief.toLowerCase().match(/beauty|skincare|sunscreen|fashion|food|coffee|fitness|travel|lifestyle|technology/g) ?? [])],
    constraints: [],
    version: 1,
    history: [],
  };
}

export function createCampaign(input: { brief: string; budgetInr: number }): Promise<Campaign> {
  return withCampaignLock(async () => {
    const campaign = buildNewCampaign(input);
    const campaigns = await readAll();
    campaigns.push(campaign);
    await writeAll(campaigns);
    return campaign;
  });
}

export function archiveCampaign(id: string): Promise<Campaign | undefined> {
  return withCampaignLock(async () => {
    const campaigns = (await readAll()).map(migrateCampaign);
    const index = campaigns.findIndex((campaign) => campaign.id === id);
    if (index < 0) return undefined;
    campaigns[index].status = "archived";
    campaigns[index].updatedAt = new Date().toISOString();
    await writeAll(campaigns);
    return campaigns[index];
  });
}

export function restoreCampaign(id: string): Promise<{ campaign?: Campaign; message: string }> {
  return withCampaignLock(async () => {
    const campaigns = (await readAll()).map(migrateCampaign);
    const index = campaigns.findIndex((campaign) => campaign.id === id);
    if (index < 0) return { message: "Campaign not found." };
    if (campaigns[index].status !== "archived") return { message: "Only an archived campaign can be restored." };
    campaigns[index].status = "draft";
    campaigns[index].updatedAt = new Date().toISOString();
    await writeAll(campaigns);
    return { campaign: campaigns[index], message: "Campaign restored to drafts." };
  });
}

export function duplicateCampaign(id: string): Promise<Campaign | undefined> {
  return withCampaignLock(async () => {
    const campaigns = (await readAll()).map(migrateCampaign);
    const source = campaigns.find((campaign) => campaign.id === id);
    if (!source) return undefined;
    const baseName = source.name.replace(/\s+\(copy\)$/i, "").slice(0, 55).trim() || "Campaign";
    const duplicate: Campaign = {
      ...buildNewCampaign({ brief: source.brief, budgetInr: source.budgetInr }),
      name: `${baseName} (copy)`,
      objective: source.objective,
      audience: source.audience,
      market: source.market,
      platforms: [...source.platforms],
      topics: [...source.topics],
      constraints: [...source.constraints],
    };
    campaigns.push(duplicate);
    await writeAll(campaigns);
    return duplicate;
  });
}
