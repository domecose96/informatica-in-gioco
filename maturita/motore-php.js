/* PHP nel browser: carica il motore, prepara i dati di prova ed esegue la pagina dello studente in un worker.
   Il worker si può fermare: un ciclo infinito non blocca il sito. */
(() => {
  'use strict';
  // Si esegue prima della pagina dello studente: database di prova, sessione, parametri e le funzioni che qui mancano.
  const AVVIO = String.raw`<?php
error_reporting(E_ALL);
$__e = [];
// Alla fine: codice di risposta, intestazioni ed errori.
register_shutdown_function(function () {
  $f = error_get_last();
  if ($f && ($f['type'] & (E_ERROR | E_PARSE | E_COMPILE_ERROR | E_CORE_ERROR))) $GLOBALS['__e'][] = ['m' => $f['message'], 'r' => $f['file'] === '/pagina.php' ? $f['line'] : 0, 'grave' => true];
  // Solo nelle prove di Verifica: che cosa ha lasciato la pagina nel database.
  $db = null; if ($q = $GLOBALS['__c']['controllo'] ?? '') try { $db = array_map(fn($r) => array_map('strval', $r), (new PDO('sqlite:/tmp/prova.db', null, null, [PDO::ATTR_TIMEOUT => 1]))->query($q)->fetchAll(PDO::FETCH_NUM)); } catch (Throwable $x) {}
  file_put_contents('/fine.json', json_encode(['db' => $db, 'finito' => isset($GLOBALS['__finito']), 'codice' => http_response_code() ?: 200, 'intestazioni' => headers_list(), 'errori' => $GLOBALS['__e'] ?? []], JSON_INVALID_UTF8_SUBSTITUTE));
});
foreach (['/tmp/prova.db', '/tmp/prova.db-journal'] as $__k) if (file_exists($__k)) unlink($__k);
set_error_handler(function ($n, $m, $f, $l) { if (error_reporting() & $n) $GLOBALS['__e'][] = ['m' => $m, 'r' => $f === '/pagina.php' ? $l : 0, 'grave' => false]; return true; });
class PDO_Prova extends PDO {
  function __construct($dsn = '', $u = null, $p = null, $o = null) {
    parent::__construct('sqlite:/tmp/prova.db', null, null, $o ?: []);
    $this->sqliteCreateFunction('CONCAT', fn(...$x) => in_array(null, $x, true) ? null : implode('', $x));
    foreach (['CURDATE' => 'Y-m-d', 'NOW' => 'Y-m-d H:i:s'] as $n => $f) $this->sqliteCreateFunction($n, fn() => date($f), 0);
  }
}
$__d = new PDO('sqlite:/tmp/prova.db', null, null, [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]);
$__d->exec(file_get_contents('/dati.sql'));
$__d = null;
$__c = json_decode(file_get_contents('/caso.json'), true);
session_id('prova'); session_start(); $_SESSION = $__c['sessione']; session_write_close(); unset($_SESSION);
$_GET = $__c['get']; $_POST = $__c['post']; $_REQUEST = $_GET + $_POST; $_COOKIE = [];
$_SERVER['REQUEST_METHOD'] = $_POST ? 'POST' : 'GET'; $_SERVER['QUERY_STRING'] = http_build_query($_GET);
$_SERVER['PHP_SELF'] = $_SERVER['SCRIPT_NAME'] = '/' . $__c['pagina']; $_SERVER['HTTP_HOST'] = 'localhost';
$_SERVER['REQUEST_URI'] = $_SERVER['PHP_SELF'] . '?' . $_SERVER['QUERY_STRING'];
function prova_filter_input($t, $n, $f = FILTER_DEFAULT, $o = 0) { $v = $t === INPUT_POST ? $_POST : ($t === INPUT_GET ? $_GET : []); return isset($v[$n]) ? filter_var($v[$n], $f, $o) : null; }
function prova_has_var($t, $n) { return isset(($t === INPUT_POST ? $_POST : $_GET)[$n]); }
foreach (['ASSOC' => 1, 'NUM' => 2, 'BOTH' => 3, 'REPORT_OFF' => 0, 'REPORT_ERROR' => 1, 'REPORT_STRICT' => 2, 'REPORT_ALL' => 255] as $__k => $__v) define('MYSQLI_' . $__k, $__v);
class mysqli_sql_exception extends RuntimeException {}
class mysqli_result implements IteratorAggregate {
  public $num_rows; private $r; private $i = 0;
  function __construct($r) { $this->r = $r; $this->num_rows = count($r); }
  private static function forma($x, $m) { return $x === null ? null : ($m === 1 ? $x : ($m === 2 ? array_values($x) : $x + array_values($x))); }
  function fetch_array($m = 3) { return self::forma($this->r[$this->i++] ?? null, $m); }
  function fetch_assoc() { return $this->fetch_array(1); }
  function fetch_row() { return $this->fetch_array(2); }
  function fetch_object() { $x = $this->fetch_array(1); return $x === null ? null : (object) $x; }
  function fetch_all($m = 2) { return array_map(fn($x) => self::forma($x, $m), $this->r); }
  function data_seek($n) { $this->i = $n; return true; }
  function free() {} function close() {} function free_result() {}
  function getIterator(): Iterator { return new ArrayIterator($this->r); }
}
class mysqli_stmt {
  public $error = '', $errno = 0, $num_rows = 0, $affected_rows = 0; private $q, $db, $p = [], $ris, $b = [];
  function __construct($q, $db) { $this->q = $q; $this->db = $db; }
  function bind_param($t, &...$v) { if (strlen($t) !== count($v)) throw new ArgumentCountError('The number of elements in the type definition string must match the number of bind variables'); $this->p = &$v; return true; }
  function bind_result(&...$v) { $this->b = &$v; return true; }
  function execute($p = null) {
    try { $this->q->execute(array_values($p ?? array_map(fn($x) => $x, $this->p))); } catch (PDOException $e) { throw new mysqli_sql_exception($e->getMessage()); }
    if ($this->q->columnCount()) { $this->ris = new mysqli_result($this->q->fetchAll(PDO::FETCH_ASSOC)); $this->num_rows = $this->ris->num_rows; } else $this->affected_rows = $this->db->affected_rows = $this->q->rowCount();
    return true;
  }
  function get_result() { return $this->ris ?: false; }
  function store_result() { return true; }
  function fetch() { $x = $this->ris->fetch_row(); if (!$x) return null; foreach ($x as $i => $y) $this->b[$i] = $y; return true; }
  function close() { return true; }
}
class mysqli {
  public $connect_error = null, $connect_errno = 0, $error = '', $errno = 0, $affected_rows = 0, $insert_id = 0; private $p;
  function __construct(...$x) { $this->p = new PDO_Prova(); $this->p->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION); }
  function query($s, $m = 0) {
    try { $q = $this->p->query($s); } catch (PDOException $e) { throw new mysqli_sql_exception($e->getMessage()); }
    if ($q->columnCount()) return new mysqli_result($q->fetchAll(PDO::FETCH_ASSOC));
    $this->affected_rows = $q->rowCount(); $this->insert_id = (int) $this->p->lastInsertId(); return true;
  }
  function prepare($s) { try { return new mysqli_stmt($this->p->prepare($s), $this); } catch (PDOException $e) { throw new mysqli_sql_exception($e->getMessage()); } }
  function real_escape_string($s) { return str_replace("'", "''", $s); }
  function escape_string($s) { return $this->real_escape_string($s); }
  function set_charset($c) { return true; } function select_db($d) { return true; } function close() { return true; }
  function begin_transaction() { return $this->p->beginTransaction(); } function commit() { return $this->p->commit(); } function rollback() { return $this->p->rollBack(); }
}
function mysqli_connect(...$x) { return new mysqli(); } function mysqli_connect_error() { return null; } function mysqli_connect_errno() { return 0; } function mysqli_report($x) { return true; }
function mysqli_query($c, $s) { return $c->query($s); } function mysqli_prepare($c, $s) { return $c->prepare($s); } function mysqli_error($c) { return ''; } function mysqli_errno($c) { return 0; }
function mysqli_real_escape_string($c, $s) { return $c->real_escape_string($s); } function mysqli_set_charset($c, $x) { return true; } function mysqli_select_db($c, $d) { return true; } function mysqli_close($c) { return true; }
function mysqli_stmt_bind_param($q, $t, &...$v) { return $q->bind_param($t, ...$v); } function mysqli_stmt_execute($q, $p = null) { return $q->execute($p); } function mysqli_stmt_get_result($q) { return $q->get_result(); } function mysqli_stmt_close($q) { return true; }
function mysqli_fetch_assoc($r) { return $r->fetch_assoc(); } function mysqli_fetch_row($r) { return $r->fetch_row(); } function mysqli_fetch_array($r, $m = 3) { return $r->fetch_array($m); } function mysqli_fetch_object($r) { return $r->fetch_object(); } function mysqli_fetch_all($r, $m = 2) { return $r->fetch_all($m); }
function mysqli_num_rows($r) { return $r->num_rows; } function mysqli_free_result($r) {} function mysqli_affected_rows($c) { return $c->affected_rows; } function mysqli_insert_id($c) { return $c->insert_id; }
// Qui un vero exit perderebbe quello che la pagina ha già scritto: exit e die diventano una fine ordinata, sulle stesse righe.
class FineProva extends Error {}
function prova_fine($x = '') { if (is_string($x)) echo $x; throw new FineProva(); }
$__p = token_get_all(file_get_contents('/pagina.php')); $__s = '';
foreach ($__p as $__i => $__k) {
  if (!is_array($__k)) { $__s .= $__k; continue; }
  if ($__k[0] !== T_EXIT) { $__s .= $__k[1]; continue; }
  for ($__j = $__i + 1; isset($__p[$__j]) && is_array($__p[$__j]) && in_array($__p[$__j][0], [T_WHITESPACE, T_COMMENT, T_DOC_COMMENT]); $__j++);
  $__s .= 'prova_fine' . (($__p[$__j] ?? '') === '(' ? '' : '()');
}
file_put_contents('/pagina.php', $__s);
ob_start();
try { include '/pagina.php'; } catch (FineProva $__x) {} catch (Throwable $__x) { $__e[] = ['m' => $__x->getMessage(), 'r' => 0, 'grave' => true, 'tipo' => get_class($__x)]; $__t = $__x; if ($__x->getFile() === '/pagina.php') $__e[count($__e) - 1]['r'] = $__x->getLine(); else foreach ($__x->getTrace() as $__s) if (($__s['file'] ?? '') === '/pagina.php') { $__e[count($__e) - 1]['r'] = $__s['line']; break; } http_response_code(500); }
$__finito = true;`;
  let script, lavoratore, pronto, ferma, turno = 0;
  const caricaScript = src => script = script || new Promise((si, no) => {
    const s = document.createElement('script'); s.src = src; s.onload = si;
    s.onerror = () => { script = null; s.remove(); no(new Error('PHP non si è caricato. Controlla la connessione e riprova.')); };
    document.head.append(s);
  });
  function chiudi() { lavoratore?.terminate(); lavoratore = pronto = null; }
  function avvia() {
    return pronto = pronto || new Promise((si, no) => {
      const url = URL.createObjectURL(new Blob(['(' + window.PHP_MOTORE.codice + ')()'], { type: 'text/javascript' }));
      const guasto = () => { chiudi(); no(new Error('Questo browser non riesce ad avviare PHP. Prova con una versione aggiornata.')); };
      try { lavoratore = new Worker(url); } catch (e) { return guasto(); }
      lavoratore.onerror = guasto;
      lavoratore.onmessage = e => { if (e.data.pronto) { URL.revokeObjectURL(url); si(); } else if (e.data.guasto) guasto(); };
      lavoratore.postMessage({ file: window.PHP_MOTORE.file });
    });
  }
  // Stesso codice, stesse righe: cambia solo chi risponde alla connessione e ai parametri.
  const adatta = s => s.replace(/\bnew\s+\\?PDO\b(?!_)/gi, 'new PDO_Prova').replace(/\bfilter_input\s*\(/gi, 'prova_filter_input(').replace(/\bfilter_has_var\s*\(/gi, 'prova_has_var(');

  /* corse: [{ sql, sessione, get, post, controllo }]. Restituisce per ognuna { corpo, codice, intestazioni, errori, db } oppure { lento: true }. */
  async function esegui(src, pagina, codice, corse) {
    const mio = ++turno; ferma?.(new Error('annullata'));
    await caricaScript(src); await avvia();
    if (mio !== turno) throw new Error('annullata'); // intanto è partita un’altra richiesta
    return new Promise((si, no) => {
      let timer; const w = lavoratore, limite = () => { clearTimeout(timer); timer = setTimeout(() => { chiudi(); ferma = null; si({ lento: true }); }, 8000); };
      ferma = e => { clearTimeout(timer); chiudi(); ferma = null; no(e); };
      w.onerror = () => ferma?.(new Error('PHP si è fermato. Riprova.'));
      w.onmessage = e => {
        if (e.data.passo) return limite();
        clearTimeout(timer); ferma = null;
        if (e.data.guasto) { chiudi(); return no(new Error('PHP si è fermato. Riprova.')); }
        const fatti = e.data.fatti.map(([corpo, coda]) => { let x = {}; try { x = JSON.parse(coda); } catch (e) { /* vuota: interrotta */ } return x.finito ? { corpo, ...x } : { corpo, interrotta: true, codice: 500, intestazioni: [], errori: [{ m: 'memory size', r: 0, grave: true }] }; });
        if (fatti.some(f => f.interrotta)) chiudi();
        si({ fatti });
      };
      limite();
      w.postMessage({ corse: corse.map(c => ({ avvio: AVVIO, file: { '/fine.json': '', '/pagina.php': adatta(codice), '/dati.sql': c.sql, '/caso.json': JSON.stringify({ pagina, sessione: c.sessione || {}, get: c.get || {}, post: c.post || {}, controllo: c.controllo || '' }) } })) });
    });
  }
  window.MotorePhp = { esegui, ferma: () => { turno++; ferma?.(new Error('annullata')); } };
})();
