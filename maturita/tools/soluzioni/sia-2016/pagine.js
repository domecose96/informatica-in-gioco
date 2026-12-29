/* Pagine PHP di prova per tools/valida-php.cjs: [nome, esito atteso, parte del messaggio, codice]. s è la soluzione di riferimento. */
module.exports = s => {
  const corta = `<?php\n$db = new mysqli('localhost','root','','city2city');\nif (isset($_POST['email'])) {\n  $n = trim($_POST['nome']); $c = trim($_POST['cognome']); $e = trim($_POST['email']);\n  $q = $db->prepare('SELECT id_cliente FROM cliente WHERE email = ?'); $q->bind_param('s', $e); $q->execute();\n  if ($n == '' || $c == '' || !strpos($e, '@')) echo 'Dati non validi';\n  elseif ($q->get_result()->num_rows) echo 'Email già registrata';\n  else {\n    $h = password_hash($_POST['password'], PASSWORD_BCRYPT); $k = empty($_POST['consenso']) ? 0 : 1;\n    $q = $db->prepare('INSERT INTO cliente (nome,cognome,email,password_hash,data_nascita,nucleo,consenso_marketing) VALUES (?,?,?,?,?,?,?)');\n    $q->bind_param('ssssssi', $n, $c, $e, $h, $_POST['data_nascita'], $_POST['nucleo'], $k); $q->execute(); header('Location: login.php'); exit;\n  }\n}\n?>\n<form method="POST"><input name="email"><input name="password" type="password"></form>`;
  const incolla = corta.replace(/\$q = \$db->prepare\('INSERT[\s\S]*?execute\(\);/, `$db->query("INSERT INTO cliente (nome,cognome,email,password_hash,data_nascita,nucleo,consenso_marketing) VALUES ('$n','$c','$e','$h','{$_POST['data_nascita']}','{$_POST['nucleo']}',$k)");`);
  return [
    ['soluzione', 'ok', '', s],
    ['mysqli con SELECT', 'ok', '', corta],
    ['dati incollati', 'no', 'query preparata', incolla],
    ['password in chiaro', 'no', 'password_hash', s.replace('password_hash($password, PASSWORD_DEFAULT)', '$password')],
    ['email doppia non gestita', 'no', 'già registrata', s.replace("if ($e->getCode() != 23000) throw $e;", 'throw $e;')],
    ['senza controllo email', 'no', 'chiocciola', s.replace(/if \(!filter_var[\s\S]*?valida\.';/, '')],
    ['senza trim', 'no', 'senza nome', s.replace("trim($_POST[$c] ?? '')", "$_POST[$c] ?? ''")],
    ['consenso sempre a 1', 'no', 'consenso', s.replace("isset($_POST['consenso']) ? 1 : 0", '1')],
    ['consenso non controllato', 'no', 'consenso', s.replace("isset($_POST['consenso']) ? 1 : 0", "$_POST['consenso']")],
    ['non salva', 'no', 'INSERT', s.replace(/\$query->execute\(\[[\s\S]*?\]\);/, '')],
    ['solo modulo', 'no', 'INSERT', '<form method="post"><input name="email"><input name="password"></form>'],
    ['senza modulo', 'no', 'modulo', '<?php echo "ciao";'],
    ['tag non protetto', 'si', 'htmlspecialchars', s.replace(`value="<?= htmlspecialchars($v['nome']) ?>"`, `value="<?= $v['nome'] ?>"`)]
  ];
};
