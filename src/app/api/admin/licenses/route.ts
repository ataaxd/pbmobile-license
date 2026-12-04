import { NextResponse } from "next/server";
import { randomBytes } from "crypto";
import { db } from "@/lib/db";
import { body, jsonError } from "@/lib/http";
import { isAdminRequest } from "@/lib/admin";
export const runtime = "nodejs";

export async function GET(req: Request) {
  if (!await isAdminRequest(req)) return jsonError("UNAUTHORIZED", 401);
  const items = await (await db()).collection("licenses").find({}).sort({ createdAt: -1 }).limit(500).toArray();
  return NextResponse.json({ ok: true, licenses: items });
}
export async function POST(req: Request) {
  if (!await isAdminRequest(req)) return jsonError("UNAUTHORIZED", 401);
  const data = await body(req);
  const days = Number(data?.days);
  const count = Number(data?.count ?? 1);
  const prefix = typeof data?.prefix === "string" && /^[A-Z0-9]{2,8}$/.test(data.prefix) ? data.prefix : "PBH";
  if (!Number.isInteger(days) || days < 1 || days > 3650) return jsonError("days harus 1 sampai 3650");
  if (!Number.isInteger(count) || count < 1 || count > 50) return jsonError("count harus 1 sampai 50");
  const docs = Array.from({ length: count }, () => ({ key: `${prefix}-${randomBytes(9).toString("hex").toUpperCase()}`, status: "unused", hwid: null, createdAt: new Date(), expiresAt: new Date(Date.now() + days * 86400000), activatedAt: null, lastSeenAt: null, activations: [] }));
  await (await db()).collection("licenses").insertMany(docs);
  return NextResponse.json({ ok: true, generated: docs }, { status: 201 });
}
