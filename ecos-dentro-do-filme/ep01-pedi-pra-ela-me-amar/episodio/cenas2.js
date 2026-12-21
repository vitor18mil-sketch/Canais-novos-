// ATO 1C (quarto, padaria), ATO 2 (bar) e ATO 2B (calçada com o Rafa).

// mão do Caio desenhada num sistema próprio (para desenhar por cima do pulso)
function maoComPulso(x, y, s, rot, o, depois) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  P.maoCaio(ctx, 0, 0, 1, o);
  if (depois) depois();
  ctx.restore();
}
// a pulseira apertando: fio afundando na pele
function pulseiraApertando(k) {
  if (k <= 0) return;
  forma(() => { ctx.moveTo(-48, 74); ctx.quadraticCurveTo(0, 88 - 8 * k, 48, 74); }, null, 9 + 5 * k, COR.pulseira);
  for (const sx of [-1, 1]) forma(() => { ctx.moveTo(sx * 46, 60); ctx.quadraticCurveTo(sx * 40, 74, sx * 46, 90); }, null, 3, COR.peleCaioSombra);
  brilho(0, 80, 90, 'rgba(255,40,60,A)', 0.35 * k);
}

// =============== ATO 1C — quarto (noite) ===============
CENA.quarto = (t, k) => {
  const escuro = t >= M.apaga_luz && t < M.acende_luz;
  const aceso = t >= M.acende_luz;
  cam({}); naMao(t, escuro ? 1.6 : 0.7);
  if (!escuro && !aceso) {
    // deitado: o teto escuro, o celular acima do rosto iluminando
    ctx.fillStyle = '#0d1019'; ctx.fillRect(0, 0, W, H);
    brilho(960 + C.px, 420 + C.py, 900, 'rgba(90,120,190,A)', 0.28);
    forma(() => ctx.rect(-50 + C.px * 0.5, 40, 2100, 8), null, 4, '#1b2030');
    const ms = [['boa noite', 0.3], ['dorme bem', 1.4], ['você já dormiu?', 2.5], ['responde só pra eu saber', 3.6], ['eu sinto quando você demora', 4.9]];
    const msgs = ms.map(([txt, a]) => ({ de: 'ela', txt, t: M.msgs + a }));
    const dig = t > M.responde && t < M.responde + 1.0 ? 'boa noite'.slice(0, Math.floor((t - M.responde) / 0.9 * 9)) : '';
    if (t >= M.responde + 1.0) msgs.push({ de: 'eu', txt: 'boa noite', coracao: true, t: M.responde + 1.0 });
    let treme = 0; for (const [, a] of ms) { const d = t - M.msgs - a; if (d > 0 && d < 0.3) treme = 1; }
    P.maoCaio(ctx, 960 + C.px + treme * Math.sin(t * 90) * 6, 880 + C.py, 2.3, { pose: 'celular', lado: 1, rot: 0.06, t,
      tela: telaChat('Marina', msgs, t, { digitando: dig, status: 'online' }) });
    acabamento(t, { vinheta: 0.7 });
    return;
  }
  // luz apagada / acesa: o pulso dele levantado
  const ap = entre(t, M.aperta, M.aperta + 0.2) * (1 - entre(t, M.aperta + 1.0, M.aperta + 1.2));
  const sh = ap * 9;
  if (escuro) { ctx.fillStyle = '#05060b'; ctx.fillRect(0, 0, W, H); brilho(300, 160, 600, 'rgba(70,90,150,A)', 0.25); }
  else {
    ctx.fillStyle = gradV(0, H, ['#3a2c26', '#2a1f1c']); ctx.fillRect(0, 0, W, H);
    brilho(1600, 200, 900, 'rgba(255,190,120,A)', 0.4);
    forma(() => retR(1560, 120, 80, 110, 12), '#ffdca0', 4);
  }
  maoComPulso(980 + C.px + Math.sin(t * 70) * sh, 780 + C.py + Math.cos(t * 63) * sh, 2.2, -0.15, { pose: 'aberta', lado: 1, t, tremor: aceso ? 0.6 : 0 },
    () => pulseiraApertando(ap));
  if (escuro) { ctx.fillStyle = `rgba(3,4,10,${0.78 - ap * 0.25})`; ctx.fillRect(0, 0, W, H); }
  acabamento(t, { vinheta: 0.75 });
};

