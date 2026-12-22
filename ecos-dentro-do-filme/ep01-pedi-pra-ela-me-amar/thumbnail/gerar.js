// node gerar.js -> thumb_1.png, thumb_2.png, thumb_3.png (1920x1080; o YouTube aceita, reduzimos para 1280x720 jpg < 2 MB)
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  p.on('pageerror', e => console.log('ERRO', e.message));
  await p.goto('file://' + path.join(__dirname, 'thumb.html'));
  await p.evaluate(() => Promise.all([document.fonts.load('900 150px Inter'), document.fonts.load('800 60px Inter')]));
  for (const v of [1, 2, 3]) { await p.evaluate(v => window.desenha(v), v); await p.locator('#tela').screenshot({ path: path.join(__dirname, `thumb_${v}.png`) }); }
  await b.close();
})();
