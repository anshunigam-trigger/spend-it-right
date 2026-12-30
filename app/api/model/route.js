import { execFile } from "node:child_process";
import { existsSync } from "node:fs";
import { promisify } from "node:util";
import path from "node:path";
import { NextResponse } from "next/server";
import { getDataset } from "@/lib/dataset";
import { getModelReport } from "@/lib/model";

const run = promisify(execFile);
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function resolvePythonExecutable() {
  if (process.env.PYTHON_EXECUTABLE) return process.env.PYTHON_EXECUTABLE;
  const venvPython = path.join(
    process.cwd(),
    ".venv",
    process.platform === "win32" ? "Scripts" : "bin",
    process.platform === "win32" ? "python.exe" : "python",
  );
  return existsSync(venvPython) ? venvPython : "python";
}

export async function GET() {
  try {
    return NextResponse.json({ model: await getModelReport() });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Could not read model report." }, { status: 500 });
  }
}

export async function POST() {
  let dataset;
  try {
    dataset = await getDataset();
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Could not inspect dataset." }, { status: 500 });
  }
  if (!dataset) return NextResponse.json({ error: "Import an authorized dataset before training." }, { status: 409 });
  const dataDirectory = path.resolve(process.env.SPEND_IT_RIGHT_DATA_DIR ?? "./data/local");
  const python = resolvePythonExecutable();
  try {
    const { stdout } = await run(python, ["ml/train.py", "--input-dir", dataDirectory, "--artifact-dir", path.join(dataDirectory, "models")], { cwd: process.cwd(), timeout: 120_000, maxBuffer: 2_000_000, windowsHide: true });
    const report = JSON.parse(stdout.trim());
    return NextResponse.json({ model: report });
  } catch (error) {
    const commandError = error;
    const stderrLastLine = commandError?.stderr?.trim().split(/\r?\n/).filter(Boolean).at(-1);
    const message = commandError?.code === "ENOENT"
      ? "Python is unavailable. Install Python dependencies from ml/requirements.txt and set PYTHON_EXECUTABLE if needed."
      : stderrLastLine || commandError?.message || "Training failed.";
    return NextResponse.json({ error: message }, { status: 422 });
  }
}
