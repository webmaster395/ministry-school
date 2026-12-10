begin;
-- La liste d’attente existe déjà en production. Cette vue nominative est
-- réservée à l’équipe affectée à la fiche et aux administrateurs de la
-- plateforme via can_contribute_opportunity.
create or replace function public.opportunity_session_waitlist(p_opp uuid)
returns table(opportunity_date_id uuid, user_id uuid, full_name text, waitlist_position bigint)
language sql
stable
security definer
set search_path = public
as $$
  select ranked.opportunity_date_id, ranked.user_id, ranked.full_name, ranked.waitlist_position
  from (
    select
      waiting.opportunity_date_id,
      profile.id as user_id,
      profile.full_name,
      row_number() over (
        partition by waiting.opportunity_date_id
        order by waiting.created_at, waiting.user_id
      ) as waitlist_position
    from public.opportunity_date_waitlist waiting
    join public.opportunity_dates date on date.id = waiting.opportunity_date_id
    join public.profiles profile on profile.id = waiting.user_id
    where date.opportunity_id = p_opp
  ) ranked
  where public.can_contribute_opportunity(p_opp)
  order by ranked.opportunity_date_id, ranked.waitlist_position
$$;
revoke all on function public.opportunity_session_waitlist(uuid) from public, anon;
grant execute on function public.opportunity_session_waitlist(uuid) to authenticated;
commit;
