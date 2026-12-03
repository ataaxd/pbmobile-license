import { NextResponse } from "next/server";
import { randomBytes } from "crypto";
import { jwtVerify } from "jose";
import { db } from "@/lib/db";
import { body, jsonError } from "@/lib/http";
export const runtime = "nodejs";

async function authorized(req: Request) {
  const token = req.headers.get("cookie")?.split(";").map(x=>x.trim()).find(x=>x.startsWith("pb_admin="))?.slice(9);
  const secret = process.env.JWT_SECRET;
  if (!token || !secret) return false;
  try { const { payload } = await jwtVerify(token, new TextEncoder().encode(secret)); return payload.role === "admin"; }
  catch { return false; }
}
export async function GET(req: Request) {
  if (!await authorized(req)) return jsonError("UNAUTHORIZED", 401);
  const items = await (await db()).collection("licenses").find({}, { projection: { key: 0 } }).sort({ createdAt: -1 }).limit(200).toArray();
  return NextResponse.json({ ok: true, licenses: items });
}
export async function POST(req: Request) {
  if (!await authorized(req)) return jsonError("UNAUTHORIZED", 401);
  const data = await body(req);
  const days = Number(data?.days);
  const count = Math.min(50, Math.max(1, Number(data?.count) || 1));
  if (!Number.isInteger(days) || days < 1 || days > 3650) return jsonError("days harus 1 sampai 3650");
  const database = await db();
  const docs = Array.from({ length: count }, () => ({
    key: "PBH-" + randomBytes(9).toString("hex").toUpperCase(),
    status: "unused", hwid: null, createdAt: new Date(),
    expiresAt: new Date(Date.now() + days * 86400000), activatedAt: null, lastSeenAt: null
  }));
  await database.collection("licenses").insertMany(docs);
  return NextResponse.json({ ok: true, generated: docs }, { status: 201 });
}
