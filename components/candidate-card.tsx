import Link from "next/link";
import type { CandidateProfile } from "@/lib/types";
export function CandidateCard({ candidate, score, reasons }: { candidate: CandidateProfile; score?: number; reasons?: string[] }) {
  const skills = candidate.skills?.slice(0, 7) ?? [];
  return <article className="card candidate-card"><div className="card-top"><div className="avatar">{candidate.name.trim().slice(0,1).toUpperCase()}</div><div className="card-heading"><h3><Link href={`/candidates/${candidate.id}`}>{candidate.name}</Link></h3><p>{candidate.location || "Location not specified"} · {candidate.experience_years ?? "Experience not stated"}{candidate.experience_years === null ? "" : " years"}</p></div>{typeof score === "number" && <div className="score"><strong>{score}%</strong><span>match</span></div>}</div><div className="skill-list">{skills.map(skill => <span className="chip" key={skill}>{skill}</span>)}</div>{reasons?.length ? <p className="match-reason">{reasons[0]}</p> : null}<Link className="text-link" href={`/candidates/${candidate.id}`}>View public profile →</Link></article>;
}
