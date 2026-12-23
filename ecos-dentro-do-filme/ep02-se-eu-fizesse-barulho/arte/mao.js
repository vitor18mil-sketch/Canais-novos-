// Mãos do protagonista: ossos (3 falanges por dedo), pele com volume, unhas, tendões, fio vermelho, manga de moletom.
let IDADE = 0.32; // 0 = mão de criança, 1 = mão marcada
let PELE = { b: '#b9845f', s: '#74452f', l: '#e6b48c', q: '#a85a45', u: '#dba890' };
const MOL = { b: '#34503f', s: '#192a22', l: '#5a7d66' };
function eixo(bx, by, ang, segs, dobra) { const j = [[bx, by]]; let a = ang; segs.forEach((l, i) => { a += dobra[i] || 0; const p = j[i]; j.push([p[0] + Math.sin(a) * l, p[1] - Math.cos(a) * l]); }); return j; }
function contornoDedo(j, r) { // pontos do lado esquerdo e direito, com leve engrossada nas juntas
  const E = [], D = [], n = j.length; const nx = i => { const a = j[Math.max(0, i - 1)], b = j[Math.min(n - 1, i + 1)], an = Math.atan2(b[1] - a[1], b[0] - a[0]); return [Math.sin(an), -Math.cos(an)]; };
  for (let i = 0; i < n; i++) { const q = nx(i), R = r[i]; E.push([j[i][0] + q[0] * R, j[i][1] + q[1] * R]); D.push([j[i][0] - q[0] * R, j[i][1] - q[1] * R]); if (i < n - 1) { const m = [(j[i][0] + j[i + 1][0]) / 2, (j[i][1] + j[i + 1][1]) / 2], a = Math.atan2(j[i + 1][1] - j[i][1], j[i + 1][0] - j[i][0]), R2 = (r[i] + r[i + 1]) / 2 * 0.88; E.push([m[0] + Math.sin(a) * R2, m[1] - Math.cos(a) * R2]); D.push([m[0] - Math.sin(a) * R2, m[1] + Math.cos(a) * R2]); } }
  const u = j[n - 1], v = j[n - 2], a = Math.atan2(u[1] - v[1], u[0] - v[0]), R = r[n - 1]; const T = [-0.95, -0.5, 0, 0.5, 0.95].map(k => [u[0] + Math.cos(a + k) * R * 1.12, u[1] + Math.sin(a + k) * R * 1.12]);
  return { E, D, T, a }; }
