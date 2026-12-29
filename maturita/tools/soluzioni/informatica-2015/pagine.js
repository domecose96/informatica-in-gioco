/* Pagine PHP di prova per tools/valida-php.cjs: [nome, esito atteso, parte del messaggio, codice]. s è la soluzione di riferimento. */
module.exports = s => {
  const inizio = `<?php\n$db = new mysqli('localhost','root','','community');\necho '<form><input name="categoria"><input name="provincia"><button>Mostra</button></form>';\nif (!isset($_GET['categoria'])) exit;\n`;
  const righe = `foreach ($ris as $r) echo '<li>'.htmlspecialchars($r['titolo']).', '.$r['data_evento'].', '.htmlspecialchars($r['luogo']).' ('.htmlspecialchars($r['provincia']).')</li>';`;
  return [
    ['soluzione', 'ok', '', s],
    ['mysqli, senza controllo id', 'si', '400', inizio + `if ($_GET['provincia'] === '') {\n  $st = $db->prepare('SELECT * FROM evento WHERE id_categoria=? ORDER BY data_evento');\n  $st->bind_param('i', $_GET['categoria']);\n} else {\n  $st = $db->prepare('SELECT * FROM evento WHERE id_categoria=? AND provincia=? ORDER BY data_evento');\n  $st->bind_param('is', $_GET['categoria'], $_GET['provincia']);\n}\n$st->execute();\n$ris = $st->get_result();\n` + righe],
    ['SQL unito', 'no', '', inizio + `$q = "SELECT * FROM evento WHERE id_categoria={$_GET['categoria']}";\nif ($_GET['provincia'] !== '') $q .= " AND provincia='{$_GET['provincia']}'";\n$ris = $db->query($q . ' ORDER BY data_evento');\n` + righe],
    ['solo provincia unita', 'no', 'provincia', s.replace("' AND provincia = ?'", '" AND provincia = \'$provincia\'"').replace('$valori[] = $provincia;', '')],
    ['chiede il login', 'no', 'aperta a tutti', s.replace('<?php\n', "<?php\nsession_start();\nif (empty($_SESSION['id_membro'])) { header('Location: login.php'); exit; }\n")],
    ['provincia obbligatoria', 'no', 'tutta Italia', s.replace("if ($provincia !== '')", 'if (true)')],
    ['senza filtro provincia', 'no', 'province', s.replace("if ($provincia !== '')", 'if (false)')],
    ['categoria ignorata', 'no', '', s.replace('WHERE id_categoria = ?', 'WHERE id_categoria > 0').replace('[$categoria]', '[]')],
    ['senza modulo', 'no', 'modulo', s.replace(/<form>[\s\S]*<\/form>/, '')],
    ['senza ordine', 'no', 'cronologico', s.replace("' ORDER BY data_evento, titolo'", "''")],
    ['ordine contrario', 'no', 'cronologico', s.replace('ORDER BY data_evento, titolo', 'ORDER BY data_evento DESC')],
    ['senza luogo', 'no', 'luogo', s.replace("<td><?= htmlspecialchars($e['luogo']) ?></td>", '')],
    ['provincia non protetta', 'si', 'htmlspecialchars', s.replace('htmlspecialchars($provincia)', '$provincia')],
    ['titolo non protetto', 'si', 'htmlspecialchars', s.replace("htmlspecialchars($e['titolo'])", "$e['titolo']")],
    ['a mano', 'no', '', '<?php echo "Notte di jazz Blue Hall Rock in piazza Piazza Maggio";'],
    ['colonna sbagliata', 'no', 'posto', s.replace('luogo, provincia\n', 'posto, provincia\n')]
  ];
};
