import { PrivacyRequestForm } from "@/components/privacy-request-form";

export const metadata = { title: "Privacy notice" };

export default function PrivacyPage() {
  const email = process.env.NEXT_PUBLIC_PRIVACY_EMAIL ?? "privacy@hirefde.online";
  return <section className="container page-shell prose">
    <div className="eyebrow">DATA AND PRIVACY</div>
    <h1>Privacy <em>notice.</em></h1>
    <p className="lead">This page explains what Hirefde stores and what appears publicly. Public information can be copied by other people or services.</p>
    <h2>Information candidates provide</h2>
    <p>The resume file is read in your browser and is not uploaded. If you choose to publish, Hirefde receives the extracted resume text, the profile fields derived from it, an embedding used for matching, and the name, location and contact details you enter.</p>
    <h2>What is public</h2>
    <p>Your profile is published only after you review the preview and select publication consent. The public profile shows your name, location, summary, skills, experience and the roles and education shown in the preview. Email and phone are private unless you separately choose to show each one. The raw extracted resume text and embedding are not returned by public profile pages or candidate search.</p>
    <p>Job listings and the company contact details submitted with them are public. Recruiters must confirm they are authorised to publish a listing.</p>
    <h2>Matching and storage</h2>
    <p>Hirefde stores extracted text, structured profile data and an embedding to support search and matching. The embedding and raw text are not shown on public profile pages. The submitted resume file itself is not stored by Hirefde.</p>
    <h2>Hide, withdrawal and removal</h2>
    <p>Use the private profile controls on the browser where you published to hide your profile or remove its active record. Submitting the request form below only creates a request for manual review; it does not immediately hide or delete a profile, and it does not send an automatic email confirmation. For urgent help, use your private profile controls or email <a href={`mailto:${email}`}>{email}</a> with the profile URL.</p>
    <h2>Backups and third-party copies</h2>
    <p>Deleted information may remain in provider backups until the configured backup-retention period expires. Hirefde cannot remove copies that other people or services made while information was public. The live database and provider retention settings must be checked by the operator.</p>
    <h2>Contact and requests</h2>
    <p>You can submit a request below or email <a href={`mailto:${email}`}>{email}</a>. The form records your details in Hirefde for an operator to review. Do not include sensitive identity documents or unnecessary personal information.</p>
    <PrivacyRequestForm />
    <p className="fine-print">Last updated December 11, 2026.</p>
  </section>;
}
