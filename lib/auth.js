import crypto from "crypto";
import { cookies } from "next/headers";

const COOKIE = "araanto_admin";
const MAX_AGE = 60 * 60 * 8; // 8 hours

function secret() {
  return process.env.SESSION_SECRET || "dev-only-secret-change-me";
}

function adminPassword() {
  if (process.env.ADMIN_PASSWORD) return process.env.ADMIN_PASSWORD;
  // No built-in password in production: the admin stays locked until one is set.
  return process.env.NODE_ENV === "production" ? null : "admin123";
}

function sign(value) {
  return crypto.createHmac("sha256", secret()).update(value).digest("hex");
}

export function passwordConfigured() {
  return adminPassword() !== null;
}

export function checkPassword(input) {
  const pw = adminPassword();
  if (pw === null || typeof input !== "string") return false;
  const a = Buffer.from(sign("pw:" + input));
  const b = Buffer.from(sign("pw:" + pw));
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

export function makeSessionCookie() {
  const exp = Math.floor(Date.now() / 1000) + MAX_AGE;
  return {
    name: COOKIE,
    value: `${exp}.${sign("session:" + exp)}`,
    options: {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: MAX_AGE,
    },
  };
}

export function isAdmin() {
  const raw = cookies().get(COOKIE)?.value;
  if (!raw) return false;
  const [exp, sig] = raw.split(".");
  if (!exp || !sig || Number(exp) < Date.now() / 1000) return false;
  const good = sign("session:" + exp);
  return sig.length === good.length && crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(good));
}

export const SESSION_COOKIE = COOKIE;
