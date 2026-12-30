import { NextResponse } from "next/server";
import { getDataset, getTrendSnapshot } from "@/lib/dataset";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    return NextResponse.json({ dataset: await getDataset(), snapshot: await getTrendSnapshot() });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Could not load trends." }, { status: 500 });
  }
}
