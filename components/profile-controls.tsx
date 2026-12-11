"use client";
import { useEffect, useState } from "react";

export function ProfileControls({ id }: { id: string }) {
  const [token, setToken] = useState("");
  const [state, setState] = useState("");
  const [busy, setBusy] = useState("");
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
  return token ? <section className="profile-controls">
    <div className="profile-section-heading"><h2>Manage your profile</h2></div>
    <p>This private control is saved in this browser. Keep the original link and device.</p>
    <div className="profile-control-actions">
      <button className="button button-secondary" disabled={Boolean(busy)} onClick={() => void action("hide")}>{busy === "hide" ? "Hiding…" : "Hide / withdraw"}</button>
      <button className="button button-danger" disabled={Boolean(busy)} onClick={() => void action("remove")}>{busy === "remove" ? "Removing…" : "Remove profile data"}</button>
    </div>
    {state && <p className="status" role="status">{state}</p>}
  </section> : <p className="profile-control-help">Profile controls are available on the browser used to publish. For help, email <a href="mailto:privacy@hirefde.online">privacy@hirefde.online</a>.</p>;
}