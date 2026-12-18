import { NextResponse } from "next/server";
import { getProviderHealth } from "@/lib/providers";

export const runtime = "nodejs";

export async function GET() {
  return NextResponse.json({
    ok: true,
    providers: getProviderHealth(),
  });
}
