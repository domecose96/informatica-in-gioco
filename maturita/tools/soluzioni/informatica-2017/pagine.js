/* Pagine PHP di prova per tools/valida-php.cjs: [nome, esito atteso, parte del messaggio, codice]. s è la soluzione di riferimento. */
module.exports = s => {
  const inizio = `<?php\nsession_start();\nif (empty($_SESSION['id_passeggero'])) { header('Location: login.php'); exit; }\n$db = new mysqli('localhost','root','','carpooling');\necho '<form><input name="partenza"><input name="arrivo"><input type="date" name="data"><button>Cerca</button></form>';\nif (!isset($_GET['partenza'])) exit;\n`;
  const query = (p, a, d) => `SELECT a.cognome, a.nome, a.auto_modello, v.ora_partenza, v.contributo FROM viaggio v JOIN autista a ON a.id_autista=v.id_autista WHERE v.citta_partenza=${p} AND v.citta_destinazione=${a} AND v.data_partenza=${d} AND v.prenotazioni_chiuse=0 ORDER BY v.ora_partenza`;
  const righe = `foreach ($ris as $r) echo '<li>'.htmlspecialchars($r['cognome'].' '.$r['nome']).', '.htmlspecialchars($r['auto_modello']).', ore '.$r['ora_partenza'].': '.number_format($r['contributo'], 2, ',', '').' euro</li>';`;
  return [
    ['soluzione', 'ok', '', s],
    ['mysqli, senza controllo data', 'si', '400', inizio + `$st = $db->prepare("${query('?', '?', '?')}");\n$st->bind_param('sss', $_GET['partenza'], $_GET['arrivo'], $_GET['data']);\n$st->execute();\n$ris = $st->get_result();\n` + righe],
    ['SQL unito', 'no', '', inizio + `$ris = $db->query("${query("'{$_GET['partenza']}'", "'{$_GET['arrivo']}'", "'{$_GET['data']}'")}");\n` + righe],
    ['senza login', 'no', 'Senza login', s.replace(/if \(!isset\(\$_SESSION[\s\S]*?\n}\n/, '')],
    ['senza modulo', 'no', 'modulo', s.replace(/<form>[\s\S]*<\/form>/, '')],
    ['anche i viaggi chiusi', 'no', 'Riva', s.replace(' AND v.prenotazioni_chiuse = 0', '')],
    ['senza ordine', 'no', 'prima', s.replace('ORDER BY v.ora_partenza', '')],
    ['città scambiate', 'no', '', s.replace('[$partenza, $arrivo, $data]', '[$arrivo, $partenza, $data]')],
    ['senza contributo', 'no', 'contributo', s.replace("<?= $v['contributo'] ?>", '')],
    ['città non protetta', 'si', 'htmlspecialchars', s.replace('htmlspecialchars($partenza)', '$partenza')],
    ['nome non protetto', 'si', 'htmlspecialchars', s.replace("htmlspecialchars($v['cognome'] . ' ' . $v['nome'])", "$v['cognome'] . ' ' . $v['nome']")],
    ['a mano', 'no', '', '<?php echo "Verdi 16 Rossi 15";'],
    ['colonna sbagliata', 'no', 'costo', s.replace('v.contributo\n', 'v.costo\n')]
  ];
};
