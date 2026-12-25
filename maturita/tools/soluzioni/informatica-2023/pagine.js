/* Pagine PHP di prova per tools/valida-php.cjs: [nome, esito atteso, parte del messaggio, codice]. s è la soluzione di riferimento. */
module.exports = s => {
  const q = "SELECT s.cognome, r.monete FROM risultato r JOIN studente s ON s.id_studente=r.id_studente JOIN classe c ON c.id_classe=r.id_classe WHERE r.id_classe=? AND r.id_gioco=? AND c.id_docente=? ORDER BY r.monete DESC";
  const base = `<?php\nsession_start();\nif (empty($_SESSION['id_docente'])) { header('Location: login.php'); exit; }\n`;
  const c = `$c = mysqli_connect('localhost','root','','giochi');\n`;
  const righe = `while ($r = mysqli_fetch_assoc($ris)) echo '<li>'.htmlspecialchars($r['cognome']).': '.$r['monete'].'</li>';`;
  return [
    ['soluzione', 'ok', '', s],
    ['mysqli a oggetti', 'si', 'Gallo', base + `$db = new mysqli('localhost','root','','giochi');\n$classe = (int)($_GET['classe'] ?? 0); $gioco = (int)($_GET['gioco'] ?? 0);\n$st = $db->prepare("${q}");\n$st->bind_param('iii', $classe, $gioco, $_SESSION['id_docente']);\n$st->execute();\n$ris = $st->get_result();\nif ($ris->num_rows === 0) { http_response_code(403); exit('Non disponibile'); }\n` + righe],
    ['mysqli a funzioni', 'si', 'Gallo', base + c + `$classe = (int)$_GET['classe']; $gioco = (int)$_GET['gioco'];\n$ris = mysqli_query($c, "SELECT s.cognome, r.monete FROM risultato r JOIN studente s ON s.id_studente=r.id_studente JOIN classe c ON c.id_classe=r.id_classe WHERE r.id_classe=$classe AND r.id_gioco=$gioco AND c.id_docente={$_SESSION['id_docente']} ORDER BY r.monete DESC");\nif (!mysqli_num_rows($ris)) { http_response_code(403); exit; }\n` + righe],
    ['SQL unito', 'no', 'pezzo di SQL', base + c + `$ris = mysqli_query($c, "SELECT s.cognome, r.monete FROM classe c JOIN risultato r ON r.id_classe=c.id_classe JOIN studente s ON s.id_studente=r.id_studente WHERE c.id_docente={$_SESSION['id_docente']} AND r.id_gioco={$_GET['gioco']} AND r.id_classe={$_GET['classe']} ORDER BY r.monete DESC");\n` + righe],
    ['apici', 'no', 'apice', base + c + `$ris = mysqli_query($c, "SELECT s.cognome, r.monete FROM classe c JOIN risultato r ON r.id_classe=c.id_classe JOIN studente s ON s.id_studente=r.id_studente WHERE c.id_docente={$_SESSION['id_docente']} AND r.id_gioco='{$_GET['gioco']}' AND r.id_classe='{$_GET['classe']}' ORDER BY r.monete DESC");\n` + righe],
    ['senza controllo docente', 'no', 'Verdi vede', s.replace('AND c.id_docente = ?', '').replace("$_SESSION['id_docente'], $gioco]", '$gioco]')],
    ['senza controlli', 'no', 'Verdi vede', s.replace(/if \(!isset[\s\S]*?\n}\n/, '').replace(/\/\/ Il docente vede[\s\S]*?\n}\n/, '')],
    ['ordine inverso', 'no', 'classifica parte', s.replace('monete DESC', 'monete ASC')],
    ['senza htmlspecialchars', 'si', 'htmlspecialchars', s.replace('htmlspecialchars', '')],
    ['a mano', 'no', 'Verdi, classe 2', '<?php echo "Neri 35 Bianchi 20 Gallo 0";'],
    ['monete di tutti i giochi', 'no', 'monete', s.replace('COALESCE(r.monete, 0)', '7')],
    ['sintassi', 'no', 'Riga 3', "<?php\nsession_start()\n$x = 1;\necho $x;"],
    ['graffa aperta', 'no', 'finisce prima', "<?php\nif (true) {\necho 1;"],
    ['colonna sbagliata', 'no', 'voti', s.replace('r.monete, 0', 'r.voti, 0')],
    ['variabile sbagliata', 'no', 'giocoo', s.replace('execute([$gioco,', 'execute([$giocoo,')],
    ['funzione inesistente', 'no', 'htmlspecial', s.replace('htmlspecialchars', 'htmlspecial')],
    ['JSON', 'si', 'htmlspecialchars', s.replace(/\?>\n<table>[\s\S]*$/, 'header("Content-Type: application/json"); echo json_encode($query->fetchAll(PDO::FETCH_ASSOC));')],
    ['login ignorato', 'no', 'Senza login', s.replace(/if \(!isset[\s\S]*?\n}\n/, '').replace("[$classe, $_SESSION['id_docente'], $gioco]", "[$classe, $_SESSION['id_docente'] ?? 1, $gioco]")],
    ['memoria', 'no', 'troppa memoria', "<?php $a = []; while (true) $a[] = str_repeat('x', 100000);"],
    ['dopo la memoria', 'ok', '', s],
    ['ciclo infinito', 'lento', '', '<?php while (true) { $x = 1; }'],
    ['dopo il ciclo', 'ok', '', s]
  ];
};
