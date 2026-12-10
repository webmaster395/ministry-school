begin;

-- Le questionnaire intégré est retiré. Le parcours étudiant conserve
-- uniquement l'accès aux résultats publiés et aux déclarations en attente.
create or replace function public.student_apest_journey_state()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare current_user_id uuid := (select auth.uid());
begin
  if current_user_id is null then
    raise exception 'IDENTITY_ACCESS_DENIED' using errcode = '42501';
  end if;

  return jsonb_build_object(
    'hasPublishedResult', exists(
      select 1 from public.apest_results result
      where result.user_id = current_user_id
        and result.match_status in ('automatic', 'validated')
        and result.publication_status = 'published'
    ),
    'pendingDeclaration', (
      select jsonb_build_object(
        'id', result.id,
        'submittedAt', result.created_at,
        'verificationStatus', result.verification_status
      )
      from public.apest_results result
      where result.user_id = current_user_id
        and result.source_type = 'student_declared'
        and result.publication_status = 'draft'
      order by result.created_at desc limit 1
    )
  );
end;
$$;

revoke all on function public.student_apest_journey_state() from public, anon;
grant execute on function public.student_apest_journey_state() to authenticated;

drop function if exists public.submit_apest_questionnaire_answer(uuid, uuid, integer, integer, integer, text);
drop table if exists public.apest_questionnaire_answers;
drop table if exists public.apest_questionnaire_attempts;

update public.app_catalog
set post_description = 'Renseigne tes résultats existants ou réalise le test sur la plateforme officielle de 5Q Central.'
where slug = 'resultats-apest';

commit;
