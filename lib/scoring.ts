import type { CandidateProfile, MatchResult, StructuredProfile } from "@/lib/types";

const ignoredTerms = new Set("a an and are as at be by for from in into is it of on or the to with this that we will you your looking using strong have has our their role candidate candidates experience required preferred plus work job team".split(" "));
const tokens = (value: string) => new Set((value.toLowerCase().match(/[a-z0-9+#.]+/g) ?? []).filter(word => word.length > 2 && !ignoredTerms.has(word)));
const overlap = (a: string[], b: string[]) => {
  if (!a.length) return 50;
  const right = new Set(b.map(value => value.toLowerCase()));
  return Math.round((a.filter(value => right.has(value.toLowerCase())).length / a.length) * 100);
};

export function scoreCandidate(candidate: CandidateProfile, job: {
  title: string; description: string; requiredSkills: string[]; preferredSkills: string[];
  minExperience: number | null; maxExperience: number | null; location?: string;
}, semanticSimilarity = 0): MatchResult {
  const profile: StructuredProfile = candidate.structured_profile;
  const candidateSkills = candidate.skills?.length ? candidate.skills : profile.skills ?? [];
  const required = job.requiredSkills.length ? job.requiredSkills : job.preferredSkills;
  const skills = overlap(required, candidateSkills);
  const years = candidate.experience_years ?? profile.experience_years;
  const hasExperienceRange = job.minExperience !== null || job.maxExperience !== null;
  let experience = 50;
  if (hasExperienceRange && years !== null && years !== undefined) {
    if (job.minExperience !== null && years < job.minExperience) experience = Math.max(0, 100 - (job.minExperience - years) * 20);
    else if (job.maxExperience !== null && years > job.maxExperience) experience = Math.max(35, 100 - (years - job.maxExperience) * 8);
    else experience = 100;
  }
  const jobWords = tokens(`${job.title} ${job.description}`);
  const profileText = [profile.summary, ...(profile.roles ?? []), ...(profile.skills ?? []), ...candidateSkills].filter(Boolean).join(" ");
  const candidateWords = tokens(profileText);
  const common = [...jobWords].filter(word => candidateWords.has(word));
  const domain = Math.min(100, Math.round((common.length / Math.max(1, Math.min(jobWords.size, 18))) * 100));
  const seniorityText = `${job.title} ${job.description}`.toLowerCase();
  const asksSenior = /\b(senior|lead|staff|principal|manager|director|head)\b/.test(seniorityText);
  const asksJunior = /\b(junior|entry.level|graduate|associate)\b/.test(seniorityText);
  const seniority = years === null || years === undefined || (!asksSenior && !asksJunior) ? 50 : asksSenior ? Math.min(100, Math.round(years * 12)) : asksJunior ? Math.max(0, 100 - Math.round(years * 12)) : 50;
  const requestedLocation = job.location?.trim().toLowerCase();
  const candidateLocation = candidate.location.toLowerCase();
  const locationMatches = Boolean(requestedLocation && (candidateLocation.includes(requestedLocation) || requestedLocation.includes(candidateLocation) || (requestedLocation.includes("remote") && (profile.work_mode ?? []).some(value => value.toLowerCase().includes("remote")))));
  const preference = !requestedLocation ? 50 : locationMatches ? 100 : 25;
  const semantic = Math.max(0, Math.min(100, Math.round(semanticSimilarity * 100)));
  const score = Math.round(skills * .30 + experience * .20 + domain * .15 + seniority * .10 + preference * .05 + semantic * .20);

  const matched = required.filter(skill => candidateSkills.some(value => value.toLowerCase() === skill.toLowerCase()));
  const gaps = required.filter(skill => !candidateSkills.some(value => value.toLowerCase() === skill.toLowerCase()));
  const reasons: string[] = [];
  if (required.length) reasons.push(matched.length ? `Skills: ${matched.length} of ${required.length} recognized job skills match (${matched.join(", ")}).` : `Skills: none of the recognized job skills (${required.join(", ")}) appear in the extracted profile skills.`);
  else reasons.push("Skills: no recognized technical skill was named in the job text, so this factor is neutral.");
  if (years === null || years === undefined) reasons.push("Experience: the public profile does not state a duration.");
  else if (!hasExperienceRange) reasons.push(`Experience: ${years} years are listed; the job has no stated experience range.`);
  else reasons.push(`Experience: ${years} years listed; the job asks for ${job.minExperience ?? "any"}–${job.maxExperience ?? "any"} years.`);
  reasons.push(common.length ? `Shared role terms: ${common.slice(0, 5).join(", ")}.` : "Shared role terms: few matching terms were found in the public profile summary and job description.");
  reasons.push(!requestedLocation ? "Location: no job location was specified." : locationMatches ? `Location: the profile is compatible with ${job.location}.` : `Location: the profile location does not match ${job.location}.`);
  reasons.push(`Semantic text similarity: ${semantic}% based on the resume embedding and job description.`);
  return { candidate, score, breakdown: { skills, experience, domain, seniority, preference, semantic }, reasons, gaps };
}