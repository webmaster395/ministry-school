begin;

create table if not exists public.ministry_choice_history (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.profiles(id) on delete cascade,
  previous_ministry_id uuid references public.ministries(id) on delete set null,
  new_ministry_id uuid references public.ministries(id) on delete set null,
  source text not null check (source in (
    'baseline', 'student_choice', 'admin_choice', 'apest_alignment',
    'apest_assignment', 'apest_tie_choice', 'system_choice'
  )),
  apest_result_id uuid references public.apest_results(id) on delete set null,
  actor_id uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  check (previous_ministry_id is distinct from new_ministry_id or source = 'baseline')
);

create index if not exists ministry_choice_history_user_idx
  on public.ministry_choice_history(user_id, created_at desc);

create table if not exists public.apest_ministry_state (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  last_result_id uuid references public.apest_results(id) on delete set null,
  previous_ministry_id uuid references public.ministries(id) on delete set null,
  applied_ministry_id uuid references public.ministries(id) on delete set null,
  dominant_codes text[] not null default array[]::text[],
  notice_kind text check (notice_kind is null or notice_kind in ('evolved', 'discovered', 'tie')),
  notice_status text not null default 'none' check (notice_status in (
    'none', 'pending', 'choice_required', 'acknowledged', 'overridden'
  )),
  manual_override_at timestamptz,
  processed_at timestamptz not null default now(),
  acknowledged_at timestamptz,
  updated_at timestamptz not null default now(),
  check (dominant_codes <@ array['A','P','E','S','T']::text[])
);

alter table public.ministry_choice_history enable row level security;
alter table public.apest_ministry_state enable row level security;
revoke all on public.ministry_choice_history from public, anon, authenticated;
revoke all on public.apest_ministry_state from public, anon, authenticated;

create or replace function public.record_ministry_choice_change()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  change_source text := nullif(current_setting('app.ministry_choice_source', true), '');
  result_value text := nullif(current_setting('app.apest_result_id', true), '');
  actor_value text := nullif(current_setting('app.ministry_actor_id', true), '');
  result_id uuid;
  actor_id uuid;
begin
  if old.ministry_id is not distinct from new.ministry_id then
    return new;
  end if;

  if change_source is null then
    change_source := case
      when auth.uid() = new.id then 'student_choice'
      else 'system_choice'
    end;
  end if;
  if change_source not in (
    'student_choice', 'admin_choice', 'apest_alignment', 'apest_assignment',
    'apest_tie_choice', 'system_choice'
  ) then
    change_source := 'system_choice';
  end if;

  begin
    result_id := result_value::uuid;
  exception when others then
    result_id := null;
  end;
  begin
    actor_id := coalesce(actor_value::uuid, auth.uid());
  exception when others then
    actor_id := auth.uid();
  end;

  insert into public.ministry_choice_history(
    user_id, previous_ministry_id, new_ministry_id, source, apest_result_id, actor_id
  ) values (
    new.id, old.ministry_id, new.ministry_id, change_source, result_id, actor_id
  );

  if change_source in ('student_choice', 'admin_choice', 'apest_tie_choice') then
    update public.apest_ministry_state
    set manual_override_at = now(),
        notice_status = 'overridden',
        acknowledged_at = now(),
        updated_at = now()
    where user_id = new.id;
  end if;

  return new;
end;
$$;

drop trigger if exists record_ministry_choice_change on public.profiles;
create trigger record_ministry_choice_change
after update of ministry_id on public.profiles
for each row execute function public.record_ministry_choice_change();

insert into public.ministry_choice_history(
  user_id, previous_ministry_id, new_ministry_id, source, actor_id
)
select profile.id, null, profile.ministry_id, 'baseline', null
from public.profiles profile
where profile.ministry_id is not null
  and not exists (
    select 1 from public.ministry_choice_history history
    where history.user_id = profile.id and history.source = 'baseline'
  );

