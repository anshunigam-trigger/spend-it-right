import { createHash, randomUUID } from "node:crypto";
import { mkdir, readFile, rename, rm, unlink, writeFile } from "node:fs/promises";
import path from "node:path";

export type PostRecord = { creatorKey: string; postKey: string; postedAt: string; likes: number; comments: number; views?: number; followers?: number; hashtags: string[]; sponsored?: boolean; mediaType?: string };
export type DatasetInfo = { id: string; title: string; sourceUrl: string; license: string; permissionStatement: string; importedAt: string; rowCount: number; creatorCount: number; missingViews: number; viewsAvailable: boolean; fields: string[]; notices: string[] };
export type CreatorSummary = { id: string; postCount: number; medianLikes: number; medianComments: number; medianViews?: number; medianFollowers?: number; topTopics: string[]; firstPostAt: string; latestPostAt: string };

function getDataDirectory() { return path.resolve(process.env.SPEND_IT_RIGHT_DATA_DIR ?? "./data/local"); }
function getDataFile() { return path.join(getDataDirectory(), "dataset.json"); }
function getPostsFile() { return path.join(getDataDirectory(), "posts.json"); }

function parseCsv(csv: string): string[][] {
  const source = csv.charCodeAt(0) === 0xfeff ? csv.slice(1) : csv;
  const rows: string[][] = [];
  let row: string[] = [], field = "", quoted = false;
  for (let i = 0; i < source.length; i += 1) {
    const char = source[i];
    if (quoted) {
      if (char === '"' && source[i + 1] === '"') { field += '"'; i += 1; }
      else if (char === '"') quoted = false;
      else field += char;
    } else if (char === '"') quoted = true;
    else if (char === ",") { row.push(field); field = ""; }
    else if (char === "\n") { row.push(field.replace(/\r$/, "")); rows.push(row); row = []; field = ""; }
    else field += char;
  }
  if (quoted) throw new Error("CSV contains an unclosed quoted field.");
  if (field || row.length) { row.push(field.replace(/\r$/, "")); rows.push(row); }
  return rows.filter((item) => item.some((value) => value.trim()));
}

function normalizeHeader(value: string) { return value.replace(/^\uFEFF/, "").trim().toLowerCase().replace(/[\s-]+/g, "_"); }
function indexOf(headers: string[], ...aliases: string[]) { return headers.findIndex((header) => aliases.includes(header)); }
function numberOrUndefined(value: string | undefined): number | undefined { if (value === undefined || value.trim() === "") return undefined; const number = Number(value.replaceAll(",", "")); return Number.isFinite(number) && number >= 0 ? number : undefined; }
function hash(value: string, salt: string) { return createHash("sha256").update(`${salt}:${value}`).digest("hex"); }

export async function getDataset(): Promise<DatasetInfo | null> {
  try { return JSON.parse(await readFile(getDataFile(), "utf8")) as DatasetInfo; }
  catch (error) { if ((error as NodeJS.ErrnoException).code === "ENOENT") return null; throw error; }
}

async function readPosts(): Promise<PostRecord[]> {
  try { const stored = JSON.parse(await readFile(getPostsFile(), "utf8")) as { posts: PostRecord[] }; return stored.posts; }
  catch (error) { if ((error as NodeJS.ErrnoException).code === "ENOENT") return []; throw error; }
}

function median(values: number[]) { const sorted = [...values].sort((a, b) => a - b); if (!sorted.length) return undefined; const middle = Math.floor(sorted.length / 2); return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2; }

function summarizeCreator(id: string, creatorPosts: PostRecord[]): CreatorSummary {
  const topicCounts = new Map<string, number>();
  for (const post of creatorPosts) for (const tag of post.hashtags) topicCounts.set(tag, (topicCounts.get(tag) ?? 0) + 1);
  const sorted = [...creatorPosts].sort((a, b) => a.postedAt.localeCompare(b.postedAt));
  const views = creatorPosts.flatMap((post) => post.views === undefined ? [] : [post.views]);
  const followers = creatorPosts.flatMap((post) => post.followers === undefined ? [] : [post.followers]);
  return { id, postCount: creatorPosts.length, medianLikes: median(creatorPosts.map((post) => post.likes)) ?? 0, medianComments: median(creatorPosts.map((post) => post.comments)) ?? 0, ...(views.length ? { medianViews: median(views) } : {}), ...(followers.length ? { medianFollowers: median(followers) } : {}), topTopics: [...topicCounts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5).map(([topic]) => topic), firstPostAt: sorted[0].postedAt, latestPostAt: sorted.at(-1)!.postedAt };
}

