begin;

create table if not exists public.apest_imports (
  id uuid primary key default gen_random_uuid(),
  file_name text not null,
  file_hash text not null,
  column_mapping jsonb not null default '{}'::jsonb,
  row_count integer not null default 0 check (row_count >= 0),
  imported_count integer not null default 0 check (imported_count >= 0),
  duplicate_count integer not null default 0 check (duplicate_count >= 0),
  error_count integer not null default 0 check (error_count >= 0),
  imported_by uuid not null references public.profiles(id) on delete restrict,
  created_at timestamptz not null default now()
);

create table if not exists public.apest_results (
  id uuid primary key default gen_random_uuid(),
  import_id uuid not null references public.apest_imports(id) on delete restrict,
  source_row integer not null check (source_row >= 2),
  source_fingerprint text not null unique,
  raw_name text not null,
  participant_first_name text not null default '',
  participant_last_name text not null default '',
  participant_email text not null,
  score_a numeric not null check (score_a >= 0),
  score_p numeric not null check (score_p >= 0),
  score_e numeric not null check (score_e >= 0),
  score_s numeric not null check (score_s >= 0),
  score_t numeric not null check (score_t >= 0),
  score_unit text not null default 'raw' check (score_unit in ('raw', 'percentage')),
  test_date timestamptz,
  dominant_codes text[] not null,
  secondary_codes text[] not null default array[]::text[],
  raw_data jsonb not null default '{}'::jsonb,
  user_id uuid references public.profiles(id) on delete set null,
  suggested_user_ids uuid[] not null default array[]::uuid[],
  match_status text not null check (match_status in ('automatic', 'validated', 'review', 'unmatched')),
  match_reason text not null default '',
  match_confidence numeric check (match_confidence is null or (match_confidence >= 0 and match_confidence <= 1)),
  matched_at timestamptz,
  matched_by uuid references public.profiles(id) on delete set null,
  publication_status text not null default 'draft' check (publication_status in ('draft', 'published')),
  published_at timestamptz,
  published_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (dominant_codes <@ array['A','P','E','S','T']::text[] and cardinality(dominant_codes) >= 1),
  check (secondary_codes <@ array['A','P','E','S','T']::text[]),
  check ((match_status in ('automatic', 'validated') and user_id is not null) or match_status in ('review', 'unmatched')),
  check (publication_status = 'draft' or (user_id is not null and match_status in ('automatic', 'validated')))
);

