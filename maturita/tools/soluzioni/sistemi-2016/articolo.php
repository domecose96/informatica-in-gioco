<?php
$pdo = new PDO('mysql:host=localhost;dbname=scuola;charset=utf8mb4', 'sito', getenv('DB_PASSWORD'),
               [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]);
$id = filter_input(INPUT_GET, 'id', FILTER_VALIDATE_INT);
$q = $pdo->prepare('SELECT n.titolo, n.testo, n.file_media, n.tipo_media, n.data_inserimento, r.nome, r.cognome
                    FROM news n JOIN redattore r ON r.id_redattore = n.id_redattore
                    WHERE n.id_news = ?');
$q->execute([$id ?: 0]);
$news = $q->fetch(PDO::FETCH_ASSOC);
if (!$news) {
    http_response_code(404);
}
$h = fn($testo) => htmlspecialchars($testo ?? '');
?>
<!DOCTYPE html>
<html lang="it">
<head><meta charset="utf-8"><title><?= $news ? $h($news['titolo']) : 'Articolo non trovato' ?></title></head>
<body>
<?php if (!$news): ?>
  <p>Questo articolo non esiste.</p>
<?php else: ?>
  <article>
    <h1><?= $h($news['titolo']) ?></h1>
    <p>Di <?= $h($news['nome'] . ' ' . $news['cognome']) ?>, <?= date('d/m/Y', strtotime($news['data_inserimento'])) ?></p>
    <?php $file = 'media/' . rawurlencode($news['file_media'] ?? ''); ?>
    <?php if ($news['tipo_media'] === 'immagine'): ?>
      <img src="<?= $file ?>" alt="">
    <?php elseif ($news['tipo_media'] === 'video'): ?>
      <video src="<?= $file ?>" controls></video>
    <?php elseif ($news['tipo_media'] === 'audio'): ?>
      <audio src="<?= $file ?>" controls></audio>
    <?php endif; ?>
    <p><?= nl2br($h($news['testo'])) ?></p>
  </article>
<?php endif; ?>
<p><a href="news.php">Tutte le news</a></p>
</body>
</html>
