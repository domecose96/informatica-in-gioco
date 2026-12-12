const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const app = fs.readFileSync(path.join(root, 'app.js'), 'utf8');
const migrationDir = path.join(root, 'supabase/migrations');
const migration = fs.readdirSync(migrationDir)
  .filter(file => file.endsWith('.sql'))
  .sort()
  .map(file => fs.readFileSync(path.join(migrationDir, file), 'utf8'))
  .join('\n');

for (const action of [
  'list', 'sources', 'create', 'start', 'close', 'approve', 'approve_all',
  'revoke_access', 'unlock', 'extend', 'finish_student', 'delete',
]) {
  assert.ok(migration.includes(`'${action}'`), `Azione docente non implementata: ${action}`);
}

for (const action of ['join', 'leave', 'exit', 'enter', 'poll', 'save', 'incident', 'submit']) {
  assert.ok(migration.includes(`'${action}'`), `Azione studente non implementata: ${action}`);
}

for (const requirement of [
  'enable row level security',
  'security definer',
  'ACCESS_REVOKED',
  'ACCESS_OCCUPIED',
  'Versione sorgente non aggiornata',
  "length(coalesce(body->>'code', '')) > 1048576",
  "body->>'reason' = 'time'",
  "session_payload - 'roster' - 'assignments' - 'pins'",
  'revoke all on function public.examlab_now_ms',
  'revoke all on function public.examlab_teacher_snapshot',
  'examlab_apply_session_retention',
  'examlab_purge_expired_sessions',
  "'examlab-retention-daily'",
  "payload->>'retentionDays' in ('90', '120')",
]) {
  assert.ok(migration.toLowerCase().includes(requirement.toLowerCase()), `Protezione mancante: ${requirement}`);
}

assert.match(
  app,
  /else if\(submission&&!studentConflict\)\{action='submit';body=\{code:submission\.code,revision,reason:submission\.reason\}/,
  'Le consegne automatiche e manuali devono entrambe raggiungere il server',
);
assert.doesNotMatch(
  app,
  /submission\.reason==='manual'/,
  'La consegna a tempo scaduto non deve restare bloccata nel client',
);
assert.match(app, /action==='create'\?\{\.\.\.body,retentionDays:selectedRetentionDays\(\)\}/,
  'La scelta 90/120 giorni deve raggiungere il server');
assert.match(app, /Eliminazione tra '\+days\+' giorni/,
  'Il docente deve vedere il timer di conservazione');

console.log('Exam Lab cloud: contratto RPC e protezioni verificati.');

