// ATO 3 — cenas 8 a 11
const PS = (u, a, b, n, x0, x1) => { const k = clamp((u - a) / (b - a), 0, 1) * n, i = Math.floor(k), f = k - i; return { x: lerp(x0, x1, (i + suave(f * 1.5)) / n), passo: k < n && k > 0 ? i * 3.14 + suave(f * 1.5) * 3.14 : null }; };
const LINHA3 = [
  [211.8, t => { const u = t - 211.8; sala(t, { z: 1.0 + passo(u, 0.8) * 0.022, x: Math.sin(u * 3.9) * 16, y: -Math.abs(Math.sin(u * 3.9)) * 16, preto: 1 - entre(u, 0, 0.5), c: { cobre: 0.9 } }); }],
  [217, t => tvClose(t, t - 217)],
  [221.6, t => { const u = t - 221.6; janelaCozClose(t, { bal: 0, cobre: 1, trinca: u < 1.4 ? 0 : u < 2.6 ? 0.55 : 1 }, { z: 0.92 + u * 0.012 + (u > 1.4 ? Math.exp(-(u - 1.4) * 7) * 0.03 : 0) + (u > 2.6 ? Math.exp(-(u - 2.6) * 7) * 0.03 : 0), mesa: true }); }],
  [226, t => { const u = t - 226; sala(t, { z: 1.25 + passo(u, 0.7) * 0.05, x: 160, y: -60 - Math.abs(Math.sin(u * 4.4)) * 16 + entre(u, 3, 4.4) * -120, frente: false, c: { cobre: 1 } }); }],
  [230.6, t => { const u = t - 230.6; atrasSofa(t, u, { som: { ...PS(u, 1, 5.6, 5, -500, 1090), cab: 0.1 } }); }],
  [237.6, t => ombro(t, t - 237.6)],
  [242.4, t => { const u = t - 242.4; atrasSofa(t, u, { som: { x: 1090, cab: entre(u, 1, 2.4), frente: entre(u, 4, 4.4), tomba: 0.7 }, po: 0.2, aperta: 1 }); }],
  [248.6, t => { const u = t - 248.6; atrasSofa(t, u, { som: { ...PS(u, 0.6, 4, 4, 1090, 2500), cab: 0.5 }, aperta: 0.5 }); }],
  [253, t => bolso(t, t - 253)],
  [256.6, t => celular(t, t - 256.6, { apaga: 13.4 })],
  [271.2, t => { const u = t - 271.2; quintal(t, { z: 1.0 + u * 0.01, janela: janelaMoldura, frente: false, preto: 1 - entre(u, 0, 0.6), y: -10 }); }],
  [277.2, t => { const u = t - 277.2; quintal(t, { z: 1.9 + u * 0.03, x: -640, y: 40, janela: null }); }],
  [283, t => { const u = t - 283; quintal(t, { z: 1.85 + u * 0.03, x: 640, y: 10, janela: null }); }],
  [288.2, t => { const u = t - 288.2; quintal(t, { z: 1.0 - u * 0.004, janela() { janelaMoldura(); const k = entre(u, 0.6, 2.2); camada(() => mao(1330 - k * 60, lerp(1300, 900, k), 1.9, -0.35, { pose: misturaPose('aberta', 'relaxada', 0.2 + 0.2 * Math.sin(u)), t, tremor: 0.9 }), { sombra: { dx: 14, dy: 20, b: 14, a: 0.5 } }); com(() => { g.globalCompositeOperation = 'multiply'; }); }, frente: false, preto: entre(u, 5.3, 5.8) }); }],
  // cena 10
  [294.2, t => rasteja(t, t - 294.2, { preto: 1 - entre(t, 294.2, 294.8) })],
  [301.4, t => tiraFolha(t, t - 301.4)],
  [308.8, t => cercaBalao(t, t - 308.8)],
  [314.8, t => rasteja(t, 7 + t - 314.8)],
  [318.4, t => { const u = t - 318.4; celeiro(t, u, { z: 1.0 + u * 0.018, x: -u * 8, preto: 1 - entre(u, 0, 0.5) }); }],
  [324.4, t => { const u = t - 324.4; celeiro(t, u, { z: 1.7 + u * 0.02, x: lerp(500, -480, entre(u, 0, 4.4)), y: 200 }); }],
  [329, t => pegaSino(t, t - 329)],
  [337.6, t => sinoPeito(t, t - 337.6)],
  // cena 11
  [346, t => { const u = t - 346; moinhoPerto(t, u, { z: 1.0 + u * 0.012, y: lerp(-90, 40, entre(u, 0, 4)), preto: 1 - entre(u, 0, 0.5) }); }],
  [352, t => alavanca(t, t - 352, { maos: false })],
  [355.6, t => prendeSino(t, t - 355.6)],
  [361.8, t => { const u = t - 361.8; quintal(t, { z: 1.35 + u * 0.02, x: -140, y: 40, casa: 1080, cs: 1.0, moinho: false, celeiro: false, bx: 560, trilha: false, ela: { ...PS(u, 1.2, 6, 5, 250, 700), s: 0.72, cab: 0.3 } }); }],
  [368.4, t => { const u = t - 368.4; moinhoPerto(t, u, { z: 1.5, x: lerp(-260, -420, entre(u, 0, 5)), y: 130, sino: 1 }); }],
  [373.6, t => { const u = t - 373.6; quintal(t, { z: 2.1 + u * 0.03, x: -60, y: -60, casa: 1080, cs: 1.0, moinho: false, celeiro: false, bx: 560, trilha: false, ela: { ...PS(u, 0.6, 4, 3, 640, 860), s: 0.72, cab: lerp(0.3, 0, entre(u, 3, 4)) } }); }],
];
