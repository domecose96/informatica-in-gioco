/* Pagine PHP di prova per tools/valida-php.cjs: [nome, esito atteso, parte del messaggio, codice]. s è la soluzione di riferimento. */
module.exports = s => {
  const corta = `<?php\n$db = new mysqli('localhost','root','','musicomega');\n$id = (int) ($_GET['brano'] ?? 0);\nif ($id <= 0) { http_response_code(400); die('Codice non valido'); }\n$b = $db->query("SELECT b.titolo, a.nome FROM brano b JOIN artista a ON a.id_artista = b.id_artista WHERE b.id_brano = $id")->fetch_assoc();\nif (!$b) { http_response_code(404); die('Brano non trovato'); }\n$n = $db->query("SELECT COUNT(*) AS n FROM ascolto WHERE id_brano = $id AND gradito = 1")->fetch_assoc();\necho '<h1>', htmlspecialchars($b['titolo']), '</h1><p>', htmlspecialchars($b['nome']), '</p><p>', $n['n'], ' like</p>';`;
  return [
    ['soluzione', 'ok', '', s],
    ['due query, mysqli', 'ok', '', corta],
    ['JOIN al posto di LEFT JOIN', 'no', 'Senza like', s.replace('LEFT JOIN ascolto', 'JOIN ascolto')],
    ['senza COALESCE', 'no', 'mostrare 0', s.replace('COALESCE(SUM(x.gradito), 0)', 'SUM(x.gradito)')],
    ['conta gli ascolti', 'no', 'numero di like', s.replace('COALESCE(SUM(x.gradito), 0)', 'COUNT(x.id_ascolto)')],
    ['conta le persone', 'no', 'numero di like', s.replace('COALESCE(SUM(x.gradito), 0)', 'COUNT(DISTINCT CASE WHEN x.gradito = 1 THEN x.id_utente END)')],
    ['dato incollato', 'no', 'separato dal comando', s.replace("$id = filter_input(INPUT_GET, 'brano', FILTER_VALIDATE_INT);", "$id = $_GET['brano'] ?? '';").replace('$pdo->prepare(', '$pdo->query(').replace('b.id_brano = ?', "b.id_brano = ' . $id . '").replace('$query->execute([$id]);', '')],
    ['senza 404', 'si', '404', s.replace('http_response_code(404);', '')],
    ['senza 400', 'si', '400', s.replace('http_response_code(400);', '')],
    ['titolo non protetto', 'si', 'htmlspecialchars', s.replace("htmlspecialchars($brano['titolo'])", "$brano['titolo']")],
    ['sempre lo stesso brano', 'no', '', s.replace('execute([$id])', 'execute([1])')],
    ['a mano', 'no', '', '<h1>Alba</h1><p>Nilo</p><p>4 like</p>']
  ];
};
