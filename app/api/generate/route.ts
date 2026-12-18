import { NextResponse } from "next/server";
import { BriefSchema } from "@/lib/schemas";
import { generatePackage } from "@/lib/orchestrator";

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

  const parsed = BriefSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Invalid brief",
        issues: parsed.error.issues,
      },
      { status: 422 },
    );
  }

  try {
    const { pkg, trace } = await generatePackage(parsed.data);
    return NextResponse.json({ package: pkg, trace });
  } catch (err) {
    return NextResponse.json(
      { error: (err as Error).message ?? "Generation failed" },
      { status: 500 },
    );
  }
}
