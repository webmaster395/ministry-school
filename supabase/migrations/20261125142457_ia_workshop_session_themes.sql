begin;

-- Une même fiche peut regrouper plusieurs ateliers ayant chacun leur propre thème.
alter table public.opportunity_dates
  add column if not exists session_title text;

do $$
declare
  master_id constant uuid := '40bde396-3335-4768-82f8-f74e835f9ff5';
  source_ids constant uuid[] := array[
    '07a53bb4-ff48-4550-a52a-51986ef3eab3'::uuid,
    'bc290d92-43f7-44c1-8b22-acc9c6054075'::uuid,
    '07a88373-d6e5-4ae5-abd2-f8d4fcf157cd'::uuid,
    '26b0401c-0d44-4a15-9c14-28d8b93e4082'::uuid,
    '9a768986-ab05-4a61-9ddf-d4fafa5d0309'::uuid,
    '429e4ebe-cb95-4d48-ab99-dbb0fea4d20e'::uuid
  ];
  source_count integer;
begin
  select count(*) into source_count
  from public.opportunities
  where id = master_id or id = any(source_ids);

  if source_count <> 7 then
    raise exception 'IA_WORKSHOP_MERGE_INCOMPLETE: expected 7 opportunities, found %', source_count;
  end if;

  update public.opportunity_dates date
  set session_title = opportunity.title
  from public.opportunities opportunity
  where date.opportunity_id = opportunity.id
    and (opportunity.id = master_id or opportunity.id = any(source_ids));

  update public.opportunity_dates
  set opportunity_id = master_id
  where opportunity_id = any(source_ids);

  insert into public.opportunity_assignments (
    opportunity_id, user_id, responsibility, created_at, created_by, can_edit
  )
  select master_id, assignment.user_id, assignment.responsibility,
    assignment.created_at, assignment.created_by, assignment.can_edit
  from public.opportunity_assignments assignment
  where assignment.opportunity_id = any(source_ids)
  on conflict (opportunity_id, user_id) do nothing;

  alter table public.opportunities disable trigger enforce_opportunity_operational_scope;
  alter table public.opportunities disable trigger enforce_opportunity_review_publication;
  alter table public.opportunities disable trigger enforce_complete_opportunity_publication;

  update public.opportunities
  set starts_on = (select min(session_date) from public.opportunity_dates where opportunity_id = master_id),
      ends_on = (select max(session_date) from public.opportunity_dates where opportunity_id = master_id),
      published_at = clock_timestamp(),
      updated_at = clock_timestamp()
  where id = master_id;

  update public.opportunities
  set publication_status = 'archived',
      archived_at = coalesce(archived_at, clock_timestamp()),
      registration_open = false,
      updated_at = clock_timestamp()
  where id = any(source_ids);

  alter table public.opportunities enable trigger enforce_complete_opportunity_publication;
  alter table public.opportunities enable trigger enforce_opportunity_review_publication;
  alter table public.opportunities enable trigger enforce_opportunity_operational_scope;
end $$;

commit;
;
