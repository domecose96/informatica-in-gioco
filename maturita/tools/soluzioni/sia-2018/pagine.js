/* Pagine PHP di prova per tools/valida-php.cjs: [nome, esito atteso, parte del messaggio, codice]. s è la soluzione di riferimento. */
module.exports = s => {
  const due = `<?php\n$db = new mysqli('localhost','root','','donatefor');\n$ris = $db->query("SELECT * FROM progetto WHERE data_scadenza >= '" . date('Y-m-d') . "'");\nwhile ($p = $ris->fetch_assoc()) {\n  $r = $db->query("SELECT COUNT(*) AS n, SUM(importo) AS s FROM donazione WHERE id_progetto = " . $p['id_progetto'])->fetch_assoc();\n  if ($r['s'] < $p['importo_richiesto']) echo '<p>' . htmlspecialchars($p['titolo']) . ': ' . $r['n'] . ' donazioni, ' . number_format($r['s'] ?? 0, 2, ',', '.') . ' euro su ' . $p['importo_richiesto'] . '</p>';\n}\n`;
  return [
    ['soluzione', 'ok', '', s],
    ['con NOW()', 'ok', '', s.replace('CURDATE()', 'NOW()')],
    ['due query, mysqli', 'ok', '', due],
    ['senza scadenza', 'no', 'non cerca più', s.replace("WHERE p.data_scadenza >= CURDATE()", '')],
    ['senza importo', 'no', 'non cerca più', s.replace('HAVING raccolto < p.importo_richiesto', '')],
    ['minore o uguale', 'no', 'non cerca più', s.replace('raccolto < p.', 'raccolto <= p.')],
    ['JOIN al posto di LEFT JOIN', 'no', 'mancano progetti', s.replace('LEFT JOIN', 'JOIN')],
    ['senza numero', 'no', 'numero di donazioni', s.replace("<td><?= $p['numero'] ?></td>", '')],
    ['senza raccolto', 'no', 'importo raccolto', s.replace("<td><?= $p['raccolto'] ?> euro</td>", '')],
    ['con i nomi', 'no', 'nomi dei donatori', s + `\n<?php foreach ($pdo->query('SELECT cognome FROM donatore') as $x) echo $x['cognome'], ' ';`],
    ['chiede il login', 'no', 'per tutti', s.replace('<?php\n', "<?php\nsession_start();\nif (empty($_SESSION['id_donatore'])) { header('Location: login.php'); exit; }\n")],
    ['titolo non protetto', 'si', 'htmlspecialchars', s.replace("htmlspecialchars($p['titolo'])", "$p['titolo']")],
    ['a mano', 'no', '', '<?php echo "Restauro del dipinto 3 350 Biblioteca di quartiere 0 Orto in città 1 100";'],
    ['colonna sbagliata', 'no', 'scade', s.replace('WHERE p.data_scadenza', 'WHERE p.scade')]
  ];
};
