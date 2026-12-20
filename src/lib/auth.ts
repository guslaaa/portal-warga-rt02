import crypto from "crypto";
import { cookies } from "next/headers";

const COOKIE_NAME = "rt02_session";
const SECRET = process.env.SESSION_SECRET || "default-dev-secret-rt02";

export interface SessionUser {
  id: string;
  nama: string;
  email: string;
  role: "super_admin" | "pengurus";
  jabatan: string | null;
}

function sign(payload: string) {
  return crypto.createHmac("sha256", SECRET).update(payload).digest("base64url");
}

export function createSessionToken(user: SessionUser): string {
  const payload = Buffer.from(JSON.stringify(user)).toString("base64url");
  const signature = sign(payload);
  return `${payload}.${signature}`;
}

export function verifySessionToken(token: string): SessionUser | null {
  try {
    const [payload, signature] = token.split(".");
    if (!payload || !signature) return null;
    if (sign(payload) !== signature) return null;
    return JSON.parse(Buffer.from(payload, "base64url").toString("utf-8")) as SessionUser;
  } catch {
    return null;
  }
}

export async function getSession(): Promise<SessionUser | null> {
  const store = await cookies();
  const token = store.get(COOKIE_NAME)?.value;
  if (!token) return null;
  return verifySessionToken(token);
}

export const SESSION_COOKIE_NAME = COOKIE_NAME;
