# Incident response procedure (operator-owned)

1. **Triage:** Treat suspected exposure, credential disclosure, malicious listings and unauthorized access as incidents. Contact: `security@hirefde.online` (the operator must create and monitor this mailbox); privacy requests: `privacy@hirefde.online`.
2. **Contain:** Revoke leaked credentials, rotate Supabase/Vercel/Turnstile secrets, restrict affected endpoints or pause publication/search if exposure continues. Do not put resume content or tokens in incident notes.
3. **Preserve:** Record timestamps, affected services, relevant request IDs and access logs. Preserve least-privilege evidence without copying applicant content into tickets.
4. **Assess:** Identify records and systems affected, whether data was accessed or exported, time window, and whether backups/derived indexes are involved. Ask the hosting provider for assistance where needed.
5. **Remediate:** Patch and deploy, invalidate leaked links/tokens, remove affected records from active tables and derived systems, and verify public search no longer returns them.
6. **Notify:** The accountable operator and qualified counsel determine applicable notices, recipients and timing. Do not infer legal deadlines from this checklist.
7. **Recover and learn:** Restore only from a trusted point, replay deletions after that point, verify RLS/secret settings, document root cause and corrective owners, and run a tabletop exercise at least annually.

Record incident ID, owner, timeline, decisions, scope, mitigations and closure. This draft needs named owners and provider-specific contacts before launch.
