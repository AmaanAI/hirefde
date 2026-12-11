# Hirefde compliance merge package

This folder is a separate copy of the source archive with compliance changes applied for Beyond Compare review. The source archive was not modified. Stack and routes remain Next.js 15, TypeScript, React and Supabase.

## Start here

- `docs/BEYOND_COMPARE_MERGE_GUIDE.md` — compare and merge sequence
- `docs/SECURITY_GAP_RISK_REPORT.md` — delivered controls and unresolved risks
- `docs/PRIVACY_REQUEST_WORKFLOW.md` — request operations
- `docs/INCIDENT_RESPONSE.md` — incident procedure draft
- `supabase/migrations/002_compliance_controls.sql` then `003_public_search_and_deletion.sql` — apply after `001_initial.sql`

Run `npm test`, `npm run typecheck`, and `npm run build` after installing dependencies. No `.env.local` or project secrets are included. Existing `.env.example` is unchanged; no new environment variables are needed. The production inbox, Supabase configuration and host settings require operator verification.

No legal or security compliance certification is claimed.
