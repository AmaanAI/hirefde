"use client";
import { useState } from "react";

export function ReportForm({ kind, targetId }: { kind: "job" | "profile"; targetId: string }) {
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    try {
      const response = await fetch("/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind, target_id: targetId, reason: form.get("reason"), details: form.get("details"), email: form.get("email") || undefined }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not submit report.");
      setMessage("Report sent. Thank you.");
      formElement.reset();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not submit report.");
    } finally {
      setBusy(false);
    }
  }

  return <section className="report-area">
    <button type="button" className="report-trigger" aria-expanded={open} onClick={() => setOpen(value => !value)}>
      Report a concern about this {kind}
    </button>
    {open && <form className="report-panel" onSubmit={submit}>
      <label className="field">Reason<select name="reason"><option value="fraud">Fraud or impersonation</option><option value="spam">Spam</option><option value="inaccurate">Inaccurate</option><option value="abuse">Abusive content</option><option value="privacy">Privacy concern</option><option value="other">Other</option></select></label>
      <label className="field">Details<textarea name="details" minLength={10} maxLength={2000} required placeholder="What should we review?" /></label>
      <label className="field">Email (optional)<input name="email" type="email" autoComplete="email" /></label>
      <button className="button button-secondary" disabled={busy}>{busy ? "Sending…" : "Send report"}</button>
      {message && <p className="fine-print" role="status">{message}</p>}
    </form>}
  </section>;
}
