begin;

-- Suppression strictement ciblée des quatre tentatives confirmées par
-- Rose-Alice le 11 décembre 2026. Le participant et son compte sont conservés.
do $$
declare
  matching_attempts integer;
  deleted_attempts integer;
begin
  select count(*)::integer
  into matching_attempts
  from mapp.attempts attempt
  left join mapp.participant_profiles participant
    on participant.participant_id = attempt.participant_id
  left join mapp.participant_auth_identities identity_link
    on identity_link.participant_id = attempt.participant_id
    and identity_link.revoked_at is null
  where (
    attempt.id = 'f0f05100-1277-4b12-997b-2d0a2240bc98'::uuid
    and attempt.status = 'in_progress'
    and identity_link.auth_user_id = 'e9440434-e82b-4734-9896-fb05233638a5'::uuid
    and attempt.started_at = timestamptz '2026-11-06 18:29:43.923922+01'
  ) or (
    attempt.id = 'd3e66cdd-15bd-4f6c-b438-663c52ed4059'::uuid
    and attempt.status = 'in_progress'
    and identity_link.auth_user_id = 'e9440434-e82b-4734-9896-fb05233638a5'::uuid
    and attempt.started_at = timestamptz '2026-11-06 19:42:01.616354+01'
  ) or (
    attempt.id = '47ee269c-4da2-407a-8b2f-def3b787c45d'::uuid
    and attempt.status = 'completed'
    and identity_link.auth_user_id = 'e9440434-e82b-4734-9896-fb05233638a5'::uuid
    and attempt.completed_at = timestamptz '2026-11-06 21:19:53.869355+01'
  ) or (
    attempt.id = '7c37798d-f0a2-4758-9454-a3eeda0ebb0c'::uuid
    and attempt.status = 'in_progress'
    and identity_link.auth_user_id is null
    and lower(participant.email) = 'rose-alice.tamard@mlkgrandparis.com'
    and attempt.started_at = timestamptz '2026-11-06 21:07:20.694326+01'
  );

  if matching_attempts <> 4 then
    raise exception 'MAPP_DELETE_ABORTED: expected 4 exact attempts, found %', matching_attempts;
  end if;

  if not exists (
    select 1
    from mapp.result_revisions revision
    join mapp.result_rankings ranking
      on ranking.result_revision_id = revision.id
      and ranking.context = 'natural'
    where revision.attempt_id = '47ee269c-4da2-407a-8b2f-def3b787c45d'::uuid
      and ranking.primary_code = 'C'
      and ranking.secondary_code = 'S'
  ) then
    raise exception 'MAPP_DELETE_ABORTED: completed Analyste/Facilitateur result not found';
  end if;

  -- Les résultats sont immuables et référencent les tentatives en RESTRICT.
  -- Leur suppression explicite entraîne en cascade celle des scores associés.
  delete from mapp.result_revisions
  where attempt_id in (
    'f0f05100-1277-4b12-997b-2d0a2240bc98'::uuid,
    'd3e66cdd-15bd-4f6c-b438-663c52ed4059'::uuid,
    '47ee269c-4da2-407a-8b2f-def3b787c45d'::uuid,
    '7c37798d-f0a2-4758-9454-a3eeda0ebb0c'::uuid
  );

  delete from mapp.attempts
  where id in (
    'f0f05100-1277-4b12-997b-2d0a2240bc98'::uuid,
    'd3e66cdd-15bd-4f6c-b438-663c52ed4059'::uuid,
    '47ee269c-4da2-407a-8b2f-def3b787c45d'::uuid,
    '7c37798d-f0a2-4758-9454-a3eeda0ebb0c'::uuid
  );
  get diagnostics deleted_attempts = row_count;

  if deleted_attempts <> 4 then
    raise exception 'MAPP_DELETE_ABORTED: expected to delete 4 attempts, deleted %', deleted_attempts;
  end if;
end;
$$;

commit;
