// Grava cena.html quadro a quadro em MP4 1920x1080.
// Uso: node gravar.js            -> video.mp4 (24 fps)
//      node gravar.js --fotos 1 5 8.5   -> foto_<t>.png para conferir
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const path = require('path');

(async () => {
  const args = process.argv.slice(2);
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  await page.goto('file://' + path.join(__dirname, 'cena.html') + '?gravar');
  await page.evaluate(() => document.fonts.load('800 64px "Inter"'));
  const tela = await page.$('#tela');

  if (args[0] === '--fotos') {
    for (const t of args.slice(1)) {
      await page.evaluate(t => window.render(t), parseFloat(t));
      await tela.screenshot({ path: path.join(__dirname, `foto_${t}.png`) });
    }
    await browser.close(); return;
  }

  const FPS = 24;
  const dur = await page.evaluate(() => window.DURACAO);
  const saida = path.join(__dirname, 'video_sem_som.mp4');
  const ff = spawn('ffmpeg', ['-loglevel', 'error', '-y', '-f', 'image2pipe', '-framerate', String(FPS), '-i', '-',
    '-c:v', 'libx264', '-preset', 'slow', '-crf', '18', '-pix_fmt', 'yuv420p', saida], { stdio: ['pipe', 'inherit', 'inherit'] });
  const total = Math.round(dur * FPS);
  for (let i = 0; i < total; i++) {
    await page.evaluate(t => window.render(t), i / FPS);
    const png = await tela.screenshot({ type: 'png' });
    if (!ff.stdin.write(png)) await new Promise(r => ff.stdin.once('drain', r));
    if (i % 48 === 0) console.log(`quadro ${i}/${total}`);
  }
  ff.stdin.end();
  await new Promise(r => ff.on('close', r));
  await browser.close();
  console.log('ok ->', saida);
})();
