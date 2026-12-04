import { jwtVerify } from "jose";

export async function isAdminRequest(req: Request) {
  const token = req.headers.get("cookie")?.split(";").map(v => v.trim()).find(v => v.startsWith("pb_admin="))?.slice("pb_admin=".length);
  const secret = process.env.JWT_SECRET;
  if (!token || !secret || secret.length < 32) return false;
  try {
    const { payload } = await jwtVerify(token, new TextEncoder().encode(secret));
    return payload.role === "admin";
  } catch { return false; }
}
