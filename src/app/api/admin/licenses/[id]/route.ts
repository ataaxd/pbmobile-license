import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { db } from "@/lib/db";
import { body, jsonError } from "@/lib/http";
import { isAdminRequest } from "@/lib/admin";
export const runtime = "nodejs";

type Context = { params: { id: string } };
export async function PATCH(req: Request, { params }: Context) {
  if (!await isAdminRequest(req)) return jsonError("UNAUTHORIZED", 401);
  if (!ObjectId.isValid(params.id)) return jsonError("INVALID_ID", 400);
  const data = await body(req);
  const col = (await db()).collection("licenses");
  const id = new ObjectId(params.id);
  if (data?.action === "reset_hwid") {
    const result = await col.updateOne({ _id: id }, { $set: { hwid: null, status: "unused", activatedAt: null }, $unset: { lastSeenAt: "" } });
    return NextResponse.json({ ok: true, modified: result.modifiedCount });
  }
  if (data?.action === "revoke") {
    const result = await col.updateOne({ _id: id }, { $set: { status: "revoked", revokedAt: new Date() } });
    return NextResponse.json({ ok: true, modified: result.modifiedCount });
  }
  if (data?.action === "restore") {
    const license = await col.findOne({ _id: id });
    if (!license) return jsonError("NOT_FOUND", 404);
    if (license.expiresAt && new Date(license.expiresAt) <= new Date()) return jsonError("LICENSE_EXPIRED", 409);
    await col.updateOne({ _id: id }, { $set: { status: license.hwid ? "active" : "unused" }, $unset: { revokedAt: "" } });
    return NextResponse.json({ ok: true });
  }
  return jsonError("UNKNOWN_ACTION");
}
