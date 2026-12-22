import Link from "next/link";
import { getSupabase } from "@/lib/supabase";
import { CandidateCard } from "@/components/candidate-card";
import { JobCard } from "@/components/job-card";
import type { Metadata } from "next";

export const metadata: Metadata = { alternates: { canonical: "/" } };

export const dynamic = "force-dynamic";

export default async function Home() {
  let candidates: any[] = [];
  let jobs: any[] = [];
  let candidateCount = 0;
  let jobCount = 0;

  try {
    const db = getSupabase();
    const [candidateResults, jobResults, candidateTotal, jobTotal] = await Promise.all([
      db
        .from("candidates")
        .select("id,name,location,structured_profile,skills,experience_years,created_at")
        .eq("visibility", true)
        .not("publication_consent_version", "is", null)
        .is("withdrawn_at", null)
        .is("hidden_at", null)
        .eq("sensitive_data_flag", false)
        .order("created_at", { ascending: false })
        .limit(3),
      db
        .from("jobs")
        .select("id,job_title,company_name,location,employment_type,created_at,job_description")
        .eq("is_public", true)
        .eq("job_authorised", true)
        .not("recruiter_terms_version", "is", null)
        .order("created_at", { ascending: false })
        .limit(3),
      db
        .from("candidates")
        .select("id", { count: "exact", head: true })
        .eq("visibility", true)
        .not("publication_consent_version", "is", null)
        .is("withdrawn_at", null)
        .is("hidden_at", null)
        .eq("sensitive_data_flag", false),
      db
        .from("jobs")
        .select("id", { count: "exact", head: true })
        .eq("is_public", true)
        .eq("job_authorised", true)
        .not("recruiter_terms_version", "is", null),
    ]);

    candidates = candidateResults.data ?? [];
    jobs = jobResults.data ?? [];
    candidateCount = candidateTotal.count ?? 0;
    jobCount = jobTotal.count ?? 0;
  } catch {
    // Keep the public landing page useful even if the directory is unavailable.
  }

  return (
    <div className="home-page">
      <section className="home-hero">
        <div className="container home-hero-grid">
          <div className="home-hero-copy">
            <p className="home-eyebrow"><span className="home-eyebrow-dot" /> An open talent directory</p>
            <h1>A better way to find work that <em>fits.</em></h1>
            <p className="home-lede">
              Meet people beyond the résumé. Explore public profiles and open roles, then connect directly—without a paywall in the way.
            </p>
            <div className="home-actions">
              <Link className="home-button home-button-primary" href="/candidates">Explore talent <span aria-hidden="true">↗</span></Link>
              <Link className="home-button home-button-secondary" href="/jobs">Find your next role <span aria-hidden="true">↗</span></Link>
            </div>
            <div className="home-trust-row" aria-label="Hirefde principles">
              <span><i aria-hidden="true">01</i> Shared by choice</span>
              <span><i aria-hidden="true">02</i> Connect directly</span>
            </div>
          </div>

          <div className="home-showcase-wrap">
            <div className="home-showcase-label"><span aria-hidden="true">✳</span> Open by design</div>
            <div className="home-showcase">
              <div className="home-showcase-head">
                <span className="home-showcase-brand"><b aria-hidden="true">h</b> the open directory</span>
                <span className="home-showcase-status"><i aria-hidden="true" /> LIVE</span>
              </div>
              <div className="home-network" aria-hidden="true">
                <span className="home-network-orbit home-network-orbit-one" />
                <span className="home-network-orbit home-network-orbit-two" />
                <span className="home-network-line" />
                <span className="home-network-spark home-network-spark-one">✳</span>
                <span className="home-network-spark home-network-spark-two">✳</span>
                <div className="home-network-core"><span /></div>
                <div className="home-network-card home-network-card-talent">
                  <span className="home-network-icon home-network-icon-person" />
                  <span><b>People first</b><small>Profiles by choice</small></span>
                </div>
                <div className="home-network-card home-network-card-roles">
                  <span className="home-network-icon home-network-icon-role" aria-hidden="true">↗</span>
                  <span><b>Good work</b><small>Roles worth a look</small></span>
                </div>
              </div>
              <div className="home-showcase-foot">
                <div><strong>{candidateCount.toLocaleString()}</strong><span>public profiles</span></div>
                <span className="home-showcase-divider" aria-hidden="true" />
                <div><strong>{jobCount.toLocaleString()}</strong><span>open roles</span></div>
              </div>
            </div>
            <p className="home-showcase-note">A simpler starting point for people and the teams looking for them.</p>
          </div>
        </div>
      </section>

      <section className="container home-how" aria-labelledby="home-how-title">
        <div className="home-section-intro">
          <p className="home-eyebrow">The short version</p>
          <h2 id="home-how-title">Less gatekeeping. Better introductions.</h2>
        </div>
        <div className="home-how-grid">
          <article className="home-how-item">
            <span className="home-how-number">01</span>
            <div><h3>Put yourself out there</h3><p>Shape a profile from your experience, preview it, and choose what becomes public.</p></div>
            <Link href="/upload" aria-label="Create and preview your candidate profile">Create a profile <span aria-hidden="true">↗</span></Link>
          </article>
          <article className="home-how-item">
            <span className="home-how-number">02</span>
            <div><h3>Find the right person</h3><p>Explore searchable profiles and the skills candidates choose to share.</p></div>
            <Link href="/candidates" aria-label="Browse public candidate profiles">Browse talent <span aria-hidden="true">↗</span></Link>
          </article>
          <article className="home-how-item">
            <span className="home-how-number">03</span>
            <div><h3>Make a real connection</h3><p>Browse roles and reach out directly. No paywall between interest and hello.</p></div>
            <Link href="/jobs" aria-label="Browse public job listings">Explore jobs <span aria-hidden="true">↗</span></Link>
          </article>
        </div>
      </section>

      <section className="home-listing-section" aria-labelledby="home-candidates-title">
        <div className="container">
          <div className="home-section-heading">
            <div><p className="home-eyebrow">People, not just keywords</p><h2 id="home-candidates-title">Talent worth meeting.</h2></div>
            <Link className="home-inline-link" href="/candidates">Explore the directory <span aria-hidden="true">↗</span></Link>
          </div>
          {candidates.length ? (
            <div className="card-grid">{candidates.map(candidate => <CandidateCard key={candidate.id} candidate={candidate} />)}</div>
          ) : (
            <div className="home-empty-state"><span className="home-empty-mark" aria-hidden="true">01</span><div><h3>The directory is ready for its first profiles.</h3><p>Publish only what you want people to see, after previewing your profile.</p></div><Link href="/upload" className="home-inline-link">Add your profile <span aria-hidden="true">↗</span></Link></div>
          )}
        </div>
      </section>

      <section className="home-listing-section home-listing-warm" aria-labelledby="home-jobs-title">
        <div className="container">
          <div className="home-section-heading">
            <div><p className="home-eyebrow">A fresh place to start</p><h2 id="home-jobs-title">Open doors, no gatekeepers.</h2></div>
            <Link className="home-inline-link" href="/jobs">See all jobs <span aria-hidden="true">↗</span></Link>
          </div>
          {jobs.length ? (
            <div className="card-grid">{jobs.map(job => <JobCard key={job.id} job={job} />)}</div>
          ) : (
            <div className="home-empty-state"><span className="home-empty-mark" aria-hidden="true">02</span><div><h3>No roles are posted yet.</h3><p>Recruiters can share an authorised opening and meet candidates directly.</p></div><Link href="/find-talent" className="home-inline-link">Post a job <span aria-hidden="true">↗</span></Link></div>
          )}
        </div>
      </section>

      <section className="container home-final-cta">
        <div className="home-final-art" aria-hidden="true"><span>h</span><i>✳</i></div>
        <div><p className="home-eyebrow">The next connection starts here</p><h2>Talent deserves an open door.</h2><p>Browse what's out there, publish a profile, or share a role. Start wherever you are.</p></div>
        <div className="home-final-actions"><Link className="home-button home-button-light" href="/find-talent">Post a job <span aria-hidden="true">↗</span></Link><Link className="home-final-text-link" href="/methodology">See how Hirefde works</Link></div>
      </section>
    </div>
  );
}
