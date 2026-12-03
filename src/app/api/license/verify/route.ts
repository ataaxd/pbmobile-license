import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { db } from "@/lib/db";
import { body, jsonError } from "@/lib/http";
import { verifyLicenseToken } from "@/lib/auth";
export const runtime = "nodejs";

export async function POST(req: Request) {
  const data = await body(req);
  const token = typeof data?.token === "string" ? data.token : "";
  if (!token) return jsonError("token wajib diisi");
  try {
    const payload = await verifyLicenseToken(token);
    if (!ObjectId.isValid(payload.licenseId)) return jsonError("INVALID_TOKEN", 401);
    const license = await (await db()).collection("licenses").findOne({ _id: new ObjectId(payload.licenseId) });
    if (!license || license.status === "revoked") return jsonError("LICENSE_INVALID", 403);
    if (license.hwid !== payload.hwid) return jsonError("DEVICE_MISMATCH", 403);
    if (license.expiresAt && new Date(license.expiresAt) <= new Date()) return jsonError("LICENSE_EXPIRED", 403);
    await (await db()).collection("licenses").updateOne({ _id: license._id }, { $set: { lastSeenAt: new Date() } });
    return NextResponse.json({ ok: true, valid: true, expiresAt: license.expiresAt || null });
  } catch { return jsonError("INVALID_TOKEN", 401); }
}
