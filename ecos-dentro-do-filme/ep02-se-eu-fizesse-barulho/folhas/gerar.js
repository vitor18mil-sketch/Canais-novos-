// node gerar.js lia maos criatura ... -> folhas/<nome>.png
const { chromium } = require('playwright'), path = require('path');
(async () => { const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1920, height: 1080 } }); p.on('pageerror', e => console.log('ERRO', e.message)); await p.goto('file://' + path.join(__dirname, 'folhas.html'));
  for (const n of process.argv.slice(2)) { await p.evaluate(n => window.folha(n, 1), n); await p.locator('#tela').screenshot({ path: path.join(__dirname, n + '.png') }); } await b.close(); })();
