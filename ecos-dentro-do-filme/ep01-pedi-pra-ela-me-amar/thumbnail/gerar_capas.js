// node gerar_capas.js -> ECOS_Ep01_capa_curto_1/2/3.jpg (1080x1920)
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  p.on('pageerror', e => console.log('ERRO', e.message));
  await p.goto('file://' + path.join(__dirname, 'capas.html'));
  await p.evaluate(() => Promise.all([document.fonts.load('900 150px Inter'), document.fonts.load('800 60px Inter')]));
  for (const n of [1, 2, 3]) { await p.evaluate(n => window.capa(n), n); await p.locator('#capa').screenshot({ path: path.join(__dirname, `capa_${n}.png`) }); }
  await b.close();
})();
