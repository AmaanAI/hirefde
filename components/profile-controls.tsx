"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import type { StructuredProfile } from "@/lib/types";

type ParsedPreview = StructuredProfile;

export function ProfileControls({ id }: { id: string }) {
  const router = useRouter();
  const [token, setToken] = useState("");
  const [state, setState] = useState("");
  const [busy, setBusy] = useState("");
  const [preview, setPreview] = useState<ParsedPreview | null>(null);
  const [previewHash, setPreviewHash] = useState("");
  const [approved, setApproved] = useState(false);
  useEffect(() => setToken(localStorage.getItem(`hirefde-profile-token-${id}`) ?? ""), [id]);

  async function action(actionName: "hide" | "remove") {
    setBusy(actionName); setState("");
    try {
      const response = await fetch(`/api/candidates/${id}/privacy`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ token, action: actionName }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Unable to update profile.");
      setState(actionName === "hide" ? "Profile hidden and publication withdrawn." : "Profile data removed.");
      localStorage.removeItem(`hirefde-profile-token-${id}`);
      setToken("");
    } catch (error) {
      setState(error instanceof Error ? error.message : "Unable to update profile.");
    } finally {
      setBusy("");
    }
  }

  async function reviewDetails() {
    setBusy("preview"); setState(""); setApproved(false);
    try {
      const response = await fetch(`/api/candidates/${id}/refresh-profile`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ token, action: "preview" }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not prepare a profile preview.");
      setPreview(data.profile); setPreviewHash(data.preview_hash);
    } catch (error) {
      setState(error instanceof Error ? error.message : "Could not prepare a profile preview.");
    } finally {
      setBusy("");
    }
  }

  async function publishReviewedDetails() {
    setBusy("publish"); setState("");
    try {
      const response = await fetch(`/api/candidates/${id}/refresh-profile`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ token, action: "confirm", preview_hash: previewHash, publication_consent: true }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not publish the reviewed details.");
      setPreview(null); setPreviewHash(""); setApproved(false);
      setState("Your reviewed details are now on your public profile.");
      router.refresh();
    } catch (error) {
      setState(error instanceof Error ? error.message : "Could not publish the reviewed details.");
    } finally {
      setBusy("");
    }
  }

  const list = (title: string, items?: string[]) => items?.length ? <><h3>{title}</h3><ul>{items.map((item, index) => <li key={`${index}-${item}`}>{item}</li>)}</ul></> : null;

  return token ? <section className="profile-controls">
    <div className="profile-section-heading"><h2>Manage your profile</h2></div>
    <p>This private control is saved in this browser. Keep the original link and device.</p>
    <div className="profile-control-actions">
      <button className="button button-secondary" disabled={Boolean(busy)} onClick={() => void reviewDetails()}>{busy === "preview" ? "Preparing preview…" : "Review parsed resume details"}</button>
      <button className="button button-secondary" disabled={Boolean(busy)} onClick={() => void action("hide")}>{busy === "hide" ? "Hiding…" : "Hide / withdraw"}</button>
      <button className="button button-danger" disabled={Boolean(busy)} onClick={() => void action("remove")}>{busy === "remove" ? "Removing…" : "Remove profile data"}</button>
    </div>
    {preview && <div className="profile-refresh-preview">
      <h3>Review your extracted profile</h3>
      <p>{preview.summary || "No short summary was found."}</p>
      {list("Skills", preview.skills)}
      {list("Experience", preview.roles)}
      {list("Education", preview.education)}
      {list("Certifications", preview.certifications)}
      {list("Publications & selected work", preview.publications)}
      <p className="fine-print">Only these fields will be published. Your original resume text and matching embedding remain private. Your current email and phone visibility choices stay the same.</p>
      <label className="consent"><input type="checkbox" checked={approved} onChange={event => setApproved(event.target.checked)} /><span>I reviewed this preview and agree to publish these profile details.</span></label>
      <div className="profile-refresh-actions"><button className="button" disabled={!approved || Boolean(busy)} onClick={() => void publishReviewedDetails()}>{busy === "publish" ? "Publishing…" : "Publish reviewed details"}</button><button className="button button-secondary" disabled={Boolean(busy)} onClick={() => { setPreview(null); setPreviewHash(""); setApproved(false); }}>Cancel</button></div>
    </div>}
    {state && <p className="status" role="status">{state}</p>}
  </section> : <p className="profile-control-help">Profile controls are available on the browser used to publish. For help, email <a href="mailto:privacy@hirefde.online">privacy@hirefde.online</a>.</p>;
}
