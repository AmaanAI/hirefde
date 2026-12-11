import type { CandidateProfile, MatchResult, StructuredProfile } from "@/lib/types";

const tokens = (value: string) => new Set(value.toLowerCase().match(/[a-z0-9+#.]+/g) ?? []);
const overlap = (a: string[], b: string[]) => {
  if (!a.length) return 0;
  const right = new Set(b.map(v => v.toLowerCase()));
  return Math.round((a.filter(v => right.has(v.toLowerCase())).length / a.length) * 100);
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
  let experience = 50;
  if (years !== null && years !== undefined) {
    if (job.minExperience !== null && years < job.minExperience) experience = Math.max(0, 100 - (job.minExperience - years) * 20);
    else if (job.maxExperience !== null && years > job.maxExperience) experience = Math.max(35, 100 - (years - job.maxExperience) * 8);
    else experience = 100;
  }
  const jobWords = tokens(`${job.title} ${job.description}`);
  const candidateWords = tokens(candidate.raw_text ?? candidate.structured_profile?.summary ?? "");
  const common = [...jobWords].filter(word => candidateWords.has(word) && word.length > 2);
  const domain = Math.min(100, Math.round((common.length / Math.max(1, Math.min(jobWords.size, 30))) * 100));
  const seniority = experience;
  const preference = job.location && candidate.location.toLowerCase().includes(job.location.toLowerCase()) ? 100 : 65;
  const semantic = Math.max(0, Math.min(100, Math.round(semanticSimilarity * 100)));
  const score = Math.round(skills * .30 + experience * .20 + domain * .15 + seniority * .10 + preference * .05 + semantic * .20);
  const reasons: string[] = [];
  const matched = required.filter(skill => candidateSkills.some(s => s.toLowerCase() === skill.toLowerCase()));
  if (matched.length) reasons.push(`Matching skills: ${matched.join(", ")}`);
  if (years !== null && years !== undefined) reasons.push(`${years} years of experience recorded`);
  if (semantic >= 60) reasons.push("Resume text is semantically relevant to this job description");
  if (preference === 100) reasons.push("Location matches the stated job location");
  const gaps = required.filter(skill => !candidateSkills.some(s => s.toLowerCase() === skill.toLowerCase()));
  if (gaps.length) reasons.push(`${gaps.length} listed requirement(s) were not found in the structured skills list`);
  if (years === null || years === undefined) reasons.push("Experience duration could not be reliably extracted");
  return {
    candidate, score, breakdown: { skills, experience, domain, seniority, preference, semantic },
    reasons, gaps,
  };
}

