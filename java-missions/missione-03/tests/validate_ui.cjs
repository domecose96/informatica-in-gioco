const fs = require('fs');
const vm = require('vm');
const assert = require('assert');

const source = fs.readFileSync(__dirname + '/../app.js', 'utf8');
const start = source.indexOf('const ROOM_DEFS=');
const end = source.indexOf('function resetAdventure(){');
assert(start >= 0 && end > start, 'Sezione simulazione non trovata');
const snippet = source.slice(start, end);
const element = () => ({ focus() {}, scrollTop: 0, scrollHeight: 0, value: '', onsubmit: null });
const context = {
  console,
  app: { innerHTML: '' },
  $: () => element(),
  bind() {},
  esc: value => String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char])),
  sim: { events: [], data: null, output: '', mode: 'manual', busy: false, waiting: false, started: false },
  freshSim: () => ({ events: [], data: null, output: '', mode: 'manual', busy: false, waiting: false, started: false }),
  view: 'simulation',
  current: 'cuore',
  startChapter() {},
  payloadFiles() { return {}; },
  chapter() { return {}; },
  engineReady: false,
  notify() {},
  JavaEngine: { stop() {} }
};
vm.createContext(context);
vm.runInContext(snippet + '\n;globalThis.__test={applySimEvent,simData,labirintoSvg,simulation};', context);
const test = context.__test;
test.applySimEvent(['INIZIO', '0']);
const rooms = ['Portale', 'Ingresso', 'Galleria Ovest', 'Galleria Est', 'Vicolo Cieco', 'Altare', 'Ponte Spezzato', 'Tempio'];
rooms.forEach((room, index) => test.applySimEvent(['STANZA', room, 'Ricordo ' + index, 'Collegamento']));
test.applySimEvent(['STATO', '2', 'Ingresso | Galleria Ovest', '', '', 'false', 'false']);
test.applySimEvent(['INVENTARIO', '1']);
test.applySimEvent(['FRAMMENTO', 'Galleria Ovest', 'false']);
test.applySimEvent(['PURIFICATO', 'Galleria Ovest', 'Ricordo', 'Altare']);
test.applySimEvent(['STATO', '2', 'Ingresso | Galleria Ovest', 'Galleria Ovest', 'Ingresso -> Galleria Est -> Ponte Spezzato -> Tempio', 'true', 'true']);
const data = test.simData();
assert.strictEqual(data.current, 2);
assert.strictEqual(data.inventory.length, 1);
assert.strictEqual(data.inventory[0].purificato, true);
assert.strictEqual(data.heart, true);
assert.strictEqual(data.portal, true);
assert(data.pile.includes('Galleria Ovest'));
assert(data.queue.includes('Galleria Ovest'));
const svg = test.labirintoSvg(data);
assert(/ice-node[^"]*current/.test(svg));
assert(svg.includes('Kai · Nix'));
test.simulation();
assert(context.app.innerHTML.includes('STATO EFFECTIVO JAVA'));
assert(context.app.innerHTML.includes('Galleria Ovest'));
assert(context.app.innerHTML.includes('INVENTARIO'));
assert(context.app.innerHTML.includes('startManual'));
console.log('Test di rendering della simulazione superati.');
