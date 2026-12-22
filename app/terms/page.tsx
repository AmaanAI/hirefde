export const metadata = { title: "Terms of use", alternates: { canonical: "/terms" } };

export default function TermsPage() {
  const support = process.env.NEXT_PUBLIC_SUPPORT_EMAIL ?? "support@hirefde.online";
  const privacy = process.env.NEXT_PUBLIC_PRIVACY_EMAIL ?? "privacy@hirefde.online";

  return (
    <section className="container page-shell prose">
      <div className="eyebrow">PLATFORM RULES</div>
      <h1>Terms of <em>use.</em></h1>
      <p className="lead">
        Hirefde is a public directory that helps candidates and recruiters discover one another.
        It is not an employer, recruitment agency, background-check provider, or hiring decision-maker.
      </p>

      <h2>Candidate profiles</h2>
      <p>
        Candidates are responsible for information they submit and must have the right to share it.
        A profile is published only after the candidate reviews its preview and gives publication consent.
        Email and phone visibility are separate choices. Public profiles may be indexed by search engines,
        copied, or stored by other people and services; Hirefde cannot recall independent copies.
      </p>
      <p>
        Candidates can use the private controls on the browser and link used to publish to hide or remove
        the active profile. They can also contact <a href={`mailto:${privacy}`}>{privacy}</a> for help.
        Search engines and third parties may take time to remove copies of information that was public.
      </p>

      <h2>Recruiter listings and use of candidate information</h2>
      <p>
        Before publishing a job, a recruiter must accept the recruiter terms, confirm authority to publish,
        and provide accurate information about a genuine opportunity. Job descriptions, company details,
        and submitted contact details are public.
      </p>
      <p>
        Recruiters may use public candidate information only to assess or contact candidates for a genuine
        recruitment purpose. Do not scrape or bulk-harvest profiles, resell or repurpose candidate data,
        bypass access controls or rate limits, ignore a candidate’s contact choices, harass candidates,
        or use the service for unlawful discrimination.
      </p>

      <h2>Matching and hiring decisions</h2>
      <p>
        Search and match results are automated relevance aids. They are not a recommendation, background
        check, verification of a candidate or job, or prediction of hiring success. Recruiters must review
        information independently and make their own lawful, human-led decisions. Resume extraction may
        omit or misread details; candidates should review their profile before publication.
      </p>

      <h2>Reports and platform action</h2>
      <p>
        Use the report controls to flag a profile or job for review. A report is a request for review and
        does not itself guarantee removal. Hirefde may hide or remove content while reviewing a concern
        or where needed to protect the service and its users.
      </p>

      <h2>Privacy and contact</h2>
      <p>
        The <a href="/privacy">Privacy notice</a> explains what information the service processes and how
        to request help. For general support, contact <a href={`mailto:${support}`}>{support}</a>.
      </p>
      <p className="fine-print">Last updated December 16, 2026.</p>
    </section>
  );
}
