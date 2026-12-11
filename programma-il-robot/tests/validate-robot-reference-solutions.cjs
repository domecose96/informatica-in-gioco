const assert = require('node:assert/strict');
const engine = require('../robot-engine.js');
const {ROBOT_LEVELS: levels} = require('../robot-levels.js');

assert.equal(levels.length, 45, 'The course must contain 45 levels.');
assert.equal(new Set(levels.map(level => level.displayNumber)).size, 45, 'Level labels must be unique.');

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
