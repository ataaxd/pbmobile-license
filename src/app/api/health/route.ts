// GITHUB-SOURCE-TEST-1204
import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export const runtime = "nodejs";

export async function GET() {
  try {
    const database = await db();
    await database.command({ ping: 1 });

    return NextResponse.json({
      ok: true,
      service: "pbmobile-license",
      database: "connected",
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error("MongoDB health check failed:", error);

    return NextResponse.json({
      ok: false,
      service: "pbmobile-license",
      database: "disconnected"
    }, { status: 500 });
  }
}
