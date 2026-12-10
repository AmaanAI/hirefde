"use client";
import { useCallback, useState } from "react";
import { useRouter } from "next/navigation";
import * as pdfjs from "pdfjs-dist";
import mammoth from "mammoth";
import { pipeline } from "@huggingface/transformers";
import { extractProfile, normalizeText } from "@/lib/profile";
import { Turnstile } from "@/components/turnstile";

let extractorPromise: Promise<any> | null = null;
async function makeEmbedding(text: string): Promise<number[]> {
  if (!extractorPromise) extractorPromise = pipeline("feature-extraction", "Xenova/all-MiniLM-L6-v2", { dtype: "q8" });
  const extractor = await extractorPromise;
  const result = await extractor(text.slice(0, 8000), { pooling: "mean", normalize: true });
  return Array.from(result.data as Float32Array);
}

export function ResumeForm() {
  const router = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [location, setLocation] = useState("");
  const [employmentType, setEmploymentType] = useState("Full-time");
  const [workMode, setWorkMode] = useState("Any");
  const [rawText, setRawText] = useState("");
  const [consent, setConsent] = useState(false);
  const [turnstileToken, setTurnstileToken] = useState("");
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [website, setWebsite] = useState("");

  const readFile = useCallback(async (selected: File) => {
    setError(""); setStatus("Extracting text in your browser…");
    try {
      let text = "";
      if (selected.type === "application/pdf" || selected.name.toLowerCase().endsWith(".pdf")) {
        pdfjs.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjs.version}/pdf.worker.min.mjs`;
        const pdf = await pdfjs.getDocument({ data: await selected.arrayBuffer() }).promise;
        const pages: string[] = [];
        for (let i = 1; i <= pdf.numPages; i++) {
          const page = await pdf.getPage(i);
          const content = await page.getTextContent();
          pages.push(content.items.map((item: any) => "str" in item ? item.str : "").join(" "));
        }
        text = pages.join("\n\n");
      } else if (selected.name.toLowerCase().endsWith(".docx") || selected.type.includes("wordprocessingml")) {
        const result = await mammoth.extractRawText({ arrayBuffer: await selected.arrayBuffer() });
        text = result.value;
      } else throw new Error("Please upload a PDF or DOCX file.");
      text = normalizeText(text);
      if (text.length < 80) throw new Error("Very little text was found. If this is a scanned PDF, please upload a text-readable resume.");
      if (text.length > 30000) text = text.slice(0, 30000);
      setRawText(text); setStatus(`Extracted ${text.length.toLocaleString()} characters. The original file stays in your browser.`);
    } catch (e) { setRawText(""); setError(e instanceof Error ? e.message : "Could not extract this file."); setStatus(""); }
  }, []);

  async function submit(event: React.FormEvent) {
    event.preventDefault(); setError("");
    if (!rawText) return setError("Upload a resume and extract its text first.");
    if (!consent) return setError("Please read and accept the public-profile consent.");
    setBusy(true);
    try {
      setStatus("Preparing your searchable profile on this device. The first model download may take a little while…");
      const profile = extractProfile(rawText, { name, location, employmentType, workMode });
      const embedding = await makeEmbedding(`${name}\n${location}\n${rawText}`);
      setStatus("Submitting your public profile…");
      const response = await fetch("/api/candidates", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name, email, phone, location, raw_text: rawText, structured_profile: profile, embedding, consent, turnstileToken, website }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Submission failed.");
      setStatus("Your profile is now public and searchable.");
      router.push(`/candidates/${data.id}?submitted=1`);
    } catch (e) { setError(e instanceof Error ? e.message : "Something went wrong."); setStatus(""); }
    finally { setBusy(false); }
  }

  return <form className="form-stack" onSubmit={submit}>
    <label className="field"><span>Resume file (PDF or DOCX)</span><input type="file" accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document" onChange={e => { const f = e.target.files?.[0] ?? null; setFile(f); setRawText(""); if (f) void readFile(f); }} required /></label>
    {file && <p className="help">Selected: {file.name}. The file is processed locally and is never uploaded.</p>}
    {rawText && <label className="field"><span>Extracted resume text — review before publishing</span><textarea value={rawText} onChange={e => setRawText(e.target.value)} rows={10} maxLength={30000} /></label>}
    <div className="form-grid"><label className="field"><span>Full name *</span><input required minLength={2} maxLength={120} value={name} onChange={e => setName(e.target.value)} /></label><label className="field"><span>Email address *</span><input required type="email" value={email} onChange={e => setEmail(e.target.value)} /></label><label className="field"><span>Phone (optional)</span><input value={phone} onChange={e => setPhone(e.target.value)} /></label><label className="field"><span>Location *</span><input required value={location} onChange={e => setLocation(e.target.value)} placeholder="City, Country" /></label><label className="field"><span>Employment type</span><select value={employmentType} onChange={e => setEmploymentType(e.target.value)}><option>Full-time</option><option>Contract</option><option>Part-time</option><option>Internship</option><option>Any</option></select></label><label className="field"><span>Work preference</span><select value={workMode} onChange={e => setWorkMode(e.target.value)}><option>Any</option><option>Remote</option><option>Hybrid</option><option>On-site</option></select></label></div>
    <label className="consent"><input type="checkbox" checked={consent} onChange={e => setConsent(e.target.checked)} /><span>I understand that my extracted profile and the contact information I provide will be publicly accessible, searchable, downloadable and may be copied or scraped by third parties. I consent to publication. I can email the platform to request correction or deletion, subject to applicable law.</span></label>
    <div className="honeypot" aria-hidden="true"><label>Leave this field empty<input tabIndex={-1} autoComplete="off" value={website} onChange={e => setWebsite(e.target.value)} /></label></div>
    <Turnstile onToken={setTurnstileToken} />
    {status && <p className="status">{status}</p>}{error && <p className="error">{error}</p>}
    <button className="button" disabled={busy || !rawText}>{busy ? "Publishing…" : "Publish my profile"}</button>
    <p className="fine-print">No account. No password. No resume file retained. <a href="/privacy">Read the privacy notice.</a></p>
  </form>;
}
