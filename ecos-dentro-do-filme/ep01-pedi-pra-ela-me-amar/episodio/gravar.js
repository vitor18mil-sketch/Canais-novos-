// Grava episodio.html quadro a quadro.
// node gravar.js --fotos 1 5 8.5            -> fotos/foto_<t>.png (conferência)
// node gravar.js --de 0 --ate 120 --saida parte1.mp4   -> trecho em MP4 (24 fps, sem som)
// --vertical: usa vertical.html (1080x1920, recorte 9:16 com legenda maior)
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const path = require('path'), fs = require('fs');
const arg = (n, d) => { const i = process.argv.indexOf(n); return i >= 0 ? process.argv[i + 1] : d; };
(async () => {
  const vertical = process.argv.includes('--vertical');
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: vertical ? { width: 1080, height: 1920 } : { width: 1920, height: 1080 } });
  page.on('pageerror', e => console.error('ERRO NA PÁGINA:', e.message));
  await page.goto('file://' + path.join(__dirname, vertical ? 'vertical.html' : 'episodio.html') + '?gravar');
  await page.evaluate(() => Promise.all([document.fonts.load('800 60px Inter'), document.fonts.load('italic 800 60px Inter'), document.fonts.load('900 150px Inter')]));
  const tela = await page.$(vertical ? '#vert' : '#tela');
  const i = process.argv.indexOf('--fotos');
  if (i >= 0) {
    fs.mkdirSync(path.join(__dirname, 'fotos'), { recursive: true });
    for (const t of process.argv.slice(i + 1)) {
      await page.evaluate(t => window.render(t), parseFloat(t));
      await tela.screenshot({ path: path.join(__dirname, 'fotos', `foto_${t}.png`) });
    }
    await browser.close(); return;
  }
  const FPS = 24, dur = await page.evaluate(() => window.DURACAO);
  const de = Math.round(parseFloat(arg('--de', 0)) * FPS), ate = Math.round(Math.min(dur, parseFloat(arg('--ate', dur))) * FPS);
  const saida = path.join(__dirname, arg('--saida', 'video_sem_som.mp4'));
  const ff = spawn('ffmpeg', ['-loglevel', 'error', '-y', '-f', 'image2pipe', '-framerate', String(FPS), '-i', '-',
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', saida], { stdio: ['pipe', 'inherit', 'inherit'] });
  const t0 = Date.now();
  for (let q = de; q < ate; q++) {
    await page.evaluate(t => window.render(t), q / FPS);
    const img = await tela.screenshot({ type: 'jpeg', quality: 95 });
    if (!ff.stdin.write(img)) await new Promise(r => ff.stdin.once('drain', r));
    if ((q - de) % 240 === 0) console.log(`${path.basename(saida)}: quadro ${q - de}/${ate - de} (${((Date.now() - t0) / 1000).toFixed(0)} s)`);
  }
  ff.stdin.end(); await new Promise(r => ff.on('close', r));
  await browser.close(); console.log('ok ->', saida);
})();
