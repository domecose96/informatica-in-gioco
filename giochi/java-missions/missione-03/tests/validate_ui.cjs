const fs = require('fs');
const vm = require('vm');
const assert = require('assert');

const snippet = fs.readFileSync(__dirname + '/../ghiaccio-sim.js', 'utf8');
const element = () => null;
const context = { window: { addEventListener() {} },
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
vm.runInContext(snippet + '\n;globalThis.__test={applySimEvent,simData,labirintoSvg,iceStats,icePanel,iceRoute,iceWon,iceLost};', context);
const test = context.__test, send = (...event) => test.applySimEvent(event);
send('INIZIO', '0');
send('LANTERNA', '30');
send('MOSSA', '0', '1');
send('MOSSA', '1', '2');
send('RACCOLTA', 'Galleria Ovest', 'Ricordo', 'Altare');
send('STATO', '2', 'Galleria Ovest | Ingresso', 'Galleria Ovest', '', 'false', 'false');
send('INVENTARIO', '1');
send('FRAMMENTO', 'Galleria Ovest', 'false');
send('LANTERNA', '28');
send('PURIFICATO', 'Galleria Ovest', 'Ricordo', 'Altare');
const data = test.simData();
assert.strictEqual(data.current, 2);
assert.strictEqual(data.light, 28);
assert.strictEqual(data.inventory.length, 1);
assert.strictEqual(data.inventory[0].purificato, true);
assert(/current[^>]*><title>Galleria Ovest/.test(test.labirintoSvg(data)));
assert(test.iceStats(data).includes('LANTERNA'));
assert(test.icePanel(data).includes('Galleria Ovest'));
send('ESITO', 'VITTORIA');
assert(!test.iceWon(data), 'La vittoria non vale senza Cuore e Portale');
send('ESITO', 'SCONFITTA');
assert(test.iceLost(data));
// Percorsi automatici: comandi validi, circa un terzo finisce la luce, gli altri vincono.
const near = [[1], [2, 3, 4, 0], [5, 1], [6, 1], [1], [2, 7], [3, 7], [5, 6]];
let lost = 0;
const total = 1500;
for (let n = 0; n < total; n++) {
  let at = 0, steps = 0, clean = 0, built = false, heart = false;
  const stack = [], bag = new Set(), queue = [];
  for (const [command, choice] of test.iceRoute()) {
    if (command === '1' || command === '2') {
      if (command === '1') { at = near[at][choice - 1]; stack.push(at); }
      else { assert(stack.length); stack.pop(); at = stack.length ? stack.at(-1) : 0; }
      assert(at !== undefined);
      steps++;
      if ([2, 3, 4, 6].includes(at)) bag.add(at);
      if (steps === 30 && !(heart && at === 0)) break;
    } else if (command === '4') { assert.strictEqual(at, 5); queue.push(...bag); }
    else if (command === '5') { assert.strictEqual(at, 5); if (queue.shift()) clean++; }
    else if (command === '6') { assert.strictEqual(at, 6); built = true; }
    else if (command === '7') { assert.strictEqual(at, 7); if (clean === 4 && built) heart = true; }
  }
  if (!(heart && at === 0)) lost++;
}
assert(lost / total > 0.25 && lost / total < 0.45, 'Sconfitte automatiche: ' + lost / total);
console.log(`Test della simulazione superati. Partite automatiche perse: ${Math.round(lost / total * 100)}%.`);