// =============== ATO 1C — padaria (manhã) ===============
function padariaBalcao(t) {
  prof(40, () => {
    ctx.fillStyle = gradV(-200, 900, ['#f0dcc0', '#d9bf9a']); ctx.fillRect(-1600, -600, W + 3200, 1800);
    for (let r = 0; r < 3; r++) { // prateleiras de pão
      forma(() => ctx.rect(-200, 200 + r * 150, 2300, 16), '#8a6440', 4);
      for (let i = 0; i < 16; i++) forma(() => elipse(-140 + i * 150, 182 + r * 150, 52, 26), ['#c98b4a', '#d9a45a', '#b8783a'][(i + r) % 3], 4);
    }
    forma(() => retR(700, -60, 520, 200, 10), '#2e3a34', 6);       // quadro de giz
    texto(ctx, 'CAFÉ  ·  PÃO NA CHAPA  ·  SUCO', 960, 40, 30, '#efe9dc', 700);
    forma(() => retR(1500, 520, 260, 300, 18), '#9aa3a8', 6);      // máquina de café
    forma(() => retR(1540, 560, 180, 90, 10), '#3a4248', 4);
  }, 7);
  prof(12, () => {
    const s = 0.82;
    pessoa(960, 420, s, { cabelo: 'longo', corCabelo: '#7a4a2a', pele: '#e0b896', roupa: '#f2efe6', avental: '#3f6f5e',
      humor: 'sorrindo', fala: bocaDe('atendente', t), inclinacao: Math.sin(t * 1.2) * 0.02 });
    forma(() => ctx.rect(-400, 690, 2700, 40), '#6a4a34', 6);           // vitrine
    ctx.fillStyle = 'rgba(200,230,240,0.22)'; ctx.fillRect(-400, 730, 2700, 400);
    for (let i = 0; i < 12; i++) forma(() => elipse(-200 + i * 210, 830, 60, 30), ['#d9a45a', '#e7c27a', '#c98b4a'][i % 3], 4);
    forma(() => ctx.rect(-400, 730, 2700, 400), null, 6);
  });
}
function padariaPorta(t, perto) {
  prof(40, () => {
    ctx.fillStyle = gradV(-200, 1200, ['#f0dcc0', '#d9bf9a']); ctx.fillRect(-1600, -600, W + 3200, 2000);
    ctx.fillStyle = gradV(80, 1000, ['#fff6de', '#f7e2b0']); ctx.fillRect(560, 80, 800, 1000);   // porta de vidro com a rua clara
    forma(() => ctx.rect(560, 80, 800, 1000), null, 10, '#5a4030');
    forma(() => { ctx.moveTo(960, 80); ctx.lineTo(960, 1080); }, null, 8, '#5a4030');
    ctx.fillStyle = '#b8c4b0'; for (let i = 0; i < 4; i++) ctx.fillRect(600 + i * 190, 600, 120, 300);
  }, 6);
  const m = { t, modo: 'normal', piscada: 0, olhar: { x: 0, y: 0 } };
  const esc = t >= M.escorrega + 0.2 && t < M.escorrega + 0.7;
  if (esc) m.modo = 'obediencia';
  if (!perto) prof(10, () => {
    marinaCorpo(960, 1010, 0.6, m);
    for (const sx of [-1, 1]) { // dois cafés
      const x = 960 + sx * 132 * 0.6, y = 1010 - 545 * 0.6;
      forma(() => { ctx.moveTo(x - 22, y - 50); ctx.lineTo(x + 22, y - 50); ctx.lineTo(x + 16, y + 14); ctx.lineTo(x - 16, y + 14); ctx.closePath(); }, '#efe6d4', 4);
      forma(() => retR(x - 25, y - 60, 50, 14, 4), '#6a4a34', 4);
    }
  });
  else prof(10, () => marina(960, 430, 1.55, m));
}
CENA.padaria = (t, k) => {
  const g = giro(t, M.vira_porta, -1);
  const porta = t >= M.vira_porta;
  const perto = t >= tf('n22') - 0.15;
  if (!porta) {
    cam({ fx: 960, fy: 460, zf: 12, z: 2 + k * 0.04 }); naMao(t, 0.6);
    C.px += g.off;
    padariaBalcao(t);
    P.maoCaio(ctx, 560 + C.px, 1060 + C.py, 1.5, { pose: 'aberta', lado: 1, rot: -1.25, t });
  } else {
    const push = perto ? entre(t, M.escorrega, M.escorrega + 0.6) * 1.2 + (t - tf('n22')) * 0.08 : (t - M.vira_porta) * 0.05;
    cam({ fx: 960, fy: perto ? 380 : 450, zf: 10, z: (perto ? 3 : 2) + push }); naMao(t, perto ? 1 : 0.7);
    C.px += g.off;
    padariaPorta(t, perto);
  }
  borraoMovimento(Math.min(420, g.vel / FPS));
  acabamento(t, { tinta: 'rgba(255,210,150,0.05)', vinheta: perto ? 0.6 : 0.45 });
};

