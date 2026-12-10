# Security Policy

## Reporting a vulnerability

Please do not disclose vulnerabilities publicly before maintainers have had a reasonable opportunity to investigate. Email the maintainers at the security contact published on the live site. Do not include real applicant resumes or unnecessary personal information in a report.

## Security expectations

- Never expose `SUPABASE_SERVICE_ROLE_KEY` to browser code.
- Public reads must be limited to intended published fields.
- All writes must pass server-side validation and rate limiting.
- Do not log resume text, emails, phone numbers or Turnstile tokens.
- Keep dependencies updated and review security advisories.
- Treat public contact information as sensitive even though the product makes it discoverable.

## Supported versions

Security fixes are applied to the latest maintained release. Self-hosters are responsible for applying updates and securing their own infrastructure.