create table if not exists public.apest_result_events (
  id bigint generated always as identity primary key,
  result_id uuid references public.apest_results(id) on delete set null,
  import_id uuid references public.apest_imports(id) on delete set null,
  action text not null check (action in ('imported', 'duplicate_detected', 'associated', 'dissociated', 'published', 'unpublished')),
  actor_id uuid not null references public.profiles(id) on delete restrict,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists apest_results_user_publication_idx
  on public.apest_results(user_id, publication_status, published_at desc)
  where user_id is not null;
create index if not exists apest_results_match_status_idx
  on public.apest_results(match_status, publication_status, created_at desc);
create index if not exists apest_events_result_idx
  on public.apest_result_events(result_id, created_at desc);

alter table public.apest_imports enable row level security;
alter table public.apest_results enable row level security;
alter table public.apest_result_events enable row level security;
revoke all on public.apest_imports from public, anon, authenticated;
revoke all on public.apest_results from public, anon, authenticated;
revoke all on public.apest_result_events from public, anon, authenticated;

create or replace function public.touch_apest_result_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists touch_apest_result_updated_at on public.apest_results;
create trigger touch_apest_result_updated_at
before update on public.apest_results
for each row execute function public.touch_apest_result_updated_at();

create or replace function public.student_apest_result()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  current_user_id uuid := (select auth.uid());
  payload jsonb;
begin
  if current_user_id is null or not exists(
    select 1 from public.profiles profile
    where profile.id = current_user_id and not coalesce(profile.deactivated, false)
  ) then
    raise exception 'IDENTITY_ACCESS_DENIED' using errcode = '42501';
  end if;

  select jsonb_build_object(
    'id', result.id,
    'firstName', split_part(trim(coalesce(profile.full_name, '')), ' ', 1),
    'completedAt', coalesce(result.test_date, result.created_at),
    'testDate', result.test_date,
    'scores', jsonb_build_object(
      'A', result.score_a, 'P', result.score_p, 'E', result.score_e,
      'S', result.score_s, 'T', result.score_t
    ),
    'scoreUnit', result.score_unit,
    'dominantCodes', to_jsonb(result.dominant_codes),
    'secondaryCodes', to_jsonb(result.secondary_codes)
  )
  into payload
  from public.apest_results result
  join public.profiles profile on profile.id = result.user_id
  where result.user_id = current_user_id
    and result.match_status in ('automatic', 'validated')
    and result.publication_status = 'published'
  order by coalesce(result.published_at, result.updated_at) desc
  limit 1;

  return payload;
end;
$$;

revoke all on function public.student_apest_result() from public, anon;
grant execute on function public.student_apest_result() to authenticated;

comment on function public.student_apest_result() is
  'Returns only the authenticated student published APEST result. It accepts no user identifier.';

-- La lecture consolidée de « Qui je suis » inclut uniquement le résultat APEST
-- publié du compte connecté. Aucune donnée d’un autre étudiant n’est agrégée.
create or replace function public.student_identity_dashboard()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  current_user_id uuid := (select auth.uid());
  current_profile public.profiles;
  v_participant_id uuid;
  mapp_results jsonb := '[]'::jsonb;
  grace_results jsonb := '[]'::jsonb;
  apest_results jsonb := '[]'::jsonb;
  mapp_completed integer := 0;
  grace_completed integer := 0;
  apest_completed integer := 0;
begin
  if current_user_id is null then
    raise exception 'IDENTITY_ACCESS_DENIED' using errcode = '42501';
  end if;

  select profile.* into current_profile
  from public.profiles profile
  where profile.id = current_user_id
    and not coalesce(profile.deactivated, false);

  if current_profile.id is null then
    raise exception 'IDENTITY_ACCESS_DENIED' using errcode = '42501';
  end if;

  select identity_link.participant_id into v_participant_id
  from mapp.participant_auth_identities identity_link
  where identity_link.auth_user_id = current_user_id
    and identity_link.revoked_at is null
  limit 1;

  if v_participant_id is not null then
    select count(*)::integer into mapp_completed
    from mapp.attempts attempt
    where attempt.participant_id = v_participant_id and attempt.status = 'completed';

    select coalesce(jsonb_agg(item.payload order by item.completed_at desc), '[]'::jsonb)
    into mapp_results
    from (
      select attempt.completed_at,
        jsonb_build_object(
          'kind', 'mapp', 'attemptId', attempt.id, 'completedAt', attempt.completed_at,
          'primaryCode', ranking.primary_code, 'secondaryCode', ranking.secondary_code,
          'tieBreakRequired', ranking.tie_break_required, 'resultRevisionId', revision.id
        ) as payload
      from mapp.attempts attempt
      join lateral (
        select result.id from mapp.result_revisions result
        where result.attempt_id = attempt.id order by result.revision desc limit 1
      ) revision on true
      left join mapp.result_rankings ranking
        on ranking.result_revision_id = revision.id and ranking.context = 'natural'
      where attempt.participant_id = v_participant_id and attempt.status = 'completed'
    ) item;
  end if;

  select count(*)::integer,
    coalesce(jsonb_agg(jsonb_build_object(
      'kind', assessment.test_key, 'completedAt', assessment.completed_at,
      'results', assessment.results, 'questionnaireVersion', assessment.questionnaire_version,
      'scoringVersion', assessment.scoring_version, 'restitutionVersion', assessment.restitution_version
    ) order by assessment.completed_at desc), '[]'::jsonb)
  into grace_completed, grace_results
  from (
    select distinct on (item.test_key) item.*
    from public.grace_identity_assessments item
    where item.user_id = current_user_id and item.completed_at is not null
    order by item.test_key, item.completed_at desc, item.updated_at desc
  ) assessment;

  select case when payload is null then 0 else 1 end,
    case when payload is null then '[]'::jsonb else jsonb_build_array(
      jsonb_build_object(
        'kind', 'apest',
        'completedAt', payload->>'completedAt',
        'primaryCode', payload->'dominantCodes'->>0,
        'secondaryCode', payload->'secondaryCodes'->>0,
        'primaryCodes', payload->'dominantCodes',
        'secondaryCodes', payload->'secondaryCodes',
        'results', payload
      )
    ) end
  into apest_completed, apest_results
  from (select public.student_apest_result() as payload) apest;

  return jsonb_build_object(
    'profile', jsonb_build_object(
      'firstName', split_part(trim(coalesce(current_profile.full_name, '')), ' ', 1),
      'memberSince', current_profile.created_at, 'certified', false, 'gender', current_profile.gender
    ),
    'metrics', jsonb_build_object(
      'studentCount', (
        select count(*)::integer from public.profiles profile
        where profile.role = 'student' and not coalesce(profile.deactivated, false)
      ),
      'completedTests', mapp_completed + grace_completed + apest_completed
    ),
    'identityResults', mapp_results || grace_results || apest_results,
    'financeResults', '[]'::jsonb,
    'recommendations', '[]'::jsonb
  );
end;
$$;

revoke all on function public.student_identity_dashboard() from public, anon;
grant execute on function public.student_identity_dashboard() to authenticated;

insert into public.app_catalog(
  slug, name, short_description, category, icon_url, destination_url, status,
  display_order, integration_key, public_enabled, student_enabled, display_title,
  long_description, tags, result_url, tool_type, post_title, post_destination_url,
  post_order, placement_story, placement_post, placement_resources, placement_work,
  tracking_mode, access_scope, public_access, identity_result_mode,
  identity_importance, result_provider, post_description
)
values(
  'resultats-apest', 'Résultats APEST',
  'Importez, associez et publiez les sensibilités ministérielles des étudiants.',
  'Identité', '/landing/ministry-icons-transparent.png',
  '/etudiant/identite/sensibilites-ministerielles', 'published', 44, 'apest-results',
  false, true, 'Résultats APEST',
  'Gestion sécurisée des résultats APEST importés depuis un fichier CSV ou Excel.',
  array['identité','ministère','apest']::text[],
  '/etudiant/identite/sensibilites-ministerielles', 'interactive',
  'Mes sensibilités ministérielles', '/etudiant/identite/sensibilites-ministerielles',
  44, false, false, false, false, 'result', 'students', false,
  'manual', 'priority', 'apest',
  'Découvre tes sensibilités ministérielles.'
)
on conflict(slug) do update set
  name = excluded.name,
  short_description = excluded.short_description,
  category = excluded.category,
  icon_url = excluded.icon_url,
  destination_url = excluded.destination_url,
  status = excluded.status,
  student_enabled = excluded.student_enabled,
  display_title = excluded.display_title,
  long_description = excluded.long_description,
  tags = excluded.tags,
  result_url = excluded.result_url,
  tool_type = excluded.tool_type,
  post_title = excluded.post_title,
  post_destination_url = excluded.post_destination_url,
  placement_story = false,
  placement_post = false,
  placement_resources = false,
  placement_work = false,
  tracking_mode = excluded.tracking_mode,
  access_scope = excluded.access_scope,
  identity_result_mode = excluded.identity_result_mode,
  identity_importance = excluded.identity_importance,
  result_provider = excluded.result_provider,
  post_description = excluded.post_description,
  archived_at = null;

commit;
