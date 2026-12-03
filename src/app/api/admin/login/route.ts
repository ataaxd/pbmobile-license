import { NextResponse } from "next/server";
import { SignJWT } from "jose";
import { body, jsonError } from "@/lib/http";
import { verifyAdmin } from "@/lib/auth";
export const runtime = "nodejs";
export async function POST(req: Request) {
  const data = await body(req);
  const username = typeof data?.username === "string" ? data.username : "";
  const password = typeof data?.password === "string" ? data.password : "";
  if (!await verifyAdmin(username, password)) return jsonError("LOGIN_FAILED", 401);
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 32) return jsonError("SERVER_CONFIG_ERROR", 500);
  const token = await new SignJWT({ role: "admin" }).setProtectedHeader({ alg: "HS256" })
    .setIssuedAt().setExpirationTime("8h").sign(new TextEncoder().encode(secret));
  const response = NextResponse.json({ ok: true });
  response.cookies.set("pb_admin", token, { httpOnly: true, secure: true, sameSite: "strict", path: "/", maxAge: 28800 });
  return response;
}
