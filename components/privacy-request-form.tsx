"use client";
import { useState } from "react";

export function PrivacyRequestForm() {
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setBusy(true); setStatus("");
    const f = new FormData(e.currentTarget);
    try {
      const r = await fetch("/api/privacy-requests", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: f.get("email"), profile_url: f.get("profile_url") || undefined, request_type: f.get("request_type"), message: f.get("message") }) });
      const d = await r.json();
      setStatus(r.ok ? `Request recorded. Reference: ${d.requestId}. This does not automatically hide or remove a profile.` : d.error || "Could not submit. Please email privacy@hirefde.online.");
      if (r.ok) e.currentTarget.reset();
    } catch { setStatus("The request could not be sent. Please email privacy@hirefde.online."); }
    finally { setBusy(false); }
  }
  return <form className="form-stack" onSubmit={submit}>
    <label className="field">Your email<input name="email" type="email" autoComplete="email" required /></label>
    <label className="field">Profile URL, if applicable<input name="profile_url" type="url" /></label>
    <label className="field">Request type<select name="request_type"><option value="hide">Request a profile hide</option><option value="removal">Request removal</option><option value="access">Access my data</option><option value="correction">Correction</option><option value="other">Other</option></select></label>
    <label className="field">Details<textarea name="message" minLength={10} maxLength={4000} required /></label>
    <button className="button" disabled={busy}>{busy ? "Sending…" : "Submit request"}</button>
    {status && <p className="status" aria-live="polite">{status}</p>}
  </form>;
}
