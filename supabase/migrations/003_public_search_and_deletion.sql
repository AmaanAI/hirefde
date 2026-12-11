-- Safe to rerun if an earlier attempt stopped partway through this migration.
alter table public.candidates alter column embedding drop not null;
drop function if exists public.search_candidates(extensions.vector,text,text,integer,integer);
drop trigger if exists candidates_search_document_refresh on public.candidates;
drop function if exists public.candidates_search_document_refresh();
alter table public.candidates drop column if exists search_document;
alter table public.candidates add column search_document tsvector not null default ''::tsvector;

-- Maintain the tsvector in a trigger. A regular column avoids PostgreSQL's
-- generated-expression immutability restriction for expressions involving JSON/arrays.
create or replace function public.candidates_search_document_refresh()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.search_document :=
    setweight(to_tsvector('english', coalesce(new.name, '')), 'A') ||
    setweight(to_tsvector('english', coalesce(new.location, '')), 'B') ||
    setweight(to_tsvector('english', coalesce(array_to_string(new.skills, ' '), '')), 'A') ||
    setweight(to_tsvector('english', coalesce(new.structured_profile->>'summary', '')), 'C');
  return new;
end;
$$;

create trigger candidates_search_document_refresh
before insert or update of name, location, skills, structured_profile on public.candidates
for each row execute function public.candidates_search_document_refresh();

-- Backfill rows that existed before this migration.
update public.candidates
set search_document =
  setweight(to_tsvector('english', coalesce(name, '')), 'A') ||
  setweight(to_tsvector('english', coalesce(location, '')), 'B') ||
  setweight(to_tsvector('english', coalesce(array_to_string(skills, ' '), '')), 'A') ||
  setweight(to_tsvector('english', coalesce(structured_profile->>'summary', '')), 'C');

create index if not exists candidates_search_document_gin
  on public.candidates using gin(search_document);

create or replace function public.search_candidates(
  query_embedding extensions.vector(384),
  query_text text,
  location_filter text default null,
  result_limit integer default 20,
  result_offset integer default 0
)
returns table(
  id uuid, name text, location text, structured_profile jsonb, skills text[],
  experience_years numeric, created_at timestamptz,
  semantic_similarity double precision, text_rank real
)
language sql stable security definer set search_path=public,extensions as $$
  with query_terms as (
    select websearch_to_tsquery('english', coalesce(query_text, '')) as tsq
  )
  select c.id, c.name, c.location, c.structured_profile, c.skills,
         c.experience_years, c.created_at,
         (1 - (c.embedding <=> query_embedding))::double precision,
         ts_rank(c.search_document, q.tsq)
  from public.candidates c cross join query_terms q
  where c.visibility
    and c.publication_consent_version is not null
    and c.withdrawn_at is null
    and c.hidden_at is null
    and not c.sensitive_data_flag
    and c.embedding is not null
    and (location_filter is null or location_filter = '' or c.location ilike '%' || location_filter || '%')
  order by (1 - (c.embedding <=> query_embedding)) * .75 + ts_rank(c.search_document, q.tsq) * .25 desc,
           c.created_at desc
  limit least(greatest(result_limit, 1), 30)
  offset least(greatest(result_offset, 0), 300)
$$;

revoke all on function public.search_candidates(extensions.vector,text,text,integer,integer)
  from public, anon, authenticated;
grant execute on function public.search_candidates(extensions.vector,text,text,integer,integer)
  to service_role;