create or replace function public.process_apest_ministry_result(p_result_id uuid)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  result_row public.apest_results%rowtype;
  profile_row public.profiles%rowtype;
  state_row public.apest_ministry_state%rowtype;
  selected_code text;
  target_code text;
  target_ministry_id uuid;
  next_previous uuid;
  next_applied uuid;
  next_notice_kind text;
  next_notice_status text := 'none';
  outcome text := 'aligned';
begin
  select * into result_row
  from public.apest_results result
  where result.id = p_result_id;

  if not found
    or result_row.user_id is null
    or result_row.publication_status <> 'published'
    or result_row.verification_status <> 'verified'
    or result_row.match_status not in ('automatic', 'validated') then
    return 'ineligible';
  end if;

  select * into profile_row
  from public.profiles profile
  where profile.id = result_row.user_id
  for update;

  if not found
    or profile_row.role <> 'student'
    or coalesce(profile_row.deactivated, false)
    or coalesce(profile_row.is_test_account, false) then
    return 'profile_ineligible';
  end if;

  select * into state_row
  from public.apest_ministry_state state
  where state.user_id = profile_row.id;

  if found and state_row.last_result_id = result_row.id then
    return 'already_processed';
  end if;

  if found and state_row.manual_override_at is not null then
    insert into public.apest_ministry_state(
      user_id, last_result_id, previous_ministry_id, applied_ministry_id,
      dominant_codes, notice_kind, notice_status, manual_override_at,
      processed_at, acknowledged_at, updated_at
    ) values (
      profile_row.id, result_row.id, profile_row.ministry_id, profile_row.ministry_id,
      result_row.dominant_codes, null, 'overridden', state_row.manual_override_at,
      now(), state_row.acknowledged_at, now()
    )
    on conflict (user_id) do update set
      last_result_id = excluded.last_result_id,
      previous_ministry_id = excluded.previous_ministry_id,
      applied_ministry_id = excluded.applied_ministry_id,
      dominant_codes = excluded.dominant_codes,
      notice_kind = null,
      notice_status = 'overridden',
      processed_at = excluded.processed_at,
      updated_at = excluded.updated_at;
    return 'manual_choice_preserved';
  end if;

  select case ministry.slug
    when 'apotre' then 'A'
    when 'prophete' then 'P'
    when 'evangeliste' then 'E'
    when 'pasteur' then 'S'
    when 'docteur' then 'T'
  end into selected_code
  from public.ministries ministry
  where ministry.id = profile_row.ministry_id;

  next_previous := profile_row.ministry_id;

  if cardinality(result_row.dominant_codes) > 1 then
    if selected_code = any(result_row.dominant_codes) then
      next_applied := profile_row.ministry_id;
      outcome := 'tie_existing_choice_preserved';
    else
      next_notice_kind := 'tie';
      next_notice_status := 'choice_required';
      outcome := 'tie_choice_required';
    end if;
  else
    target_code := (result_row.dominant_codes)[1];
    select ministry.id into target_ministry_id
    from public.ministries ministry
    where ministry.slug = case target_code
      when 'A' then 'apotre'
      when 'P' then 'prophete'
      when 'E' then 'evangeliste'
      when 'S' then 'pasteur'
      when 'T' then 'docteur'
    end;

    if target_ministry_id is null then
      raise exception 'APEST_MINISTRY_MAPPING_MISSING';
    end if;

    next_applied := target_ministry_id;
    if profile_row.ministry_id is null then
      perform set_config('app.ministry_choice_source', 'apest_assignment', true);
      perform set_config('app.apest_result_id', result_row.id::text, true);
      perform set_config('app.ministry_actor_id', '', true);
      update public.profiles set ministry_id = target_ministry_id where id = profile_row.id;
      next_notice_kind := 'discovered';
      next_notice_status := 'pending';
      outcome := 'assigned';
    elsif profile_row.ministry_id = target_ministry_id then
      outcome := 'aligned';
    else
      perform set_config('app.ministry_choice_source', 'apest_alignment', true);
      perform set_config('app.apest_result_id', result_row.id::text, true);
      perform set_config('app.ministry_actor_id', '', true);
      update public.profiles set ministry_id = target_ministry_id where id = profile_row.id;
      next_notice_kind := 'evolved';
      next_notice_status := 'pending';
      outcome := 'updated';
    end if;
  end if;

  insert into public.apest_ministry_state(
    user_id, last_result_id, previous_ministry_id, applied_ministry_id,
    dominant_codes, notice_kind, notice_status, manual_override_at,
    processed_at, acknowledged_at, updated_at
  ) values (
    profile_row.id, result_row.id, next_previous, next_applied,
    result_row.dominant_codes, next_notice_kind, next_notice_status, null,
    now(), null, now()
  )
  on conflict (user_id) do update set
    last_result_id = excluded.last_result_id,
    previous_ministry_id = excluded.previous_ministry_id,
    applied_ministry_id = excluded.applied_ministry_id,
    dominant_codes = excluded.dominant_codes,
    notice_kind = excluded.notice_kind,
    notice_status = excluded.notice_status,
    processed_at = excluded.processed_at,
    acknowledged_at = null,
    updated_at = excluded.updated_at;

  return outcome;
