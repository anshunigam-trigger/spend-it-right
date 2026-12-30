import { NextResponse } from "next/server";
import { getCreator, getDataset } from "@/lib/dataset";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  try {
    const creator = await getCreator(id);
    if (!creator) return NextResponse.json({ error: "Creator record not found." }, { status: 404 });
    return NextResponse.json({ creator, dataset: await getDataset() });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Could not load creator record." }, { status: 500 });
  }
}
