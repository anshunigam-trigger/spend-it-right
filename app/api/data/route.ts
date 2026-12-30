import { NextResponse } from "next/server";
import { getDataset, importDataset, removeDataset } from "@/lib/dataset";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    return NextResponse.json({ dataset: await getDataset() });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Could not load dataset metadata." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  let form: FormData;
  try { form = await request.formData(); } catch { return NextResponse.json({ error: "Send the dataset as a multipart form." }, { status: 400 }); }
  const file = form.get("file");
  const title = form.get("title");
  const sourceUrl = form.get("sourceUrl");
  const license = form.get("license");
  const permissionStatement = form.get("permissionStatement");
  const consent = form.get("permissionConfirmed");
  if (!(file instanceof File) || !file.name.toLowerCase().endsWith(".csv")) return NextResponse.json({ error: "Choose a CSV file." }, { status: 400 });
  if (file.size > 25_000_000) return NextResponse.json({ error: "Dataset is larger than the 25 MB local import limit." }, { status: 413 });
  if (typeof title !== "string" || title.trim().length < 3 || title.length > 180) return NextResponse.json({ error: "Enter a dataset title." }, { status: 400 });
  if (typeof sourceUrl !== "string") return NextResponse.json({ error: "Enter the dataset source URL." }, { status: 400 });
  try { const url = new URL(sourceUrl); if (!["https:", "http:"].includes(url.protocol)) throw new Error(); } catch { return NextResponse.json({ error: "Enter a valid HTTP or HTTPS source URL." }, { status: 400 }); }
  if (typeof license !== "string" || license.trim().length < 3 || license.length > 300) return NextResponse.json({ error: "Record the dataset license or terms." }, { status: 400 });
  if (typeof permissionStatement !== "string" || permissionStatement.trim().length < 15 || permissionStatement.length > 1000) return NextResponse.json({ error: "Describe why this data may be used for this product." }, { status: 400 });
  if (consent !== "yes") return NextResponse.json({ error: "Confirm you have permission to use this dataset." }, { status: 400 });
  try {
    const dataset = await importDataset({ csv: await file.text(), title, sourceUrl, license, permissionStatement });
    return NextResponse.json({ dataset }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Dataset import failed." }, { status: 422 });
  }
}

export async function DELETE() {
  try {
    await removeDataset();
    return NextResponse.json({ removed: true });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Could not remove dataset." }, { status: 500 });
  }
}
