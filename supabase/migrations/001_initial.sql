-- Hirefde initial schema. Run in Supabase SQL Editor.
create extension if not exists vector with schema extensions;
create extension if not exists pg_trgm;

create table if not exists public.candidates (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 120),
  email text not null,
  phone text,
  location text not null,
  raw_text text not null check (char_length(raw_text) between 80 and 30000),
  structured_profile jsonb not null default '{}'::jsonb,
  skills text[] not null default '{}',
  experience_years numeric(4,1),
  embedding extensions.vector(384) not null,
  visibility boolean not null default true,
  consent_given boolean not null default false,
  consent_timestamp timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  search_document tsvector generated always as (
    setweight(to_tsvector('english', coalesce(name,'')), 'A') ||
    setweight(to_tsvector('english', coalesce(location,'')), 'B') ||
    setweight(to_tsvector('english', coalesce(array_to_string(skills,' '),'')), 'A') ||
    setweight(to_tsvector('english', coalesce(raw_text,'')), 'C')
  ) stored
);

create table if not exists public.jobs (
  id uuid primary key default gen_random_uuid(),
  job_title text not null,
  company_name text not null,
  company_email text not null,
  job_description text not null,
  location text not null default 'Not specified',
  employment_type text not null default 'Not specified',
  experience_min numeric(4,1),
  experience_max numeric(4,1),
  salary_range text,
  embedding extensions.vector(384) not null,
  is_public boolean not null default true,
  consent_given boolean not null default false,
  consent_timestamp timestamptz,
  created_at timestamptz not null default now(),
  search_document tsvector generated always as (
    setweight(to_tsvector('english', coalesce(job_title,'')), 'A') ||
    setweight(to_tsvector('english', coalesce(company_name,'')), 'B') ||
    setweight(to_tsvector('english', coalesce(location,'')), 'B') ||
    setweight(to_tsvector('english', coalesce(job_description,'')), 'C')
  ) stored
);

create index if not exists candidates_embedding_hnsw on public.candidates using hnsw (embedding vector_cosine_ops);
create index if not exists candidates_search_document_gin on public.candidates using gin (search_document);
create index if not exists candidates_location_trgm on public.candidates using gin (location gin_trgm_ops);
create index if not exists candidates_created_at_idx on public.candidates (created_at desc);
create index if not exists jobs_search_document_gin on public.jobs using gin (search_document);
create index if not exists jobs_created_at_idx on public.jobs (created_at desc);

-- Server-side rate limit counters. Not exposed to anon/authenticated roles.
create table if not exists public.rate_limits (
  bucket text primary key,
  window_started_at timestamptz not null,
  request_count integer not null default 0
);

create or replace function public.consume_rate_limit(p_bucket text, p_max_requests integer, p_window_seconds integer)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare allowed boolean;
begin
  insert into rate_limits(bucket, window_started_at, request_count)
  values (p_bucket, now(), 1)
  on conflict (bucket) do update set
    window_started_at = case
      when rate_limits.window_started_at + make_interval(secs => p_window_seconds) <= now() then now()
      else rate_limits.window_started_at end,
    request_count = case
      when rate_limits.window_started_at + make_interval(secs => p_window_seconds) <= now() then 1
      else rate_limits.request_count + 1 end;
  select request_count <= p_max_requests into allowed from rate_limits where bucket = p_bucket;
  return coalesce(allowed, false);
end;
$$;

-- Candidate discovery RPC. Semantic and full-text signals are both returned for explainable ranking.
create or replace function public.search_candidates(
  query_embedding extensions.vector(384),
  query_text text,
  location_filter text default null,
  result_limit integer default 30,
  result_offset integer default 0
)
returns table (
  id uuid, name text, email text, phone text, location text, raw_text text,
  structured_profile jsonb, skills text[], experience_years numeric, created_at timestamptz,
  semantic_similarity double precision, text_rank real
)
language sql
stable
security definer
set search_path = public, extensions
as $$
  with query_terms as (
    select websearch_to_tsquery('english', coalesce(query_text,'')) as tsq
  )
  select c.id, c.name, c.email, c.phone, c.location, c.raw_text, c.structured_profile,
         c.skills, c.experience_years, c.created_at,
         (1 - (c.embedding <=> query_embedding))::double precision as semantic_similarity,
         ts_rank(c.search_document, query_terms.tsq) as text_rank
  from public.candidates c cross join query_terms
  where c.visibility = true
    and (location_filter is null or location_filter = '' or c.location ilike '%' || location_filter || '%')
  order by (1 - (c.embedding <=> query_embedding)) * 0.75 + ts_rank(c.search_document, query_terms.tsq) * 0.25 desc,
           c.created_at desc
  limit least(greatest(result_limit,1),1000)
  offset greatest(result_offset,0);
$$;

-- Public users have no direct table access. Server routes use the service role key.
alter table public.candidates enable row level security;
alter table public.jobs enable row level security;
alter table public.rate_limits enable row level security;
revoke all on public.candidates from anon, authenticated;
revoke all on public.jobs from anon, authenticated;
revoke all on public.rate_limits from anon, authenticated;
revoke all on function public.consume_rate_limit(text,integer,integer) from public, anon, authenticated;
revoke all on function public.search_candidates(extensions.vector,text,text,integer,integer) from public, anon, authenticated;
grant execute on function public.consume_rate_limit(text,integer,integer) to service_role;
grant execute on function public.search_candidates(extensions.vector,text,text,integer,integer) to service_role;

-- Keep the rate-limit table bounded. Schedule this statement with Supabase Cron if enabled,
-- or run it periodically from an administrator maintenance task.
comment on table public.rate_limits is 'Internal rate-limit counters; periodically delete rows older than one day.';
