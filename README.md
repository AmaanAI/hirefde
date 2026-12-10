# Hirefde

**An open talent directory. Find talent. Be found. Connect directly.**

Hirefde is a free, open-source talent discovery platform. Applicants publish searchable profiles from resumes; recruiters submit job descriptions and discover candidates through explainable hybrid matching. There are no conventional user accounts, passwords, paid rankings or candidate-search paywalls.

## Product rules

- No applicant or recruiter accounts, passwords, login or logout.
- Browsing, candidate search and job discovery are public.
- Applicants explicitly consent before their profile and submitted contact details are published.
- Resume extraction happens in the browser. Original PDF/DOCX files are not uploaded or retained.
- The database stores extracted plain text, structured JSON and an embedding; no Markdown files are created.
- Profile updates and deletion are requested by email and handled by an administrator. Applicable legal requests must be honoured.
- Recruiter shortlists are private to the browser using localStorage; there is no public star score.
- Matching uses explainable structured scoring and pgvector similarity. A score is relevance, not hiring probability.
- Core functionality does not call paid LLM or embedding APIs.

## Stack

Next.js 15, TypeScript, PDF.js, Mammoth, Transformers.js, Supabase PostgreSQL/pgvector, Cloudflare Turnstile (optional), Vercel-compatible deployment.

## Local development

1. Install Node.js 20.9+.
2. Create a Supabase project.
3. Run `supabase/migrations/001_initial.sql` in the Supabase SQL Editor.
4. Copy `.env.example` to `.env.local` and set the Supabase URL and service-role key. Never expose the service-role key to client-side code.
5. Run `npm install` and `npm run dev`.
6. Open http://localhost:3000.

Without Supabase credentials, the public pages load but data operations return a clear setup error. There is no fake/demo database.

## Embedding model

The browser loads `Xenova/all-MiniLM-L6-v2` through Transformers.js and produces 384-dimensional embeddings. The first use downloads the model and may take time. Embedding inference happens on the user's device. Both candidate and job embeddings must use the same model/version.

## Supabase setup

See [`docs/setup.md`](docs/setup.md) for step-by-step Supabase, Vercel, Namecheap and Zoho setup.


The migration creates `pgvector`, candidate/job tables, indexes, a rate-limit table, an atomic rate-limit RPC and a matching RPC. Tables are not directly writable by anonymous clients. The Next.js server uses the service-role key only in route handlers.

## Environment variables

See `.env.example`. Turnstile is optional for local development. For a public deployment, configure Turnstile and set both keys. The server verifies every provided token.

## Deployment

- Push the repository to GitHub.
- Import it into Vercel.
- Set the environment variables from `.env.example` in Vercel Project Settings.
- Apply the SQL migration to Supabase.
- Add `hirefde.online` and `www.hirefde.online` to the Vercel project and configure the exact DNS records Vercel displays at Namecheap.
- Keep Zoho MX, SPF, DKIM and DMARC records intact when configuring website DNS.

Vercel Hobby has non-commercial-use restrictions. Confirm that your use complies with current Vercel terms before operating the public platform. A free tier is not a guarantee of permanent zero-cost or unlimited capacity.

## Privacy and operations

This project intentionally makes submitted profiles and contact details public after consent. That creates real scraping, spam, phishing and copying risks. A disclaimer does not remove statutory responsibilities. Publish reviewed privacy/terms documents, maintain a working deletion/correction process, and respond to applicable requests. Do not put real resumes or production personal data in GitHub issues, fixtures or test data.

## Licence

MIT. Preserve the copyright and licence notice in copies or substantial portions of the software.
