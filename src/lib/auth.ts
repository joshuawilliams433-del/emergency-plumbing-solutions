import "server-only";

import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cookies, headers } from "next/headers";

/*
 * Admin login (shared by every site in the panel)
 * ------------------------------------------------
 * One password, set as the ADMIN_PASSWORD environment variable.
 * A successful login sets a signed, http-only cookie that lasts 30 days.
 * Changing ADMIN_PASSWORD signs everyone out.
 */

const COOKIE_NAME = "eps_admin";
const SESSION_DAYS = 30;
const MIN_PASSWORD_LENGTH = 10;

function password(): string | null {
  const value = process.env.ADMIN_PASSWORD?.trim();
  return value && value.length >= MIN_PASSWORD_LENGTH ? value : null;
}

export function adminConfigured(): boolean {
  return password() !== null;
}

export const ADMIN_MIN_PASSWORD_LENGTH = MIN_PASSWORD_LENGTH;

function signingKey(secret: string): Buffer {
  return createHash("sha256")
    .update(`eps-admin-session:${secret}:${process.env.ADMIN_SESSION_SECRET ?? ""}`)
    .digest();
}

function sign(expires: string, secret: string): string {
  return createHmac("sha256", signingKey(secret)).update(expires).digest("hex");
}

function safeEqual(a: string, b: string): boolean {
  const left = createHash("sha256").update(a).digest();
  const right = createHash("sha256").update(b).digest();
  return timingSafeEqual(left, right);
}

export async function isAdmin(): Promise<boolean> {
  const secret = password();
  if (!secret) return false;

  const value = (await cookies()).get(COOKIE_NAME)?.value;
  if (!value) return false;

  const [expires, signature] = value.split(".");
  if (!expires || !signature) return false;
  if (!/^\d+$/.test(expires) || Number(expires) < Date.now()) return false;

  return safeEqual(signature, sign(expires, secret));
}

/** Use at the top of every admin server action. */
export async function requireAdmin(): Promise<void> {
  if (!(await isAdmin())) throw new Error("Not signed in.");
}

/* Basic brute-force protection: 8 wrong passwords locks that visitor out
   for 15 minutes. (Kept in memory, so it is per server instance.) */
const WINDOW_MS = 15 * 60 * 1000;
const MAX_ATTEMPTS = 8;
const attempts = new Map<string, { count: number; resetAt: number }>();

async function clientKey(): Promise<string> {
  const list = await headers();
  return (
    list.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    list.get("x-real-ip") ||
    "unknown"
  );
}

export type LoginResult = { ok: true } | { ok: false; error: string };

export async function attemptLogin(candidate: string): Promise<LoginResult> {
  const secret = password();
  if (!secret) {
    return { ok: false, error: "The admin password has not been set up yet." };
  }

  const key = await clientKey();
  const now = Date.now();
  const record = attempts.get(key);

  if (record && record.resetAt > now && record.count >= MAX_ATTEMPTS) {
    return {
      ok: false,
      error: "Too many attempts. Please wait 15 minutes and try again.",
    };
  }

  // Slow every attempt down a little.
  await new Promise((resolve) => setTimeout(resolve, 500));

  if (!safeEqual(candidate, secret)) {
    if (!record || record.resetAt <= now) {
      attempts.set(key, { count: 1, resetAt: now + WINDOW_MS });
    } else {
      record.count += 1;
    }
    return { ok: false, error: "That password isn't right." };
  }

  attempts.delete(key);

  const expires = String(now + SESSION_DAYS * 24 * 60 * 60 * 1000);
  (await cookies()).set(COOKIE_NAME, `${expires}.${sign(expires, secret)}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_DAYS * 24 * 60 * 60,
  });

  return { ok: true };
}

export async function signOut(): Promise<void> {
  (await cookies()).set(COOKIE_NAME, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
}
