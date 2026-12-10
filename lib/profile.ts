import type { StructuredProfile } from "@/lib/types";

const KNOWN_SKILLS = [
  "python", "javascript", "typescript", "java", "c++", "c#", "go", "rust", "sql", "postgresql", "mysql", "mongodb",
  "machine learning", "deep learning", "natural language processing", "nlp", "computer vision", "pytorch", "tensorflow", "scikit-learn",
  "langchain", "llamaindex", "rag", "retrieval augmented generation", "agentic ai", "generative ai", "llm", "prompt engineering",
  "aws", "azure", "gcp", "docker", "kubernetes", "terraform", "linux", "git", "react", "next.js", "node.js", "django", "fastapi",
  "html", "css", "tailwind", "pandas", "numpy", "spark", "airflow", "tableau", "power bi", "excel", "figma", "product management",
  "project management", "salesforce", "communication", "leadership", "data analysis", "data engineering", "data science", "analytics",
];

function unique(values: string[]) {
  return [...new Set(values.map(v => v.trim()).filter(Boolean))];
}

export function extractProfile(rawText: string, supplied: { name: string; location: string; employmentType?: string; workMode?: string }): StructuredProfile {
  const text = rawText.replace(/\r/g, "");
  const lower = text.toLowerCase();
  const skills = KNOWN_SKILLS.filter(skill => {
    const escaped = skill.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    return new RegExp(`(^|[^a-z0-9])${escaped}([^a-z0-9]|$)`, "i").test(lower);
  });
  const experienceMatch = text.match(/(\d{1,2})(?:\+|\s*plus)?\s+years?\s+(?:of\s+)?(?:professional\s+)?experience/i);
  const experience = experienceMatch ? Math.min(60, Number(experienceMatch[1])) : null;
  const lines = text.split(/\n+/).map(s => s.trim()).filter(Boolean);
  const summary = lines.slice(0, 3).join(" ").slice(0, 900);
  const sectionItems = (terms: string[]) => {
    const start = lines.findIndex(line => terms.some(t => line.toLowerCase().includes(t)));
    if (start < 0) return [];
    return lines.slice(start + 1, start + 9).filter(line => line.length < 200);
  };
  const roles = sectionItems(["experience", "employment", "work history"]);
  const education = sectionItems(["education", "academic"]);
  const certifications = sectionItems(["certification", "licenses"]);
  return {
    summary,
    skills: unique(skills),
    experience_years: experience,
    roles: unique(roles),
    education: unique(education),
    certifications: unique(certifications),
    location: supplied.location,
    employment_type: supplied.employmentType ? [supplied.employmentType] : [],
    work_mode: supplied.workMode ? [supplied.workMode] : [],
  };
}

export function normalizeText(value: string) {
  return value.replace(/\u0000/g, " ").replace(/[ \t]+/g, " ").replace(/\n{3,}/g, "\n\n").trim();
}
