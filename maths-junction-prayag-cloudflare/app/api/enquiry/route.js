import { allow, db } from "@/lib/cf";
import { fail, ip, json, sameOrigin } from "@/lib/auth";

// The public enquiry form. Anyone can send; only the admin can read.
export async function POST(req) {
  if (!sameOrigin(req)) return fail("Request blocked.", 403);
  try {
    const b = await req.json();
    const name = String(b.name || "").trim(), phone = String(b.phone || "").trim(), message = String(b.message || "").trim();
    if (!name || name.length > 100) return fail("Please enter your name.", 400);
    if (!/^[0-9+ \-]{5,20}$/.test(phone)) return fail("Please enter a valid mobile number.", 400);
    if (!message || message.length > 1000) return fail("Please write your question (up to 1000 characters).", 400);
    if (!(await allow("enquiry:" + ip(req), 5, 3600))) return fail("Too many messages. Please try again later.", 429);
    await (await db()).prepare("INSERT INTO enquiries (id,name,phone,message) VALUES (?,?,?,?)").bind(crypto.randomUUID(), name, phone, message).run();
    return json({ ok: true }, 201);
  } catch (e) {
    console.error(e);
    return fail("Could not send. Please try again.", 500);
  }
}
