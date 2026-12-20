const fs = require('node:fs');
const path = require('node:path');
const levels = require('../robot-levels.js').ROBOT_LEVELS;
const revision = require('../robot-revision-content.js').ROBOT_REVISION_CONTENT;
if (!fs.existsSync(path.join(__dirname, '..', 'tests', 'validate-robot.cjs'))) {
  console.error('tests/validate-robot.cjs assente: le soluzioni restano solo sul computer del docente.');
  process.exit(1);
}
const solutions = require('../tests/validate-robot.cjs').solutions;

const normal = levels.filter(level => !level.optional).sort((a, b) => Number(a.displayNumber) - Number(b.displayNumber));
const optional = levels.filter(level => level.optional).sort((a, b) => Number(a.displayNumber.slice(0, -1)) - Number(b.displayNumber.slice(0, -1)));
const ordered = [...normal, ...optional];
const heading = level => level.optional ? level.displayNumber : level.displayNumber.padStart(2, '0');
const section = level => {
  const solution = solutions[level.number - 1] || '// Soluzione non disponibile';
  const text = revision[level.displayNumber] || level;
  return `## ${heading(level)} — ${level.title}\n\n**Traccia**\n\n${text.task}\n\n**Suggerimenti**\n\n${text.hint}\n\n**Svolgimento**\n\n\`\`\`cpp\n${solution}\n\`\`\`\n`;
};
const common = `**Riferimento comune per il docente e gli studenti**

- La griglia è numerata a partire da 0: \`x\` rappresenta la colonna (aumenta verso destra), \`y\` la riga (aumenta verso il basso).
- \`dx\` e \`dy\` rappresentano lo spostamento orizzontale e verticale di un passo nella direzione attuale. Le quattro direzioni sono: destra \`(1, 0)\`, basso \`(0, 1)\`, sinistra \`(-1, 0)\`, alto \`(0, -1)\`.
- Le funzioni e le variabili indicate nelle tracce sono già disponibili quando richiesto dal livello; si completa soltanto il codice richiesto. Le soluzioni sono riservate al docente.
- Le missioni si riferiscono alla griglia e alle condizioni iniziali mostrate dal simulatore, non a labirinti arbitrari. Nei livelli con energia, i comportamenti automatici del simulatore sono distinti dal codice richiesto.`;
const content = `# Programma il robot — tracce e soluzioni\n\nDocumento di riferimento per docente. I livelli normali sono elencati per primi; seguono le sfide facoltative con sigla L.\n\n${common}\n\n${ordered.map(section).join('\n')}`;
fs.writeFileSync(path.join(__dirname, '..', 'SOLUZIONI-PROGRAMMA-IL-ROBOT.md'), content);
