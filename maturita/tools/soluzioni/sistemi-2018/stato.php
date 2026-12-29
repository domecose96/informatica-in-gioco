<?php
$pdo = new PDO('mysql:host=localhost;dbname=fastdelivery;charset=utf8mb4', 'sito', getenv('DB_PASSWORD'),
               [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]);
$codice = strtoupper(trim($_GET['codice'] ?? ''));
$spedizione = null;
$passaggi = [];

if (preg_match('/^[A-Z0-9]{13}$/', $codice)) {
    $q = $pdo->prepare('SELECT data_ritiro, data_consegna FROM spedizione WHERE codice = ?');
    $q->execute([$codice]);
    $spedizione = $q->fetch(PDO::FETCH_ASSOC);

    $q = $pdo->prepare('SELECT s.tipo, s.citta, p.ingresso, p.uscita
                        FROM passaggio p JOIN sede s ON s.id_sede = p.id_sede
                        WHERE p.codice = ? ORDER BY p.ingresso');
    $q->execute([$codice]);
    $passaggi = $q->fetchAll(PDO::FETCH_ASSOC);
}
?>
<!DOCTYPE html>
<html lang="it">
<head><meta charset="utf-8"><title>Dov’è il mio pacco</title></head>
<body>
<form>
  <label>Codice della spedizione <input name="codice" value="<?= htmlspecialchars($codice) ?>" required></label>
  <button>Cerca</button>
</form>
<?php if ($codice !== '' && !$spedizione): ?>
  <p>Nessuna spedizione con questo codice.</p>
<?php elseif ($spedizione): ?>
  <h1>Spedizione <?= htmlspecialchars($codice) ?></h1>
  <?php if ($spedizione['data_consegna']): ?>
    <p>Consegnata il <?= date('d/m/Y H:i', strtotime($spedizione['data_consegna'])) ?>.</p>
  <?php else: ?>
    <p><?= $spedizione['data_ritiro'] ? 'In viaggio.' : 'In attesa del ritiro.' ?></p>
  <?php endif; ?>
  <table>
    <tr><th>Sede</th><th>Ingresso</th><th>Uscita</th></tr>
    <?php foreach ($passaggi as $p): ?>
      <tr>
        <td><?= htmlspecialchars($p['tipo'] . ' ' . $p['citta']) ?></td>
        <td><?= date('d/m/Y H:i', strtotime($p['ingresso'])) ?></td>
        <td><?= $p['uscita'] ? date('d/m/Y H:i', strtotime($p['uscita'])) : 'ancora qui' ?></td>
      </tr>
    <?php endforeach; ?>
  </table>
<?php endif; ?>
</body>
</html>
