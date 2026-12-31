// Admin login. The email and password live only in Cloudflare Secrets (ADMIN_EMAIL, ADMIN_PASSWORD).
// After signing in, the browser holds a signed cookie that scripts cannot read. It lasts 7 days.
import { NextResponse } from "next/server";
import { env } from "./cf";

export const COOKIE = "mjp_admin";
const DAYS = 7;
const enc = new TextEncoder();

async function hmac(key, text) {
  const k = await crypto.subtle.importKey("raw", enc.encode(key), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const s = await crypto.subtle.sign("HMAC", k, enc.encode(text));
  return [...new Uint8Array(s)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
function same(a, b) {
  if (a.length !== b.length) return false;
  let r = 0;
  for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}

export function secrets() {
  const e = env();
  const email = String(e.ADMIN_EMAIL || "").trim().toLowerCase(), password = String(e.ADMIN_PASSWORD || "");
  return { email, password, configured: Boolean(email) && password.length >= 8 };
}
const sign = (s, exp) => hmac("mjp-session:" + s.password, s.email + "|" + exp);

export async function checkLogin(email, password) {
  const s = secrets();
  if (!s.configured) return false;
  const okEmail = same(await hmac("e", String(email || "").trim().toLowerCase()), await hmac("e", s.email));
  const okPass = same(await hmac("p", String(password || "")), await hmac("p", s.password));
  return okEmail && okPass;
}

export async function setSession(res, req) {
  const exp = Date.now() + DAYS * 86400000;
  const host = req.headers.get("host") || "";
  res.cookies.set(COOKIE, `${exp}.${await sign(secrets(), exp)}`, {
    httpOnly: true, sameSite: "strict", path: "/", maxAge: DAYS * 86400,
    secure: !/^(localhost|127\.0\.0\.1)(:|$)/.test(host)
  });
  return res;
}

export async function isAdmin(req) {
  const s = secrets();
  if (!s.configured) return false;
  const [exp, sig] = (req.cookies.get(COOKIE)?.value || "").split(".");
  if (!sig || !(Number(exp) > Date.now())) return false;
  return same(sig, await sign(s, exp));
}

// Requests that change something must come from this website itself.
export function sameOrigin(req) {
  const o = req.headers.get("origin");
  if (!o) return true;
  try {
    return new URL(o).host === req.headers.get("host");
  } catch (e) {
    return false;
  }
}

export const json = (data, status = 200) => NextResponse.json(data, { status, headers: { "Cache-Control": "no-store" } });
export const fail = (error, status = 400) => json({ error }, status);

// Returns an error response if the caller is not the signed-in admin, otherwise null.
export async function guard(req) {
  if (req.method !== "GET" && !sameOrigin(req)) return fail("Request blocked.", 403);
  if (!(await isAdmin(req))) return fail("Please sign in again.", 401);
  return null;
}

export const ip = (req) => req.headers.get("cf-connecting-ip") || "local";
