import { NextResponse } from "next/server";
import { RefineRequestSchema } from "@/lib/schemas";
import { refineSection } from "@/lib/orchestrator";

export const runtime = "nodejs";

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON body" },
      { status: 400 },
    );
  }

  const parsed = RefineRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid request", issues: parsed.error.issues },
      { status: 422 },
    );
  }

  try {
    const { section, data, trace } = await refineSection(parsed.data);
    return NextResponse.json({ section, data, trace });
  } catch (err) {
    return NextResponse.json(
      { error: (err as Error).message ?? "Refine failed" },
      { status: 500 },
    );
  }
}
