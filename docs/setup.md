# Hirefde setup guide

## 1. Create Supabase project

1. Create a Supabase project in the region closest to the intended audience.
2. Open SQL Editor and execute `supabase/migrations/001_initial.sql`.
3. In Project Settings → API, copy the project URL and `service_role` key. Keep the service-role key private.
4. Put both values in `.env.local` for local development and in Vercel's server environment variables for deployment.

## 2. Run locally

```bash
cp .env.example .env.local
npm install
npm run dev
```

Set `NEXT_PUBLIC_SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` before testing data operations. Do not commit `.env.local`.

## 3. Optional bot protection

Create a Cloudflare Turnstile widget for the deployed hostname. Set its site key in `NEXT_PUBLIC_TURNSTILE_SITE_KEY` and secret key in `TURNSTILE_SECRET_KEY`. Set both or leave both empty. When the server secret is configured, every candidate/job submission must include a valid Turnstile response.

## 4. Deploy to Vercel

1. Push the code to a GitHub repository.
2. Import the repository into Vercel.
3. Add all environment variables from `.env.example` in Project Settings → Environment Variables.
4. Deploy and test a profile submission and a job submission using synthetic test data.
5. Add `hirefde.online` and `www.hirefde.online` in Project Settings → Domains.
6. Apply the exact DNS records Vercel displays in Namecheap Advanced DNS.

Vercel Hobby is restricted to personal/non-commercial use. Confirm the current terms allow your intended public service. If not, use a host whose free plan permits the workload or choose an appropriate paid plan.

## 5. Zoho mail DNS

Set up the domain in Zoho Mail and publish the MX, SPF, DKIM and DMARC records Zoho provides. When adding Vercel website records at Namecheap, preserve Zoho mail records. DNS values vary by data centre and account; copy the exact values shown by Zoho rather than using a generic record list.

## 6. First live checks

- Publish a synthetic candidate profile and verify the original file was never sent in the network request.
- Confirm the candidate appears in `/candidates` and its public profile page.
- Submit a synthetic job and verify match results render.
- Test Load more and CSV export with multiple synthetic candidates.
- Test that an empty or unchecked consent form cannot submit.
- Configure Turnstile and test failed/expired tokens.
- Send a test privacy request to the monitored privacy inbox and verify the administrator can locate and delete a test profile in Supabase.
- Remove all synthetic test data before public launch.
