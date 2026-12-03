import { SignJWT, jwtVerify } from "jose";
import bcrypt from "bcryptjs";

const secret = () => {
  const value = process.env.JWT_SECRET;
  if (!value || value.length < 32) throw new Error("JWT_SECRET must be at least 32 characters");
  return new TextEncoder().encode(value);
};

export async function issueLicenseToken(licenseId: string, hwid: string) {
  return new SignJWT({ licenseId, hwid, typ: "license" })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt().setExpirationTime("30d").sign(secret());
}

export async function verifyLicenseToken(token: string) {
  const { payload } = await jwtVerify(token, secret());
  if (payload.typ !== "license" || typeof payload.licenseId !== "string" || typeof payload.hwid !== "string") {
    throw new Error("Invalid token");
  }
  return payload as { licenseId: string; hwid: string; typ: string };
}

export async function verifyAdmin(username: string, password: string) {
  if (username !== process.env.ADMIN_USERNAME) return false;
  const hash = process.env.ADMIN_PASSWORD_HASH;
  if (!hash) return false;
  return bcrypt.compare(password, hash);
}
