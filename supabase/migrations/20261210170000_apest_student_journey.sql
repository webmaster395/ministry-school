begin;

-- Les résultats ne proviennent plus tous d'un fichier. Les colonnes d'import
-- deviennent donc facultatives, tandis que l'origine et la vérification sont
-- conservées explicitement.
alter table public.apest_results alter column import_id drop not null;
alter table public.apest_results alter column source_row drop not null;
alter table public.apest_results add column if not exists source_type text not null default 'imported';
alter table public.apest_results add column if not exists verification_status text not null default 'verified';
alter table public.apest_results add column if not exists supporting_document_path text;

alter table public.apest_results drop constraint if exists apest_results_source_type_check;
alter table public.apest_results add constraint apest_results_source_type_check
  check (source_type in ('imported', 'admin_manual', 'student_declared', 'ministry_school_test'));
alter table public.apest_results drop constraint if exists apest_results_verification_status_check;
alter table public.apest_results add constraint apest_results_verification_status_check
  check (verification_status in ('pending', 'verified', 'rejected'));

update public.apest_results
set source_type = case
  when raw_data->>'source' = 'manual' then 'admin_manual'
  else 'imported'
end,
verification_status = 'verified'
where source_type = 'imported';

-- Un événement système (rattachement à l'inscription) n'a pas d'administrateur
-- humain. actor_id reste renseigné pour toutes les actions administratives.
alter table public.apest_result_events alter column actor_id drop not null;
alter table public.apest_result_events drop constraint if exists apest_result_events_action_check;
alter table public.apest_result_events add constraint apest_result_events_action_check
  check (action in (
    'imported', 'declared', 'duplicate_detected', 'associated', 'dissociated',
    'verified', 'rejected', 'published', 'unpublished', 'updated'
  ));

create index if not exists apest_results_unmatched_email_idx
  on public.apest_results(lower(trim(participant_email)))
  where user_id is null and match_status in ('review', 'unmatched');
create index if not exists apest_results_source_type_idx
  on public.apest_results(source_type, verification_status, created_at desc);

create or replace function public.normalize_apest_identity(value text)
returns text
language sql
immutable
strict
set search_path = ''
as $$
  select regexp_replace(
    translate(
      lower(trim(value)),
      'àáâäãåçèéêëìíîïñòóôöõùúûüýÿœæ',
      'aaaaaaceeeeiiiinooooouuuuyyoea'
    ),
    '[^a-z0-9]+',
    '',
    'g'
  );
$$;

create or replace function public.claim_apest_result_for_user(
  target_user_id uuid,
  target_email text,
  target_full_name text
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  candidate_id uuid;
  candidate_count integer;
  normalized_account_name text := public.normalize_apest_identity(coalesce(target_full_name, ''));
  claimed_at timestamptz := now();
begin
  if target_user_id is null
    or public.normalize_apest_identity(coalesce(target_email, '')) = ''
    or normalized_account_name = '' then
    return null;
  end if;

  -- Un résultat déjà rattaché au compte reste prioritaire. Aucun écrasement.
  if exists (
    select 1 from public.apest_results result
    where result.user_id = target_user_id
  ) then
    return null;
  end if;

  select count(*), (array_agg(result.id order by result.created_at))[1]
  into candidate_count, candidate_id
  from public.apest_results result
  where result.user_id is null
    and result.match_status in ('review', 'unmatched')
    and public.normalize_apest_identity(result.participant_email)
      = public.normalize_apest_identity(target_email)
    and (
      public.normalize_apest_identity(result.participant_first_name || result.participant_last_name)
        = normalized_account_name
      or public.normalize_apest_identity(result.participant_last_name || result.participant_first_name)
        = normalized_account_name
      or public.normalize_apest_identity(result.raw_name) = normalized_account_name
    );

  -- En cas d'homonymie ou de plusieurs imports possibles, l'administration
  -- garde la main : aucune association approximative n'est réalisée.
  if candidate_count <> 1 or candidate_id is null then
    return null;
  end if;

  update public.apest_results
  set user_id = target_user_id,
      suggested_user_ids = array[target_user_id],
      match_status = 'automatic',
      match_reason = 'Rattachement automatique à la création du compte : e-mail et identité exacts',
      match_confidence = 1,
      matched_at = claimed_at,
      matched_by = null,
      publication_status = 'published',
      published_at = claimed_at,
      published_by = null
  where id = candidate_id and user_id is null;

  if not found then return null; end if;

  insert into public.apest_result_events(result_id, action, actor_id, details)
  values (
    candidate_id,
    'associated',
    null,
    jsonb_build_object('system', true, 'userId', target_user_id, 'certainty', 'exact_email_and_identity')
  );
  insert into public.apest_result_events(result_id, action, actor_id, details)
  values (candidate_id, 'published', null, jsonb_build_object('system', true, 'reason', 'account_claim'));

  return candidate_id;
end;
$$;

revoke all on function public.claim_apest_result_for_user(uuid, text, text) from public, anon, authenticated;

create or replace function public.claim_apest_result_after_auth_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare profile_name text;
begin
  select profile.full_name into profile_name
  from public.profiles profile where profile.id = new.id;
  perform public.claim_apest_result_for_user(new.id, new.email, profile_name);
  return new;
end;
$$;

drop trigger if exists claim_apest_result_on_auth_user on auth.users;
create trigger claim_apest_result_on_auth_user
after insert or update of email on auth.users
for each row execute function public.claim_apest_result_after_auth_user();

create or replace function public.claim_apest_result_after_profile()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare account_email text;
begin
  select account.email into account_email from auth.users account where account.id = new.id;
  perform public.claim_apest_result_for_user(new.id, account_email, new.full_name);
  return new;
end;
$$;

drop trigger if exists claim_apest_result_on_profile on public.profiles;
create trigger claim_apest_result_on_profile
after insert or update of full_name on public.profiles
for each row execute function public.claim_apest_result_after_profile();

-- Questionnaire versionné. Les réponses sont append-only et ne sont jamais
-- transformées en score tant qu'aucune grille officielle 5Q n'est installée.
create table if not exists public.apest_questionnaire_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  questionnaire_version text not null,
  scoring_version text,
  status text not null default 'in_progress'
    check (status in ('in_progress', 'awaiting_scoring', 'completed', 'abandoned')),
  current_question_number integer not null default 1 check (current_question_number between 1 and 51),
  answer_count integer not null default 0 check (answer_count between 0 and 50),
  result_id uuid references public.apest_results(id) on delete set null,
  started_at timestamptz not null default now(),
  last_answered_at timestamptz,
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists apest_one_open_attempt_per_user_idx
  on public.apest_questionnaire_attempts(user_id)
  where status in ('in_progress', 'awaiting_scoring');

create table if not exists public.apest_questionnaire_answers (
  attempt_id uuid not null references public.apest_questionnaire_attempts(id) on delete cascade,
  question_id integer not null,
  question_number integer not null check (question_number between 1 and 50),
  answer_id integer not null,
  profile_code text not null check (profile_code in ('A', 'P', 'E', 'S', 'T')),
  answered_at timestamptz not null default now(),
  primary key (attempt_id, question_id),
  unique (attempt_id, question_number)
);

alter table public.apest_questionnaire_attempts enable row level security;
alter table public.apest_questionnaire_answers enable row level security;
revoke all on public.apest_questionnaire_attempts from public, anon, authenticated;
revoke all on public.apest_questionnaire_answers from public, anon, authenticated;

create or replace function public.submit_apest_questionnaire_answer(
  p_user_id uuid,
  p_attempt_id uuid,
  p_question_id integer,
  p_question_number integer,
  p_answer_id integer,
  p_profile_code text
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  current_user_id uuid := p_user_id;
  attempt public.apest_questionnaire_attempts;
  next_status text;
  answered_at timestamptz := now();
begin
  select * into attempt
  from public.apest_questionnaire_attempts item
  where item.id = p_attempt_id and item.user_id = current_user_id
  for update;

  if attempt.id is null then
    raise exception 'APEST_ATTEMPT_NOT_FOUND' using errcode = 'P0002';
  end if;
  if attempt.status <> 'in_progress' then
    raise exception 'APEST_ATTEMPT_LOCKED' using errcode = '55000';
  end if;
  if p_question_number <> attempt.current_question_number then
    raise exception 'APEST_ANSWER_ORDER_INVALID' using errcode = '22023';
  end if;
  if p_profile_code not in ('A', 'P', 'E', 'S', 'T') then
    raise exception 'APEST_PROFILE_INVALID' using errcode = '22023';
  end if;

  insert into public.apest_questionnaire_answers(
    attempt_id, question_id, question_number, answer_id, profile_code, answered_at
  ) values (
    attempt.id, p_question_id, p_question_number, p_answer_id, p_profile_code, answered_at
  );

  next_status := case when p_question_number = 50 then 'awaiting_scoring' else 'in_progress' end;
  update public.apest_questionnaire_attempts
  set answer_count = answer_count + 1,
      current_question_number = least(51, p_question_number + 1),
      status = next_status,
      last_answered_at = answered_at,
      completed_at = case when p_question_number = 50 then answered_at else completed_at end,
      updated_at = answered_at
  where id = attempt.id;

  return jsonb_build_object(
    'attemptId', attempt.id,
    'answerCount', attempt.answer_count + 1,
    'nextQuestionNumber', least(51, p_question_number + 1),
    'status', next_status
  );
exception
  when unique_violation then
    raise exception 'APEST_ANSWER_ALREADY_LOCKED' using errcode = '23505';
end;
$$;

revoke all on function public.submit_apest_questionnaire_answer(uuid, uuid, integer, integer, integer, text) from public, anon, authenticated;
grant execute on function public.submit_apest_questionnaire_answer(uuid, uuid, integer, integer, integer, text) to service_role;

-- État minimal du parcours. Il ne révèle jamais le résultat d'un autre compte.
create or replace function public.student_apest_journey_state()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare current_user_id uuid := (select auth.uid());
begin
  if current_user_id is null then
    raise exception 'IDENTITY_ACCESS_DENIED' using errcode = '42501';
  end if;

  return jsonb_build_object(
    'hasPublishedResult', exists(
      select 1 from public.apest_results result
      where result.user_id = current_user_id
        and result.match_status in ('automatic', 'validated')
        and result.publication_status = 'published'
    ),
    'pendingDeclaration', (
      select jsonb_build_object(
        'id', result.id,
        'submittedAt', result.created_at,
        'verificationStatus', result.verification_status
      )
      from public.apest_results result
      where result.user_id = current_user_id
        and result.source_type = 'student_declared'
        and result.publication_status = 'draft'
      order by result.created_at desc limit 1
    ),
    'attempt', (
      select jsonb_build_object(
        'id', attempt.id,
        'status', attempt.status,
        'currentQuestionNumber', attempt.current_question_number,
        'answerCount', attempt.answer_count
      )
      from public.apest_questionnaire_attempts attempt
      where attempt.user_id = current_user_id
        and attempt.status in ('in_progress', 'awaiting_scoring')
      order by attempt.created_at desc limit 1
    )
  );
end;
$$;

revoke all on function public.student_apest_journey_state() from public, anon;
grant execute on function public.student_apest_journey_state() to authenticated;

update public.app_catalog
set placement_post = true,
    post_order = 2,
    post_title = 'Découvrir mes sensibilités ministérielles',
    post_description = 'Renseigne tes résultats existants ou découvre prochainement le questionnaire APEST.',
    post_image_url = '/landing/ministry-icons-transparent.png',
    post_destination_url = '/etudiant/identite/sensibilites-ministerielles',
    student_enabled = true,
    archived_at = null
where slug = 'resultats-apest';

commit;
