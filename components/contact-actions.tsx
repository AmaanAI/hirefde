"use client";
import { useState } from "react";

export function ContactActions({ email, phone }: { email?: string | null; phone?: string | null }) {
  const [status, setStatus] = useState("");
  async function copy(value: string, label: string) {
    try {
      await navigator.clipboard.writeText(value);
      setStatus(`${label} copied.`);
    } catch {
      setStatus(`Copy failed. Select the ${label.toLowerCase()} above and copy it.`);
    }
  }

  if (!email && !phone) return <p>Contact details are private.</p>;
  return <div className="contact-actions">
    {email && <div className="contact-item"><span>Email contact selected</span><button className="button button-secondary" type="button" onClick={() => void copy(email, "Email")}>Copy email address</button></div>}
    {phone && <div className="contact-item"><span>Phone contact selected</span><button className="button button-secondary" type="button" onClick={() => void copy(phone, "Phone number")}>Copy phone number</button></div>}
    <p className="fine-print" aria-live="polite">{status || "Contact details are copied only when you choose a copy button."}</p>
  </div>;
}