// =============== ATO 2 — bar ===============
function barFundo(t) {
  prof(60, () => {
    ctx.fillStyle = gradV(-300, 1200, ['#2a1a1e', '#3a2426', '#2a1a1c']); ctx.fillRect(-1600, -700, W + 3200, 2200);
    for (let r = 0; r < 3; r++) {
      forma(() => ctx.rect(-300, 140 + r * 130, 2500, 12), '#5a3a2a', 3);
      for (let i = 0; i < 34; i++) {
        const c = ['#8a5a2a', '#3f6f4a', '#2f4a6a', '#a8843a', '#5a3a5a'][(i * 3 + r) % 5], h = 70 + ruido(i + r * 9) * 40;
        forma(() => retR(-280 + i * 72, 140 + r * 130 - h, 36, h, [12, 12, 3, 3]), c, 3);
        ctx.fillStyle = 'rgba(255,220,170,0.25)'; ctx.fillRect(-272 + i * 72, 140 + r * 130 - h + 10, 6, h - 20);
      }
    }
    ctx.font = `800 80px ${FONTE}`; ctx.textAlign = 'center';
    ctx.shadowColor = '#5fd1e0'; ctx.shadowBlur = 30; ctx.fillStyle = '#bff4ff'; ctx.fillText('bar do Zé', 1500, 560); ctx.shadowBlur = 0;
    for (let i = 0; i < 6; i++) { brilho(-100 + i * 420, 40, 260, 'rgba(255,180,100,A)', 0.45); forma(() => elipse(-100 + i * 420, 30, 40, 26), '#ffcf8a', 4); }
  }, 9);
  prof(18, () => {
    for (let i = 0; i < 7; i++) {
      const x = -300 + i * 380 + (i > 2 ? 400 : 0);
      if (Math.abs(x - 960) < 300) continue;
      silhueta(x, 860, 0.9, '#21141a', Math.sin(t * 1.5 + i) * 4);
      forma(() => retR(x - 120, 780, 240, 30, 6), '#4a2e22', 0);
    }
  });
}
function barMesa() {
  forma(() => { ctx.moveTo(240, 700); ctx.lineTo(1680, 700); ctx.lineTo(2400, 1500); ctx.lineTo(-480, 1500); ctx.closePath(); }, '#6a4128', 6);
  forma(() => { ctx.moveTo(240, 700); ctx.lineTo(1680, 700); }, null, 6, '#8a5a38');
  // copo dela
  forma(() => { ctx.moveTo(1180, 600); ctx.lineTo(1250, 600); ctx.lineTo(1240, 730); ctx.lineTo(1190, 730); ctx.closePath(); }, 'rgba(230,200,150,0.55)', 4);
}
CENA.bar = (t, k) => {
  if (t >= M.pulsos) { // close nos pulsos
    const e = entre(t, M.pulso_dela, M.pulso_dela + 0.9);
    cam({ z: (t - M.pulsos) * 0.08 }); naMao(t, 1.2);
    camada(12, () => { ctx.fillStyle = '#6a4128'; ctx.fillRect(0, 0, W, H); brilho(960, 300, 900, 'rgba(255,180,100,A)', 0.25); });
    comZoom(960, 540, 1 + (t - M.pulsos) * 0.03, () => {
      P.maoCaio(ctx, 660, 720, 2.3, { pose: 'aberta', lado: 1, rot: -1.35, t, tremor: 0.4 });
      if (e > 0) maoMarina(lerp(2300, 1330, e), lerp(420, 560, e), 2.3, 1.75, { pose: 'aberta', fio: true });
    });
    acabamento(t, { vinheta: 0.7 });
    return;
  }
  const garcom = t - M.garcom;
  const perto = garcom > 0.45;
  cam({ fx: 960, fy: 420, zf: 10, z: k * 0.03 + (perto ? 2.2 + (t - M.garcom) * 0.05 : 0) + entre(t, tf('13') - 0.5, tfim('13')) * 0.6 });
  naMao(t, 0.8);
  barFundo(t);
  const obed = t >= tPalavra('09', 'senti');
  const m = { t, modo: obed ? 'obediencia' : 'normal', piscada: obed ? 0 : piscaAuto(t, 1), olhar: { x: falando('14', t) ? 0.8 : 0, y: 0 } };
  // a mão dela vindo pegar o celular
  const pc = t - M.pega_celular;
  prof(10, () => { marina(960, 400, 0.95, m); barMesa(); if (pc > 1.0) aparelho(1330, 760, 0.45, 0.5, null, '#0d0f14'); });
  // o garçom passa perto da câmera (corte escondido) e depois fica ao lado
  if (garcom > -0.2 && garcom < 0.7) camada(18, () => silhueta(lerp(-600, 2600, (garcom + 0.2) / 0.9), 1700, 4, '#140c10'));
  if (falando('14', t) || (t > tf('14') - 0.6 && t < tfim('14') + 0.4)) prof(4.2, () => pessoa(1420, 330, 1.2, { roupa: '#1e1a1e', avental: '#2a2a2e', humor: 'serio', pele: '#b07a58' }), 10);
  // celular do Caio
  if (t < M.atende) {
    const vib = t > M.vibra_rafa ? Math.sin(t * 80) * 5 : 0;
    aparelho(620 + vib, 960, 1.0, -1.3, t > M.vibra_rafa ? telaChamadaEntrando('Rafa', t) : null, t > M.vibra_rafa ? null : '#0d0f14');
    P.maoCaio(ctx, 1260, 1110, 1.4, { pose: 'aberta', lado: 1, rot: -1.0, t });
  } else if (pc < 0) {
    const seg = Math.floor(t - M.atende);
    P.maoCaio(ctx, 640, 1010, 1.75, { pose: 'celular', lado: 1, rot: 0.12, t, tela: telaChamada('Rafa', `00:0${seg}`) });
  } else if (pc < 1.2) {
    const a = clamp(pc / 0.45, 0, 1), b = clamp((pc - 0.45) / 0.75, 0, 1);
    const x = lerp(620, 1250, b), y = lerp(700, 640, b);
    P.maoCaio(ctx, 640, 1010 + b * 300, 1.75, { pose: 'aberta', lado: 1, rot: 0.12, t, tremor: 0.5 });
    if (a >= 1) aparelho(x, y + 40, lerp(1.6, 0.6, b), lerp(0.1, 0.5, b), telaChamada('Rafa', 'chamada encerrada', '#2a1c22'));
    maoMarina(lerp(980, x + 40, a), lerp(-200, y - 60, a), lerp(1.8, 0.9, b), 2.9);
  } else P.maoCaio(ctx, 1260, 1110, 1.4, { pose: 'aberta', lado: 1, rot: -1.0, t, tremor: 0.3 });
  prof(3.4, () => { forma(() => retR(100, 380, 120, 520, [40, 40, 10, 10]), '#2f4a3a', 6); forma(() => retR(130, 250, 60, 160, 10), '#2f4a3a', 5); }, 14);
  acabamento(t, { tinta: 'rgba(255,150,80,0.05)', vinheta: 0.62 });
};

