// Teste do gancho: Cena 1 (0–8,5), título, Cena 2 até o fim da fala (9,9–21,2)
const MEU = PELE, DELA = { b: '#c69370', s: '#84543f', l: '#edc09b', q: '#b5604f', u: '#e6bfa8' };
const T1 = 14.05, T2 = 17.75; const tosse = t => Math.max(0, ...[12.08, 13.66].map(a => t < a ? 0 : Math.exp(-(t - a) * 7) * Math.min(1, (t - a) * 30)));
function onde(t) { if (t >= 21.4) return { ...umPasso(t, 22.5, 24.9, 0.41, 0.47), m: 0.6, cab: 1, agacha: 0.1 }; // ELA na basculante: pernas e mãos passam, param; o corpo se abaixa e a cabeça entra pendurada
  if (t < 1.7) return { x: null, m: 1 };
  const k = clamp((t - 1.9) / 2.6, 0, 1), para = k >= 1, kk = para ? 1 : t < 1.9 ? 0 : (Math.floor(k * 4) + suave((k * 4 % 1) * 1.5)) / 4;
  return { x: lerp(-0.25, 0.47, kk), passo: para ? null : kk * 4 * Math.PI, cab: entre(t, 5.6, 7.4), agacha: 0.1 * entre(t, 5, 6), m: 1 - 0.42 * Math.min(1, kk * 1.2) };
}
const PASSOS = [1.3, 2.33, 2.98, 3.63, 4.28, 5, 5.3, 5.95], susto = t => PASSOS.reduce((s, a) => s + (t > a && t < a + 0.6 ? Math.min(1, (t - a) * 18) * Math.exp(-(t - a) * 6.5) : 0), 0); // ela se encolhe a cada passo lá fora
function closeLia(t, o = {}) { const su = susto(t), de = onda(t * 0.55, 2); const c = onde(t), z = o.z, tz = o.tosse || 0; camera(t, { z, x: o.x || 0, y: (o.y || 0) + tz * 7, vida: 1 });
  poraoPerto(t, c);
  plano(1, () => { const X = 1010, Y = 545, S = 1.5;
    camada(() => liaRosto(X - tz * 10 + su * 13 + de * 7, Y + tz * 34 + su * 11 + onda(t * 0.7, 9) * 4 - (o.puxa || 0) * 9 * Math.sin(t * 7.5), S, { t, e: o.e, vira: -0.55, inclina: 0.02 + tz * 0.03 + su * 0.022 + de * 0.016, olhar: o.olhar, boca: false, pisca: o.pisca, ladoLuz: -1, ladoLag: -1, lagrima: o.lagrima }), { sombra: { dx: 40, dy: 24, b: 30, a: 0.35 } });
    // a mão dele: aperta mais quando ela quase tosse
    const ap = Math.min(1.2, (o.aperto || 0) + su * 0.8 + 0.12 + 0.12 * Math.sin(t * 2.1)), pz = { d: POSE.cobrindo.d.map(([a, k, d], i) => [a, k - ap * 0.05, d.map((v, j) => v - (j ? ap * 0.07 : 0))]), p: POSE.cobrindo.p }; camada(() => mao(1262 - ap * 10 - tz * 14 + su * 11 + de * 6, 866 + su * 10 - ap * 5 + tz * 30 - (o.puxa || 0) * 6 * Math.sin(t * 7.5), 1.94 + ap * 0.03, -1.2 + ap * 0.03, { pose: pz, t, tremor: 0.75 + ap * 0.5 + tz * 1.6 + ap * 0.3 }), { sombra: { dx: -10, dy: 26, b: 13, a: 0.62 } });
    if (o.agarra) camada(() => { PELE = DELA; IDADE = 0.05; g.translate(1494 - tz * 14, lerp(1500, 1052, o.agarra) + tz * 30); g.scale(0.86, 1); mao(0, 0, 1.36, -0.16, { pose: 'agarrando', t: t + 3, tremor: 1.1, manga: false, fio: false }); PELE = MEU; IDADE = 0.32; }, { sombra: { dx: -8, dy: 16, b: 10, a: 0.55 } }); });
  // LUZ: lua pela janela (some quando ELA passa) + lamparina quente atrás
  const f = 1 + onda(t * 6, 3) * 0.07; luz('#34435f', () => { foco(440, 150, 640, '#a9c4f2', 1 * lerp(0.8, 1, c.m)); foco(900, 520, 660, '#b4c4e4', 0.7 * c.m); foco(1010, 740, 460, '#b09c92', 0.42 * lerp(0.8, 1, c.m)); foco(1790, 610, 560, '#ff9d3c', 0.95 * f); foco(1440, 640, 400, '#d99a62', 0.34 * f); foco(1600, 930, 440, '#c98f62', 0.34 * f); });
  // facho da janela no ar
  plano(0.6, () => { g.globalCompositeOperation = 'screen'; const q = g.createLinearGradient(400, 250, 1150, 950); q.addColorStop(0, rgba('#9db8e8', 0.3 * c.m)); q.addColorStop(1, rgba('#9db8e8', 0)); g.fillStyle = q; g.beginPath(); g.moveTo(130, 60); g.lineTo(750, 60); g.lineTo(1700, 1130); g.lineTo(700, 1130); g.lineTo(130, 240); g.fill(); }, { blur: 26, modo: 'screen' });
  plano(1.1, () => poeira(t, 46, 120, 60, 1500, 900, '#cfdcf5', 0.5 * c.m));
  // frente desfocada: viga e cobertor
  plano(1.7, () => { g.fillStyle = '#07080d'; g.fillRect(-300, -200, 330, 1500); curva([[-300, 1010], [100, 960], [420, 1030], [760, 1120], [760, 1400], [-300, 1400]], true); g.beginPath(); curva([[-300, 1000], [120, 950], [420, 1030], [720, 1150], [700, 1400], [-300, 1400]], true); g.fillStyle = '#0b0f18'; g.fill(); }, { blur: 20 });
}
const TAMB = VERT ? 35 : 65, XB = VERT ? 765 : 520, TXT = [linhasEscrita('minha bombinha', 0, 0, TAMB), linhasEscrita('ficou na cozinha', 0, 0, TAMB)]; // no vertical a letra é menor para caber na tela
function caderno(t, k) { camera(t, { z: 1.02 + (t - T1) * 0.018, y: 8 });
  plano(0.7, () => { g.fillStyle = '#3f3228'; g.fillRect(-200, -200, W + 400, H + 400); for (let i = 0; i < 6; i++) { const y = -120 + i * 230; g.fillStyle = mix('#4a3a2d', '#33281f', rnd(i)); g.fillRect(-200, y, W + 400, 222); for (let j = 0; j < 9; j++) pincel([[-200, y + 14 + j * 23], [600, y + 10 + j * 23 + rnd(i + j) * 22], [1300, y + 16 + j * 23], [2200, y + 12 + j * 23]], j % 2 ? 'rgba(20,14,10,0.35)' : 'rgba(150,120,92,0.16)', 5); g.fillStyle = 'rgba(8,6,6,0.8)'; g.fillRect(-200, y + 220, W + 400, 9); } });
  plano(1, () => { g.translate(960, 540); g.rotate(-0.055); g.translate(-960, -540);
    camada(() => { for (let i = 3; i >= 0; i--) forma(() => g.roundRect(330 + i * 7, 110 + i * 8, 1250, 1100, 14), i ? '#bfb498' : '#d9cfb4', 3, '#4a4234'); }, { sombra: { dx: 26, dy: 30, b: 26, a: 0.6 }, volume() { foco(380, 200, 700, '#fff5d8', 0.35); foco(1560, 1000, 620, '#8a7a5c', 0.55); for (let i = 0; i < 30; i++) foco(330 + rnd(i) * 1250, 110 + rnd(i + 8) * 1000, 20 + rnd(i + 3) * 90, '#8d7a55', 0.09); pincel([[1400, 110], [1470, 320], [1440, 620]], 'rgba(120,104,76,0.35)', 7); for (let i = 0; i < 9; i++) risco([[330, 290 + i * 96], [950, 291 + i * 96], [1600, 290 + i * 96]], 'rgba(92,120,158,0.42)', 2.6); risco([[470, 110], [470, 1300]], 'rgba(120,132,160,0.5)', 2.6); papelVelho(3); } });
    for (let i = 0; i < 15; i++) { const x = 392 + i * 82; g.fillStyle = '#241d18'; g.beginPath(); g.arc(x, 146, 10, 0, 7); g.fill(); risco([[x, 146], [x - 9, 110], [x + 1, 78], [x + 11, 112]], '#8b919c', 6); risco([[x - 3, 140], [x - 11, 110], [x - 2, 82]], 'rgba(235,240,250,0.6)', 2); }
    let P0; P0 = TXT[0][0][0]; const tr = v => Math.sin(t * 43 + v) * 1.4; g.save(); g.translate(XB, 370); if (k > 0.002) P0 = escreve(TXT[0], clamp(k / 0.46, 0.001, 1)); P0 = [P0[0] + XB, P0[1] + 370]; g.restore(); if (k > 0.5) { g.save(); g.translate(XB, 562); P0 = escreve(TXT[1], clamp((k - 0.5) / 0.5, 0.001, 1)); P0 = [P0[0] + XB, P0[1] + 562]; g.restore(); }
    const px = P0[0] + tr(0), py = P0[1] + tr(2) + (k > 0.46 && k < 0.5 ? -26 : 0);
    // lápis e mão da Lia
    PELE = DELA; IDADE = 0.05; const fora = entre(t, T1 + 0.35, T1 + 0.75) * (1 - entre(t, T1 + 3.15, T1 + 3.5)), ex = lerp(500, 0, fora), ey = lerp(420, 0, fora); if (fora > 0) camada(() => maoEscreve(px + ex, py + ey, 1.36, -0.42 + tr(5) * 0.004, { t, manga: false, fio: false }), { sombra: { dx: 18, dy: 24, b: 13, a: 0.5 } });
    // antes disso, a mão esquerda dele aponta para o caderno
    PELE = MEU; IDADE = 0.32; const ap = entre(t, T1 - 0.7, T1 + 0.1) * (1 - entre(t, T1 + 0.4, T1 + 0.85)); if (ap > 0.01) camada(() => mao(lerp(-60, 470, ap), lerp(1500, 790 + 8 * Math.sin(t * 9) * entre(t, T1 + 0.3, T1 + 0.5), ap), 1.75, 0.8, { pose: 'apontando', lado: -1, t, tremor: 0.6 }), { sombra: { dx: 22, dy: 28, b: 16, a: 0.5 } }); PELE = MEU; });
  const f = 1 + onda(t * 6, 3) * 0.07; luz('#26324a', () => { foco(330, 60, 1150, '#ffab4d', 0.95 * f); foco(760, 420, 700, '#e08a3c', 0.5 * f); foco(1800, 200, 800, '#5f7fb8', 0.42); g.globalCompositeOperation = 'multiply'; const sx = lerp(2500, -700, entre(t, T1 + 1.5, T1 + 2.9)); g.fillStyle = gh(sx - 420, sx + 420, ...[0, 0.12, 0.42, 0.72, 0.84, 0.84, 0.72, 0.42, 0.12, 0].map(a => `rgba(12,16,28,${a})`)); g.fillRect(sx - 420, 0, 840, H); });
  plano(1.6, () => { g.fillStyle = '#06070b'; g.beginPath(); curva([[1500, 1300], [1640, 960], [1790, 760], [2300, 640], [2300, 1400]], true); g.fill(); }, { blur: 24 });
}
