// ATO 2 — cenas 4 a 7: escada, corredor, cozinha, janela
const passo = (u, d, n = 1) => { const k = Math.floor(u / d), f = u / d - k; return (k + suave(f * 1.7)) * n; };
const TQ = [2.0, 3.1, 4.4, 5.5];
const LINHA2 = [
  [60.8, t => { const u = t - 60.8; escada(t, 0.2 + passo(u, 1.35), { p: lerp(0.42, 0.3, entre(u, 0, 2)), preto: 1 - entre(u, 0, 0.6) }); }],
  [68.2, t => paredeQuadros(t, (t - 68.2) * 1.15)],
  [74, t => degrauPe(t, t - 74, { fx: 980 })],
  [79.6, t => { const u = t - 79.6; escada(t, 5.2 + passo(u, 1.4), { p: 0.24 }); }],
  [86.6, t => degrauPe(t, t - 86.6, { fx: 820, v: 3 })],
  [91.6, t => { const u = t - 91.6; escada(t, 10.2 + passo(Math.min(u, 4.1), 1.35), { p: lerp(0.2, 0.1, entre(u, 1, 4)), abre: entre(u, 4.6, 6.2), preto: entre(u, 6.6, 7) }); }],
  [98.8, t => { const u = t - 98.8; corredor(t, 0.1 + passo(u, 1.3) * 0.44, { preto: 1 - entre(u, 0, 0.5), u, T: [3.2, 5.6, 7] }); }],
  [107, t => portaClose(t, t - 107)],
  [111.8, t => relogioClose(t, t - 111.8, [0.7, 1.9, 3.1, 4.3, 5.5, 6.7])],
  [116.2, t => { relogioClose(t, t - 111.8, [0.7, 1.9, 3.1, 4.3, 5.5, 6.7], 1); }],
  [120.4, t => { const u = t - 120.4; corredor(t, 4.9 + u * 0.008, { u, T: [0.3, 1.5], a: Math.sin(u * 0.9) * 0.02 }); }],
  [128, t => { const u = t - 128; corredor(t, 5 + passo(u, 1.2) * 0.5, { u, T: [], quente: 0.6 }); }],
  // cena 6
  [134.4, t => { const u = t - 134.4; cozinha(t, { z: 1 + u * 0.012, x: -10 - u * 6, y: Math.sin(u * 2.4) * 7, u, T: [3.4], c: { x: u < 3 ? null : 0.5, bal: 1 } }); }],
  [140.6, t => { const u = t - 140.6; cozinha(t, { z: 1.32 + passo(u, 1.3) * 0.05, x: -330, y: -40 + Math.abs(Math.sin(u * 2.4)) * 10, c: { bal: 1 } }); }],
  [145.4, t => chaoColher(t, t - 145.4)],
  [149.6, t => pegaColher(t, t - 149.6)],
  [156, t => { const u = t - 156, k = clamp(u / 2.4, 0, 1); janelaCozClose(t, { x: lerp(-0.2, 0.42, (Math.floor(k * 4) + suave((k * 4 % 1) * 1.5)) / 4), passo: k < 1 ? Math.floor(k * 4) * 3.14 + suave((k * 4 % 1) * 1.5) * 3.14 : null, cab: entre(u, 4, 5.2), bal: 0.8, s: 1.02 }, { bomb: true, z: 1.03 + u * 0.01 }); }],
  [164.4, t => { const u = t - 164.4; pegaColher(t, 3 + u); }],
  [170.4, t => { const u = t - 170.4; janelaCozClose(t, { x: 0.42 + (u > 2 ? Math.floor((u - 2) / 0.6) * 0.24 : 0), passo: u > 2 ? Math.floor((u - 2) / 0.6) * 1.57 : null, cab: 0.6, bal: 0.9, s: 1.02 }, { bomb: true, z: 1.1 + u * 0.015, x: -80 }); }],
  // cena 7
  [175.8, t => mesaBomb(t, t - 175.8)],
  [181, t => { const u = t - 181, vir = entre(u, 3.1, 3.4); cozinha(t, { z: 1.28, x: -160 + vir * 760, y: -30 + vir * -130, r: vir * -0.03, frente: false, bomb: false, c: { bal: lerp(1, 0.15, entre(u, 3.4, 4.6)) } }); }],
  [187, t => { const u = t - 187; janelaCozClose(t, { bal: Math.max(0, 0.9 - u * 0.7), cobre: Math.min(1, (Math.floor(clamp((u - 1.8) / 1.6, 0, 1) * 4) / 4)) }, { z: 1.05 + u * 0.02 }); }],
  [193.4, t => janelaCozClose(t, { bal: 0, cabeca: 1 }, { z: 1.22, y: 40, mesa: false })],
  [193.8, t => { const u = t - 193.8; janelaCozClose(t, { bal: 0, cobre: 1, embaca: entre(u, 0.2, 1.2) * (0.8 + 0.2 * Math.sin(u * 2.4)) }, { z: 1.3 + u * 0.03, y: 30, mesa: false }); }],
  [197.8, null],
  [201.4, t => { const u = t - 201.4; janelaCozClose(t, { bal: 0, cobre: 1, embaca: 0.9 * (0.75 + 0.25 * Math.sin(u * 2.2)) }, { z: 1.12 - u * 0.01, preto: Math.max(1 - entre(u, 0, 1.2), entre(u, 7, 7.6)), frente() { C.z = 1; C.x = C.y = C.r = 0; const r = Math.sin(t * 5.2) * 12; plano(1, () => camada(() => mao(1300, 1110 + r, 3.0, -1.28, { pose: 'cobrindo', t, tremor: 1.3 }), { blur: 7, sombra: { dx: 0, dy: -20, b: 40, a: 0.5 } })); com(() => { g.globalCompositeOperation = 'multiply'; g.fillStyle = gv(700, 1080, '#ffffff', '#5a6a8c'); g.fillRect(0, 700, W, 380); }); } }); }],
  [209.2, null],
];
