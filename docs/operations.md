# Operations checklist

## Before public launch

- [ ] Apply the Supabase migration and verify the `extensions.vector` extension is available.
- [ ] Set server-only `SUPABASE_SERVICE_ROLE_KEY` in Vercel.
- [ ] Configure Cloudflare Turnstile site and secret keys.
- [ ] Verify public read pages and submission endpoints.
- [ ] Test rate limiting from separate IPs and confirm forwarded-IP handling at the host.
- [ ] Publish counsel-reviewed privacy policy and terms.
- [ ] Confirm privacy/support inboxes are monitored.
- [ ] Establish manual identity/request verification for correction and deletion requests.
- [ ] Set up database backups or scheduled exports; Supabase Free does not provide all paid backup capabilities.
- [ ] Test deletion of a candidate row and all associated derived data.
- [ ] Check Vercel plan restrictions for the intended public use.
- [ ] Configure domain DNS without removing Zoho mail records.

## Incident handling

If exposed data or credentials are discovered: rotate affected secrets, restrict access, preserve relevant security logs without copying resume contents, investigate scope, and follow applicable notification obligations.

## Compliance package go-live additions

- Apply migrations 002 and 003 in order after 001, first in staging. Legacy records become hidden pending fresh consent.
- Verify live grants/RLS, service-role environment visibility, object storage, edge rate limits, proxy IP headers, and scheduled database maintenance.
- Send a test email to `privacy@hirefde.online`; confirm an accountable person monitors the inbox and request queue.
- Set and publish the actual backup retention window; document restore-and-replay of deletions.
- Assign and exercise the security incident contact and escalation path in `docs/INCIDENT_RESPONSE.md`.
