-- Scenario end-to-end da eseguire dopo la migrazione in Supabase locale.
-- Il file usa una transazione e non conserva dati.
begin;

do $$
declare
  teacher_id uuid := '11111111-1111-4111-8111-111111111111';
  snapshot jsonb;
  student jsonb;
  token text := repeat('a', 64);
  stale_rejected boolean := false;
begin
  insert into auth.users(id, aud, role, email, encrypted_password, created_at, updated_at)
  values (teacher_id, 'authenticated', 'authenticated', 'examlab-test@example.invalid', '', now(), now())
  on conflict (id) do nothing;
  perform set_config('request.jwt.claim.sub', teacher_id::text, true);
  perform set_config('request.jwt.claim.role', 'authenticated', true);

  snapshot := public.examlab_v1_teacher('create', 'ABC234', jsonb_build_object(
    'mode', 'sync',
    'requirePin', false,
    'requireApproval', true,
    'retentionDays', 90,
    'classId', 'class-1',
    'className', '3A',
    'roster', jsonb_build_array('mario.rossi'),
    'assignments', jsonb_build_object('mario.rossi', 'fila-b'),
    'security', jsonb_build_object('strict', true),
    'exam', jsonb_build_object(
      'id', 'exam-1', 'title', 'Cicli', 'lang', 'c', 'duration', 60,
      'variants', jsonb_build_array(
        jsonb_build_object('id', 'fila-a', 'label', 'Fila A', 'text', 'Traccia A'),
        jsonb_build_object('id', 'fila-b', 'label', 'Fila B', 'text', 'Traccia B')
      )
    )
  ));
  assert jsonb_array_length(snapshot->'sessions') = 1, 'creazione sessione fallita';
  assert snapshot#>>'{sessions,0,session,retentionDays}' = '90', 'conservazione sessione errata';
  assert (snapshot#>>'{sessions,0,session,expiresAt}')::bigint > public.examlab_now_ms(), 'scadenza sessione assente';

  student := public.examlab_v1_student('ABC234', 'mario.rossi', null, token, 'join', '{}'::jsonb);
  assert student#>>'{lobby,approved}' = 'false', 'approvazione iniziale non corretta';

  perform public.examlab_v1_teacher('approve', 'ABC234', '{"name":"mario.rossi"}'::jsonb);
  perform public.examlab_v1_teacher('start', 'ABC234', '{}'::jsonb);
  student := public.examlab_v1_student('ABC234', 'mario.rossi', null, token, 'enter', '{}'::jsonb);
  assert student#>>'{record,revision}' = '0', 'record iniziale non creato';
  assert jsonb_array_length(student#>'{session,exam,variants}') = 1, 'altre tracce esposte allo studente';
  assert student#>>'{session,exam,variants,0,id}' = 'fila-b', 'fila assegnata errata';

  student := public.examlab_v1_student(
    'ABC234', 'mario.rossi', null, token, 'save',
    '{"revision":0,"code":"int main(){return 0;}"}'::jsonb
  );
  assert student#>>'{record,revision}' = '1', 'revisione salvataggio errata';

  begin
    perform public.examlab_v1_student(
      'ABC234', 'mario.rossi', null, token, 'save',
      '{"revision":0,"code":"stale"}'::jsonb
    );
  exception when others then
    stale_rejected := position('Versione sorgente non aggiornata' in sqlerrm) > 0;
  end;
  assert stale_rejected, 'conflitto di revisione non rifiutato';

  student := public.examlab_v1_student(
    'ABC234', 'mario.rossi', null, token, 'incident',
    '{"revision":1,"eventId":"event-1","reason":"Perdita del focus","code":"int main(){return 0;}"}'::jsonb
  );
  assert student#>>'{record,blocked}' = 'true', 'uscita non bloccata';
  assert student#>>'{record,exits}' = '1', 'uscita non conteggiata';

  perform public.examlab_v1_teacher('unlock', 'ABC234', '{"name":"mario.rossi"}'::jsonb);
  student := public.examlab_v1_student(
    'ABC234', 'mario.rossi', null, token, 'submit',
    '{"revision":2,"reason":"manual","code":"int main(){return 0;}"}'::jsonb
  );
  assert student#>>'{record,reason}' = 'manual', 'consegna definitiva non registrata';
  assert student#>>'{record,submitted}' is not null, 'data consegna assente';
end
$$;

rollback;