export async function listCreators(): Promise<CreatorSummary[]> {
  const posts = await readPosts();
  const grouped = new Map<string, PostRecord[]>();
  for (const post of posts) {
    const group = grouped.get(post.creatorKey);
    if (group) group.push(post);
    else grouped.set(post.creatorKey, [post]);
  }
  return [...grouped.entries()].map(([id, creatorPosts]) => summarizeCreator(id, creatorPosts)).sort((a, b) => (b.medianLikes + b.medianComments) - (a.medianLikes + a.medianComments));
}

export async function getCreator(id: string) {
  const posts = (await readPosts()).filter((post) => post.creatorKey === id).sort((a, b) => b.postedAt.localeCompare(a.postedAt));
  if (!posts.length) return undefined;
  const summary = summarizeCreator(id, posts);
  const observedMedian = summary.medianLikes + summary.medianComments;
  const flagged = posts.filter((post) => observedMedian > 0 && post.likes + post.comments > observedMedian * 5);
  return { summary, posts: posts.slice(0, 100).map(({ postKey, postedAt, likes, comments, views, followers, hashtags, sponsored, mediaType }) => ({ postKey, postedAt, likes, comments, views, followers, hashtags, sponsored, mediaType })), audit: { flaggedPostCount: flagged.length, note: "Large differences from this creator’s own median are review signals only. They do not establish manipulation or misconduct." } };
}

export async function getTrendSnapshot() {
  const posts = await readPosts();
  if (!posts.length) return { available: false as const, topics: [], latestPostAt: undefined, windowDays: 30 };
  let latestTime = -Infinity;
  for (const post of posts) {
    const time = Date.parse(post.postedAt);
    if (Number.isFinite(time) && time > latestTime) latestTime = time;
  }
  if (!Number.isFinite(latestTime)) return { available: false as const, topics: [], latestPostAt: undefined, windowDays: 30 };
  const window = 30 * 24 * 60 * 60 * 1000;
  const current = new Map<string, number>(), previous = new Map<string, number>();
  for (const post of posts) {
    const time = Date.parse(post.postedAt);
    if (!Number.isFinite(time)) continue;
    const target = time > latestTime - window ? current : time > latestTime - 2 * window ? previous : undefined;
    if (target) for (const topic of post.hashtags) target.set(topic, (target.get(topic) ?? 0) + 1);
  }
  const topics = [...current.entries()].sort((a, b) => b[1] - a[1]).slice(0, 20).map(([topic, postCount]) => {
    const previousCount = previous.get(topic) ?? 0;
    return { topic, postCount, previousCount, changePercent: previousCount ? Math.round(((postCount - previousCount) / previousCount) * 100) : undefined };
  });
  return { available: true as const, topics, latestPostAt: new Date(latestTime).toISOString(), windowDays: 30 };
}

