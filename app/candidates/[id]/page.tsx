import { notFound } from "next/navigation";
import { ReportForm } from "@/components/report-form";
import { getSupabase } from "@/lib/supabase";
import { ProfileControls } from "@/components/profile-controls";
import { ContactActions } from "@/components/contact-actions";
import { publicSummary, redactContact } from "@/lib/sensitive";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return { alternates: { canonical: `/candidates/${id}` } };
}

export default async function CandidatePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  let candidate: any;
  try {
    const { data, error } = await getSupabase().from("candidates")
      .select("id,name,location,structured_profile,skills,experience_years,show_email,show_phone,email,phone")
      .eq("id", id).eq("visibility", true).not("publication_consent_version", "is", null)
      .is("withdrawn_at", null).is("hidden_at", null).eq("sensitive_data_flag", false).single();
    if (error) throw error;
    candidate = data;
  } catch {
    notFound();
  }

  const stored = candidate.structured_profile ?? {};
  const name = redactContact(String(candidate.name ?? "Candidate"));
  const location = redactContact(String(candidate.location ?? ""));
  const summary = publicSummary(String(stored.summary ?? ""));
  const roles = Array.isArray(stored.roles) ? stored.roles.map((value: string) => redactContact(value)).filter(Boolean) : [];
  const education = Array.isArray(stored.education) ? stored.education.map((value: string) => redactContact(value)).filter(Boolean) : [];
  const certifications = Array.isArray(stored.certifications) ? stored.certifications.map((value: string) => redactContact(value)).filter(Boolean) : [];
  const publications = Array.isArray(stored.publications) ? stored.publications.map((value: string) => redactContact(value)).filter(Boolean) : [];
  const email = candidate.show_email ? candidate.email : null;
  const phone = candidate.show_phone ? candidate.phone : null;

  return <section className="container page-shell profile-page">
    <header className="profile-intro">
      <div className="avatar avatar-large">{name.trim().slice(0, 1).toUpperCase()}</div>
      <div className="profile-title"><div className="eyebrow">PUBLIC CANDIDATE PROFILE</div><h1>{name}</h1><p>{location || "Location not specified"}<span aria-hidden="true"> · </span>{candidate.experience_years ?? "Experience not stated"}{candidate.experience_years === null ? "" : " years"}</p></div>
    </header>
    <div className="profile-layout">
      <div className="profile-main">
        <section className="profile-section"><div className="profile-section-heading"><span>01</span><h2>Professional summary</h2></div><p className="profile-summary">{summary || "No short summary was provided."}</p></section>
        <section className="profile-section"><div className="profile-section-heading"><span>02</span><h2>Skills</h2></div>{candidate.skills?.length ? <div className="skill-list">{candidate.skills.map((skill: string) => <span className="chip" key={skill}>{skill}</span>)}</div> : <p className="muted">No skills listed.</p>}</section>
        {roles.length > 0 && <section className="profile-section"><div className="profile-section-heading"><span>03</span><h2>Experience</h2></div><ul className="profile-list">{roles.map((role: string, index: number) => <li key={`${index}-${role}`}>{role}</li>)}</ul></section>}
        {education.length > 0 && <section className="profile-section"><div className="profile-section-heading"><span>04</span><h2>Education</h2></div><ul className="profile-list">{education.map((item: string, index: number) => <li key={`${index}-${item}`}>{item}</li>)}</ul></section>}
        {certifications.length > 0 && <section className="profile-section"><div className="profile-section-heading"><span>05</span><h2>Certifications</h2></div><ul className="profile-list">{certifications.map((item: string, index: number) => <li key={`${index}-${item}`}>{item}</li>)}</ul></section>}
        {publications.length > 0 && <section className="profile-section"><div className="profile-section-heading"><span>06</span><h2>Publications & selected work</h2></div><ul className="profile-list">{publications.map((item: string, index: number) => <li key={`${index}-${item}`}>{item}</li>)}</ul></section>}
        <p className="profile-data-note">Only the profile fields shown here are public. The original resume text and matching embedding are not displayed.</p>
      </div>
      <aside className="profile-sidebar">
        <section className="contact-card profile-section"><div className="eyebrow">CONTACT OPTIONS</div><h2>Reach {name.split(" ")[0]}</h2><ContactActions email={email} phone={phone} /></section>
        <ProfileControls id={id} />
        <div className="profile-report"><ReportForm kind="profile" targetId={id} /></div>
      </aside>
    </div>
  </section>;
}
