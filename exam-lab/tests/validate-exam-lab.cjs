const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const read = relative => fs.readFileSync(path.join(root, relative), 'utf8');
const html = read('index.html');

const required = [
  ['cloud-config.js', '<script src="cloud-config.js"></script>'],
  ['vendor/codemirror.js', '<script src="vendor/codemirror.js"></script>'],
  ['vendor/clike.js', '<script src="vendor/clike.js"></script>'],
  ['app.js', '<script src="app.js'],
  ['assets/exam-lab-hero-multilang.webp', 'src="assets/exam-lab-hero-multilang.webp"'],
  ['assets/exam-lab-icon.svg', '<link rel="icon" href="assets/exam-lab-icon.svg" type="image/svg+xml">'],
];

for (const [file, reference] of required) {
  assert.ok(fs.statSync(path.join(root, file)).isFile(), `File mancante: ${file}`);
  assert.ok(html.includes(reference), `Riferimento mancante: ${reference}`);
}
assert.match(html, /<link rel="stylesheet" href="styles\.css(?:\?[^\"]*)?">/, 'Riferimento styles.css mancante');

assert.ok(!html.includes('<style>'), 'Il CSS non deve tornare nel file HTML');
assert.ok(!html.includes('data:image/'), 'Le immagini non devono tornare incorporate nell’HTML');
assert.ok(!html.includes('window.EXAMLAB_CLOUD_CONFIG ='), 'La configurazione cloud deve restare separata');
assert.match(read('assets/exam-lab-icon.svg'), /<svg[\s\S]*<title>Exam Lab<\/title>/, 'Logo Exam Lab non valido');
assert.ok(read('app.js').includes("new URL('../index.html',location.href)"), 'Il logo deve aprire esplicitamente la Home, anche da file locale');
assert.match(read('app.js'), /clearCloudAuthCallbackUrl\(\);await cloudOpen\(\)/, 'I token OAuth devono essere rimossi dall’URL prima di aprire l’archivio cloud');
assert.ok(read('app.js').includes("retentionSelect.id='launchRetention'"), 'La scelta della conservazione deve essere presente');
assert.ok(read('app.js').includes("deleteButton.replaceChildren(iconNode('delete'))"), 'La libreria deve mostrare il cestino per eliminare una verifica');
assert.ok(read('styles.css').includes('#portal .dashboard22 .dashMain #dashActive.listx'), 'Le sessioni della dashboard devono restare allineate in alto');
assert.ok(read('styles.css').includes('--teacher-row-icon'), 'Le icone dell’area docente devono usare misure coordinate');

const ordered = [
  'cloud-config.js',
  'vendor/codemirror.js',
  'vendor/clike.js',
  'id="worker"',
  'app.js',
];
let previous = -1;
for (const marker of ordered) {
  const index = html.indexOf(marker);
  assert.ok(index > previous, `Ordine di caricamento errato vicino a ${marker}`);
  previous = index;
}

for (const file of ['cloud-config.js', 'vendor/codemirror.js', 'vendor/clike.js', 'app.js']) {
  assert.doesNotThrow(() => new Function(read(file)), `Errore di sintassi in ${file}`);
}

const worker = html.match(/<script id="worker" type="text\/plain">([\s\S]*?)<\/script>/);
assert.ok(worker, 'Worker incorporato mancante');
assert.doesNotThrow(() => new Function(worker[1]), 'Errore di sintassi nel Worker');

const hero = fs.readFileSync(path.join(root, 'assets/exam-lab-hero-multilang.webp'));
assert.equal(hero.subarray(0,4).toString('ascii'),'RIFF','Header WebP non valido');
assert.equal(hero.subarray(8,12).toString('ascii'),'WEBP','Formato hero non valido');

console.log('Exam Lab: struttura, riferimenti e sintassi verificati.');
