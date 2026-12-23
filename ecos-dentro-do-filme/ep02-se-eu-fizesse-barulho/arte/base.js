// ECOS DO ALÉM — Ep.02 — motor de pintura e luz (Canvas 2D).
// Cada quadro: objetos em cor local -> volume (sombra própria) -> mapa de luz (multiplica) -> brilho -> papel e grão.
// W×H = palco onde tudo é desenhado; PW×PH = pixels da tela. Nos curtos (?v) a tela é 1080×1920 e mostra uma fatia do palco, redesenhada em alta (OX = deslocamento).
const W = 1920, H = 1080, FPS = 30, VERT = location.search.includes('v'), KV = VERT ? 1920 / 1080 : 1, PW = VERT ? 1080 : 1920, PH = VERT ? 1920 : 1080; let OX = 0; const palco = () => g.setTransform(KV, 0, 0, KV, -OX, 0);
const cv = document.getElementById('tela'); cv.width = PW; cv.height = PH; let g = cv.getContext('2d');
const TR = '#120f16';
const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), lerp = (a, b, k) => a + (b - a) * k;
const suave = k => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); }, entre = (t, a, b) => suave((t - a) / (b - a));
const rnd = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
// ruído suave no tempo (tremor orgânico, vento)
const onda = (t, s = 0) => { const i = Math.floor(t), f = suave(t - i); return lerp(rnd(i + s * 57), rnd(i + 1 + s * 57), f) * 2 - 1; };
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const rgba = (h, a) => { const c = hex(h); return `rgba(${c[0]},${c[1]},${c[2]},${a})`; };
const mix = (a, b, k) => { a = hex(a); b = hex(b); return '#' + a.map((v, i) => Math.round(lerp(v, b[i], k)).toString(16).padStart(2, '0')).join(''); };
const novoCv = (w = PW, h = PH) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

// ---------- traço e curvas ----------
function forma(d, cor, l = 3, tr = TR) { g.beginPath(); d(); if (cor) { g.fillStyle = cor; g.fill(); } if (l) { g.lineWidth = l; g.strokeStyle = tr; g.lineJoin = g.lineCap = 'round'; g.stroke(); } }
// curva suave passando pelos pontos (Catmull-Rom)
function curva(p, fecha = false, move = true) {
  const n = p.length, P = i => fecha ? p[(i + n) % n] : p[clamp(i, 0, n - 1)];
  if (move) g.moveTo(p[0][0], p[0][1]); else g.lineTo(p[0][0], p[0][1]);
  for (let i = 0; i < (fecha ? n : n - 1); i++) { const a = P(i - 1), b = P(i), c = P(i + 1), d = P(i + 2); g.bezierCurveTo(b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (d[0] - b[0]) / 6, c[1] - (d[1] - b[1]) / 6, c[0], c[1]); }
  if (fecha) g.closePath();
}
function risco(p, cor, l) { g.beginPath(); curva(p); g.lineWidth = l; g.strokeStyle = cor; g.lineCap = g.lineJoin = 'round'; g.stroke(); }
// traço que afina nas pontas
function pincel(p, cor, l) { const n = 14, q = []; for (let i = 0; i <= n; i++) { const u = i / n * (p.length - 1), k = Math.min(p.length - 2, Math.floor(u)), f = u - k, a = p[Math.max(0, k - 1)], b = p[k], c = p[k + 1], d = p[Math.min(p.length - 1, k + 2)]; const cr = j => 0.5 * (2 * b[j] + (c[j] - a[j]) * f + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * f * f + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * f * f * f); q.push([cr(0), cr(1)]); }
  const e = [], dd = []; q.forEach((a, i) => { const b = q[Math.min(n, i + 1)], c = q[Math.max(0, i - 1)], an = Math.atan2(b[1] - c[1], b[0] - c[0]) + Math.PI / 2, r = l / 2 * Math.sin(Math.PI * (0.08 + 0.84 * i / n)); e.push([a[0] + Math.cos(an) * r, a[1] + Math.sin(an) * r]); dd.unshift([a[0] - Math.cos(an) * r, a[1] - Math.sin(an) * r]); });
  g.beginPath(); [...e, ...dd].forEach((a, i) => i ? g.lineTo(a[0], a[1]) : g.moveTo(a[0], a[1])); g.fillStyle = cor; g.fill(); }
