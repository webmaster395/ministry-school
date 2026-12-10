begin;
do $$
declare
  visible_count integer;
begin
  update public.heroes_motors_results
  set
    publication_status = 'published',
    visible = true,
    published_at = coalesce(published_at, now())
  where validation_status = 'validated'
    and assignment_status = 'assigned'
    and user_id is not null
    and jsonb_typeof(anomalies) = 'array'
    and jsonb_array_length(anomalies) = 0
    and communication_status in ('authorized', 'refused')
    and (
      communication_status = 'refused'
      or (portrait is not null and length(trim(portrait)) > 0)
    )
    and (publication_status <> 'published' or not visible);

  get diagnostics visible_count = row_count;
  raise notice 'Published and exposed % validated heroes/motors result(s).', visible_count;
end
$$;
commit;
