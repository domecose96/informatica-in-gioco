/* Pagine PHP di prova per tools/valida-php.cjs: [nome, esito atteso, parte del messaggio, codice]. s è la soluzione di riferimento. */
module.exports = s => {
  const inizio = `<?php\nsession_start();\nif (empty($_SESSION['id_esperto'])) { header('Location: login.php'); exit; }\n$db = new mysqli('localhost','root','','news');\n`;
  const modulo = `echo '<form><select name="topic">';\nforeach ($db->query('SELECT id_topic, nome FROM topic') as $t) echo '<option value="'.$t['id_topic'].'">'.htmlspecialchars($t['nome']).'</option>';\necho '</select><input type="date" name="dal"><input type="date" name="al"><button>Mostra</button></form>';\nif (!isset($_GET['topic'])) exit;\n`;
  const controlli = `$topic = (int) $_GET['topic']; $dal = $_GET['dal'] ?? ''; $al = $_GET['al'] ?? '';\n$ok = '/^\\d{4}-\\d{2}-\\d{2}$/';\nif (!preg_match($ok, $dal) || !preg_match($ok, $al)) { http_response_code(400); exit('Periodo non valido'); }\n`;
  const corta = (t, d, a) => `SELECT m.nome, COUNT(*) AS n FROM etichetta e JOIN motivazione m ON m.id_motivazione=e.id_motivazione JOIN news w ON w.id_news=e.id_news WHERE e.result='Fake' AND e.id_topic=${t} AND w.data_pubblicazione BETWEEN ${d} AND ${a} GROUP BY m.id_motivazione, m.nome`;
  const righe = `foreach ($ris as $r) echo '<li>'.htmlspecialchars($r['nome']).': '.$r['n'].'</li>';`;
  return [
    ['soluzione', 'ok', '', s],
    ['mysqli senza gli zero', 'si', 'zero news', inizio + controlli.replace('$topic', 'if (isset($_GET[\'topic\'])) {\n$topic') + '}\n' + modulo + `$st = $db->prepare("${corta('?', '?', '?')}");\n$st->bind_param('iss', $topic, $dal, $al);\n$st->execute();\n$ris = $st->get_result();\n` + righe],
    ['SQL unito', 'no', 'apice', inizio + modulo + `$ris = $db->query("${corta('{$_GET[\'topic\']}', "'{$_GET['dal']}'", "'{$_GET['al']}'")}");\n` + righe],
    ['senza login', 'no', 'Senza login', s.replace(/if \(!isset\(\$_SESSION[\s\S]*?\n}\n/, '')],
    ['senza controllo date', 'si', '400', s.replace(/if \(\$richiesta && [\s\S]*?\n}\n/, '')],
    ['senza modulo', 'no', 'modulo', s.replace(/<form>[\s\S]*<\/form>/, '')],
    ['topic scritti a mano', 'no', '', s.replace(/<\?php foreach \(\$elenco[\s\S]*?endforeach; \?>/, '<option value="1">Salute</option>')],
    ['senza htmlspecialchars', 'si', 'htmlspecialchars', s.replace("<?= htmlspecialchars($t['nome']) ?>", "<?= $t['nome'] ?>")],
    ['data non protetta', 'si', 'htmlspecialchars', s.replace('htmlspecialchars($dal)', '$dal').replace(/http_response_code\(400\);\s*exit\([^)]*\);/, 'http_response_code(400); $richiesta = false;')],
    ['senza filtro topic', 'no', 'numero', s.replace(' AND e.id_topic = ?', '').replace('[$topic, $dal, $al]', '[$dal, $al]')],
    ['senza periodo', 'no', 'numero', s.replace('AND n.data_pubblicazione BETWEEN ? AND ?', '').replace('[$topic, $dal, $al]', '[$topic]')],
    ['a mano', 'no', '', '<?php echo "contenuto fabbricato 2 falso contesto 1";'],
    ['colonna sbagliata', 'no', 'argomento', s.replace('e.id_topic = ?', 'e.argomento = ?')],
    ['ciclo infinito', 'lento', '', '<?php while (true) { $x = 1; }'],
    ['dopo il ciclo', 'ok', '', s]
  ];
};
