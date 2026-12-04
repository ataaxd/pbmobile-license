import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { jsonError } from "@/lib/http";
import { isAdminRequest } from "@/lib/admin";
export const runtime = "nodejs";
export async function GET(req: Request) {
  if (!await isAdminRequest(req)) return jsonError("UNAUTHORIZED", 401);
  const col = (await db()).collection("licenses");
  const [total, active, unused, revoked, expired, online, recent] = await Promise.all([
    col.countDocuments(), col.countDocuments({ status: "active" }), col.countDocuments({ status: "unused" }), col.countDocuments({ status: "revoked" }),
    col.countDocuments({ expiresAt: { $lte: new Date() }, status: { $ne: "revoked" } }),
    col.countDocuments({ status: "active", lastSeenAt: { $gte: new Date(Date.now() - 2 * 60 * 1000) } }),
    col.find({ lastSeenAt: { $exists: true } }, { projection: { key: 0 } }).sort({ lastSeenAt: -1 }).limit(8).toArray()
  ]);
  return NextResponse.json({ ok: true, stats: { total, active, unused, revoked, expired, online }, recent });
}