end;
$$;

create or replace function public.process_apest_ministry_result_trigger()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.process_apest_ministry_result(new.id);
  return new;
end;
$$;

drop trigger if exists process_apest_ministry_result on public.apest_results;
create trigger process_apest_ministry_result
after insert or update of publication_status, user_id, match_status, verification_status
on public.apest_results
for each row
when (
  new.publication_status = 'published'
  and new.user_id is not null
  and new.verification_status = 'verified'
  and new.match_status in ('automatic', 'validated')
)
execute function public.process_apest_ministry_result_trigger();

create or replace function public.student_apest_ministry_notice()
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select case
    when auth.uid() is null then null
    else (
      select jsonb_build_object(
        'resultId', state.last_result_id,
        'previousMinistryId', state.previous_ministry_id,
        'appliedMinistryId', state.applied_ministry_id,
        'dominantCodes', to_jsonb(state.dominant_codes),
        'noticeKind', state.notice_kind,
        'noticeStatus', state.notice_status
      )
      from public.apest_ministry_state state
      where state.user_id = auth.uid()
        and state.notice_status in ('pending', 'choice_required')
    )
  end;
$$;

create or replace function public.acknowledge_apest_ministry_notice()
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null then
    raise exception 'AUTHENTICATION_REQUIRED';
  end if;
  update public.apest_ministry_state
  set notice_status = 'acknowledged',
      acknowledged_at = now(),
      updated_at = now()
  where user_id = auth.uid() and notice_status = 'pending';
  return found;
end;
$$;

create or replace function public.set_my_ministry_choice(p_ministry uuid)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  current_user_id uuid := auth.uid();
  tie_codes text[];
  selected_code text;
  change_source text := 'student_choice';
begin
  if current_user_id is null then
    raise exception 'AUTHENTICATION_REQUIRED';
  end if;
  if not exists(select 1 from public.ministries ministry where ministry.id = p_ministry) then
    raise exception 'MINISTRY_NOT_FOUND';
  end if;
  if not exists(
    select 1 from public.profiles profile
    where profile.id = current_user_id and not coalesce(profile.deactivated, false)
  ) then
    raise exception 'PROFILE_NOT_AVAILABLE';
  end if;

  select state.dominant_codes into tie_codes
  from public.apest_ministry_state state
  where state.user_id = current_user_id and state.notice_status = 'choice_required';

  if tie_codes is not null then
    select case ministry.slug
      when 'apotre' then 'A'
      when 'prophete' then 'P'
      when 'evangeliste' then 'E'
      when 'pasteur' then 'S'
      when 'docteur' then 'T'
    end into selected_code
    from public.ministries ministry where ministry.id = p_ministry;
    if selected_code = any(tie_codes) then
      change_source := 'apest_tie_choice';
    end if;
  end if;

  perform set_config('app.ministry_choice_source', change_source, true);
  perform set_config('app.apest_result_id', '', true);
  perform set_config('app.ministry_actor_id', current_user_id::text, true);
  update public.profiles set ministry_id = p_ministry where id = current_user_id;
  return found;
