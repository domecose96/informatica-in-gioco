/* Pagine PHP di prova per tools/valida-php.cjs: [nome, esito atteso, parte del messaggio, codice]. s è la soluzione di riferimento. */
module.exports = s => {
  const corta = `<?php\nsession_start();\nif (empty($_SESSION['biglietto']) || empty($_SESSION['poi'])) die('Non disponibile');\n$db = new mysqli('localhost','root','','citta'); $p = (int) $_SESSION['poi'];\n$r = $db->query("SELECT p.nome, v.file, v.sottotitoli FROM poi p JOIN video v ON v.id_poi=p.id_poi WHERE v.formato='base' AND p.id_poi=$p")->fetch_assoc();\necho '<h1>'.htmlspecialchars($r['nome']).'</h1><video controls src="media/'.$r['file'].'"><track src="media/'.$r['sottotitoli'].'" srclang="en" default></video>';\n$q = $db->query("SELECT file, lingua, testo FROM immagine JOIN descrizione USING(id_immagine) WHERE formato='base' AND id_poi=$p AND lingua IN ('it','en') ORDER BY id_immagine, lingua DESC");\nwhile ($i = $q->fetch_assoc()) { if ($i['lingua']=='it') echo '<img src="media/'.$i['file'].'">'; echo '<p>'.htmlspecialchars($i['testo']).'</p>'; }`;
  return [
    ['soluzione', 'ok', '', s],
    ['mysqli breve', 'ok', '', corta],
    ['POI dall’indirizzo', 'no', 'numero nell’indirizzo', s.replace("$poi = $_SESSION['poi'];", "$poi = $_GET['poi'] ?? $_SESSION['poi'];")],
    ['POI fisso', 'no', 'Al museo', s.replace("$poi = $_SESSION['poi'];", '$poi = 1;')],
    ['anche immagini avanzate', 'no', 'contenuti avanzati', s.replace(" AND i.formato = 'base'", '')],
    ['tutti i video', 'no', '', s.replace(" AND formato = 'base'", " AND formato = 'avanzato'")],
    ['immagini di tutti i POI', 'no', 'contenuti del museo', s.replace('i.id_poi = ? AND ', '').replace("LIMIT 3\");\n$query->execute([$poi])", "\");\n$query->execute()")],
    ['senza sottotitoli', 'no', 'sottotitoli', s.replace(/<track[\s\S]*?default>/, '')],
    ['solo italiano', 'no', 'italiano e in inglese', s.replace("<?= htmlspecialchars($i['inglese']) ?>", '')],
    ['senza controllo del biglietto', 'no', 'biglietto no', s.replace(/if \(!isset\(\$_SESSION\['biglietto'\]\)\) \{[\s\S]*?\n\}/, '')],
    ['senza sessione', 'no', '', s.replace('session_start();', '')],
    ['didascalia non protetta', 'si', 'htmlspecialchars', s.replace("<p><?= htmlspecialchars($i['italiano']) ?></p>", "<p><?= $i['italiano'] ?></p>")]
  ];
};