export async function importDataset(input: { csv: string; title: string; sourceUrl: string; license: string; permissionStatement: string }): Promise<DatasetInfo> {
  if (input.csv.length > 25_000_000) throw new Error("Dataset is larger than the 25 MB local import limit.");
  const rows = parseCsv(input.csv);
  if (rows.length < 2) throw new Error("The CSV needs a header row and at least one post record.");
  if (rows.length > 250_001) throw new Error("The local importer accepts up to 250,000 posts at a time.");
  const headers = rows[0].map(normalizeHeader);
  if (new Set(headers).size !== headers.length) throw new Error("CSV column names must be unique.");
  const creatorIndex = indexOf(headers, "creator_id", "account_id", "author_id");
  const dateIndex = indexOf(headers, "timestamp", "posted_at", "created_at", "date");
  const likesIndex = indexOf(headers, "likes", "like_count");
  const commentsIndex = indexOf(headers, "comments", "comment_count");
  if ([creatorIndex, dateIndex, likesIndex, commentsIndex].some((index) => index < 0)) throw new Error("Required columns: creator_id (or account_id), timestamp, likes, and comments.");
  const sensitive = headers.filter((header) => /^(username|user_name|handle|creator_handle|author_handle|ig_handle|social_handle|full_name|first_name|last_name|creator_name|author_name|name|email|email_address|phone|phone_number|mobile|address|profile_url|account_url)$/.test(header));
  if (sensitive.length) throw new Error(`Remove personal identifier columns before import: ${sensitive.join(", ")}. Public creator handles are not retained by this workspace.`);
  const viewsIndex = indexOf(headers, "views", "view_count", "video_views");
  const followersIndex = indexOf(headers, "followers", "follower_count", "followers_at_post");
  const postIndex = indexOf(headers, "post_id", "media_id", "id");
  const hashtagsIndex = indexOf(headers, "hashtags", "tags");
  const sponsoredIndex = indexOf(headers, "sponsored", "is_sponsored", "paid_partnership");
  const mediaIndex = indexOf(headers, "media_type", "format", "post_type");
  const salt = randomUUID();
  const posts: PostRecord[] = [];
  const creators = new Set<string>();
  let dropped = 0;
  for (let rowIndex = 1; rowIndex < rows.length; rowIndex += 1) {
    const row = rows[rowIndex];
    const creator = row[creatorIndex]?.trim();
    const posted = new Date(row[dateIndex] ?? "");
    const likes = numberOrUndefined(row[likesIndex]);
    const comments = numberOrUndefined(row[commentsIndex]);
    if (!creator || Number.isNaN(posted.valueOf()) || likes === undefined || comments === undefined) { dropped += 1; continue; }
    const creatorKey = hash(creator, salt);
    const postKey = hash(row[postIndex]?.trim() || `${creator}:${posted.toISOString()}:${rowIndex}`, salt);
    creators.add(creatorKey);
    const hashtags = (row[hashtagsIndex] ?? "").split(/[;|\s]+/).map((tag) => tag.trim().replace(/^#/, "").toLowerCase()).filter((tag) => /^[\p{L}\p{N}_]{2,50}$/u.test(tag)).slice(0, 40);
    const sponsoredText = row[sponsoredIndex]?.trim().toLowerCase();
    const views = numberOrUndefined(row[viewsIndex]);
    const followers = numberOrUndefined(row[followersIndex]);
    posts.push({ creatorKey, postKey, postedAt: posted.toISOString(), likes, comments, ...(views !== undefined ? { views } : {}), ...(followers !== undefined ? { followers } : {}), hashtags, ...(sponsoredText ? { sponsored: ["1", "true", "yes", "sponsored", "paid"].includes(sponsoredText) } : {}), ...(row[mediaIndex]?.trim() ? { mediaType: row[mediaIndex].trim().slice(0, 50) } : {}) });
  }
  if (posts.length === 0) throw new Error("No usable records were found. Check dates, creator IDs, likes, and comments.");
  const info: DatasetInfo = { id: randomUUID(), title: input.title.trim(), sourceUrl: input.sourceUrl.trim(), license: input.license.trim(), permissionStatement: input.permissionStatement.trim(), importedAt: new Date().toISOString(), rowCount: posts.length, creatorCount: creators.size, missingViews: posts.filter((post) => post.views === undefined).length, viewsAvailable: posts.some((post) => post.views !== undefined), fields: headers, notices: ["Creator and post identifiers were pseudonymized with a dataset-specific salt; original identifiers were discarded.", ...(dropped ? [`${dropped} rows were excluded because a required value or timestamp was invalid.`] : []), ...(viewsIndex < 0 ? ["No view-count column was supplied. View predictions are unavailable."] : [])] };
  const dataDirectory = getDataDirectory();
  const dataFile = getDataFile();
  const postsFile = getPostsFile();
  const txId = randomUUID();
  const dataTemp = `${dataFile}.${txId}.tmp`;
  const postsTemp = `${postsFile}.${txId}.tmp`;
  await mkdir(dataDirectory, { recursive: true });
  try {
    await writeFile(postsTemp, JSON.stringify({ posts }), "utf8");
    await writeFile(dataTemp, JSON.stringify(info, null, 2), "utf8");
    await rename(postsTemp, postsFile);
    await rename(dataTemp, dataFile);
  } catch (error) {
    await unlink(postsTemp).catch(() => undefined);
    await unlink(dataTemp).catch(() => undefined);
    throw error;
  }
  await rm(path.join(dataDirectory, "models"), { recursive: true, force: true });
  return info;
}

export async function removeDataset() {
  for (const file of [getDataFile(), getPostsFile()]) { try { await unlink(file); } catch (error) { if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error; } }
  await rm(path.join(getDataDirectory(), "models"), { recursive: true, force: true });
}
