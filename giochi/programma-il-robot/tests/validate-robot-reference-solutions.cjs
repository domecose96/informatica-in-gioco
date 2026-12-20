const assert = require('node:assert/strict');
const engine = require('../robot-engine.js');
const {ROBOT_LEVELS: levels} = require('../robot-levels.js');

assert.equal(levels.length, 45, 'The course must contain 45 levels.');
assert.equal(new Set(levels.map(level => level.displayNumber)).size, 45, 'Level labels must be unique.');

// Le soluzioni del docente restano solo sul computer del docente, fuori da git.
if (!require('node:fs').existsSync(require('node:path').join(__dirname, '..', 'scripts', 'robot-soluzioni-docente.js'))) {
  console.log('scripts/robot-soluzioni-docente.js assente: controllo delle soluzioni del docente saltato.');
  process.exit(0);
}

for (const level of levels) {
  assert.ok(level.task, `${level.displayNumber}: missing task.`);
  assert.ok(level.hint, `${level.displayNumber}: missing hint.`);
  assert.ok(level.referenceSolution, `${level.displayNumber}: missing teacher solution.`);
  assert.ok(Array.isArray(level.variables), `${level.displayNumber}: variable references must be an array.`);
  assert.ok(Array.isArray(level.availableFunctions), `${level.displayNumber}: function references must be an array.`);
}

const ordered = [
  ...levels.filter(level => !level.optional).sort((a, b) => Number(a.displayNumber) - Number(b.displayNumber)),
  ...levels.filter(level => level.optional).sort((a, b) => Number.parseInt(a.displayNumber, 10) - Number.parseInt(b.displayNumber, 10))
];
const saved = new Map();
for (const level of ordered) {
  const source = level.referenceSolution;
  const solution = engine.extractFunction(source, level.functionName, level.arity || 0) || source;
  const references = engine.referenceFunctions(level, levels, key => saved.get(key) || null, source);
  engine.validate(level, engine.program(level, solution, references));
  saved.set(level.progressKey, source);
}

console.log(`Robot reference content: ${levels.length} levels and all teacher solutions validated.`);

// Le soluzioni restano in scripts/ (non pubblicata): nessun file servito deve contenerle.
const fs = require('node:fs'), path = require('node:path');
const published = fs.readdirSync(path.join(__dirname, '..')).filter(file => /\.(js|html)$/.test(file));
for (const level of levels) {
  const body = engine.extractFunction(level.referenceSolution, level.functionName, level.arity || 0);
  if (!body || body.length < 40) continue;
  for (const file of published) {
    assert.ok(!fs.readFileSync(path.join(__dirname, '..', file), 'utf8').includes(body),
      `${level.displayNumber}: la soluzione del docente compare in ${file}.`);
  }
}
require('node:child_process').execFileSync(process.execPath,
  [path.join(__dirname, '..', 'scripts', 'generate-robot-anteprime.cjs'), '--check'], {stdio: 'inherit'});
