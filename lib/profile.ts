import type { StructuredProfile } from "@/lib/types";
import { redactContact } from "@/lib/sensitive";

const KNOWN_SKILLS = [
  "python", "javascript", "typescript", "java", "c++", "c#", "go", "rust", "sql", "postgresql", "mysql", "mongodb", "redis", "supabase", "vector dbs", "flask",
  "machine learning", "deep learning", "natural language processing", "nlp", "computer vision", "pytorch", "tensorflow", "scikit-learn", "ocr", "classification", "forecasting", "recommendation systems", "ranking models",
  "langchain", "langgraph", "llamaindex", "rag", "retrieval augmented generation", "agentic ai", "generative ai", "llm", "prompt engineering",
  "aws", "azure", "gcp", "docker", "kubernetes", "terraform", "linux", "git", "react", "next.js", "node.js", "django", "fastapi",
  "html", "css", "tailwind", "pandas", "numpy", "spark", "airflow", "tableau", "power bi", "excel", "figma", "product management", "runpod", "ci/cd",
  "project management", "salesforce", "communication", "leadership", "data analysis", "data engineering", "data science", "analytics",
];

function unique(values: string[]) {
  return [...new Set(values.map(v => v.trim()).filter(Boolean))];
}

export function extractProfile(rawText: string, supplied: { name: string; location: string; employmentType?: string; workMode?: string }): StructuredProfile {
  const headingPattern = /\b(PROFESSIONAL\s+SUMMARY|PROFESSIONAL\s+EXPERIENCE|TECHNICAL\s+SKILLS|WORK\s+EXPERIENCE|WORK\s+HISTORY|SUMMARY|PROFILE|OBJECTIVE|SKILLS|EXPERIENCE|EMPLOYMENT|EDUCATION|ACADEMIC|CERTIFICATIONS?|LICENSES|PROJECTS|PUBLICATIONS)\b/gi;
  const text = rawText.replace(/\r/g, "").replace(headingPattern, "\n$1\n");
  const lower = text.toLowerCase();
  const skills = KNOWN_SKILLS.filter(skill => {
    const escaped = skill.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    return new RegExp(`(^|[^a-z0-9])${escaped}([^a-z0-9]|$)`, "i").test(lower);
  });
  const experienceMatch = text.match(/(\d{1,2})(?:\+|\s*plus)?\s+years?\s+(?:of\s+)?(?:professional\s+)?experience/i);
  const experience = experienceMatch ? Math.min(60, Number(experienceMatch[1])) : null;
  const lines = text.split(/\n+/).map(s => s.trim()).filter(Boolean);
  const sections:Record<string,string[]>={intro:[],summary:[],experience:[],education:[],certifications:[],publications:[]};
  let section="intro";
  const headingMap:Record<string,string>={SUMMARY:"summary","PROFESSIONAL SUMMARY":"summary",PROFILE:"summary",OBJECTIVE:"summary","TECHNICAL SKILLS":"skills",SKILLS:"skills","PROFESSIONAL EXPERIENCE":"experience","WORK EXPERIENCE":"experience","WORK HISTORY":"experience",EXPERIENCE:"experience",EMPLOYMENT:"experience",EDUCATION:"education",ACADEMIC:"education",CERTIFICATION:"certifications",CERTIFICATIONS:"certifications",LICENSES:"certifications",PROJECTS:"publications",PUBLICATION:"publications",PUBLICATIONS:"publications"};
  sections.skills=[];
  for(const line of lines){
    const heading=headingMap[line.toUpperCase().replace(/:$/,"" )];
    if(heading){section=heading;continue;}
    (sections[section]??sections.intro).push(line);
  }
  const summarySource=sections.summary.length?sections.summary:sections.intro;
  let summary=redactContact(summarySource.join(" ")).replace(/\[contact hidden\]/gi," ").replace(/\s+/g," ").trim();
  const suppliedName=supplied.name.trim();
  if(suppliedName){const escapedName=suppliedName.replace(/[.*+?^${}()|[\]\\]/g,"\\$&");summary=summary.replace(new RegExp(`^${escapedName}(?:\\s*[,|–—:-]\\s*|\\s+)`,"i"),"");}
  if(summary.length>480){const excerpt=summary.slice(0,481),boundary=excerpt.lastIndexOf(" ");summary=`${excerpt.slice(0,boundary>320?boundary:480).trimEnd()}…`;}
  const dateRange=/\b(?:0?[1-9]|1[0-2])\/\d{4}\s*[–—-]\s*(?:present|(?:0?[1-9]|1[0-2])\/\d{4})\b/gi;
  const splitDateSeparatedEntries=(value:string)=>{const matches=[...value.matchAll(dateRange)];if(matches.length<2)return [value];const parts:string[]=[];let start=0;for(const match of matches.slice(0,-1)){const end=(match.index??0)+match[0].length;parts.push(value.slice(start,end));start=end;}parts.push(value.slice(start));return parts;};
  const splitJoinedJobTitles=(value:string)=>{const match=dateRange.exec(value);dateRange.lastIndex=0;if(!match||match.index===undefined)return [value];const prefix=value.slice(0,match.index),boundary=prefix.lastIndexOf(". ");if(boundary<0)return [value];const title=prefix.slice(boundary+2).trim();if(title.length<8||title.length>130||!/(engineer|scientist|developer|manager|architect|analyst|consultant|designer|researcher|specialist)/i.test(title))return [value];return [prefix.slice(0,boundary+1),value.slice(boundary+2)];};
  const sectionItems=(items:string[],maxLength=500,maxItems=60)=>unique(items.flatMap(line=>line.split(/\s*[|•●▪◦]\s*/)).flatMap(splitDateSeparatedEntries).flatMap(splitJoinedJobTitles).map(item=>redactContact(item).replace(/\[contact hidden\]/gi,"").replace(/\s+/g," ").trim()).filter(item=>item.length>2).map(item=>item.slice(0,maxLength)).slice(0,maxItems));
  const roles=sectionItems(sections.experience),education=sectionItems(sections.education,260,30),certifications=sectionItems(sections.certifications,300,30),publications=sectionItems(sections.publications,500,30);
  return {
    summary,
    skills: unique(skills),
    experience_years: experience,
    roles: unique(roles),
    education: unique(education),
    certifications: unique(certifications),
    publications: unique(publications),
    location: supplied.location,
    employment_type: supplied.employmentType ? [supplied.employmentType] : [],
    work_mode: supplied.workMode ? [supplied.workMode] : [],
  };
}

export function normalizeText(value: string) {
  return value.replace(/\u0000/g, " ").replace(/[ \t]+/g, " ").replace(/\n{3,}/g, "\n\n").trim();
}

export type PdfTextItem = { str: string; transform?: number[]; width?: number };

/** Rebuild readable lines from PDF.js text items instead of flattening a page into one paragraph. */
export function pdfItemsToText(items: PdfTextItem[]) {
  const positioned = items
    .filter((item) => item.str?.trim())
    .map((item, index) => ({ text: item.str.trim(), x: item.transform?.[4] ?? index, y: item.transform?.[5] ?? 0 }))
    .sort((a, b) => b.y - a.y || a.x - b.x);

  const lines: Array<{ y: number; items: typeof positioned }> = [];
  for (const item of positioned) {
    const line = lines.find((candidate) => Math.abs(candidate.y - item.y) <= 2);
    if (line) line.items.push(item);
    else lines.push({ y: item.y, items: [item] });
  }

  return lines
    .sort((a, b) => b.y - a.y)
    .map((line) => line.items.sort((a, b) => a.x - b.x).map((item) => item.text).join(" "))
    .join("\n");
}
