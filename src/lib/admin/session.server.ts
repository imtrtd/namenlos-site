/**
 * Single-administrator sign-in (server-only).
 *
 * The password lives in the ADMIN_PASSWORD secret of the hosting project; it is
 * never stored in the database or the repository. A login sets a signed,
 * http-only cookie. Changing the password signs every session out.
 */
import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { deleteCookie, getCookie, getRequest, setCookie } from "@tanstack/react-start/server";
import { assertSameSiteRequest } from "@/lib/auth/isolation.server";
import { getSql } from "@/lib/db";

const COOKIE = "__Host-namenlos-admin";
const TTL_SECONDS = 12 * 60 * 60;
const MIN_PASSWORD = 12;
const COOKIE_OPTIONS = { httpOnly: true, secure: true, sameSite: "strict", path: "/" } as const;

function password(): string | null {
  const value = process.env.ADMIN_PASSWORD?.trim();
  return value && value.length >= MIN_PASSWORD ? value : null;
}

export const adminConfigured = () => password() !== null;

const digest = (value: string) => createHash("sha256").update(value).digest();
const sign = (expires: number, secret: string) =>
  createHmac("sha256", digest(`session:${secret}`)).update(String(expires)).digest("hex");

export function isAdmin(): boolean {
  const secret = password();
  const raw = getCookie(COOKIE);
  if (!secret || !raw) return false;
  const [exp, mac] = raw.split(".");
  const expires = Number(exp);
  if (!expires || !mac || expires < Date.now()) return false;
  return timingSafeEqual(digest(mac), digest(sign(expires, secret)));
}

/** Guard for every server function that changes data. */
export function requireAdmin(): void {
  assertSameSiteRequest();
  if (!isAdmin()) throw new Error("Unauthorized");
}

export type LoginResult = "ok" | "wrong" | "locked" | "not-configured" | "no-database";

export async function login(attempt: string): Promise<LoginResult> {
  assertSameSiteRequest();
  const secret = password();
  if (!secret) return "not-configured";
  const ip = getRequest()?.headers.get("cf-connecting-ip") ?? "local";
  try {
    // Attempts are counted in the database; without it, refuse instead of
    // allowing unlimited guesses.
    const sql = await getSql();
    await sql`delete from admin_login_attempts where at < now() - interval '1 day'`;
    const [row] = await sql<{ mine: number; total: number }>`
      select count(*) filter (where ip = ${ip})::int as mine, count(*)::int as total
      from admin_login_attempts where at > now() - interval '15 minutes'`;
    if (row.mine >= 5 || row.total >= 50) return "locked";
    if (!timingSafeEqual(digest(attempt), digest(secret))) {
      await sql`insert into admin_login_attempts (ip) values (${ip})`;
      return "wrong";
    }
  } catch (err) {
    console.error("[admin] login unavailable", err);
    return "no-database";
  }
  const expires = Date.now() + TTL_SECONDS * 1000;
  setCookie(COOKIE, `${expires}.${sign(expires, secret)}`, {
    ...COOKIE_OPTIONS,
    maxAge: TTL_SECONDS,
  });
  return "ok";
}

export function logout(): void {
  assertSameSiteRequest();
  deleteCookie(COOKIE, COOKIE_OPTIONS);
}
