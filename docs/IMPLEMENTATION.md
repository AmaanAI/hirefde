# Compliance implementation notes

The code keeps the existing Next.js App Router layout and Supabase service-role server access. Candidate uploads remain local browser parsing; only extracted content is submitted after explicit consent. Profile display and candidate search use reduced public fields. The management endpoint validates a SHA-256 token hash and removal/withdrawal clears active raw text, structured fields, embedding and contact data. Audit tables store event metadata rather than request bodies.

Supabase RLS and grants are defined in migrations but need live-project verification. The service role is used only in server modules and is not referenced by browser code. Keep it out of `NEXT_PUBLIC_*` variables.
