"use client";
import { useState } from "react";

export default function EnquiryForm() {
  const [state, setState] = useState(""); // "" | busy | ok | error text
  async function send(e) {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.target));
    if (f.website) return setState("ok"); // hidden field: only bots fill it
    setState("busy");
    try {
      const r = await fetch("/api/enquiry", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name: f.name, phone: f.phone, message: f.message }) });
      if (!r.ok) return setState((await r.json().catch(() => ({}))).error || "Could not send. Please try again.");
    } catch (err) {
      return setState("Could not send. Check your internet and try again.");
    }
    e.target.reset();
    setState("ok");
  }
  return (
    <form className="panel" onSubmit={send}>
      <label className="f" htmlFor="e-n">Your name / आपका नाम</label>
      <input className="field" id="e-n" name="name" required maxLength={100} autoComplete="name" />
      <label className="f" htmlFor="e-p">Mobile number / मोबाइल नंबर</label>
      <input className="field" id="e-p" name="phone" required inputMode="tel" pattern="[0-9+ \-]{5,20}" maxLength={20} autoComplete="tel" />
      <label className="f" htmlFor="e-m">Your question / आपका सवाल</label>
      <textarea className="field" id="e-m" name="message" rows={4} required maxLength={1000} />
      <input className="hp" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />
      {state === "ok" && <p className="msg ok" role="status">Sent. धन्यवाद!</p>}
      {state && state !== "ok" && state !== "busy" && <p className="msg bad" role="alert">{state}</p>}
      <p><button className="btn" style={{ marginTop: 18 }} disabled={state === "busy"}>{state === "busy" ? "Sending…" : "Send enquiry"}</button></p>
    </form>
  );
}
