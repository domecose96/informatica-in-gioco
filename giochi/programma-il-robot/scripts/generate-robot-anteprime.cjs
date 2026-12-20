// Rigenera robot-anteprime.js: i percorsi del pulsante «Anteprima» calcolati con le
// soluzioni del docente, così le soluzioni non vengono pubblicate.
// Uso: node scripts/generate-robot-anteprime.cjs          (scrive il file)
//      node scripts/generate-robot-anteprime.cjs --check  (verifica che sia aggiornato)
const fs = require('node:fs'), vm = require('node:vm'), path = require('node:path');
const root = path.resolve(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const {ROBOT_LEVELS: levels} = require(path.join(root, 'robot-levels.js'));
// Il file delle soluzioni non è in git: esiste solo sul computer del docente.
if (!fs.existsSync(path.join(__dirname, 'robot-soluzioni-docente.js'))) {
  console.error('Manca scripts/robot-soluzioni-docente.js (non è in git): servono le soluzioni del docente per calcolare le anteprime.');
  process.exit(1);
}
const {ROBOT_TEACHER_SOLUTIONS} = require('./robot-soluzioni-docente.js');

class Element {
  constructor(tag) { this.tag = tag; this.children = []; this.dataset = {}; this.selectors = new Map(); this.attrs = {}; this.style = {setProperty() {}}; this.classList = {add() {}, remove() {}, toggle() {}, contains: () => false}; }
  append(...nodes) { this.children.push(...nodes); }
  prepend(node) { this.children.unshift(node); }
  replaceChildren(...nodes) { this.children = nodes; }
  querySelector(key) { if (!this.selectors.has(key)) this.selectors.set(key, new Element(key)); return this.selectors.get(key); }
  querySelectorAll() { return []; }
  setAttribute(k, v) { this.attrs[k] = v; }
  removeAttribute(k) { delete this.attrs[k]; }
  getAttribute(k) { return this.attrs[k]; }
  addEventListener() {}
  showModal() {}
  focus() {}
  setSelectionRange() {}
  createElement(tag) { return new Element(tag); }
}

const previews = {};
for (const level of levels) {
  const window = {addEventListener() {}, location: {search: '?livello=' + level.number}};
  const context = vm.createContext({
    document: new Element(), window, Image: Element, URLSearchParams,
    // Tutti i livelli risultano sbloccati, così la pagina si monta come per uno studente.
    localStorage: {getItem: key => key.startsWith('robot.') ? 'x' : null, setItem() {}},
    sessionStorage: {getItem() { return null; }, setItem() {}, removeItem() {}},
    requestAnimationFrame() {}, matchMedia: () => ({matches: true}), setTimeout: queueMicrotask,
    ROBOT_TEACHER_SOLUTIONS
  });
  for (const file of ['robot-revision-content.js', 'robot-levels.js', 'robot-engine.js', 'robot-livello.js']) {
    vm.runInContext(read(file), context);
  }
  previews[level.displayNumber] = window.robotPreviewDump();
}

const output = '/* File generato da scripts/generate-robot-anteprime.cjs: non modificarlo a mano. */\n'
  + 'globalThis.ROBOT_PREVIEWS = ' + JSON.stringify(previews) + ';\n';
const target = path.join(root, 'robot-anteprime.js');
if (process.argv.includes('--check')) {
  if (!fs.existsSync(target) || fs.readFileSync(target, 'utf8') !== output) {
    console.error('robot-anteprime.js non è aggiornato: esegui node scripts/generate-robot-anteprime.cjs');
    process.exit(1);
  }
  console.log('Anteprime aggiornate: ' + Object.keys(previews).length + ' livelli.');
} else {
  fs.writeFileSync(target, output);
  console.log('Scritto robot-anteprime.js (' + output.length + ' byte, ' + Object.keys(previews).length + ' livelli).');
}
