import { PrivacyRequestForm } from "@/components/privacy-request-form";

export const metadata = { title: "Privacy notice", alternates: { canonical: "/privacy" } };

export default function PrivacyPage() {
  const email = process.env.NEXT_PUBLIC_PRIVACY_EMAIL ?? "privacy@hirefde.online";

  return (
    <section className="container page-shell prose">
      <div className="eyebrow">DATA AND PRIVACY</div>
      <h1>Privacy <em>notice.</em></h1>
      <p className="lead">
        This notice describes the information Hirefde processes to operate its public candidate and job
        directories, how public visibility works, and how to contact us about your information.
      </p>

      <h2>Information processed</h2>
      <p>
        When a candidate prepares a profile, the resume is read in the browser; the original PDF or DOCX
        file is not uploaded to Hirefde. If the candidate publishes, Hirefde stores the extracted resume
        text, structured profile fields, skills, matching embedding, name, location, and contact details
        supplied. The browser creates the matching embedding using the open-source model described on the
        <a href="/methodology"> methodology page</a>; the resume text is not sent to an AI inference API
        for that step.
      </p>
      <p>
        Recruiter submissions include the job description, company details, contact email, and listing
        authorisation. Privacy requests and content reports include the information entered in their
        forms. Hirefde also records consent, request, and security events and uses a hashed network
        address for application rate limiting.
      </p>

      <h2>What becomes public</h2>
      <p>
        Candidate information is published only after the candidate reviews the profile preview and gives
        explicit publication consent. The profile fields shown in that preview become public and may be
        indexed, copied, downloaded, or scraped by other people and services. Email and phone visibility
        are separate choices. Contact details are shown only when the candidate selects the corresponding
        visibility option. Raw extracted resume text and matching embeddings are not returned by public
        profile or directory pages.
      </p>
      <p>
        Published job descriptions, company information, and recruiter contact details are public. A
        recruiter must accept the recruiter terms and confirm authority to publish before submitting a job.
      </p>

      <h2>Service providers and matching</h2>
      <p>
        Hirefde uses Vercel for application hosting, Supabase for the database, and Cloudflare Turnstile
        for spam-prevention checks. These providers process information as needed to provide their
        services under the operator’s account and configuration. Provider regions and retention settings
        are controlled in those accounts. The public methodology page describes the matching approach and
        its limitations.
      </p>

      <h2>Retention and deletion</h2>
      <p>
        Profile data is held while the profile is active and needed to provide search and matching. The
        private profile controls can hide or withdraw publication, or remove the active profile record.
        Hide or withdrawal clears the active raw text, structured profile, skills, embedding, and contact
        fields. Removal deletes the active candidate record. Minimal request and audit records may remain
        for handling requests and protecting the service.
      </p>
      <p>
        Deletion from the active database does not immediately erase provider backups. Backup expiry
        depends on the provider retention settings; copies made independently by search engines or other
        people may also remain after a profile is removed from Hirefde. We do not promise a fixed backup
        deletion date here.
      </p>

      <h2>Privacy requests</h2>
      <p>
        Candidates can use the private profile controls in the browser and with the link used to publish.
        Keep access to that browser and link. You can also submit a request below or email <a href={`mailto:${email}`}>{email}</a>.
        Form requests are recorded for manual review and receive a reference number; submitting the form
        alone does not immediately hide or delete a profile and does not send an automatic email
        confirmation. Include the public profile URL when relevant. Do not send identity documents or
        unnecessary sensitive information.
      </p>
      <PrivacyRequestForm />

      <h2>Contact</h2>
      <p>
        For privacy questions or requests, contact <a href={`mailto:${email}`}>{email}</a>.
      </p>
      <p className="fine-print">Last updated December 16, 2026.</p>
    </section>
  );
}
