// Tira a foto de uma página de personagens: node foto.js folha.html folha.png
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const [pagina, saida] = process.argv.slice(2);
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  await page.goto('file://' + path.join(__dirname, pagina));
  await page.evaluate(() => document.fonts.load('700 26px "Inter"').then(() => window.desenhar()));
  await (await page.$('#tela')).screenshot({ path: path.join(__dirname, saida) });
  await browser.close();
})();
