import type { MatchResult } from "@/lib/types";

function cell(value: unknown) {
  const text = String(value ?? "").replace(/\r?\n/g, " ");
  // Prevent spreadsheet formula injection in exported user-controlled values.
  const safe = /^[=+@\-]/.test(text) ? `'${text}` : text;
  return `"${safe.replace(/"/g, '""')}"`;
}

export function matchesToCsv(matches: MatchResult[]) {
  const headers = ["Name", "Email", "Phone", "Location", "Experience years", "Skills", "Match score", "Match explanation", "Profile URL"];
  const rows = matches.map(({ candidate, score, reasons }) => [
    candidate.name, candidate.email, candidate.phone ?? "", candidate.location,
    candidate.experience_years ?? "", candidate.skills.join("; "), score,
    reasons.join(" | "), `${process.env.NEXT_PUBLIC_SITE_URL ?? "https://hirefde.online"}/candidates/${candidate.id}`,
  ]);
  return [headers, ...rows].map(row => row.map(cell).join(",")).join("\r\n");
}
