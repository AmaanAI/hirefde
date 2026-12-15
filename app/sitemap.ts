import type { MetadataRoute } from "next";
import { getSupabase } from "@/lib/supabase";

export const dynamic = "force-dynamic";

const SITE_URL = "https://hirefde.online";

const publicPages: MetadataRoute.Sitemap = [
  { url: SITE_URL, changeFrequency: "daily", priority: 1 },
  { url: `${SITE_URL}/candidates`, changeFrequency: "daily", priority: 0.9 },
  { url: `${SITE_URL}/jobs`, changeFrequency: "daily", priority: 0.8 },
  { url: `${SITE_URL}/find-talent`, changeFrequency: "weekly", priority: 0.7 },
  { url: `${SITE_URL}/upload`, changeFrequency: "weekly", priority: 0.7 },
  { url: `${SITE_URL}/methodology`, changeFrequency: "monthly", priority: 0.5 },
  { url: `${SITE_URL}/privacy`, changeFrequency: "monthly", priority: 0.4 },
  { url: `${SITE_URL}/terms`, changeFrequency: "monthly", priority: 0.4 },
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  try {
    const db = getSupabase();
    const [candidateResult, jobResult] = await Promise.all([
      db
        .from("candidates")
        .select("id,updated_at")
        .eq("visibility", true)
        .not("publication_consent_version", "is", null)
        .is("withdrawn_at", null)
        .is("hidden_at", null)
        .eq("sensitive_data_flag", false),
      db
        .from("jobs")
        .select("id,created_at")
        .eq("is_public", true)
        .eq("job_authorised", true)
        .not("recruiter_terms_version", "is", null),
    ]);

    if (candidateResult.error) throw candidateResult.error;
    if (jobResult.error) throw jobResult.error;

    return [
      ...publicPages,
      ...(candidateResult.data ?? []).map((candidate) => ({
        url: `${SITE_URL}/candidates/${candidate.id}`,
        lastModified: candidate.updated_at,
        changeFrequency: "weekly" as const,
        priority: 0.6,
      })),
      ...(jobResult.data ?? []).map((job) => ({
        url: `${SITE_URL}/jobs/${job.id}`,
        lastModified: job.created_at,
        changeFrequency: "weekly" as const,
        priority: 0.6,
      })),
    ];
  } catch {
    // Keep the static public pages discoverable if the database is temporarily
    // unavailable. Profile and job URLs are omitted unless their public status
    // can be confirmed from the live database.
    return publicPages;
  }
}
