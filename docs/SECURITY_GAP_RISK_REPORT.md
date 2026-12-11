# Hirefde compliance implementation — gap and risk report

This is source-based engineering work, not legal advice, a penetration test, or compliance certification.

## Implemented in this package

- Candidate publication is separate from file parsing and requires explicit, unchecked-by-default publication consent, a preview confirmation, current consent version, and independent email/phone visibility choices.
- The server records consent version/time and visibility selections; legacy candidate records are hidden until valid new consent is obtained.
- Candidate uploads are parsed locally; PDF/DOCX signatures, 8 MB size, PDF page count and extracted text length are checked. Likely government/tax identifiers block publication. Public structured fields redact email and phone patterns.
- Private contact and raw resume text are excluded from public search RPC output. Profile pages reveal email/phone only by explicit choice.
- A one-time high-entropy management token supports hide/withdraw or data removal. Its hash is stored server-side; browser storage holds the token. Privacy requests and abuse reports are queued in Supabase.
- Recruiter Terms and job-authority confirmations are required and versioned. Search/export request limits and bounded pagination reduce harvesting. RLS remains enabled; anonymous/authenticated access is revoked and the server uses the service role.
- Consent, publication, privacy-request, report, withdrawal and removal events have audit records.

## Remaining risks / operator actions

- The archive contains no deployment, Supabase project, DNS, mail-provider, or Vercel configuration. RLS and grants can be reviewed in SQL source but must be verified against the live project after migrations are applied.
- Service-role safety is a code convention: confirm deployment variables are server-only and never add the key to a `NEXT_PUBLIC_*` variable. Rotate any key that was ever committed or shared.
- IP-based throttling trusts host proxy headers. Configure the host so client IP headers cannot be spoofed; add edge/WAF bot controls and alerting. The current limits are best-effort application controls, not a scraping-proof boundary.
- The privacy inbox address is present in the product, but delivery, ownership, monitoring, response SLAs and request verification cannot be verified from source. Send a test message to `privacy@hirefde.online` and assign an accountable operator.
- Backup retention/deletion is provider-plan and project-setting dependent. Verify actual Supabase backup/PITR retention, set an expiry policy, and ensure restores replay deletion events. A profile deletion cannot erase an earlier provider snapshot until that snapshot expires.
- No candidate account/identity verification exists. Lost control links require a human privacy-request process. Build an authenticated recovery path before promising self-service recovery.
- Sensitive identifier patterns are heuristic and language-specific. Human review and a broader detector may be needed; false positives/negatives remain possible. Applicants must inspect the preview.
- Third-party copies, browser caches, search engine indexes and exported copies cannot be recalled. The package does not configure external de-indexing.
- Service-role server pages access Supabase directly. Do not expose raw query results through additional routes, logs, analytics or error messages.
- Audit events are application-level and no immutable external log sink or alerting is configured. Verify retention and access, and avoid storing request bodies or resume text in logs.
- Incident-response contact, on-call owner, escalation tree, legal notification decision process, evidence handling and tabletop exercise must be assigned and tested by the operator. See `INCIDENT_RESPONSE.md`.
- The archive's `.env.local`, `.git`, `node_modules` and `.next` were deliberately excluded; inspect/rotate secrets separately if they were present in any shared archive or repository history.

## Migration prerequisite

Apply `001_initial.sql`, then `002_compliance_controls.sql`, then `003_public_search_and_deletion.sql` in order in a staging Supabase project. Review existing data before production; the migration intentionally hides legacy submissions because the new granular publication and contact choices cannot be inferred from the old broad consent flag.

## Note if migration 003 previously failed

Migration 003 is rerunnable. If an earlier SQL Editor run failed while adding the generated search column, replace it with this updated file and run the complete file again. It drops/rebuilds the search vector and RPC, backfills the vector, and uses a trigger to maintain it. This also repairs a partially applied run where the old column or RPC was already removed.
