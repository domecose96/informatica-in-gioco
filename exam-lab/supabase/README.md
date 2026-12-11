# Backend Supabase di Exam Lab

La migrazione `migrations/202612110001_examlab_v1.sql` contiene tutto ciò che serve per ricostruire il backend:

- archivio privato di classi, verifiche e impostazioni del docente;
- sessioni e partecipanti autoritativi;
- Row Level Security;
- RPC autenticata `examlab_v1_teacher`;
- RPC pubblica controllata `examlab_v1_student`;
- hash SHA-256 per PIN e token di accesso;
- revisione ottimistica del sorgente, consegna definitiva e scadenza server;
- rimozione delle altre tracce prima di rispondere allo studente.

## Applicazione

Con un progetto Supabase collegato:

```sh
supabase db push
```

Per un ambiente locale:

```sh
supabase start
supabase db reset
psql "$LOCAL_DATABASE_URL" -v ON_ERROR_STOP=1 -f supabase/tests/examlab_v1.sql
```

Non inserire mai nel frontend una chiave `service_role`. `cloud-config.js` deve contenere soltanto URL e chiave pubblicabile.

## Contratto

Azioni docente: `list`, `sources`, `create`, `start`, `close`, `approve`, `approve_all`, `revoke_access`, `unlock`, `extend`, `finish_student`, `delete`.

Azioni studente: `join`, `leave`, `exit`, `enter`, `poll`, `save`, `incident`, `submit`.