function foco(x, y, r, cor, a = 1, ry = r) { g.save(); g.translate(x, y); g.scale(1, ry / r); const q = g.createRadialGradient(0, 0, 0, 0, 0, r); q.addColorStop(0, rgba(cor, a)); q.addColorStop(0.45, rgba(cor, a * 0.42)); q.addColorStop(1, rgba(cor, 0)); g.fillStyle = q; g.fillRect(-r, -r, 2 * r, 2 * r); g.restore(); }
const gv = (y0, y1, ...c) => { const q = g.createLinearGradient(0, y0, 0, y1); c.forEach((k, i) => q.addColorStop(i / (c.length - 1), k)); return q; };
const gh = (x0, x1, ...c) => { const q = g.createLinearGradient(x0, 0, x1, 0); c.forEach((k, i) => q.addColorStop(i / (c.length - 1), k)); return q; };
const com = (fn) => { g.save(); fn(); g.restore(); };

// ---------- objetos em camada própria (volume e sombra projetada) ----------
const pilha = []; let nivel = 0;
function camada(desenha, o = {}) { // o.blur, o.alfa, o.modo, o.volume(): pinta só em cima do objeto; o.sombra {dx,dy,b,a}
  const c = pilha[nivel] || (pilha[nivel] = novoCv()), q = c.getContext('2d'), pai = g, m = pai.getTransform(); nivel++;
  q.setTransform(1, 0, 0, 1, 0, 0); q.globalAlpha = 1; q.globalCompositeOperation = 'source-over'; q.filter = 'none'; q.clearRect(0, 0, PW, PH); q.setTransform(m);
  g = q; desenha();
  if (o.volume) { g.save(); g.globalCompositeOperation = 'source-atop'; o.volume(); g.restore(); }
  g = pai; nivel--;
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha *= o.alfa ?? 1; if (o.modo) g.globalCompositeOperation = o.modo;
  if (o.sombra) { const s = o.sombra; g.save(); g.filter = `brightness(0) blur(${(s.b ?? 14) * KV}px)`; g.globalAlpha = s.a ?? 0.5; g.drawImage(c, (s.dx ?? 10) * KV, (s.dy ?? 16) * KV); g.restore(); }
  if (o.blur > 0.3) g.filter = `blur(${(o.blur * KV).toFixed(1)}px)`;
  const e = o.blur > 1 ? 1 + o.blur * 2.6 / 960 : 1; g.drawImage(c, PW / 2 * (1 - e), PH / 2 * (1 - e), PW * e, PH * e); g.restore(); // desfocado cresce um tico para a borda da tela não escurecer
}

// fundo parado pintado uma vez só (economiza tempo de gravação); área maior que a tela para a câmera andar
const fixos = {}; function fixo(id, desenha) { let c = fixos[id]; if (!c) { c = fixos[id] = novoCv(2600 * KV, 1560 * KV); const pai = g, n = nivel; g = c.getContext('2d'); g.scale(KV, KV); g.translate(340, 240); desenha(); g = pai; } g.drawImage(c, -340, -240, 2600, 1560); }
// ---------- câmera com profundidade (parallax) ----------
const C = { x: 0, y: 0, z: 1, r: 0 };
function camera(t, o = {}) { const v = o.vida ?? 1; C.z = o.z ?? 1; C.x = (o.x ?? 0) + v * (Math.sin(t * 1.15) * 4 + onda(t * 0.7, 3) * 5); C.y = (o.y ?? 0) + v * (Math.sin(t * 2.1) * 5 + onda(t * 0.6, 8) * 4); C.r = (o.r ?? 0) + v * onda(t * 0.4, 5) * 0.003; }
// p = profundidade: 0 fundo parado, 1 plano da ação, >1 frente
function plano(p, desenha, o = {}) { camada(() => { g.translate(W / 2 + C.x * p, H / 2 + C.y * p); g.rotate(C.r * p); const k = 1 + (C.z - 1) * p; g.scale(k, k); g.translate(-W / 2, -H / 2); desenha(); }, o); }