function dedo(j, r, o = {}) { if (o.palma) o = { ...o, unha: false }; const c = contornoDedo(j, r), pele = o.pele || PELE, pts = [...c.E, ...c.T, ...c.D.slice().reverse()], path = () => { curva(pts); };
  g.lineWidth = o.linha ?? 5.5; g.strokeStyle = TR; g.lineJoin = 'round'; g.beginPath(); path(); g.stroke(); g.fillStyle = pele.b; g.fill();
  com(() => { g.beginPath(); path(); g.clip();
    for (const [l, a] of [[r[0] * 1.5, 0.16], [r[0] * 0.95, 0.2], [r[0] * 0.5, 0.26]]) risco(o.inv ? c.E : c.D, rgba(pele.s, a), l);
    for (const [l, a] of [[r[0] * 0.8, 0.13], [r[0] * 0.38, 0.2]]) risco(o.inv ? c.D : c.E, rgba(pele.l, a), l);
    // base do dedo mais escura (entre os dedos) e pontas rosadas
    foco(j[0][0], j[0][1], r[0] * 2.2, pele.s, 0.32); const u = j[j.length - 1]; foco(u[0], u[1], r[0] * 1.7, pele.q, 0.4);
    if (o.dob) { const u2 = j[j.length - 1]; foco(u2[0], u2[1] - r[0] * 0.2, r[0] * 1.9, '#3f2118', 0.5); }
    // juntas: volume e dobras da pele
    for (let i = 1; i < j.length - 1; i++) { const a = Math.atan2(j[i + 1][1] - j[i - 1][1], j[i + 1][0] - j[i - 1][0]), q = r[i]; foco(j[i][0], j[i][1], q * 1.15, pele.q, 0.18 + 0.2 * IDADE); foco(j[i][0] + Math.cos(a) * -q * 0.3, j[i][1] + Math.sin(a) * -q * 0.3, q * 0.7, pele.l, 0.3);
      g.save(); g.translate(j[i][0], j[i][1]); g.rotate(a + Math.PI / 2); for (const [dy, w, al] of i === 1 ? [[-5, 0.62, 0.55], [1, 0.74, 0.7], [7, 0.56, 0.45]] : [[-2, 0.55, 0.5], [3, 0.62, 0.55]]) pincel([[-q * w, dy + 2], [0, dy - 1.5], [q * w, dy + 2]], rgba(pele.s, al * (0.35 + IDADE)), 2.6); g.restore(); } });
  if (o.unha !== false) { const u = j[j.length - 1], q = r[j.length - 1]; g.save(); g.translate(u[0], u[1]); g.rotate(c.a + Math.PI / 2); const h = o.roida ? q * 0.56 : q * 0.74, w = q * 0.52;
    forma(() => { g.moveTo(-w, q * 0.42); g.bezierCurveTo(-w * 1.05, -h * 0.5, -w * 0.8, -h, 0, -h * 1.02); g.bezierCurveTo(w * 0.8, -h, w * 1.05, -h * 0.5, w, q * 0.42); g.bezierCurveTo(w * 0.6, q * 0.78, -w * 0.6, q * 0.78, -w, q * 0.42); }, mix(pele.u, pele.s, 0.34), 2, rgba(pele.s, 0.9));
    g.globalAlpha = 0.22; forma(() => g.ellipse(-w * 0.25, -h * 0.15, w * 0.22, h * 0.45, 0.1, 0, 7), '#f8dcc8', 0); g.globalAlpha = 0.45; forma(() => g.ellipse(0, q * 0.42, w * 0.6, q * 0.2, 0, 0, 7), '#f3d2c0', 0); g.globalAlpha = 1;
    if (o.roida) { g.beginPath(); for (let i = 0; i <= 6; i++) { const x = lerp(-w * 0.9, w * 0.9, i / 6), y = -h + (i % 2 ? 3 : 0) + Math.abs(x) * 0.14; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.lineWidth = 2.6; g.strokeStyle = rgba(pele.q, 0.95); g.stroke(); } g.restore(); } }
// POSES: por dedo [abertura (rad), encurta (0..1 = dobrado para dentro da tela), dobras no plano]
const POSE = {
  aberta: { d: [[-0.2, 1, [0, 0.02, 0.02]], [-0.03, 1, [0, 0, 0]], [0.13, 1, [0, 0, -0.02]], [0.34, 1, [0, -0.04, -0.03]]], p: [-0.98, [0, 0.22, 0.12]] },
  relaxada: { d: [[-0.1, 0.86, [0, 0.1, 0.12]], [-0.02, 0.8, [0, 0.07, 0.1]], [0.08, 0.76, [0, 0.03, 0.06]], [0.22, 0.76, [0, -0.06, -0.04]]], p: [-0.66, [0, 0.3, 0.2]] },
  tapando: { d: [[-0.12, 0.98, [0, -0.07, -0.09]], [-0.03, 1, [0, -0.06, -0.09]], [0.06, 1, [0, -0.05, -0.1]], [0.17, 0.98, [0, -0.06, -0.12]]], p: [-0.84, [0, 0.3, 0.26]] },
  apontando: { d: [[-0.04, 1.3, [0, 0, 0.02]], [0.0, 0.5, [0, 0.1, 0.2]], [0.08, 0.47, [0, 0.06, 0.12]], [0.18, 0.46, [0, 0, 0.05]]], p: [-0.42, [0.1, 0.42, 0.3]] },
  segurando: { d: [[-0.12, 0.62, [0, 0.12, 0.3]], [-0.03, 0.58, [0, 0.08, 0.2]], [0.07, 0.56, [0, 0.04, 0.12]], [0.18, 0.56, [0, 0, 0.06]]], p: [-0.55, [0.12, 0.4, 0.34]] },
  cobrindo: { d: [[-0.16, 0.82, [0, -0.1, -0.16]], [-0.05, 0.82, [0, -0.08, -0.15]], [0.05, 0.8, [0, -0.07, -0.16]], [0.17, 0.78, [0, -0.07, -0.18]]], p: [-0.7, [0, 0.12, 0.05]] },
  escrevendo: { d: [[-0.5, 0.78, [0, -0.5, -0.42]], [-0.36, 0.64, [0, -0.55, -0.6]], [-0.2, 0.52, [0, -0.5, -0.7]], [0.0, 0.44, [0, -0.4, -0.6]]], p: [-0.8, [0, 0.3, 0.22]] },
  agarrando: { d: [[-0.16, 0.66, [0, -0.02, -0.03]], [-0.04, 0.68, [0, 0, 0]], [0.07, 0.66, [0, 0, 0]], [0.2, 0.62, [0, 0, 0]]], p: [-0.9, [0, 0.1, 0.1]] },
  abraca: { d: [[-0.14, 0.86, [0, 0.16, 0.24]], [-0.05, 0.86, [0, 0.14, 0.22]], [0.05, 0.84, [0, 0.12, 0.2]], [0.15, 0.8, [0, 0.1, 0.18]]], p: [-0.2, [0.1, 0.5, 0.5]] },
  punho: { d: [[-0.06, 0.42, [0, 0.05, 0.1]], [0, 0.42, [0, 0.03, 0.05]], [0.06, 0.4, [0, 0, 0.03]], [0.13, 0.4, [0, 0, 0]]], p: [-0.3, [0.2, 0.75, 0.5]] },
};
const misturaPoseN = (a, b, k) => misturaPose(a, b, k);
function misturaPose(a, b, k) { a = POSE[a] || a; b = POSE[b] || b; const L = (x, y) => Array.isArray(x) ? x.map((v, i) => L(v, y[i])) : lerp(x, y, k); return { d: L(a.d, b.d), p: L(a.p, b.p) }; }
// mão vista de costas; punho em (0,0), dedos para cima (-y). lado 1 = direita (polegar à esquerda), -1 = esquerda.
function mao(x, y, s, rot, o = {}) { const t = o.t || 0, tr = o.tremor ?? 0, ps = typeof o.pose === 'string' ? POSE[o.pose] : (o.pose || POSE.aberta); const Tm = (i, f = 9) => tr * (Math.sin(t * f * 2.7 + i * 1.9) * 0.6 + Math.sin(t * f * 4.3 + i * 3.1) * 0.4);
  g.save(); g.translate(x + Tm(1) * 2.2 * s, y + Tm(2) * 2.6 * s); g.rotate(rot + Tm(3) * 0.008); g.scale(s * (o.lado === -1 ? -1 : 1), s);
  const manga = () => { // antebraço + manga
    if (o.manga === false) { const L = 700, e = [[-57, 124], [-66, 220], [-84, 400], [-96, L]], d = [[57, 124], [66, 220], [84, 400], [96, L]]; risco(e, TR, 5.5); risco(d, TR, 5.5); camada(() => { g.beginPath(); curva([...e, ...d.slice().reverse()]); g.closePath(); g.fillStyle = PELE.b; g.fill(); }, { volume() { for (const [l, a] of [[100, 0.12], [60, 0.17], [26, 0.24]]) risco(d, rgba(PELE.s, a), l); risco(e, rgba(PELE.l, 0.25), 34); } }); return; }
    const L = o.comprida || 900; camada(() => forma(() => { g.moveTo(-72, 96); g.bezierCurveTo(-30, 84, 30, 84, 72, 94); g.bezierCurveTo(84, 180, 104, 320, 132, L); g.lineTo(-134, L); g.bezierCurveTo(-112, 330, -88, 180, -72, 96); g.closePath(); }, MOL.b, 6), { volume() { g.fillStyle = gh(-120, 130, rgba(MOL.l, 0.55), rgba(MOL.b, 0), rgba(MOL.s, 0.55), rgba(MOL.s, 0.95)); g.fillRect(-300, 60, 600, L);
      for (let i = -8; i <= 8; i++) risco([[i * 8.6, 90], [i * 9.2, 150]], rgba(i % 2 ? MOL.s : MOL.l, 0.4), 3); risco([[-80, 152], [0, 162], [86, 150]], rgba(TR, 0.75), 4.5); risco([[-80, 158], [0, 168], [86, 156]], rgba(MOL.l, 0.35), 3);
      for (const [a, b, c, d, e] of [[-84, 205, -20, 238, 30], [92, 230, 30, 262, -34], [-98, 300, -30, 330, 44], [104, 360, 30, 392, -50], [-110, 420, -20, 452, 30], [116, 520, 20, 560, -60]]) { pincel([[a, b], [c, d], [e, d + 8]], rgba(MOL.s, 0.75), 12); pincel([[a, b + 10], [c, d + 11], [e, d + 18]], rgba(MOL.l, 0.28), 6); }
      for (let i = 0; i < 90; i++) { g.fillStyle = rgba(i % 3 ? MOL.s : MOL.l, 0.35); g.fillRect(-120 + rnd(i) * 240, 170 + rnd(i + 7) * 500, 2.4, 2.4); } } }); };
  const base = [[-37, -112, 18.6], [-12, -121, 19.4], [14, -116, 18.2], [38, -101, 15.2]], comp = [[55, 37, 27], [62, 43, 29], [58, 40, 28], [43, 29, 23]];
  const pol = () => { const q = ps.p, j = eixo(-34, -30, q[0] + Tm(9) * 0.02, [50, 40, 30], q[1]); dedo(j, [24, 18.5, 16.5, 12.2], { roida: IDADE > 0.2, inv: true, palma: o.palma }); };
  if (!o.polFrente) pol();
  // mínimo -> indicador; os de trás primeiro
  const dedoI = i => { const [a, k, d] = ps.d[i], b = base[i], j = eixo(b[0], b[1] + 14, a + Tm(i + 4) * 0.018, [comp[i][0] * Math.max(k, 0.55) + 14, comp[i][1] * k, comp[i][2] * (k < 0.7 ? k * 0.75 : k)], d.map(v => v * (o.lado === -1 ? 1 : 1))); const r = b[2]; const dob = k < 0.7; dedo(j, dob ? [r, r * 1.02, r * 0.98, r * 0.9] : [r, r * 0.95, r * 0.8, r * 0.64], { unha: dob ? false : undefined, dob, palma: o.palma }); };
  for (const i of [3, 2, 1, 0]) dedoI(i);
  // costas da mão + pulso + antebraço: uma peça só; o topo se dissolve nos dedos (sem emenda)
  const E = [[-58, 130], [-49, 72], [-43, 30], [-46, -4], [-54, -42], [-58, -80], [-56, -106]], D = [[57, -92], [58, -58], [52, -26], [44, 0], [42, 30], [48, 72], [58, 130]], topo = [[-50, -126], [-30, -138], [-12, -143], [14, -139], [36, -125], [52, -108]];
  risco(E, TR, 5.5); risco(D, TR, 5.5);
  camada(() => { g.beginPath(); curva([...E, ...topo, ...D]); g.closePath(); g.fillStyle = PELE.b; g.fill(); }, { volume() {
    for (const [l, a] of [[92, 0.12], [54, 0.16], [24, 0.24]]) risco(D, rgba(PELE.s, a), l); for (const [l, a] of [[50, 0.13], [22, 0.18]]) risco(E, rgba(PELE.l, a), l); foco(-30, -36, 46, PELE.l, 0.24); foco(24, 6, 15, PELE.l, 0.42); foco(27, 16, 20, PELE.s, 0.34); foco(-12, 62, 34, PELE.l, 0.18, 60); if (o.manga !== false) foco(0, 122, 84, PELE.s, 0.75, 34);
    if (o.palma) { foco(-30, 10, 42, PELE.q, 0.4, 62); foco(34, 0, 26, PELE.l, 0.4, 54); base.forEach(b => foco(b[0], b[1] + 14, 19, PELE.q, 0.5)); for (const l of [[[-46, -66], [-8, -52], [6, -8], [-6, 46]], [[-50, -72], [-6, -72], [30, -46], [52, -40]], [[52, -84], [20, -84], [-8, -104]]]) pincel(l, rgba(PELE.s, 0.7), 4); } else base.forEach((b, i) => { foco(b[0], b[1] + 15, 23, PELE.q, 0.42); foco(b[0] - 3, b[1] + 10, 14, PELE.l, 0.45); const px = [-15, -4, 8, 18][i]; risco([[b[0] + 7, b[1] + 28], [lerp(b[0], px, 0.5) + 7, -56], [px + 6, -8]], rgba(PELE.s, 0.2 * IDADE), 9); risco([[b[0] - 1, b[1] + 28], [lerp(b[0], px, 0.5) - 1, -56], [px - 1, -8]], rgba(PELE.l, 0.3 * IDADE), 5); pincel([[b[0] - 10, b[1] + 17], [b[0], b[1] + 13], [b[0] + 10, b[1] + 18]], rgba(PELE.s, 0.5), 2.6); if (i < 3) { const n = base[i + 1]; foco((b[0] + n[0]) / 2, (b[1] + n[1]) / 2 + 4, 12, PELE.s, 0.6, 24); } });
    risco([[-30, -60], [-8, -44], [4, -20], [0, 14]], rgba('#5f6f7a', 0.2 * IDADE), 5); risco([[-8, -44], [22, -64], [28, -80]], rgba('#5f6f7a', 0.16 * IDADE), 4);
    if (IDADE > 0.2) for (let i = 0; i < 26; i++) foco(-50 + rnd(i + 5) * 100, -110 + rnd(i + 17) * 200, 5 + rnd(i + 29) * 18, '#2e1f18', 0.26); pincel([[-34, 22], [0, 27], [32, 21]], rgba(PELE.s, 0.35), 3); pincel([[-34, 29], [0, 33], [34, 28]], rgba(PELE.s, 0.28), 3);
    g.globalCompositeOperation = 'destination-out'; g.fillStyle = gv(-146, -98, 'rgba(0,0,0,1)', 'rgba(0,0,0,0.75)', 'rgba(0,0,0,0)'); g.fillRect(-90, -170, 180, 75); } });
    if (o.fio !== false && o.lado !== -1) { // fio de lã torcido, gasto, com nó e pontas desfiadas
      const cur = (u, dy) => [lerp(-46, 45, u), dy + Math.sin(u * Math.PI) * 9 - u * 3]; for (const [dy, l] of [[36, 4.6], [42.5, 4]]) { const p = [0, 0.2, 0.4, 0.6, 0.8, 1].map(u => cur(u, dy)); risco(p.map(q => [q[0], q[1] + 3]), 'rgba(30,10,10,0.55)', l + 3); risco(p, '#6d1519', l + 1.4); risco(p, '#a5222a', l - 0.6); for (let i = 0; i < 22; i++) { const q = cur(i / 21, dy); risco([[q[0] - 2, q[1] + l * 0.5], [q[0] + 2, q[1] - l * 0.5]], i % 2 ? 'rgba(70,10,16,0.8)' : 'rgba(206,72,70,0.55)', 1.2); } } for (let i = 0; i < 12; i++) { const q = cur(rnd(i + 3), 38); risco([q, [q[0] + (rnd(i) - 0.5) * 9, q[1] + (rnd(i + 8) - 0.5) * 14]], 'rgba(150,40,44,0.6)', 0.9); }
      const w = Math.sin(t * 2.3) * 3; for (const [a, b] of [[18, 13], [2, 4]]) { risco([[12, 50], [a + w, 66], [b + w * 2, 84]], '#7a181d', 3.2); for (const f of [-3, 0, 3]) risco([[b + w * 2, 82], [b + w * 2 + f, 93]], '#9a2328', 1.1); } forma(() => curva([[6, 45], [13, 43], [19, 48], [15, 55], [8, 54]], true), '#8e1d23', 2, '#3c0b10'); }
  manga();
  if (o.polFrente) pol();
  if (o.lapis) { // pinça de três dedos: o lápis deita na dobra entre polegar e indicador; o indicador aperta por cima, o polegar por baixo, o médio apoia atrás
    const [lx, ly, la] = LAPIS; g.save(); g.translate(lx, ly); g.rotate(la); forma(() => { g.moveTo(0, 0); g.lineTo(-8, -28); g.lineTo(8, -28); g.closePath(); }, '#d9b98c', 3); forma(() => { g.moveTo(0, 0); g.lineTo(-3, -10); g.lineTo(3, -10); g.closePath(); }, '#26242c', 0); forma(() => g.rect(-8, -214, 16, 186), '#c08a2c', 3.5); g.fillStyle = 'rgba(255,226,150,0.6)'; g.fillRect(-5.5, -212, 4, 182); g.fillStyle = 'rgba(70,40,10,0.45)'; g.fillRect(3, -212, 4, 182); forma(() => g.rect(-8, -230, 16, 17), '#9aa0aa', 3); forma(() => g.roundRect(-8, -247, 16, 19, 5), '#b98a84', 3); g.restore();
    com(() => { g.beginPath(); g.rect(-220, -300, 158, 400); g.clip(); dedoI(0); pol(); }); }
  g.restore(); }

const LAPIS = [-158, -190, Math.PI - 0.83]; // ponta (x,y) e ângulo, no espaço da mão
function maoEscreve(px, py, s, rot, o) { const c = Math.cos(rot), q = Math.sin(rot), [x, y] = LAPIS; mao(px - (x * c - y * q) * s, py - (x * q + y * c) * s, s, rot, { ...o, pose: 'escrevendo', lapis: true, tremor: 0 }); }