// =============== ATO 2B — calçada, o Rafa ao vivo ===============
function ruaNoite(t, desloc = 0) {
  prof(70, () => {
    ctx.fillStyle = gradV(-400, 700, ['#0b0a16', '#1c1830', '#2a2240']); ctx.fillRect(-2000, -800, W + 4000, 1600);
    for (let i = 0; i < 22; i++) {
      const x = -1600 + i * 240 + desloc * 0.3, h = 260 + ruido(i + 21) * 300;
      ctx.fillStyle = '#17131f'; ctx.fillRect(x, 640 - h, 220, h + 200);
      for (let j = 0; j < 6; j++) for (let q = 0; q < 3; q++) if (ruido(i * 11 + j * 5 + q) > 0.62) { ctx.fillStyle = 'rgba(255,200,120,0.5)'; ctx.fillRect(x + 22 + q * 66, 660 - h + j * 48, 34, 24); }
    }
    ctx.fillStyle = '#1b1a22'; ctx.fillRect(-2000, 640, W + 4000, 1400);
  }, 10);
}
function rafaCorpo(x, y, s, o = {}) {
  const yc = y - 1150 * s;
  tronco(x, yc + 300 * s, y - 540 * s, s, '#2f8a86');
  pernas(x, y - 560 * s, y, s, '#2e3a4a', '#e8e2d8');
  P.rafa(ctx, x, yc, s, { humor: o.humor || 'serio' });
  const b = bocaDe('rafa', o.t || 0);
  if (b > 0.05) forma(() => elipse(x, yc + 62 * s, 14 * s, (4 + 14 * b) * s), '#4a1020', 4 * s);
  if (o.braco) { // braços cruzados
    forma(() => retR(x - 128 * s, yc + 270 * s, 256 * s, 60 * s, 30 * s), '#2f8a86', 6 * s);
    forma(() => elipse(x - 100 * s, yc + 290 * s, 28 * s, 24 * s), '#8d5a3b', 5 * s);
    forma(() => elipse(x + 100 * s, yc + 306 * s, 28 * s, 24 * s), '#8d5a3b', 5 * s);
  }
}
CENA.calcada = (t, k) => {
  // qual plano: 'rafa' | 'ela' | 'rafaPerto' | 'elaColada'
  let plano = 'rafa';
  if (falando('n25', t) || (t >= M.arregala && t < tf('n28') - 0.2)) plano = 'ela';
  if (t >= tf('n28') - 0.2 && t < tf('n30') - 0.2) plano = 'rafaPerto';
  if (t >= tf('n30') - 0.2 && t < M.recua) plano = 'elaColada';
  if (t >= M.rafa_sai + 1.6) plano = 'ela';
  const obed = t >= M.arregala;
  const m = { t, modo: obed ? 'obediencia' : 'normal', piscada: 0, olhar: { x: 0, y: 0 } };
  naMao(t, 1);
  if (plano === 'rafa' || plano === 'rafaPerto') {
    cam({ fx: 1000, fy: 420, zf: 10, z: plano === 'rafaPerto' ? 3.2 + (t - tf('n28')) * 0.05 : 0.5 + k * 0.02 }); naMao(t, 1);
    ruaNoite(t);
    prof(14, () => { // fachada do bar
      forma(() => ctx.rect(560, 160, 900, 720), '#2c1e22', 6);
      ctx.fillStyle = 'rgba(255,190,110,0.55)'; ctx.fillRect(620, 300, 340, 360); ctx.fillRect(1060, 300, 340, 360);
      ctx.font = `800 70px ${FONTE}`; ctx.textAlign = 'center'; ctx.shadowColor = '#5fd1e0'; ctx.shadowBlur = 26; ctx.fillStyle = '#bff4ff';
      ctx.fillText('bar do Zé', 1010, 240); ctx.shadowBlur = 0;
      brilho(1010, 600, 700, 'rgba(255,170,90,A)', 0.25);
    });
    let rx = 1000, rs = 0.6, humor = 'serio';
    if (t >= M.recua) { rs = 0.54; humor = 'assustado'; }
    if (t >= M.rafa_sai) { const e = entre(t, M.rafa_sai, M.rafa_sai + 1.6); rx = lerp(1000, 1900, e); rs = lerp(0.54, 0.4, e); }
    prof(10, () => rafaCorpo(rx, 1010, rs, { t, humor, braco: t < M.recua }));
    // ela ao lado da câmera, perto demais (borda esquerda)
    if (plano === 'rafa') prof(2.6, () => marina(240, 560, 1.2, Object.assign({}, m, { virada: 0.55, olhar: { x: 1, y: 0 } })), 5);
  } else {
    const colada = plano === 'elaColada';
    cam({ fx: 960, fy: 400, zf: 10, z: colada ? 3.0 : 2 + (t - (M.arregala > t ? tf('n25') : M.arregala)) * 0.06 });
    naMao(t, colada ? 1.6 : 1);
    ruaNoite(t);
    prof(10, () => marina(colada ? 900 : 960, colada ? 520 : 560, colada ? 1.5 : 1.4, Object.assign({}, m, { luzDeBaixo: colada ? 1 : undefined })));
  }
  acabamento(t, { vinheta: 0.66, tinta: 'rgba(40,60,120,0.08)' });
};