// ---------- luz: multiplica o quadro por um mapa de luz ----------
const luzCv = novoCv(PW / 2, PH / 2);
function luz(ambiente, desenha) { const pai = g; g = luzCv.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.fillStyle = ambiente; g.fillRect(0, 0, PW, PH); g.setTransform(KV / 2, 0, 0, KV / 2, -OX / 2, 0); g.globalCompositeOperation = 'lighter'; desenha(); g = pai; com(() => { g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'multiply'; g.imageSmoothingQuality = 'high'; g.drawImage(luzCv, 0, 0, PW, PH); }); }
const bloomCv = novoCv(PW / 4, PH / 4);
const papelCv = (() => { const c = novoCv(1920, 1920), q = c.getContext('2d'), im = q.createImageData(1920, 1920), d = im.data; let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let i = 0; i < d.length; i += 4) { const v = 128 + (r() - 0.5) * 46; d[i] = d[i + 1] = d[i + 2] = v; d[i + 3] = 255; } q.putImageData(im, 0, 0); const b = novoCv(1920, 1920), k = b.getContext('2d'); k.filter = 'blur(1.1px)'; k.drawImage(c, 0, 0); k.filter = 'none'; k.globalAlpha = 0.1; for (let i = 0; i < 1500; i++) { k.strokeStyle = r() > 0.5 ? '#fff' : '#000'; k.beginPath(); const x = r() * 1920, y = r() * 1920, a = r() * 6.3; k.moveTo(x, y); k.lineTo(x + Math.cos(a) * 26, y + Math.sin(a) * 26); k.stroke(); } return b; })();
const graoCv = [0, 1, 2, 3].map(n => { const c = novoCv(480, 270), q = c.getContext('2d'), im = q.createImageData(480, 270), d = im.data; for (let i = 0; i < d.length; i += 4) { d[i] = d[i + 1] = d[i + 2] = 128 + (rnd(i * 0.37 + n * 991) - 0.5) * 90; d[i + 3] = 255; } q.putImageData(im, 0, 0); return c; });
function final(t, o = {}) { com(() => { g.setTransform(1, 0, 0, 1, 0, 0);
  const b = bloomCv.getContext('2d'); b.globalCompositeOperation = 'source-over'; b.filter = 'contrast(1.9) brightness(0.62) blur(9px)'; b.drawImage(cv, 0, 0, PW / 4, PH / 4);
  g.globalCompositeOperation = 'screen'; g.globalAlpha = o.bloom ?? 0.5; g.drawImage(bloomCv, 0, 0, PW, PH);
  g.globalAlpha = 0.34; g.globalCompositeOperation = 'overlay'; g.drawImage(papelCv, 0, 0);
  g.globalAlpha = 0.16; g.drawImage(graoCv[Math.floor(t * 15) % 4], 0, 0, PW, PH);
  g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; const v = g.createRadialGradient(PW / 2, PH / 2, 1080 * (VERT ? 0.62 : 0.42), PW / 2, PH / 2, 1080 * (VERT ? 1.25 : 1.08)); v.addColorStop(0, 'rgba(4,5,10,0)'); v.addColorStop(1, `rgba(4,5,10,${o.vinheta ?? 0.7})`); g.fillStyle = v; g.fillRect(0, 0, PW, PH);
  if (o.preto) { g.fillStyle = `rgba(0,0,0,${o.preto})`; g.fillRect(0, 0, PW, PH); } }); }
function poeira(t, n, x, y, w, h, cor = '#cfd9ee', a = 0.5) { for (let i = 0; i < n; i++) { const u = (rnd(i) + t * 0.012 * (0.5 + rnd(i + 9))) % 1, v = (rnd(i + 40) + t * 0.018 * (0.4 + rnd(i + 5))) % 1; const br = a * (0.35 + 0.65 * Math.sin(t * (0.5 + rnd(i + 3)) + i) ** 2), r = 1.2 + rnd(i + 70) * 2.6; g.fillStyle = rgba(cor, br); g.beginPath(); g.arc(x + u * w + Math.sin(t * 0.4 + i) * 14, y + v * h, r, 0, 7); g.fill(); } }
