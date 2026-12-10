begin;

alter table public.apest_result_events
  drop constraint if exists apest_result_events_action_check;

alter table public.apest_result_events
  add constraint apest_result_events_action_check
  check (action in (
    'imported',
    'duplicate_detected',
    'associated',
    'dissociated',
    'published',
    'unpublished',
    'updated'
  ));

commit;
