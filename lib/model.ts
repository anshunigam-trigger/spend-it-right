import { readFile } from "node:fs/promises";
import path from "node:path";

export type ModelReport = {
  status: string;
  version: string;
  trainedAt: string;
  datasetId: string;
  datasetTitle: string;
  datasetSourceUrl?: string;
  datasetLicense?: string;
  exampleCounts: { train: number; validation: number; test: number };
  metrics: Record<string, { mae: number; rmse: number; r2: number | null; recent_average_baseline_mae: number; test_interval_coverage: number; mean_interval_width: number; interval_level: number }>;
  trainWindow: [string, string];
  validationWindow: [string, string];
  testWindow: [string, string];
  limitations: string[];
};

function getReportPath() {
  const dataDirectory = path.resolve(process.env.SPEND_IT_RIGHT_DATA_DIR ?? "./data/local");
  return path.join(dataDirectory, "models", "model-report.json");
}

export async function getModelReport(): Promise<ModelReport | null> {
  try { return JSON.parse(await readFile(getReportPath(), "utf8")) as ModelReport; }
  catch (error) { if ((error as NodeJS.ErrnoException).code === "ENOENT") return null; throw error; }
}
