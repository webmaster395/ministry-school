begin;
-- Une seule requête réseau et une seule transaction pour cocher/décocher un
-- travail, y compris ses étapes. Les politiques RLS existantes restent actives.
create or replace function public.toggle_assignment_completion(p_assignment uuid)
returns boolean
language plpgsql
security invoker
set search_path = public
as $$
declare
  v_user uuid := auth.uid();
  v_done boolean;
begin
  if v_user is null then raise exception 'UNAUTHENTICATED'; end if;

  select exists(
    select 1 from public.assignment_completions
    where assignment_id = p_assignment and user_id = v_user
  ) into v_done;

  if v_done then
    delete from public.assignment_step_completions
    where assignment_id = p_assignment and user_id = v_user;
    delete from public.assignment_completions
    where assignment_id = p_assignment and user_id = v_user;
    return false;
  end if;

  insert into public.assignment_completions(assignment_id, user_id)
  values (p_assignment, v_user)
  on conflict (assignment_id, user_id) do nothing;

  insert into public.assignment_step_completions(assignment_id, step_id, user_id)
  select p_assignment, step.id, v_user
  from public.assignment_steps step
  where step.assignment_id = p_assignment
  on conflict (step_id, user_id) do nothing;

  return true;
end $$;
revoke all on function public.toggle_assignment_completion(uuid) from public, anon;
grant execute on function public.toggle_assignment_completion(uuid) to authenticated;
commit;
