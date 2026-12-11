import { createHash } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { extractProfile } from "@/lib/profile";
import { getSupabase } from "@/lib/supabase";
import { applyRateLimit, jsonError } from "@/lib/http";
import { redactContact, sanitizeResumeText } from "@/lib/sensitive";

const REFRESH_CONSENT_VERSION = "2026-12-12-v1";

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const body = await request.json() as { token?: string; action?: string; preview_hash?: string; publication_consent?: boolean };
    if (!body.token || !["preview", "confirm"].includes(body.action ?? "")) return jsonError("Invalid profile update request.");

    const ip = request.headers.get("cf-connecting-ip") ?? request.headers.get("x-real-ip") ?? request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
    const ipHash = createHash("sha256").update(ip).digest("hex");
    if (!await applyRateLimit(`profile-refresh:${ipHash}`, 10, 3600)) return jsonError("Profile update limit reached. Try again later.", 429);

    const db = getSupabase();
    const tokenHash = createHash("sha256").update(body.token).digest("hex");
    const { data: candidate, error } = await db.from("candidates")
      .select("id,name,location,raw_text,structured_profile,show_email,show_phone,management_token_hash")
      .eq("id", id).eq("management_token_hash", tokenHash).single();
    if (error || !candidate) return jsonError("Profile control link is invalid.", 403);

    const rawText = sanitizeResumeText(candidate.raw_text ?? "");
    if (rawText.length < 80) return jsonError("There is not enough stored resume text to rebuild this profile.", 422);
    const previous = candidate.structured_profile ?? {};
    const extracted = extractProfile(rawText, {
      name: String(candidate.name ?? ""),
      location: String(candidate.location ?? ""),
      employmentType: Array.isArray(previous.employment_type) ? previous.employment_type[0] : undefined,
      workMode: Array.isArray(previous.work_mode) ? previous.work_mode[0] : undefined,
    });
    const profile = {
      ...extracted,
      summary: extracted.summary ? redactContact(extracted.summary) : "",
      roles: extracted.roles.map(redactContact),
      education: extracted.education.map(redactContact),
      certifications: extracted.certifications.map(redactContact),
      publications: (extracted.publications ?? []).map(redactContact),
    };
    const previewHash = createHash("sha256").update(JSON.stringify(profile)).digest("hex");

    if (body.action === "preview") return NextResponse.json({ profile, preview_hash: previewHash }, { headers: { "Cache-Control": "no-store" } });
    if (body.publication_consent !== true) return jsonError("Affirmative publication consent is required.", 400);
    if (body.preview_hash !== previewHash) return jsonError("The profile preview changed. Review it again before publishing.", 409);

    const now = new Date().toISOString();
    const { error: updateError } = await db.from("candidates").update({
      structured_profile: profile,
      skills: profile.skills,
      experience_years: profile.experience_years,
      publication_consent_version: REFRESH_CONSENT_VERSION,
      consent_timestamp: now,
      visibility: true,
      withdrawn_at: null,
      hidden_at: null,
    }).eq("id", id);
    if (updateError) throw updateError;

    const { error: consentError } = await db.from("consent_events").insert({
      candidate_id: id,
      consent_version: REFRESH_CONSENT_VERSION,
      publication_granted: true,
      show_email: candidate.show_email,
      show_phone: candidate.show_phone,
      event_type: "grant",
    });
    if (consentError) throw consentError;
    const { error: auditError } = await db.from("audit_events").insert({ event_type: "candidate_profile_details_updated", actor_kind: "candidate", target_kind: "candidate", target_id: id });
    if (auditError) throw auditError;
    return NextResponse.json({ status: "updated" }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    return jsonError("Unable to update profile details.", 500);
  }
}
