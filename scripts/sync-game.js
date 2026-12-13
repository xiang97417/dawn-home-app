// Regenerate gameHtml.js from ../dawn-home (the standalone web game).
// Everything is inlined so the APK plays offline; only co-op + account
// cloud save talk to the standalone server (DAWN_HOME_CONFIG.serverUrl).
// Usage: node scripts/sync-game.js
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const GAME_DIR = path.resolve(__dirname, '../../dawn-home');
const SERVER_URL = process.env.DAWN_HOME_SERVER_URL || 'https://dawn-home.onrender.com';
const read = (f) => fs.readFileSync(path.join(GAME_DIR, f), 'utf8');

let html = read('index.html');
const css = read('style.css');
const config = read('config.js').replace(
  /serverUrl:\s*''/,
  `serverUrl: '${SERVER_URL}' /* standalone server: co-op + account cloud save */`);
let three = read('vendor/three.module.js');
let game = read('game.js');

// Inlining guard: a stray closing tag inside a source file would end the
// inline <style>/<script> early and dump the rest as visible page text
// (this shipped once in 1.5.0: a lone </style> in style.css).
if (/<\/style/i.test(css)) throw new Error('style.css contains </style> - would leak CSS as text when inlined');
for (const [name, src] of [['config.js', config], ['game.js', game], ['three.module.js', three]]) {
  if (/<\/script/i.test(src)) throw new Error(`${name} contains </script> - would break inlining`);
}

// three.module.js: single trailing `export { A, B, ... };` -> window.THREE
const exportMatch = three.match(/export\s*\{([^}]+)\};?\s*$/);
if (!exportMatch) throw new Error('three.module.js export block not found');
three = three.slice(0, exportMatch.index)
  + `window.THREE = {${exportMatch[1]}};\n`;

// game.js: ES import -> the inlined global
if (!/^import \* as THREE from 'three';/m.test(game)) {
  throw new Error('game.js three import not found');
}
game = game.replace(/^import \* as THREE from 'three';/m, 'const THREE = window.THREE;');

// Scope isolation: on the web, three.module.js and game.js are ES modules
// with private top-level scope. Inlined as classic <script> blocks they
// would share the global lexical scope, so any same-named top-level
// declaration collides (shipped bug 1.5.2: three's `function clamp` vs
// game's `const clamp` -> SyntaxError, game never loaded). Wrap each in a
// strict IIFE to restore module-like isolation; both only publish via
// window.* (window.THREE, window.__dawn*).
three = `(function(){'use strict';\n${three}\n})();`;
game = `(function(){'use strict';\n${game}\n})();`;

html = html
  .replace(/<link rel="manifest"[^>]*>\n?/, '')
  .replace(/<link rel="icon"[^>]*>\n?/, '')
  .replace(/<link rel="apple-touch-icon"[^>]*>\n?/, '')
  .replace('<link rel="stylesheet" href="style.css">', () => `<style>${css}</style>`)
  .replace(/<script type="importmap">[\s\S]*?<\/script>\n?/, '')
  .replace('<script src="config.js"></script>', () => `<script>${config}</script>`)
  .replace('<script type="module" src="game.js"></script>',
    () => `<script>${three}</script>\n<script>${game}</script>`);

for (const needle of ['DAWN_HOME_CONFIG', 'window.THREE', 'const THREE = window.THREE;',
  'accountUser', '/api/auth/', '/api/save']) {
  if (!html.includes(needle)) throw new Error(`generated html missing: ${needle}`);
}
if (/<script[^>]+src=|<link[^>]+href="(?!data:)/.test(html)) {
  throw new Error('generated html still references external files');
}

// Assembled-script validation: parse every inline <script> block, then
// parse them concatenated in document order. Classic scripts share one
// global lexical scope in the browser, so concatenation is what surfaces
// cross-block duplicate declarations (e.g. 'clamp' already declared)
// that per-file syntax checks cannot see. Fail the sync instead of
// shipping an APK that dies on load.
const blocks = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1]);
if (!blocks.length) throw new Error('generated html has no inline scripts');
blocks.forEach((src, i) => {
  try { new vm.Script(src, { filename: `inline-script-${i}.js` }); }
  catch (e) { throw new Error(`inline script #${i} does not parse: ${e.message}`); }
});
try { new vm.Script(blocks.join('\n;\n'), { filename: 'assembled-scripts.js' }); }
catch (e) {
  throw new Error(`assembled scripts collide in global scope: ${e.message} ` +
    '(wrap the offending source in an IIFE in sync-game.js)');
}
console.log(`validated ${blocks.length} inline scripts (per-block + assembled global scope)`);

const out = path.resolve(__dirname, '../gameHtml.js');
fs.writeFileSync(out, `export default ${JSON.stringify(html)};\n`);
console.log(`gameHtml.js regenerated: ${(html.length / 1024).toFixed(0)} KB html, server ${SERVER_URL}`);
