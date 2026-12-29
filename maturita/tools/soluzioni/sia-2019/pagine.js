/* Pagine PHP di prova per tools/valida-php.cjs: [nome, esito atteso, parte del messaggio, codice]. s è la soluzione di riferimento. */
module.exports = s => {
  const corta = `<?php\n$db = new mysqli('localhost','root','','alfa');\n?><form><select name="classe"><option>R1<option>R2<option>R3<option>R4</select><button>Vai</button></form><?php\nif (isset($_GET['classe'])) {\n  $q = $db->prepare('SELECT modello, nome FROM prodotto NATURAL JOIN tipo WHERE classe_acustica = ?');\n  $q->bind_param('s', $_GET['classe']); $q->execute(); $r = $q->get_result();\n  echo '<ul>'; while ($p = $r->fetch_assoc()) echo '<li>' . htmlspecialchars($p['nome'] . ' ' . $p['modello']) . '</li>'; echo '</ul>';\n}`;
  const incolla = corta.replace(/\$q = \$db->prepare[\s\S]*?get_result\(\);/, `$r = $db->query("SELECT modello, nome FROM prodotto NATURAL JOIN tipo WHERE classe_acustica = '{$_GET['classe']}'");`);
  return [
    ['soluzione', 'ok', '', s],
    ['mysqli breve', 'ok', '', corta],
    ['dati incollati', 'no', 'separato dal comando', incolla],
    ['classe fissa', 'no', '', s.replace('execute([$classe])', "execute(['R3'])")],
    ['classe termica', 'no', '', s.replace('WHERE p.classe_acustica', 'WHERE p.classe_termica')],
    ['senza condizione', 'no', 'altre classi', s.replace('WHERE p.classe_acustica = ?', '').replace('execute([$classe])', 'execute()')],
    ['codice del tipo', 'no', 'in parole', s.replace('t.nome AS tipo', 'p.id_tipo AS tipo')],
    ['senza modulo', 'no', 'modulo', s.replace(/<form[\s\S]*?<\/form>/, '')],
    ['con POST', 'no', '', s.replace("$_GET['classe']", "$_POST['classe']")],
    ['modello non protetto', 'si', 'htmlspecialchars', s.replace("htmlspecialchars($p['modello'])", "$p['modello']")],
    ['classe non protetta', 'si', 'htmlspecialchars', corta.replace("echo '<ul>'", `echo "Classe {$_GET['classe']}<ul>"`)]
  ];
};