end;
$$;

create or replace function public.admin_set_profile_ministry_choice(
  p_user uuid,
  p_ministry uuid,
  p_actor uuid
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not exists(
    select 1 from public.profiles actor
    where actor.id = p_actor and coalesce(actor.is_super_admin, false)
  ) then
    raise exception 'SUPER_ADMIN_REQUIRED';
  end if;
  if p_ministry is not null and not exists(
    select 1 from public.ministries ministry where ministry.id = p_ministry
  ) then
    raise exception 'MINISTRY_NOT_FOUND';
  end if;

  perform set_config('app.ministry_choice_source', 'admin_choice', true);
  perform set_config('app.apest_result_id', '', true);
  perform set_config('app.ministry_actor_id', p_actor::text, true);
  update public.profiles set ministry_id = p_ministry where id = p_user;
  return found;
end;
$$;

create or replace function public.admin_update_member_profile(
  p_user uuid,
  p_full_name text,
  p_gender text,
  p_ministry uuid,
  p_preferred_day text,
  p_actor uuid
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not exists(
    select 1 from public.profiles actor
    where actor.id = p_actor and coalesce(actor.is_super_admin, false)
  ) then
    raise exception 'SUPER_ADMIN_REQUIRED';
  end if;
  if nullif(trim(p_full_name), '') is null then
    raise exception 'FULL_NAME_REQUIRED';
  end if;
  if p_ministry is not null and not exists(
    select 1 from public.ministries ministry where ministry.id = p_ministry
  ) then
    raise exception 'MINISTRY_NOT_FOUND';
  end if;

  perform set_config('app.ministry_choice_source', 'admin_choice', true);
  perform set_config('app.apest_result_id', '', true);
  perform set_config('app.ministry_actor_id', p_actor::text, true);
  update public.profiles
  set full_name = trim(p_full_name),
      gender = nullif(trim(coalesce(p_gender, '')), ''),
      ministry_id = p_ministry,
      preferred_day = nullif(trim(coalesce(p_preferred_day, '')), '')
  where id = p_user;
  return found;
end;
$$;

revoke all on function public.process_apest_ministry_result(uuid) from public, anon, authenticated;
revoke all on function public.process_apest_ministry_result_trigger() from public, anon, authenticated;
revoke all on function public.student_apest_ministry_notice() from public, anon;
revoke all on function public.acknowledge_apest_ministry_notice() from public, anon;
revoke all on function public.set_my_ministry_choice(uuid) from public, anon;
revoke all on function public.admin_set_profile_ministry_choice(uuid, uuid, uuid) from public, anon, authenticated;
revoke all on function public.admin_update_member_profile(uuid, text, text, uuid, text, uuid) from public, anon, authenticated;
grant execute on function public.student_apest_ministry_notice() to authenticated;
grant execute on function public.acknowledge_apest_ministry_notice() to authenticated;
grant execute on function public.set_my_ministry_choice(uuid) to authenticated;
grant execute on function public.admin_set_profile_ministry_choice(uuid, uuid, uuid) to service_role;
grant execute on function public.admin_update_member_profile(uuid, text, text, uuid, text, uuid) to service_role;

do $$
declare
  current_result record;
begin
  for current_result in
    select distinct on (result.user_id) result.id
    from public.apest_results result
    join public.profiles profile on profile.id = result.user_id
    where result.publication_status = 'published'
      and result.verification_status = 'verified'
      and result.match_status in ('automatic', 'validated')
      and profile.role = 'student'
      and not coalesce(profile.deactivated, false)
      and not coalesce(profile.is_test_account, false)
    order by result.user_id, coalesce(result.published_at, result.updated_at, result.created_at) desc
  loop
    perform public.process_apest_ministry_result(current_result.id);
  end loop;
end;
$$;

commit;
