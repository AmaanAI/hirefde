# Architecture and implementation notes

## Request flow

### Candidate

1. Browser reads PDF/DOCX bytes locally using PDF.js or Mammoth.
2. Browser shows editable extracted plain text and deterministic profile fields.
3. Transformers.js computes a normalized 384-dimensional embedding in the browser.
4. Browser posts extracted text, structured profile, contact details, embedding and consent to `/api/candidates`.
5. Server validates the payload, verifies optional Turnstile, consumes a database-backed rate-limit bucket and inserts through the Supabase service role.
6. Original file bytes are never sent to the server.

### Job

1. Recruiter submits plain-text JD and contact details.
2. Browser computes embedding with the same model used for candidate profiles.
3. `/api/jobs` validates, verifies spam protection, rate limits and inserts.

### Matching

1. Browser computes embedding for JD search text.
2. `/api/match` calls `search_candidates` RPC.
3. The database returns public candidate records plus semantic similarity and full-text rank.
4. UI can explain semantic and lexical evidence; the scoring module provides a deterministic scoring helper for richer result presentation.

## Important implementation boundary

The recruiter job form submits the job, computes an embedding in the browser, calls `/api/match`, and displays ranked candidate results with breakdowns, private browser shortlists, load-more pagination and CSV export. Do not expose the service-role key in browser code.

## Data model

Candidate and job tables contain only public submissions. The database has RLS enabled and direct anon/authenticated access revoked. The server service role is used for writes and public reads through API/server components. Never add a browser Supabase client using a service key.

## Privacy controls

- The resume is processed locally; no file upload endpoint exists.
- Candidate and job consent are mandatory.
- Public profiles include submitted contact details because this is the product's explicit open-directory design.
- Profile correction/removal is handled by the published privacy email and admin process. The operator must maintain a way to locate and delete candidate rows and derived data.
- Avoid logging request bodies, raw_text, contact details or tokens.
