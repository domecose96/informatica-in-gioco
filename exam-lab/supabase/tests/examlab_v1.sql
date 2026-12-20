-- Scenario end-to-end da eseguire dopo tutte le migrazioni Supabase.
-- Il file usa una transazione e non conserva dati.
begin;

do $$
declare
  teacher_id uuid := '11111111-1111-4111-8111-111111111111';
  snapshot jsonb;
  student jsonb;
  token text := repeat('a', 64);
  stale_rejected boolean := false;
  revoked_rejected boolean := false;
  replacement_token text := repeat('b', 64);
  class_roster jsonb;
  class_assignments jsonb;
  student_name text;
  class_token text;
  incident_at bigint;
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
      'id', 'exam-1', 'title', 'Cicli', 'lang', 'cpp', 'duration', 60,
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

  student := public.examlab_v1_student('ABC234', 'mario.rossi', null, token, 'poll', '{}'::jsonb);
  assert student#>>'{lobby,approved}' = 'false', 'poll in attesa di approvazione fallito';
  assert not (student ? 'record'), 'il poll non deve iniziare la prova';
  assert jsonb_array_length(student#>'{session,exam,variants}') = 0, 'traccia visibile durante l’attesa';

  perform public.examlab_v1_teacher('approve', 'ABC234', '{"name":"mario.rossi"}'::jsonb);
  perform public.examlab_v1_teacher('start', 'ABC234', '{}'::jsonb);
  student := public.examlab_v1_student('ABC234', 'mario.rossi', null, token, 'poll', '{}'::jsonb);
  assert student#>>'{lobby,approved}' = 'true', 'approvazione non propagata';
  assert student#>>'{session,openedAt}' is not null, 'avvio non propagato';
  assert not (student ? 'record'), 'il poll non deve creare una bozza';

  student := public.examlab_v1_student('ABC234', 'mario.rossi', null, token, 'enter', '{}'::jsonb);
  assert student#>>'{record,revision}' = '0', 'record iniziale non creato';
  assert student#>>'{session,exam,lang}' = 'cpp', 'linguaggio C++ non propagato';
  assert student#>>'{record,code}' = '', 'l’editor C++ deve partire vuoto';
  assert jsonb_array_length(student#>'{session,exam,variants}') = 1, 'altre tracce esposte allo studente';
  assert student#>>'{session,exam,variants,0,id}' = 'fila-b', 'fila assegnata errata';

  student := public.examlab_v1_student(
    'ABC234', 'mario.rossi', null, token, 'save',
    '{"revision":0,"code":"int main(){return 0;}"}'::jsonb
  );
  assert student#>>'{record,revision}' = '1', 'revisione salvataggio errata';

  student := public.examlab_v1_student(
    'ABC234', 'mario.rossi', null, token, 'paste_attempt',
    '{"eventId":"copy-0001","kind":"copy"}'::jsonb
  );
  assert student#>'{record,events}' @> '[{"id":"copy-0001","type":"copy_attempt","reason":"Copia negli appunti"}]'::jsonb,
    'evento di copia non registrato';
  student := public.examlab_v1_student(
    'ABC234', 'mario.rossi', null, token, 'paste_attempt',
    '{"eventId":"cut-0001","kind":"cut"}'::jsonb
  );
  assert student#>'{record,events}' @> '[{"id":"cut-0001","type":"cut_attempt","reason":"Taglio negli appunti"}]'::jsonb,
    'evento di taglio non registrato';
  student := public.examlab_v1_student(
    'ABC234', 'mario.rossi', null, token, 'paste_attempt',
    '{"eventId":"paste-0001","kind":"paste"}'::jsonb
  );
  assert student#>'{record,events}' @> '[{"id":"paste-0001","type":"paste_attempt","reason":"Tentativo di incolla"}]'::jsonb,
    'evento di incolla non registrato';

  perform public.examlab_v1_teacher('revoke_access', 'ABC234', '{"name":"mario.rossi"}'::jsonb);
  perform public.examlab_v1_teacher('revoke_access', 'ABC234', '{"name":"mario.rossi"}'::jsonb);
  perform public.examlab_v1_teacher('approve_all', 'ABC234', '{}'::jsonb);
  begin
    perform public.examlab_v1_student('ABC234', 'mario.rossi', null, token, 'poll', '{}'::jsonb);
  exception when others then
    revoked_rejected := sqlerrm = 'ACCESS_REVOKED';
  end;
  assert revoked_rejected, 'il dispositivo revocato può continuare a collegarsi';
  student := public.examlab_v1_student('ABC234', 'mario.rossi', null, replacement_token, 'join', '{}'::jsonb);
  assert student#>>'{lobby,approved}' = 'false', 'il nuovo ingresso deve richiedere autorizzazione';
  perform public.examlab_v1_teacher('approve', 'ABC234', '{"name":"mario.rossi"}'::jsonb);
  token := replacement_token;
  student := public.examlab_v1_student('ABC234', 'mario.rossi', null, token, 'enter', '{}'::jsonb);
  assert student#>>'{record,code}' = 'int main(){return 0;}', 'il sorgente salvato deve sopravvivere alla revoca';

  begin
    perform public.examlab_v1_student(
      'ABC234', 'mario.rossi', null, token, 'save',
      '{"revision":0,"code":"stale"}'::jsonb
    );
  exception when others then
    stale_rejected := position('Versione sorgente non aggiornata' in sqlerrm) > 0;
  end;
  assert stale_rejected, 'conflitto di revisione non rifiutato';

  incident_at := public.examlab_now_ms();
  student := public.examlab_v1_student(
    'ABC234', 'mario.rossi', null, token, 'incident',
    jsonb_build_object('revision', 1, 'eventId', 'event-0001', 'reason', 'Perdita del focus',
      'code', 'int main(){return 0;}', 'at', incident_at)
  );
  assert student#>>'{record,blocked}' = 'true', 'uscita non bloccata';
  assert student#>>'{record,exits}' = '1', 'uscita non conteggiata';

  incident_at := public.examlab_now_ms();
  perform public.examlab_v1_teacher('unlock', 'ABC234', '{"name":"mario.rossi"}'::jsonb);
  student := public.examlab_v1_student(
    'ABC234', 'mario.rossi', null, token, 'incident',
    jsonb_build_object('revision', 2, 'eventId', 'event-late', 'reason', 'Uscita inviata in ritardo',
      'code', 'int main(){return 0;}', 'at', incident_at)
  );
  assert student#>>'{record,blocked}' = 'false', 'un incidente arrivato dopo lo sblocco ha ribloccato la prova';
  assert student#>>'{record,exits}' = '2', 'l’incidente tardivo non è stato conteggiato una sola volta';
  assert (student#>>'{record,approvedAt}')::bigint >= (student#>>'{record,lastExit,at}')::bigint,
    'lo sblocco docente non copre l’incidente arrivato in ritardo';

  student := public.examlab_v1_student(
    'ABC234', 'mario.rossi', null, token, 'poll', '{"clientLocked":true}'::jsonb
  );
  assert student#>>'{record,blocked}' = 'false', 'il poll ha annullato lo sblocco';
  assert student#>>'{record,clientLocked}' = 'false', 'il vecchio flag clientLocked è rimasto attivo';

  student := public.examlab_v1_student(
    'ABC234', 'mario.rossi', null, token, 'incident',
    jsonb_build_object('revision', 3, 'eventId', 'event-late', 'reason', 'Uscita inviata in ritardo',
      'code', 'int main(){return 0;}', 'at', incident_at)
  );
  assert student#>>'{record,exits}' = '2', 'il retry dello stesso evento ha duplicato l’uscita';
  assert student#>>'{record,blocked}' = 'false', 'il retry dello stesso evento ha ribloccato la prova';

  student := public.examlab_v1_student(
    'ABC234', 'mario.rossi', null, token, 'submit',
    '{"revision":3,"reason":"manual","code":"int main(){return 0;}"}'::jsonb
  );
  assert student#>>'{record,reason}' = 'manual', 'consegna definitiva non registrata';
  assert student#>>'{record,submitted}' is not null, 'data consegna assente';

  select jsonb_agg('studente.' || i order by i),
         jsonb_object_agg('studente.' || i, case when i % 2 = 0 then 'fila-a' else 'fila-b' end)
    into class_roster, class_assignments
    from generate_series(1, 20) i;
  perform public.examlab_v1_teacher('create', 'ABC235', jsonb_build_object(
    'mode', 'sync', 'requireApproval', true, 'classId', 'class-1', 'className', '3A',
    'roster', class_roster, 'assignments', class_assignments,
    'extraMinutes', '{"studente.1":15}'::jsonb,
    'exam', jsonb_build_object('id', 'exam-2', 'title', 'Sala con 20 alunni', 'lang', 'c', 'duration', 60,
      'variants', '[{"id":"fila-a","text":"Traccia A"},{"id":"fila-b","text":"Traccia B"}]'::jsonb)
  ));
  for i in 1..20 loop
    student_name := 'studente.' || i;
    class_token := lpad(to_hex(i), 64, '0');
    perform public.examlab_v1_student('ABC235', student_name, null, class_token, 'join');
    student := public.examlab_v1_student('ABC235', student_name, null, class_token, 'poll');
    assert student#>>'{lobby,approved}' = 'false', 'approvazione anticipata';
  end loop;
  perform public.examlab_v1_teacher('approve_all', 'ABC235');
  perform public.examlab_v1_teacher('start', 'ABC235');
  for i in 1..20 loop
    student_name := 'studente.' || i;
    class_token := lpad(to_hex(i), 64, '0');
    student := public.examlab_v1_student('ABC235', student_name, null, class_token, 'enter');
    assert student#>>'{record,code}' = '', 'l’editor C deve partire vuoto';
    assert not ((student->'session') ? 'extraMinutes'), 'tempi degli altri alunni esposti';
    assert (student#>>'{session,studentExtraMinutes}')::int = case when i = 1 then 15 else 0 end,
      'durata individuale errata';
    assert (student#>>'{record,deadline}')::bigint - (student#>>'{record,startedAt}')::bigint
      = case when i = 1 then 75 else 60 end * 60000, 'scadenza individuale errata';
    assert jsonb_array_length(student#>'{session,exam,variants}') = 1, 'l’alunno deve vedere una sola fila';
    assert student#>>'{session,exam,variants,0,id}' = class_assignments->>student_name, 'fila assegnata errata';
  end loop;

  student_name := 'studente.1';
  class_token := lpad(to_hex(1), 64, '0');
  update public.examlab_participants as p
  set record = jsonb_set(
    jsonb_set(
      jsonb_set(record, '{lastSeen}', to_jsonb(public.examlab_now_ms() - 60000), true),
      '{blocked}', 'false'::jsonb, true
    ),
    '{approvedAt}', 'null'::jsonb, true
  )
  where p.session_code = 'ABC235' and p.student_name = 'studente.1';
  student := public.examlab_v1_student('ABC235', student_name, null, class_token, 'join');
  assert student#>>'{record,blocked}' = 'true', 'la riconnessione dopo heartbeat scaduto non è stata sospesa';
  assert student#>>'{record,exits}' = '1', 'la riconnessione dopo heartbeat scaduto non ha incrementato le uscite';
  perform public.examlab_v1_teacher('unlock', 'ABC235', jsonb_build_object('name', student_name));
  student := public.examlab_v1_student('ABC235', student_name, null, class_token, 'join');
  assert student#>>'{record,blocked}' = 'false', 'la riconnessione autorizzata non è stata sbloccata';
  assert student#>>'{record,exits}' = '1', 'il retry del join ha duplicato l’uscita';

  -- Un contatto perso per 30 secondi non sospende più la prova (soglia 45 s).
  update public.examlab_participants as p
  set record = jsonb_set(jsonb_set(record, '{lastSeen}', to_jsonb(public.examlab_now_ms() - 30000), true),
    '{approvedAt}', 'null'::jsonb, true)
  where p.session_code = 'ABC235' and p.student_name = 'studente.1';
  student := public.examlab_v1_student('ABC235', student_name, null, class_token, 'join');
  assert student#>>'{record,blocked}' = 'false', 'un breve calo di rete ha sospeso la prova';
  assert student#>>'{record,exits}' = '1', 'un breve calo di rete ha contato un’uscita';

  -- Alla scadenza una prova sospesa viene consegnata con il codice del server.
  update public.examlab_participants as p
  set record = record || jsonb_build_object('blocked', true, 'code', 'codice salvato',
    'deadline', public.examlab_now_ms() - 1000)
  where p.session_code = 'ABC235' and p.student_name = 'studente.1';
  student := public.examlab_v1_student('ABC235', student_name, null, class_token, 'submit',
    jsonb_build_object('revision', (student#>>'{record,revision}')::bigint, 'reason', 'time', 'code', 'codice del client'));
  assert student#>>'{record,reason}' = 'time', 'la prova sospesa non è stata consegnata alla scadenza';
  assert student#>>'{record,code}' = 'codice salvato', 'alla scadenza deve valere il codice salvato dal server';
  -- Prima della scadenza la consegna di una prova sospesa resta rifiutata.
  update public.examlab_participants as p
  set record = record || jsonb_build_object('blocked', true, 'deadline', public.examlab_now_ms() + 600000)
  where p.session_code = 'ABC235' and p.student_name = 'studente.2';
  begin
    perform public.examlab_v1_student('ABC235', 'studente.2', null, lpad(to_hex(2), 64, '0'), 'submit',
      '{"reason":"time","code":"x"}'::jsonb);
    assert false, 'consegna di una prova sospesa accettata prima della scadenza';
  exception when others then
    assert sqlerrm = 'EXAM_BLOCKED', 'errore inatteso: ' || sqlerrm;
  end;
  -- L’elenco del docente chiude da solo le prove scadute non consegnate.
  update public.examlab_participants as p
  set record = record || jsonb_build_object('deadline', public.examlab_now_ms() - 1000)
  where p.session_code = 'ABC235' and p.student_name = 'studente.3';
  perform public.examlab_v1_teacher('list', null, '{}'::jsonb);
  assert (select record->>'reason' from public.examlab_participants q
    where q.session_code = 'ABC235' and q.student_name = 'studente.3') = 'time', 'prova scaduta non chiusa dall’elenco del docente';
  assert (select record->>'submitted' from public.examlab_participants q
    where q.session_code = 'ABC235' and q.student_name = 'studente.4') is null, 'chiusa una prova non ancora scaduta';
end
$$;

rollback;

