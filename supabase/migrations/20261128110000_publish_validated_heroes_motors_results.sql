begin;
do $$
declare
  published_count integer;
begin
  update public.heroes_motors_results
  set
    publication_status = 'published',
    published_at = coalesce(published_at, now())
  where validation_status = 'validated'
    and publication_status = 'draft'
    and jsonb_typeof(motors) = 'array'
    and jsonb_array_length(motors) between 3 and 6
    and jsonb_typeof(heroes) = 'array'
    and jsonb_array_length(heroes) = 3;

  get diagnostics published_count = row_count;
  raise notice 'Published % validated heroes/motors result(s).', published_count;
end
$$;
commit;
