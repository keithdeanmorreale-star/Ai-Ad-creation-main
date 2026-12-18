import { NextResponse } from "next/server";
import { RegenerateRequestSchema } from "@/lib/schemas";
import { regenerateSection } from "@/lib/orchestrator";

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

  const parsed = RegenerateRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid request", issues: parsed.error.issues },
      { status: 422 },
    );
  }

  try {
    const { section, data, trace } = await regenerateSection(
      parsed.data.brief,
      parsed.data.section,
      parsed.data.current,
    );
    return NextResponse.json({ section, data, trace });
  } catch (err) {
    return NextResponse.json(
      { error: (err as Error).message ?? "Regeneration failed" },
      { status: 500 },
    );
  }
}
