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
