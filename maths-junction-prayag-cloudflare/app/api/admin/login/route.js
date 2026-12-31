import { allow } from "@/lib/cf";
import { COOKIE, checkLogin, fail, ip, isAdmin, json, sameOrigin, secrets, setSession } from "@/lib/auth";

// Is the admin set up, and is this browser signed in?
export async function GET(req) {
  return json({ configured: secrets().configured, admin: await isAdmin(req) });
}

// Sign in
export async function POST(req) {
  if (!sameOrigin(req)) return fail("Request blocked.", 403);
  if (!secrets().configured) return fail("Admin login is not set up yet. Add ADMIN_EMAIL and ADMIN_PASSWORD in Cloudflare.", 503);
  try {
    if (!(await allow("login:" + ip(req), 8, 900))) return fail("Too many tries. Please wait 15 minutes.", 429);
    const { email, password } = await req.json();
    if (!(await checkLogin(email, password))) return fail("Wrong email or password.", 401);
    return setSession(json({ ok: true }), req);
  } catch (e) {
    console.error(e);
    return fail("Could not sign in. Please try again.", 500);
  }
}

// Sign out
export async function DELETE(req) {
  if (!sameOrigin(req)) return fail("Request blocked.", 403);
  const res = json({ ok: true });
  res.cookies.set(COOKIE, "", { httpOnly: true, sameSite: "strict", path: "/", maxAge: 0 });
  return res;
}
