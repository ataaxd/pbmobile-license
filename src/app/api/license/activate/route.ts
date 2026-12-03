import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { db } from "@/lib/db";
import { body, jsonError } from "@/lib/http";
import { issueLicenseToken } from "@/lib/auth";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const data = await body(req);
  const key = typeof data?.key === "string" ? data.key.trim() : "";
  const hwid = typeof data?.hwid === "string" ? data.hwid.trim() : "";
  if (!key || !hwid || hwid.length > 256) return jsonError("key dan hwid wajib diisi");
  const database = await db();
  const licenses = database.collection<any>("licenses");
  const license = await licenses.findOne({ key });
  if (!license) return jsonError("LICENSE_NOT_FOUND", 404);
  if (license.status === "revoked") return jsonError("LICENSE_REVOKED", 403);
  if (license.expiresAt && new Date(license.expiresAt) <= new Date()) return jsonError("LICENSE_EXPIRED", 403);
  if (license.hwid && license.hwid !== hwid) return jsonError("DEVICE_MISMATCH", 403);

  await licenses.updateOne(
    { _id: license._id },
    {
      $set: {
        hwid,
        status: "active",
        activatedAt: license.activatedAt || new Date(),
        lastSeenAt: new Date()
      },
      $push: {
        activations: {
          id: randomUUID(),
          hwid,
          at: new Date()
        }
      }
    } as any
  );
  const token = await issueLicenseToken(String(license._id), hwid);
  return NextResponse.json({ ok: true, token, expiresAt: license.expiresAt || null });
}
