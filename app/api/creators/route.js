import { NextResponse } from "next/server";
import { getDataset, listCreators } from "@/lib/dataset";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    return NextResponse.json({ dataset: await getDataset(), creators: await listCreators() });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Could not load creators." }, { status: 500 });
  }
}
