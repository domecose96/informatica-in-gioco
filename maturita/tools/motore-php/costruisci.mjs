// Costruisce vendor/php-wasm-inline.js. In una cartella vuota: npm i php-wasm@0.2.0 php-wasm-sqlite@0.2.0 esbuild, copiare qui questi tre file, node costruisci.mjs.
import { build } from 'esbuild'; import fs from 'fs'; import zlib from 'zlib';
const N='node_modules/php-wasm/', S='node_modules/php-wasm-sqlite/';
const r = await build({ entryPoints:['voce.mjs'], bundle:true, minify:true, format:'iife', write:false, platform:'browser', external:['node:*','fs','path','url','crypto','ws','module'], define:{'import.meta.url':'"https://motore.invalid/x.js"','import.meta.dirname':'""'}, supported:{'top-level-await':true}, logLevel:'warning', charset:'utf8' });
const w = fs.readFileSync(N+'php8.3-web.mjs','utf8').match(/[0-9a-f]{40}\.wasm/)[0];
const z = f => zlib.gzipSync(fs.readFileSync(f),{level:9}).toString('base64');
const file = { 'php.wasm': z(N+w), 'php8.3-sqlite.so': z(S+'php8.3-sqlite.so'), 'php8.3-pdo-sqlite.so': z(S+'php8.3-pdo-sqlite.so'), 'libsqlite3.so': z(S+'libsqlite3.so') };
const v = p => JSON.parse(fs.readFileSync(p+'package.json')).version;
fs.writeFileSync('php-wasm-inline.js', `/* PHP 8.3 per il browser: php-wasm ${v(N)} e php-wasm-sqlite ${v(S)} di Sean Morris, licenza Apache-2.0 (LICENSE-php-wasm). Generato da tools/motore-php. */\nwindow.PHP_MOTORE={codice:function(){${r.outputFiles[0].text}\n},file:${JSON.stringify(file)}};\n`);
