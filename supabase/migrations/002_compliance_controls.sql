-- Hirefde privacy and abuse controls. Apply after 001_initial.sql.
begin;
alter table public.candidates add column if not exists publication_consent_version text;
alter table public.candidates add column if not exists show_email boolean not null default false;
alter table public.candidates add column if not exists show_phone boolean not null default false;
alter table public.candidates add column if not exists withdrawn_at timestamptz;
alter table public.candidates add column if not exists hidden_at timestamptz;
alter table public.candidates add column if not exists management_token_hash text;
alter table public.candidates add column if not exists sensitive_data_flag boolean not null default false;
-- Existing consent is not proof of the new distinct choices; fail closed until re-consented.
update public.candidates set visibility=false where publication_consent_version is null;

alter table public.jobs add column if not exists recruiter_terms_version text;
alter table public.jobs add column if not exists recruiter_terms_accepted_at timestamptz;
alter table public.jobs add column if not exists job_authorised boolean not null default false;
alter table public.jobs add column if not exists withdrawn_at timestamptz;
update public.jobs set is_public=false where recruiter_terms_version is null or job_authorised=false;

create table if not exists public.consent_events (
 id uuid primary key default gen_random_uuid(), candidate_id uuid not null,
 consent_version text not null, publication_granted boolean not null,
 show_email boolean not null default false, show_phone boolean not null default false,
 recorded_at timestamptz not null default now(), event_type text not null check(event_type in ('grant','withdraw','visibility_change'))
);
create table if not exists public.privacy_requests (
 id uuid primary key default gen_random_uuid(), email text not null, profile_url text,
 request_type text not null check(request_type in ('access','correction','hide','removal','other')),
 message text not null, status text not null default 'received' check(status in ('received','verification_pending','verified','in_progress','completed','denied')),
 received_at timestamptz not null default now(), updated_at timestamptz not null default now(), completed_at timestamptz, admin_notes text
);
create table if not exists public.content_reports (
 id uuid primary key default gen_random_uuid(), kind text not null check(kind in ('job','profile')),
 target_id uuid not null, reason text not null, details text not null, reporter_email text,
 status text not null default 'open' check(status in ('open','reviewing','actioned','dismissed')),
 created_at timestamptz not null default now()
);
create table if not exists public.audit_events (
 id bigint generated always as identity primary key, event_type text not null,
 actor_kind text not null, target_kind text, target_id uuid, metadata jsonb not null default '{}'::jsonb,
 created_at timestamptz not null default now()
);
create index if not exists privacy_requests_status_idx on public.privacy_requests(status,received_at);
create index if not exists content_reports_status_idx on public.content_reports(status,created_at);
create index if not exists audit_events_created_idx on public.audit_events(created_at);
alter table public.consent_events enable row level security;
alter table public.privacy_requests enable row level security;
alter table public.content_reports enable row level security;
alter table public.audit_events enable row level security;
revoke all on public.consent_events,public.privacy_requests,public.content_reports,public.audit_events from anon,authenticated,public;

-- Atomic, bounded search throttling reuses existing rate_limits infrastructure.
drop function if exists public.search_candidates(extensions.vector,text,text,integer,integer);
create or replace function public.search_candidates(
 query_embedding extensions.vector(384), query_text text, location_filter text default null,
 result_limit integer default 20, result_offset integer default 0
) returns table(id uuid,name text,location text,structured_profile jsonb,skills text[],experience_years numeric,created_at timestamptz,semantic_similarity double precision,text_rank real)
language sql stable security definer set search_path=public,extensions as $$
 with query_terms as (select websearch_to_tsquery('english',coalesce(query_text,'')) tsq)
 select c.id,c.name,c.location,c.structured_profile,c.skills,c.experience_years,c.created_at,
 (1-(c.embedding <=> query_embedding))::double precision,ts_rank(c.search_document,q.tsq)
 from public.candidates c cross join query_terms q
 where c.visibility and c.publication_consent_version is not null and c.withdrawn_at is null and c.hidden_at is null and not c.sensitive_data_flag
 and (location_filter is null or location_filter='' or c.location ilike '%'||location_filter||'%')
 order by (1-(c.embedding <=> query_embedding))*.75+ts_rank(c.search_document,q.tsq)*.25 desc,c.created_at desc
 limit least(greatest(result_limit,1),30) offset least(greatest(result_offset,0),300)
$$;
revoke all on function public.search_candidates(extensions.vector,text,text,integer,integer) from public,anon,authenticated;
grant execute on function public.search_candidates(extensions.vector,text,text,integer,integer) to service_role;
commit;

-- Explicit privileges for server-only application access.
grant select,insert,update,delete on public.consent_events,public.privacy_requests,public.content_reports,public.audit_events to service_role;
grant usage,select on sequence public.audit_events_id_seq to service_role;
