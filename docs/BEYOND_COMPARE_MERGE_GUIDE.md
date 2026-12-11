# Beyond Compare merge guide

1. Open Beyond Compare and compare the original project folder against this `hirefde-compliance` folder. The source baseline was extracted from `C:\hirefdeonline\hirefde.zip`; this package contains no `.git`, `node_modules`, `.next`, or `.env.local`.
2. Start with additive files: `supabase/migrations/002_compliance_controls.sql`, `003_public_search_and_deletion.sql`, new API routes, components, tests and docs.
3. Review changed files in this order: `lib/validation.ts`, `app/api/candidates/route.ts`, `components/resume-form.tsx`, `app/candidates/page.tsx`, `app/candidates/[id]/page.tsx`, `app/api/match/route.ts`, `app/api/export/candidates/route.ts`, `app/api/jobs/route.ts`, `components/job-form.tsx`, `app/privacy/page.tsx`, `app/terms/page.tsx`, `lib/types.ts`, `lib/scoring.ts`, and `app/page.tsx`.
4. Apply migrations to a staging database first. `002` intentionally hides legacy candidate and job records because the old single consent flag does not prove the new, separate choices. Verify counts before and after applying it.
5. Search for all candidate reads and confirm no public response includes email, phone, raw text, embedding or control-token hash. Check any local changes in Beyond Compare before accepting them.
6. Bring along `tests/compliance.test.ts` and run all project checks after merging. Resolve any local route/schema changes by preserving the privacy behavior and existing public API conventions.
7. Before production, test synthetic create, consent choices, hide, removal, reports, privacy intake, recruiter acceptance and search/export limits. Confirm backup retention, inbox delivery and deployed RLS/grants separately.

## Migration order

`001_initial.sql` → `002_compliance_controls.sql` → `003_public_search_and_deletion.sql`.

Do not run directly against production without staging validation and a verified recovery/backup plan.
8. Run `docs/VERIFY_SUPABASE.sql` in the deployed project and confirm RLS is enabled and anonymous/authenticated roles have no table privileges; confirm sensitive RPCs are executable only by `service_role`.
