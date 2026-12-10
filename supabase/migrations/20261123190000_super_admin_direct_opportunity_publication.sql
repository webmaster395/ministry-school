begin;
-- Un super administrateur peut créer une initiative depuis la supervision sans
-- responsable intermédiaire. La soumission et la décision doivent alors rester
-- atomiques afin de ne jamais laisser une demande artificiellement en attente.
create or replace function public.publish_opportunity_draft(
  p_opportunity uuid,
  p_publish_mode text,
  p_publish_at timestamptz default null
) returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.is_super_admin() then raise exception 'FORBIDDEN'; end if;
  if p_publish_mode not in ('now','scheduled') then raise exception 'INVALID_DECISION'; end if;
  if p_publish_mode='scheduled' and (p_publish_at is null or p_publish_at<=now()) then
    raise exception 'INVALID_SCHEDULE';
  end if;

  perform public.request_opportunity_review(p_opportunity,'published',null);
  perform public.review_opportunity(
    p_opportunity,
    'approve',
    null,
    p_publish_mode,
    p_publish_at
  );
end $$;
revoke all on function public.publish_opportunity_draft(uuid,text,timestamptz) from public,anon,authenticated;
grant execute on function public.publish_opportunity_draft(uuid,text,timestamptz) to authenticated;
commit;
