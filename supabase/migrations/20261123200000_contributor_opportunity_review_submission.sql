begin;
-- Publier depuis un espace opérationnel signifie soumettre à validation. Cette
-- capacité appartient à toute personne explicitement affectée à l'initiative,
-- sans lui accorder les droits de gestion réservés au responsable.
create or replace function public.can_request_opportunity_review(
  p_opportunity uuid,
  p_user uuid default auth.uid()
) returns boolean language sql stable security definer set search_path = public as $$
  select public.is_super_admin(p_user) or exists(
    select 1 from public.opportunity_assignments assignment
    where assignment.opportunity_id=p_opportunity
      and assignment.user_id=p_user
      and assignment.responsibility in ('manager','contributor')
  )
$$;
create or replace function public.request_opportunity_review(
  p_opportunity uuid, p_desired_status text default 'published', p_desired_at timestamptz default null
) returns void language plpgsql security definer set search_path = public as $$
declare missing text[];
begin
  if not public.can_request_opportunity_review(p_opportunity) then raise exception 'FORBIDDEN'; end if;
  if not exists(select 1 from public.opportunities where id=p_opportunity) then raise exception 'NOT_FOUND'; end if;
  missing:=array_remove(public.opportunity_missing_required_fields(p_opportunity),'prérequis')
    || public.opportunity_missing_participation_fields(p_opportunity);
  if cardinality(missing)>0 then raise exception 'REQUIRED_FIELDS:%',array_to_string(missing,', '); end if;

  insert into public.opportunity_review_requests(
    opportunity_id,requested_by,requested_at,desired_publication_status,
    desired_published_at,status,correction_message,resolved_at,resolved_by,decision,updated_at
  ) values (
    p_opportunity,auth.uid(),now(),'published',null,
    'pending',null,null,null,null,now()
  ) on conflict(opportunity_id) do update set
    requested_by=excluded.requested_by,requested_at=now(),
    desired_publication_status='published',desired_published_at=null,
    status='pending',correction_message=null,resolved_at=null,
    resolved_by=null,decision=null,updated_at=now();

  delete from public.opportunity_review_approvals where opportunity_id=p_opportunity;
  update public.opportunities set
    publication_status=case when publication_status in ('published','scheduled') then publication_status else 'draft' end,
    published_at=case when publication_status in ('published','scheduled') then published_at else null end,
    updated_at=now()
  where id=p_opportunity;
end $$;
revoke all on function public.can_request_opportunity_review(uuid,uuid) from public,anon,authenticated;
grant execute on function public.can_request_opportunity_review(uuid,uuid) to authenticated;
grant execute on function public.request_opportunity_review(uuid,text,timestamptz) to authenticated;
commit;
