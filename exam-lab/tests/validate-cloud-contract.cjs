const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const app = fs.readFileSync(path.join(root, 'app.js'), 'utf8');
const migration = fs.readFileSync(
  path.join(root, 'supabase/migrations/202612110001_examlab_v1.sql'),
  'utf8',
);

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
  'revoke all on function public.examlab_teacher_snapshot',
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

console.log('Exam Lab cloud: contratto RPC e protezioni verificati.');
