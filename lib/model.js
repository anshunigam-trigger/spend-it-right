import { readFile } from "node:fs/promises";
import path from "node:path";

function getReportPath() {
  const dataDirectory = path.resolve(process.env.SPEND_IT_RIGHT_DATA_DIR ?? "./data/local");
  return path.join(dataDirectory, "models", "model-report.json");
}

export async function getModelReport() {
  try { return JSON.parse(await readFile(getReportPath(), "utf8")); }
  catch (error) { if (error?.code === "ENOENT") return null; throw error; }
}
