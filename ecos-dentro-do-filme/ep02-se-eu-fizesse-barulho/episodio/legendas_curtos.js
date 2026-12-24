// Legendas pequenas dos curtos: tudo que é falado, uma linha só, por cima do vídeo pronto (não redesenha a cena).
// uso: node legendas_curtos.js N ENTRADA.mp4 SAIDA.mp4   (a tela final grande já escreve a pergunta, por isso não repete)
const { chromium } = require('playwright'), fs = require('fs'), os = require('os'), path = require('path'), { execFileSync } = require('child_process');
const TAM = 30, Y = 1465;
const FALAS = {
  1: [[2.4, 5.3, 'Se eu tirasse a mão da boca dela...'], [7.1, 8.5, 'a gente morria.'], [8.86, 12.9, 'Duzentos e quatorze dias sem fazer barulho.'], [14.3, 19.35, 'E a asma da minha irmã escolheu aquela noite.'], [40.5, 42.6, 'A regra era simples.'], [44, 45.8, 'Elas não enxergam.'], [46.75, 48.4, 'Elas escutam.'], [49.57, 53.65, 'E tudo, tudo faz barulho.'], [53.75, 56, 'Episódio completo no canal.'], [56.75, 58.15, 'Você iria buscar a bombinha ou ficaria com ela?']],
  2: [[9.05, 13.9, 'Regra 1: descalço, e só onde tem areia.'], [28.25, 31.9, 'Regra 2: o segundo barulho é o que te mata.'], [31.98, 34.2, 'O primeiro só chama atenção.'], [47.75, 52.4, 'Regra 3: água corrente apaga você.'], [57.3, 61.7, 'Você aguentaria 214 dias sem falar?']],
  3: [[0.8, 2.75, 'Eu tinha duas ideias.'], [3.65, 6.3, 'E as duas faziam barulho.'], [20.85, 24.3, 'Se eu soltasse a água, o barulho cobria a gente.'], [25.95, 28.2, 'Mas chamava todas elas pra cá.'], [28.9, 30.8, 'Se eu ficasse quieto...'], [31.75, 33.4, 'ela ia achar o porão.'], [50.2, 51.9, 'Lia! Corre!']],
};
(async () => {
  const [, , n, ent, sai] = process.argv, L = FALAS[n], d = fs.mkdtempSync(path.join(os.tmpdir(), 'leg')), b = await chromium.launch({ args: ['--allow-file-access-from-files'] }), p = await b.newPage({ viewport: { width: 1080, height: 80 } });
  fs.writeFileSync(d + '/x.html', `<style>@font-face{font-family:Archivo;src:url(file://${path.resolve(__dirname, '../arte/fontes/Archivo.woff2')}) format('woff2');font-weight:100 900}body{margin:0;background:transparent}div{width:1080px;height:80px;line-height:80px;text-align:center;font:600 ${TAM}px/80px Archivo;color:#f0ede4;-webkit-text-stroke:5px rgba(4,5,9,.8);paint-order:stroke fill;text-shadow:0 0 9px rgba(0,0,0,.9);white-space:nowrap}</style><div></div>`);
  await p.goto('file://' + d + '/x.html'); await p.evaluate(() => document.fonts.load('600 30px Archivo'));
  for (let i = 0; i < L.length; i++) { const w = await p.evaluate(s => { const e = document.querySelector('div'); e.textContent = s; const r = document.createRange(); r.selectNodeContents(e); return r.getBoundingClientRect().width; }, L[i][2]); if (w > 860) throw Error('linha larga demais: ' + L[i][2]); await p.screenshot({ path: `${d}/${i}.png`, omitBackground: true }); }
  await b.close();
  let f = '', a = '[0:v]'; L.forEach(([t0, t1], i) => { f += `${a}[${i + 1}:v]overlay=0:${Y - 50}:enable='between(t,${t0},${t1})'[v${i}];`; a = `[v${i}]`; });
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', ent, ...L.flatMap((_, i) => ['-i', `${d}/${i}.png`]), '-filter_complex', f.slice(0, -1), '-map', a, '-map', '0:a', '-c:v', 'libx264', '-preset', 'veryfast', '-b:v', '9M', '-maxrate', '13M', '-bufsize', '20M', '-pix_fmt', 'yuv420p', '-c:a', 'copy', '-movflags', '+faststart', sai], { stdio: 'inherit' });
  fs.rmSync(d, { recursive: true });
})().catch(e => { console.error('ERRO', e.message); process.exit(1); });
