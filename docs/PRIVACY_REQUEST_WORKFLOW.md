# Privacy request workflow

## Intake

Requests can be submitted at `/privacy` or sent to `privacy@hirefde.online`. The API records request type, email, optional profile URL, message, status and received timestamp. It returns a reference ID. Never send request bodies or resume text to application logs.

## Operator handling

1. Check the Supabase `privacy_requests` queue daily and acknowledge using the submitted address.
2. Verify control proportionately. For immediate hide, use the candidate’s private profile control link where available; otherwise flag for review and hide promptly after reasonable verification.
3. Change status to `verification_pending`, `verified`, `in_progress`, and `completed` as appropriate. Add only minimal admin notes.
4. For removal, delete the candidate row; for withdrawal/hide, turn off visibility and clear raw text, structured profile, skills, embedding and contact fields. Check any external indexes/storage exports too.
5. Confirm the profile no longer appears in the directory and search RPC. Reply to the requester and record completion time.
6. Keep only a minimal request/audit record under the retention schedule set by the operator.

The API intake is operational only when the inbox and queue are actually monitored. This package cannot verify mailbox delivery or staff response. The provider's backups may retain deleted data until configured retention expires; restore operators must replay deletion records.
