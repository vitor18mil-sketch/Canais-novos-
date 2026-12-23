// LINHA DO TEMPO: [início, função]. Cada plano vai até o início do próximo.
const LINHA = [[0, cena1], [8.5, titulo], [9.9, cena2a], [T1, cena2b], [T2, cena2c], [20.95, null], [21.4, cena2d], [28.4, cena3a], [35.4, cena3b], [40.4, cena3c], [45.4, cena3d], [51.4, cena3e], [57.2, cena3f],
  ...(typeof LINHA2 === 'undefined' ? [] : LINHA2), ...(typeof LINHA3 === 'undefined' ? [] : LINHA3), ...(typeof LINHA4 === 'undefined' ? [] : LINHA4)];
window.LINHA = LINHA; window.LINHA_ORIG = [...LINHA];
window.render = t => { t += 1e-6; g = cv.getContext('2d'); nivel = 0; palco(); g.globalAlpha = 1; g.filter = 'none'; g.globalCompositeOperation = 'source-over'; g.fillStyle = '#000'; g.fillRect(-OX, 0, W + 2 * OX, H); let f = null; for (const l of LINHA) if (t >= l[0]) f = l[1]; if (f) f(t); };
