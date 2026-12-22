// ATO 3 (rua, metrô, escada), ATO 3B (feira à noite), ATO 4 (elevador), ATO 5 (corredor, congelamento, cartela).

// =============== ATO 3 — rua (andando rápido, mensagens chegando) ===============
CENA.rua = (t, k, cena) => {
  cam({ fx: 960, fy: 520, zf: 8, z: k * 1.3, foco: 0.6 }); andando(t, 1.3, 2.4);
  ruaNoite(t, -k * 120);
  prof(30, () => { ctx.fillStyle = '#24222c'; ctx.fillRect(-3000, 700, W + 6000, 2000); });
  for (let i = 0; i < 9; i++) {
    const z = 2.5 + i * 2.6;
    for (const lx of [260, 1660]) prof(z, () => {
      forma(() => ctx.rect(lx - 8, 260, 16, 760), '#2a2a34', 4);
      forma(() => retR(lx - 40 + (lx < 960 ? 40 : -40), 240, 80, 26, 8), '#3a3a44', 4);
      brilho(lx + (lx < 960 ? 40 : -40), 270, 220, 'rgba(255,200,120,A)', 0.55);
      ctx.fillStyle = 'rgba(255,200,120,0.12)'; ctx.beginPath(); elipse(lx, 1010, 160, 26); ctx.fill();
      if (i % 2) K.arvore(lx + (lx < 960 ? -160 : 160), 1010, 1.1, { sem: i * 3 + lx, cor: '#2f4a36', t });
      else K.carro(lx + (lx < 960 ? -260 : 260), 1040, 0.8, ['#3a4a6a', '#6a3a3a', '#3a5a4a', '#5a5a5a'][i % 4]);
      K.lixeira(lx + (lx < 960 ? 60 : -60), 1010, 0.7, '#2f4a3f');
    }, 8);
  }
  const msgs = [['onde você tá', 0.4], ['responde', 1.7], ['eu sinto quando você demora', 3.2]].map(([txt, a]) => ({ de: 'ela', txt, t: cena.ini + a }));
  let treme = 0; for (const m of msgs) { const d = t - m.t; if (d > 0 && d < 0.3) treme = 1; }
  P.maoCaio(ctx, 1450 + treme * Math.sin(t * 90) * 6, 1040 + C.py * 0.6, 1.7, { pose: 'celular', lado: 1, rot: -0.12, t, tela: telaChat('Marina', msgs, t, { status: 'online' }) });
  acabamento(t, { vinheta: 0.68, tinta: 'rgba(40,60,120,0.08)' });
};

// =============== ATO 3 — metrô ===============
function vagao(t, o = {}) {
  // perspectiva de um ponto do vagão (vista pelo corredor)
  const vx = 960, vy = 480;
  ctx.fillStyle = '#c8cfc8'; ctx.fillRect(-400, -400, W + 800, H + 800);
  forma(() => { ctx.moveTo(-400, 1300); ctx.lineTo(vx - 150, vy + 90); ctx.lineTo(vx + 150, vy + 90); ctx.lineTo(W + 400, 1300); ctx.closePath(); }, '#5a6066', 0);
  forma(() => { ctx.moveTo(-400, -300); ctx.lineTo(vx - 150, vy - 110); ctx.lineTo(vx + 150, vy - 110); ctx.lineTo(W + 400, -300); ctx.closePath(); }, '#e6ebe6', 0);
  for (const sx of [-1, 1]) for (let i = 0; i < 6; i++) { // janelas
    const a = i / 6, b = (i + 0.6) / 6, x = d => vx + sx * lerp(1300, 150, d), yt = d => lerp(-60, vy - 70, d), yb = d => lerp(560, vy + 20, d);
    forma(() => { ctx.moveTo(x(a), yt(a)); ctx.lineTo(x(b), yt(b)); ctx.lineTo(x(b), yb(b)); ctx.lineTo(x(a), yb(a)); ctx.closePath(); }, '#0d1018', 4, '#8a9094');
    const f = (t * 3 + i * 0.37) % 1;
    ctx.fillStyle = 'rgba(255,220,150,0.5)'; ctx.fillRect(lerp(x(a), x(b), f) - 3, lerp(yt(a), yt(b), f) + 40, 6, 40);
  }
  for (const sx of [-1, 1]) { // bancos
    forma(() => { ctx.moveTo(vx + sx * 1300, 640); ctx.lineTo(vx + sx * 150, vy + 40); ctx.lineTo(vx + sx * 150, vy + 80); ctx.lineTo(vx + sx * 1300, 900); ctx.closePath(); }, '#3f5f8a', 5);
  }
  for (let i = 0; i < 5; i++) { const d = i / 5, x = vx + lerp(500, 60, d); forma(() => { ctx.moveTo(x, lerp(-200, vy - 110, d)); ctx.lineTo(x, lerp(1300, vy + 90, d)); }, null, lerp(18, 4, d), '#b8c0c4'); }
  for (const sx of [-1, 1]) for (let i = 0; i < 6; i++) { // anúncios acima das janelas
    const a = i / 6 + 0.02, b = (i + 0.55) / 6, x = d => vx + sx * lerp(1300, 150, d), y1 = d => lerp(-200, vy - 104, d), y2 = d => lerp(-90, vy - 76, d);
    forma(() => { ctx.moveTo(x(a), y1(a)); ctx.lineTo(x(b), y1(b)); ctx.lineTo(x(b), y2(b)); ctx.lineTo(x(a), y2(a)); ctx.closePath(); }, ['#d9a93a', '#3f6f8e', '#e8dcc0', '#5a8a6a'][(i + (sx > 0 ? 1 : 0)) % 4], 3);
  }
  for (const sx of [-1, 1]) for (let i = 0; i < 7; i++) { // alças balançando
    const d = i / 7, x = vx + sx * lerp(420, 60, d), y = lerp(-160, vy - 108, d), l = lerp(150, 14, d), bal = Math.sin(t * 2 + i) * 0.08;
    ctx.save(); ctx.translate(x, y); ctx.rotate(bal);
    forma(() => { ctx.moveTo(0, 0); ctx.lineTo(0, l); }, null, lerp(6, 1.5, d), '#8a9094');
    forma(() => elipse(0, l + lerp(24, 3, d), lerp(22, 3, d), lerp(26, 3, d)), null, lerp(8, 1.5, d), '#e8e8e0');
    ctx.restore();
  }
  forma(() => retR(vx - 120, vy - 100, 240, 60, 6), '#f4f0e6', 3); for (let i = 0; i < 8; i++) forma(() => elipse(vx - 100 + i * 28, vy - 70, 5, 5), i === 3 ? '#e0b84a' : '#3f7d6a', 2);
  forma(() => { ctx.moveTo(vx - 600, -300); ctx.lineTo(vx - 60, vy - 105); ctx.moveTo(vx + 600, -300); ctx.lineTo(vx + 60, vy - 105); }, null, 22, 'rgba(255,255,240,0.9)');
  if (o.pessoas) {
    const ps = [[420, 760, 0.62, { cabelo: 'curto', roupa: '#6a5a3a', pele: '#c99572' }], [1500, 760, 0.6, { cabelo: 'longo', corCabelo: '#3a2a1a', roupa: '#4a6a5a', pele: '#e2b28e' }],
      [680, 640, 0.42, { cabelo: 'bone', roupa: '#3a3a5a', pele: '#8d5a3b' }], [1260, 640, 0.42, { cabelo: 'coque', corCabelo: '#b8b0a8', roupa: '#7a4a6a', pele: '#d9a882' }]];
    for (const [x, y, s, oo] of ps) pessoa(x, y, s, Object.assign({ humor: o.olhando ? 'assustado' : 'serio', virada: o.olhando ? 0 : (x < vx ? 1 : -1) }, oo));
  }
}
CENA.metro = (t, k, cena) => {
  const tremTrem = Math.sin(t * 23) * 2 + Math.sin(t * 7.1) * 2;
  if (t < M.senta) { // portas fechando
    cam({}); naMao(t, 1);
    ctx.fillStyle = gradV(0, H, ['#9aa0a0', '#6a7070']); ctx.fillRect(0, 0, W, H);
    K.textura(0, 0, W, H, 'metal', '#9aa0a0', 3);
    ctx.save(); ctx.beginPath(); ctx.rect(420, 80, 1080, 1000); ctx.clip();
    K.parede(420, 80, 1080, 700, { tipo: 'azulejo', cor: '#e8e4d0', sem: 3 }); K.chao(420, 780, 1080, 300, { tipo: 'piso', cor: '#8a8a80' });
    ctx.fillStyle = '#e8c040'; ctx.fillRect(420, 790, 1080, 20);
    forma(() => retR(700, 160, 520, 90, 8), '#2a4a6a', 4); texto(ctx, 'ESTAÇÃO SÉ', 960, 205, 50, '#f4f0e6', 900);
    K.cartaz(480, 300, 180, 260, 13, { titulo: 'FESTA', fundo: '#d9a93a' }); K.cartaz(1260, 300, 180, 260, 15, { titulo: 'CURSO', fundo: '#3f6f8e' });
    for (let i = 0; i < 4; i++) K.figurante(560 + i * 260, 1080, 0.42, 120 + i, { t, pose: ['celular', 'solta', 'bolso', 'cruzados'][i] });
    ctx.restore();
    const e = entre(t, cena.ini + 0.15, cena.ini + 0.95);
    for (const sx of [-1, 1]) forma(() => ctx.rect(sx < 0 ? lerp(-140, 420, e) : lerp(1500, 960, e), 60, 540, 1040), '#b8c0c4', 8);
    forma(() => ctx.rect(400, 60, 1120, 1040), null, 14, '#5a6066');
    acabamento(t, { vinheta: 0.6 });
    return;
  }
  const g = giro(t, M.vira_lado, 1);
  const ladoDela = t >= M.vira_lado;
  const olhando = t >= M.vagao_olha && t < tf('19') - 0.1;
  cam({}); naMao(t, 1); C.py += tremTrem;
  if (falando('18', t)) { C.px += Math.sin(t * 60) * 10; C.py += Math.cos(t * 50) * 8; }
  if (olhando) {
    comZoom(960, 480, 1.05, () => vagao(t, { pessoas: true, olhando: true }));
  } else if (!ladoDela) {
    // sentado: a janela da frente, preta, com o reflexo
    C.px += g.off;
    ctx.fillStyle = '#c8cfc8'; ctx.fillRect(0, 0, W, H);
    forma(() => retR(160 + C.px, 120 + C.py, 1600, 520, 30), '#0b0e15', 10, '#8a9094');
    ctx.save(); ctx.beginPath(); ctx.roundRect(160 + C.px, 120 + C.py, 1600, 520, 30); ctx.clip();
    for (let i = 0; i < 6; i++) { const f = (t * 1.6 + i * 0.27) % 1; ctx.fillStyle = 'rgba(255,220,150,0.45)'; ctx.fillRect(lerp(1900, 0, f) + C.px, 160 + i * 70, 90, 6); }
    ctx.globalAlpha = 0.22; silhueta(860 + C.px, 820 + C.py, 1.6, '#9aa8c0');
    if (t >= M.reflexo) {
      ctx.globalAlpha = 0.38 * entre(t, M.reflexo, M.reflexo + 0.25);
      ctx.filter = 'grayscale(0.6) brightness(1.2)';
      marina(1150 + C.px, 330 + C.py, 0.9, { t, modo: 'obediencia', virada: -0.3 });
      ctx.filter = 'none';
    }
    ctx.restore();
    forma(() => { ctx.moveTo(0, 700); ctx.lineTo(W, 700); ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath(); }, '#3f5f8a', 6);
    for (const x of [140, 1780]) forma(() => ctx.rect(x - 12 + C.px, -50, 24, 1200), '#b8c0c4', 5);
    for (let i = 0; i < 9; i++) { ctx.fillStyle = 'rgba(30,40,60,0.25)'; ctx.fillRect(i * 220 + 40 + C.px, 740, 120, 20); ctx.fillRect(i * 220 + 40 + C.px, 820, 120, 20); }
    forma(() => retR(260 + C.px, 40 + C.py, 1400, 60, 6), '#f4f0e6', 3); for (let i = 0; i < 12; i++) forma(() => elipse(320 + i * 115 + C.px, 70 + C.py, 9, 9), i === 5 ? '#e0b84a' : '#3f7d6a', 2);
    forma(() => { ctx.moveTo(320 + C.px, 70 + C.py); ctx.lineTo(1585 + C.px, 70 + C.py); }, null, 4, '#3f7d6a');
  } else {
    // ela, colada nele
    const perto = t >= tf('19') - 0.1;
    C.px += g.off;
    camada(10, () => comZoom(960, 480, 1.4, () => vagao(t)));
    marina(1000 + C.px, (perto ? 580 : 560) + C.py, perto ? 1.85 : 1.5, { t, modo: 'obediencia', virada: -0.35, olhar: { x: -0.2, y: 0 } });
  }
  borraoMovimento(Math.min(420, g.vel / FPS));
  acabamento(t, { vinheta: 0.6, tinta: 'rgba(120,160,140,0.06)' });
};

// =============== ATO 3 — escada (correndo, ligação com o Rafa, a localização dela) ===============
function escadaria(t, andar, piscaLuz) {
  const vx = 960, vy = 300;
  ctx.fillStyle = '#6f7a6a'; ctx.fillRect(-300, -300, W + 600, H + 600);
  forma(() => { ctx.moveTo(-300, -300); ctx.lineTo(vx - 260, vy - 200); ctx.lineTo(vx - 260, vy + 160); ctx.lineTo(-300, 1400); ctx.closePath(); }, '#5d6858', 0);
  forma(() => { ctx.moveTo(W + 300, -300); ctx.lineTo(vx + 260, vy - 200); ctx.lineTo(vx + 260, vy + 160); ctx.lineTo(W + 300, 1400); ctx.closePath(); }, '#66715f', 0);
  for (let i = 0; i < 12; i++) { // degraus subindo
    const d = i / 12, d2 = (i + 1) / 12;
    const wl = lerp(1100, 260, d), y = lerp(1180, vy + 160, d), y2 = lerp(1180, vy + 160, d2);
    forma(() => ctx.rect(vx - wl, y2, wl * 2, (y - y2) * 0.45), '#8a8f86', 3, '#3a3f38');
    forma(() => ctx.rect(vx - wl, y2 + (y - y2) * 0.45, wl * 2, (y - y2) * 0.55), '#5a5f58', 3, '#3a3f38');
  }
  ctx.save(); ctx.beginPath(); ctx.moveTo(-300, -300); ctx.lineTo(vx - 260, vy - 200); ctx.lineTo(vx - 260, vy + 160); ctx.lineTo(-300, 1400); ctx.closePath(); ctx.clip();
  K.textura(-300, -300, vx, 1700, 'reboco', '#5d6858', 21); ctx.fillStyle = '#3f4a3c'; ctx.beginPath(); ctx.moveTo(-300, 700); ctx.lineTo(vx - 260, vy + 60); ctx.lineTo(vx - 260, vy + 160); ctx.lineTo(-300, 1400); ctx.fill();
  ctx.restore();
  ctx.save(); ctx.beginPath(); ctx.moveTo(W + 300, -300); ctx.lineTo(vx + 260, vy - 200); ctx.lineTo(vx + 260, vy + 160); ctx.lineTo(W + 300, 1400); ctx.closePath(); ctx.clip();
  K.textura(vx, -300, vx + 300, 1700, 'reboco', '#66715f', 23); ctx.fillStyle = '#46523f'; ctx.beginPath(); ctx.moveTo(W + 300, 700); ctx.lineTo(vx + 260, vy + 60); ctx.lineTo(vx + 260, vy + 160); ctx.lineTo(W + 300, 1400); ctx.fill();
  for (let i = 0; i < 5; i++) { ctx.fillStyle = 'rgba(40,30,20,0.18)'; ctx.beginPath(); elipse(1400 + i * 90, 300 + ruido(i) * 400, 30, 60); ctx.fill(); }
  ctx.restore();
  for (let i = 0; i < 12; i++) { const d = i / 12, wl = lerp(1100, 260, d), y = lerp(1180, vy + 160, d); ctx.fillStyle = '#c8b040'; ctx.fillRect(vx - wl, y - 8, wl * 2, 6); }
  forma(() => { ctx.moveTo(-100, 520); ctx.lineTo(vx - 250, vy - 20); }, null, 14, '#8a3a2a');
  for (let i = 0; i < 5; i++) { const d = i / 5; forma(() => { ctx.moveTo(lerp(-100, vx - 250, d), lerp(520, vy - 20, d)); ctx.lineTo(lerp(-100, vx - 250, d) - 10, lerp(520, vy - 20, d) + 40); }, null, 6, '#6a2a1a'); }
  texto(ctx, String(andar), vx + 560, 360, 160, 'rgba(230,230,210,0.85)', 900);
  texto(ctx, 'ANDAR', vx + 560, 460, 40, 'rgba(230,230,210,0.7)', 800);
  K.extintor(vx + 500, 760, 1.1);
  forma(() => retR(vx + 320, 80, 200, 70, 8), '#2a8a4a', 4); texto(ctx, 'SAÍDA', vx + 420, 116, 38, '#eaffea', 900); brilho(vx + 420, 116, 160, 'rgba(80,255,120,A)', 0.25);
  K.cartaz(vx - 760, 260, 150, 200, 31, { titulo: 'AVISO', fundo: '#efe8da' });
  const luz = piscaLuz ? (ruido(Math.floor(t * 14)) > 0.25 ? 1 : 0.35) : 1;
  forma(() => retR(vx - 160, -40, 320, 26, 10), luz > 0.5 ? '#f4fff0' : '#7a8478', 4);
  for (let i = 0; i < 6; i++) forma(() => { ctx.moveTo(vx - 150 + i * 60, -44); ctx.lineTo(vx - 150 + i * 60, -10); }, null, 3, '#3a3f38');
  ctx.fillStyle = `rgba(200,255,200,${0.08 * luz})`; ctx.fillRect(-300, -300, W + 600, H + 600);
  if (luz < 0.5) { ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(-300, -300, W + 600, H + 600); }
}
function telaMapa(t) {
  return c => {
    c.fillStyle = '#e8e6df'; c.fillRect(-80, -152, 160, 304);
    c.strokeStyle = '#ffffff'; c.lineWidth = 7;
    for (let i = -3; i <= 3; i++) { c.beginPath(); c.moveTo(-90, i * 46 + 10); c.lineTo(90, i * 46 - 10); c.stroke(); c.beginPath(); c.moveTo(i * 40, -160); c.lineTo(i * 40 + 12, 160); c.stroke(); }
    c.fillStyle = '#b8d8a8'; c.fillRect(20, 30, 44, 40);
    const e = clamp((t - M.mapa) / 2.6, 0, 1);
    const mx = lerp(58, 6, e), my = lerp(-96, -6, e);
    c.fillStyle = 'rgba(66,133,244,0.25)'; c.beginPath(); c.arc(0, 0, 18, 0, 7); c.fill();
    c.fillStyle = '#4285f4'; c.beginPath(); c.arc(0, 0, 7, 0, 7); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 2.5; c.stroke();
    c.fillStyle = '#d51f3b'; c.beginPath(); c.arc(mx, my, 8, 0, 7); c.fill(); c.stroke();
    texto(c, 'Marina', mx, my - 16, 10, '#d51f3b', 800);
    c.fillStyle = 'rgba(20,24,34,0.92)'; c.beginPath(); c.roundRect(-74, -146, 148, 46, 10); c.fill();
    texto(c, 'MARINA está compartilhando', 0, -131, 10, '#fff', 800);
    texto(c, 'a localização com você', 0, -116, 10, '#fff', 600);
  };
}
CENA.escada = (t, k, cena) => {
  const correndo = t < M.caiu;
  const mapa = t >= M.mapa;
  cam({}); naMao(t, correndo ? 1 : 2);
  if (correndo) andando(t, 1.8, 2.8);
  const lance = Math.floor(k / 3.4), f = (k / 3.4) % 1;
  const zoom = correndo ? 1 + f * 0.35 : 1.1 + (mapa ? (t - M.mapa) * 0.05 : 0);
  comZoom(960, 420, zoom, () => escadaria(t, 3 + Math.min(lance, 5), !correndo));
  if (!mapa) {
    const seg = Math.floor(t - tf('20'));
    const tela = correndo ? telaChamada('Rafa', `00:${String(clamp(seg, 0, 59)).padStart(2, '0')}`) : telaChamada('Rafa', 'chamada encerrada', '#2a1c22');
    P.maoCaio(ctx, 420 + C.px * 0.5, 1060 + C.py * 0.5, 1.7, { pose: 'celular', lado: -1, rot: 0.15, t, tela: espelhada(tela), semPulseira: true });
    P.maoCaio(ctx, 1500 + C.px * 0.5, 1180 + C.py * 0.6, 1.6, { pose: 'aberta', lado: 1, rot: -0.4, t, tremor: 0.5 });
  } else {
    const e = entre(t, M.mapa, M.mapa + 0.6);
    P.maoCaio(ctx, lerp(420, 960, e), lerp(1060, 900, e), lerp(1.7, 2.5, e), { pose: 'celular', lado: -1, rot: lerp(0.15, 0, e), t, tremor: 0.6, tela: espelhada(telaMapa(t)), semPulseira: true });
  }
  acabamento(t, { vinheta: 0.7, tinta: 'rgba(120,180,120,0.05)' });
};

// =============== ATO 3B — a feira à noite, fechando ===============
function senhoraNoite(t) {
  prof(10, () => {
    forma(() => ctx.rect(560, 150, 800, 18), '#4a3a2a', 4);
    const recolhe = entre(t, M.chega_senhora - 2, tfim('n37'));
    for (let i = 0; i < 16; i++) {
      if (i / 16 < recolhe * 0.8) continue;
      const x = 590 + i * 48, l = 60 + ruido(i) * 40;
      forma(() => { ctx.moveTo(x, 168); ctx.quadraticCurveTo(x + Math.sin(t + i) * 3, 168 + l, x + 10, 168 + l * 0.4); }, null, 5, COR.pulseira);
    }
    brilho(1300, 230, 200, 'rgba(255,190,110,A)', 0.4);
    forma(() => retR(1285, 200, 30, 44, 8), '#ffd890', 3);
    P.senhora(ctx, 960, 400, 0.8);
    const b = bocaDe('senhora', t);
    if (b > 0.05) forma(() => elipse(960, 400 + 64 * 0.8, 12, 3 + 10 * b), '#4a1020', 3);
    forma(() => retR(480, 640, 960, 46, 8), '#6a4a5a', 5);
    forma(() => { ctx.moveTo(480, 686); ctx.lineTo(1440, 686); ctx.lineTo(1470, 980); ctx.lineTo(450, 980); ctx.closePath(); }, '#4b2a63', 5);
    forma(() => retR(700, 560, 220, 90, 10), '#5a4a3a', 4);  // caixa onde ela guarda as pulseiras
  });
}
CENA.feira_noite = (t, k) => {
  const g = giro(t, M.levanta, -1, 0.5, 900);
  if (t < M.chega_senhora) { // correndo entre as barracas fechando
    cam({ fx: 960, fy: 420, zf: 10, z: k * 2.4, foco: 0.7 }); andando(t, 2, 2.8);
    feiraFundo(t, { noite: 1, fechando: 1, apagado: 0.5 });
    for (let i = 0; i < 6; i++) prof(4 + i * 2.2, () => { barraca(-900, 300, 520, '#cfc2a0', '#4a4458', [], 1); barraca(2300, 300, 520, '#cfc2a0', '#4a4458', [], 1); });
    acabamento(t, { vinheta: 0.72, escuro: 0.15 });
    return;
  }
  if (t >= M.levanta) { // no fim da rua: ela acenando
    cam({ fx: 960, fy: 520, zf: 10, z: (t - M.levanta) * 0.25 }); naMao(t, 1.6);
    C.py += g.off;
    prof(80, () => { ceu(['#07060e', '#110d1c', '#1a1428', '#221a30'], '#100c16', 0.15); ctx.fillStyle = '#16121a'; ctx.fillRect(-3000, 690, W + 6000, 2000); for (let i = 0; i < 5; i++) K.predio(-600 + i * 700, 200, 640, 500, { cor: '#14101a', sem: 200 + i, noite: 1, tipo: 'tijolo' }); }, 10);
    prof(10, () => {
      brilho(960, 340, 420, 'rgba(255,200,130,A)', 0.4);
      forma(() => ctx.rect(1060, 300, 12, 600), '#2a2a34', 3); forma(() => retR(990, 290, 80, 20, 6), '#3a3a44', 3);
      ctx.fillStyle = 'rgba(255,200,130,0.16)'; ctx.beginPath(); elipse(960, 900, 260, 40); ctx.fill();
      K.chao(-1200, 900, W + 2400, 400, { tipo: 'asfalto', cor: '#16121a' });
      for (let i = 0; i < 3; i++) forma(() => ctx.rect(700 + i * 70, 840 - (i % 2) * 40, 60, 60), '#4a3a2a', 3);
      K.lixeira(1240, 900, 0.5, '#2f3a3a');
      const s = 0.3, y = 900;
      marinaCorpo(960, y, s, { t, modo: 'obediencia', acena: Math.sin(t * 2.2) * 0.35 }); // acenando devagar, com o próprio braço
    });
    for (let i = 0; i < 4; i++) prof(3 + i * 1.6, () => { barraca(-700, 300, 520, '#cfc2a0', '#4a4458', [], 1); barraca(2100, 300, 520, '#cfc2a0', '#4a4458', [], 1); }, 12);
    borraoMovimento(0, Math.min(400, g.vel / FPS));
    acabamento(t, { vinheta: 0.75, escuro: 0.1 });
    return;
  }
  if (t >= M.arranca && t < M.levanta - 0.25) { // tenta arrancar a pulseira
    cam({}); naMao(t, 2);
    camada(14, () => { const f = C.foco; C.foco = 0; feiraFundo(t, { noite: 1, fechando: 1, apagado: 0.5 }); C.foco = f; });
    const puxa = Math.sin(t * 9) * 14;
    maoComPulso(1080 + C.px, 760 + C.py, 2.4, -0.35, { pose: 'aberta', lado: 1, t, tremor: 1 }, () => pulseiraApertando(1));
    P.maoCaio(ctx, 760 + C.px + puxa, 820 + C.py, 2.2, { pose: 'segura', lado: -1, rot: 1.15, t, tremor: 1, semPulseira: true });
    acabamento(t, { vinheta: 0.75 });
    return;
  }
  // na barraca da senhora (com cortes: o rosto dela de perto, o pulso dele apertando)
  const ins = inserto(t, [[336.2, 338.6, 'senhora'], [348.0, 350.6, 'pulso'], [358.2, 360.6, 'senhora']]);
  if (ins && ins[2] === 'pulso') { closePulso(t, ins[0], '#1a1424', 0.5); return; }
  if (ins) {
    cam({ fx: 960, fy: 420, zf: 10, z: 6.2 + (t - ins[0]) * 0.15 }); naMao(t, 1);
    feiraFundo(t, { noite: 1, fechando: 1, apagado: 0.5 }); senhoraNoite(t);
    acabamento(t, { vinheta: 0.8, escuro: 0.12 }); return;
  }
  const push = entre(t, tf('n35'), tfim('n35')) * 1.8 + entre(t, tf('n37'), tfim('n37')) * 1.2;
  cam({ fx: 960, fy: 420, zf: 10, z: 3 + push }); naMao(t, 1.3);
  feiraFundo(t, { noite: 1, fechando: 1, apagado: 0.5 });
  senhoraNoite(t);
  const mostra = falando('n32', t) || falando('n34', t) || falando('n36', t);
  P.maoCaio(ctx, 1360 + C.px * 0.9, mostra ? 960 : 1180, 1.6, { pose: 'aberta', lado: 1, rot: -0.3, t, tremor: 0.7 });
  acabamento(t, { vinheta: 0.7, escuro: 0.12 });
};

// =============== ATO 4 — portaria e elevador ===============
function portaria(t, o = {}) {
  K.parede(-400, -400, W + 800, 1300, { tipo: 'reboco', cor: '#b9c2c4', sem: 14, meia: { h: 380, tipo: 'azulejo', cor: '#8a9a98' } });
  K.chao(-400, 900, W + 800, 600, { tipo: 'piso', cor: '#7a7f82', fileira: 22 });
  ctx.fillStyle = 'rgba(255,255,255,0.08)'; ctx.fillRect(700, 920, 520, 200); // reflexo da porta no piso
  K.quadro(220, 150, 260, 190, 6, '#3a3030');
  // caixas de correio à direita
  forma(() => ctx.rect(1460, 220, 360, 300), '#8a7a5a', 5);
  for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { forma(() => retR(1474 + i * 87, 234 + j * 70, 78, 60, 4), '#a8946a', 3); forma(() => elipse(1474 + i * 87 + 60, 234 + j * 70 + 30, 5, 5), '#3a3020', 2); }
  K.vaso(1640, 900, 1.1, { tipo: 'espada', corVaso: '#3a3a3a' });
  K.interruptor(560, 520, 1);
  // porteiro dormindo, atrás do balcão
  brilho(360, 560, 160, 'rgba(255,220,160,A)', 0.4);
  pessoa(190, 470, 0.62, { cabelo: 'bone', corBone: '#2f3a55', roupa: '#2f3a55', pele: '#b07a58', humor: 'dormindo', inclinacao: 0.3 + Math.sin(t * 0.8) * 0.03 });
  // balcão por cima do corpo dele: tampo, frente de madeira, abajur, monitor, livro de registro, telefone
  forma(() => ctx.rect(-80, 620, 540, 300), '#6a5040', 6); K.textura(-76, 624, 532, 292, 'madeira', '#6a5040', 7);
  forma(() => ctx.rect(-100, 600, 580, 30), '#8a6a50', 5);
  forma(() => retR(20, 520, 130, 84, 6), '#2a2e31', 4); ctx.fillStyle = 'rgba(120,180,220,0.6)'; ctx.fillRect(30, 530, 110, 60); forma(() => ctx.rect(78, 604, 14, 0), null, 3);
  forma(() => { ctx.moveTo(330, 600); ctx.lineTo(330, 540); }, null, 4); forma(() => { ctx.moveTo(300, 540); ctx.lineTo(360, 540); ctx.lineTo(350, 510); ctx.lineTo(310, 510); ctx.closePath(); }, '#ffdca0', 3);
  forma(() => retR(190, 588, 110, 16, 3), '#efe6d4', 3);
  // elevador
  const ab = o.abre || 0;
  forma(() => ctx.rect(680, 140, 560, 790), '#6a7074', 6); K.textura(684, 144, 552, 782, 'metal', '#7a8084', 5);
  forma(() => ctx.rect(700, 160, 520, 760), '#2a2e31', 8);
  if (ab > 0) {
    ctx.fillStyle = gradV(160, 920, ['#e8f0f0', '#a8b4b4']); ctx.fillRect(704, 164, 512, 752);
    brilho(960, 200, 420, 'rgba(230,255,255,A)', 0.5);
    if (o.dentro) o.dentro();
  }
  for (const sx of [-1, 1]) {
    const x = sx < 0 ? 704 - ab * 250 : 960 + ab * 250;
    forma(() => ctx.rect(x, 164, 256, 752), '#a9b2b6', 5); K.textura(x + 3, 167, 250, 746, 'metal', '#a9b2b6', 9 + sx);
    ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.fillRect(x + 40, 164, 30, 752);
  }
  forma(() => retR(860, 60, 200, 70, 10), '#101214', 5);
  texto(ctx, o.andar ?? 'T', 960, 96, 48, '#ff9a3a', 800);
  forma(() => retR(1300, 480, 70, 140, 12), '#8a9296', 5);
  for (const y of [520, 580]) forma(() => elipse(1335, y, 18, 18), o.botaoAceso && y === 580 ? '#ffd27a' : '#c8cfd2', 4);
  forma(() => retR(1290, 640, 90, 50, 4), '#f4f0e6', 2); texto(ctx, 'máx 8 pessoas', 1335, 665, 11, '#3a3a3a', 700);
}
function elevadorDentro(t, s, x, y, m) {
  ctx.fillStyle = gradV(-100, H + 100, ['#d8e0e0', '#9aa4a6']); ctx.fillRect(-400, -400, W + 800, H + 800);
  for (let i = 0; i < 4; i++) { K.textura(124 + i * 440, -96, 412, 1292, 'metal', '#c8d0d2', 40 + i); forma(() => ctx.rect(120 + i * 440, -100, 420, 1300), null, 4, '#98a2a4'); }
  ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.fillRect(560, 120, 800, 500); forma(() => ctx.rect(560, 120, 800, 500), null, 4, '#98a2a4'); // espelho
  forma(() => ctx.rect(-400, 760, W + 800, 18), '#c8d0d2', 5);
  forma(() => retR(1500, 260, 130, 330, 10), '#8a9296', 4);  // painel de botões
  for (let i = 0; i < 10; i++) { const bx = 1530 + (i % 2) * 70, by = 300 + Math.floor(i / 2) * 56; forma(() => elipse(bx, by, 18, 18), i === 7 ? '#ffd27a' : '#d8dee0', 3); texto(ctx, String(9 - i), bx, by, 16, '#3a3a3a', 800); }
  forma(() => retR(200, 300, 220, 150, 4), '#f4f0e6', 2); texto(ctx, 'INSPEÇÃO', 310, 330, 22, '#2a2a2a', 900); for (let i = 0; i < 4; i++) { ctx.fillStyle = '#8a8a8a'; ctx.fillRect(220, 360 + i * 20, 180, 6); }
  for (let i = 0; i < 8; i++) { ctx.fillStyle = '#4a5052'; ctx.fillRect(1200 + i * 30, -30, 14, 50); }
  const luz = ruido(Math.floor(t * 9)) > 0.08 ? 1 : 0.6;
  forma(() => retR(560, -40, 800, 60, 12), luz > 0.8 ? '#f6fffe' : '#a8b0b0', 5);
  marina(x, y, s, m);
  ctx.fillStyle = `rgba(200,240,240,${0.06 * luz})`; ctx.fillRect(-400, -400, W + 800, H + 800);
}
CENA.elevador = (t, k, cena) => {
  const ins = inserto(t, [[396.0, 398.2, 'olho'], [412.0, 414.4, 'painel']]);
  if (ins && ins[2] === 'olho') { closeOlho(t, ins[0], ['#b8c4c4', '#8a9494']); return; }
  if (ins && ins[2] === 'painel') { // o painel: os andares passando
    cam({}); naMao(t, 0.8);
    comZoom(1565, 400, 3.2 + (t - ins[0]) * 0.1, () => { elevadorDentro(t, 1.5, 960, 560, { t, modo: 'obediencia' }); });
    const andar = 3 + Math.floor((t - ins[0]) / 0.8);
    forma(() => retR(760, 60, 400, 150, 16), '#101214', 6); texto(ctx, String(andar), 960, 136, 110, '#ff9a3a', 900);
    P.maoCaio(ctx, 1500, 1100, 2, { pose: 'aberta', lado: 1, rot: -0.6, t, tremor: 0.8 });
    acabamento(t, { vinheta: 0.7 }); return;
  }
  const g1 = giro(t, M.olha_tras, 1), g2 = giro(t, M.olha_tras + 1.5, -1);
  const atras = t >= M.olha_tras && t < M.olha_tras + 1.5;
  cam({}); naMao(t, t < M.abre ? 0.8 : 1.3);
  if (t < M.respiro - 0.05) {
    C.px += g1.off + g2.off;
    if (atras) { // olha pra trás: portaria vazia, porta de vidro pra rua escura
      ctx.fillStyle = gradV(0, H, ['#b9c2c4', '#8f989a']); ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#5a5f62'; ctx.fillRect(0, 900, W, 300);
      forma(() => ctx.rect(560 + C.px, 140, 800, 780), '#0b0d14', 10, '#4a5054');
      forma(() => { ctx.moveTo(960 + C.px, 140); ctx.lineTo(960 + C.px, 920); }, null, 8, '#4a5054');
      brilho(1500 + C.px, 200, 300, 'rgba(255,255,255,A)', 0.2);
      forma(() => elipse(1600 + C.px, 780, 90, 140), '#3f6a4a', 5); forma(() => ctx.rect(1550 + C.px, 860, 100, 80), '#6a5040', 5);
    } else {
      const total = M.abre - cena.ini, andar = Math.max(0, Math.ceil(lerp(9, 0, clamp(k / total, 0, 1))));
      const ab = entre(t, M.abre, M.abre + 1.0);
      const zoom = 1 + entre(t, M.abre + 0.6, tf('22')) * 0.25;
      comZoom(960, 540, zoom, () => portaria(t, { andar: andar ? String(andar) : 'T', abre: ab, botaoAceso: t > M.botao,
        dentro: () => marinaCorpo(960, 900, 0.5, { t, modo: 'obediencia' }) }));
      // a mão apertando o botão várias vezes
      if (t > M.botao - 0.4 && t < M.abre) {
        const ap = [0, 0.5, 1.0, M.aperta2 - M.botao].some(a => { const d = t - M.botao - a; return d > 0 && d < 0.2; });
        P.maoCaio(ctx, 1500 + C.px - (ap ? 50 : 0), 900 + C.py, 1.4, { pose: 'aberta', lado: 1, rot: -0.9, t, tremor: 0.4 });
      }
    }
    borraoMovimento(Math.min(420, (g1.vel + g2.vel) / FPS));
    acabamento(t, { vinheta: 0.55, tinta: 'rgba(120,160,170,0.06)' });
    return;
  }
  // dentro do elevador, com ela
  if (t >= M.apaga && t < M.acende) {
    ctx.fillStyle = '#020204'; ctx.fillRect(0, 0, W, H);
    forma(() => retR(880, 40, 160, 60, 8), '#0a0b0c', 3); texto(ctx, '7', 960, 70, 40, 'rgba(255,154,58,0.7)', 800);
    acabamento(t, { vinheta: 0.9 });
    return;
  }
  const depois = t >= M.acende;
  const normal = falando('24', t) && t < tPalavra('24', 'Meus');
  const m = { t, modo: normal ? 'normal' : 'obediencia', piscada: 0, olhar: { x: 0, y: normal ? 0.6 : 0 },
    inclinacao: entre(t, M.inclina, M.inclina + 0.8) * 0.14, luzDeBaixo: depois ? 1 : undefined };
  const s = depois ? 2.0 : 1.5 + entre(t, tf('24'), tfim('26')) * 0.35;
  const y = depois ? 560 : 560 + (s - 1.5) * 40;
  comZoom(960, 540, 1, () => elevadorDentro(t, s, 960, y, m));
  if (falando('25', t) || (t > tfim('25') && t < M.inclina + 0.6)) { // mãos tremendo
    P.maoCaio(ctx, 560, 1120, 1.6, { pose: 'aberta', lado: -1, rot: 0.3, t, tremor: 1, semPulseira: true });
    P.maoCaio(ctx, 1360, 1120, 1.6, { pose: 'aberta', lado: 1, rot: -0.3, t, tremor: 1 });
  }
  if (t >= M.apita) { forma(() => retR(860, 30, 200, 70, 10), '#101214', 5); texto(ctx, '7', 960, 66, 48, '#ff9a3a', 800); }
  acabamento(t, { vinheta: 0.65 + (depois ? 0.15 : 0), tinta: 'rgba(120,170,170,0.06)' });
};

// =============== ATO 5 — corredor, escolha, congelamento e cartela ===============
function corredor(t) {
  const vx = 960, vy = 470;
  const pisca = ruido(Math.floor(t * 10)) > 0.18 ? 1 : 0.45;
  const Xl = d => lerp(-400, vx - 170, d), Xr = d => lerp(W + 400, vx + 170, d), Yt = d => lerp(-300, vy - 170, d), Yb = d => lerp(1400, vy + 150, d);
  const D = z => z / (z + 2.2); // profundidade do mundo -> fração na tela (perspectiva)
  ctx.fillStyle = '#4a4232'; ctx.fillRect(-400, -400, W + 800, H + 800);
  // paredes com papel listrado em perspectiva
  for (const [sx, cor] of [[-1, '#6a5e44'], [1, '#74684a']]) {
    const X = sx < 0 ? Xl : Xr;
    forma(() => { ctx.moveTo(X(0), Yt(0)); ctx.lineTo(X(1), Yt(1)); ctx.lineTo(X(1), Yb(1)); ctx.lineTo(X(0), Yb(0)); ctx.closePath(); }, cor, 0);
    for (let z = 0; z < 12; z += 0.18) { const d = D(z); ctx.strokeStyle = 'rgba(0,0,0,0.07)'; ctx.lineWidth = lerp(10, 1, d); ctx.beginPath(); ctx.moveTo(X(d), Yt(d)); ctx.lineTo(X(d), Yb(d)); ctx.stroke(); }
    // rodapé e faixa de meia altura
    forma(() => { ctx.moveTo(X(0), lerp(Yb(0), Yt(0), 0.04)); ctx.lineTo(X(1), lerp(Yb(1), Yt(1), 0.04)); }, null, 10, '#3a2e22');
    forma(() => { ctx.moveTo(X(0), lerp(Yb(0), Yt(0), 0.42)); ctx.lineTo(X(1), lerp(Yb(1), Yt(1), 0.42)); }, null, 6, 'rgba(60,45,30,0.6)');
  }
  // chão com passadeira estampada
  forma(() => { ctx.moveTo(Xl(0), Yb(0)); ctx.lineTo(Xl(1), Yb(1)); ctx.lineTo(Xr(1), Yb(1)); ctx.lineTo(Xr(0), Yb(0)); ctx.closePath(); }, '#3a3428', 0);
  const P = (f, d) => lerp(Xl(d), Xr(d), f);
  forma(() => { ctx.moveTo(P(0.3, 0), Yb(0)); ctx.lineTo(P(0.3, 1), Yb(1)); ctx.lineTo(P(0.7, 1), Yb(1)); ctx.lineTo(P(0.7, 0), Yb(0)); ctx.closePath(); }, '#3a4636', 3);
  for (let z = 0.3; z < 12; z += 0.6) { const d = D(z), d2 = D(z + 0.3); ctx.fillStyle = 'rgba(220,180,120,0.18)'; ctx.beginPath(); ctx.moveTo(P(0.33, d), Yb(d)); ctx.lineTo(P(0.67, d), Yb(d)); ctx.lineTo(P(0.67, d2), Yb(d2)); ctx.lineTo(P(0.33, d2), Yb(d2)); ctx.fill(); }
  // fundo: janela com a cidade à noite e um vaso
  ctx.fillStyle = '#2a261e'; ctx.fillRect(vx - 170, vy - 170, 340, 320);
  forma(() => ctx.rect(vx - 70, vy - 110, 140, 130), '#0d1022', 4, '#8a7a5a'); for (let i = 0; i < 6; i++) { ctx.fillStyle = 'rgba(255,200,120,0.6)'; ctx.fillRect(vx - 60 + (i % 3) * 44, vy - 60 + Math.floor(i / 3) * 34, 14, 10); }
  forma(() => { ctx.moveTo(vx, vy - 110); ctx.lineTo(vx, vy + 20); }, null, 3, '#8a7a5a');
  K.vaso(vx + 120, vy + 150, 0.35, { tipo: 'folhagem' });
  // portas dos vizinhos: batente, porta, número, olho mágico, maçaneta, capacho; arandela entre as portas
  const numeros = { '-1': ['701', '703', '705', '707'], '1': ['702', '704', '706', '708'] };
  for (const sx of [-1, 1]) {
    const X = sx < 0 ? Xl : Xr;
    [0.5, 2.4, 4.6, 7.2].forEach((z, i) => {
      const d1 = D(z), d2 = D(z + 0.9), dm = D(z + 0.45);
      const yT = d => lerp(Yb(d), Yt(d), 0.74);
      const quad = (a, b, f0 = 0, f1 = 0.74) => { ctx.moveTo(X(a), lerp(Yb(a), Yt(a), f1)); ctx.lineTo(X(b), lerp(Yb(b), Yt(b), f1)); ctx.lineTo(X(b), lerp(Yb(b), Yt(b), f0)); ctx.lineTo(X(a), lerp(Yb(a), Yt(a), f0)); ctx.closePath(); };
      forma(() => quad(D(z - 0.08), D(z + 0.98), 0, 0.78), '#d8ccb0', 3);
      forma(() => quad(d1, d2), '#5a3a2a', 4);
      forma(() => quad(D(z + 0.12), D(z + 0.78), 0.4, 0.68), 'rgba(0,0,0,0.12)', 2, 'rgba(0,0,0,0.3)');
      forma(() => quad(D(z + 0.12), D(z + 0.78), 0.06, 0.34), 'rgba(0,0,0,0.12)', 2, 'rgba(0,0,0,0.3)');
      const kd = sx < 0 ? D(z + 0.78) : D(z + 0.12);
      forma(() => elipse(X(kd), lerp(Yb(kd), Yt(kd), 0.36), lerp(12, 2, kd), lerp(12, 2, kd)), '#d4b870', 2);
      forma(() => elipse(X(dm), lerp(Yb(dm), Yt(dm), 0.6), lerp(7, 1.5, dm), lerp(7, 1.5, dm)), '#2a2a2a', 0);
      if (dm < 0.85) { const ty = lerp(Yb(dm), Yt(dm), 0.7), sc = lerp(1, 0.15, dm); forma(() => retR(X(dm) - 24 * sc, ty - 14 * sc, 48 * sc, 28 * sc, 4 * sc), '#d8c890', 2); texto(ctx, numeros[sx][i], X(dm), ty, 20 * sc, '#3a2a10', 800); }
      ctx.fillStyle = '#6a5a3a'; ctx.beginPath(); ctx.moveTo(X(d1), Yb(d1)); ctx.lineTo(X(d2), Yb(d2)); ctx.lineTo(lerp(X(d2), vx, 0.12), Yb(d2)); ctx.lineTo(lerp(X(d1), vx, 0.12), Yb(d1)); ctx.fill();
      const da = D(z + 1.45), ay = lerp(Yb(da), Yt(da), 0.62), as = lerp(1, 0.1, da);
      K.arandela(X(da), ay, as * 0.9, pisca > 0.5 || i !== 1 ? 1 : 0.3);
    });
  }
  // teto e luminárias (uma falhando)
  forma(() => { ctx.moveTo(Xl(0), Yt(0)); ctx.lineTo(Xl(1), Yt(1)); ctx.lineTo(Xr(1), Yt(1)); ctx.lineTo(Xr(0), Yt(0)); ctx.closePath(); }, '#5a5040', 0);
  for (let i = 0; i < 3; i++) { const d = 0.2 + i * 0.28, y = lerp(-200, vy - 160, d), w = lerp(260, 40, d); forma(() => retR(vx - w, y, w * 2, lerp(26, 6, d), 6), i === 1 && pisca < 1 ? '#6a6a58' : '#fff6cf', 3); }
  ctx.fillStyle = `rgba(255,230,150,${0.06 * pisca})`; ctx.fillRect(-400, -400, W + 800, H + 800);
  if (pisca < 1) { ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(-400, -400, W + 800, H + 800); }
}
function maoChave(x, y, s, t, tremor = 1) { // a mão dele com a chave
  ctx.save();
  const tx = tremor * (Math.sin(t * 47) * 5 + Math.sin(t * 31) * 3);
  ctx.translate(tx, 0);
  P.maoCaio(ctx, x, y, s, { pose: 'segura', lado: -1, rot: 0.25, t, semPulseira: true });
  // a chave presa entre os dedos: cabeça na mão, haste pra cima
  ctx.save(); ctx.translate(x - 10 * s, y - 92 * s); ctx.rotate(0.25);
  forma(() => { ctx.rect(-7 * s, -120 * s, 14 * s, 100 * s); ctx.rect(-7 * s, -120 * s, 24 * s, 12 * s); ctx.rect(-7 * s, -96 * s, 20 * s, 10 * s); }, '#c8b070', 3);
  forma(() => elipse(0, -12 * s, 24 * s, 20 * s), '#c8b070', 4);
  ctx.restore();
  ctx.restore();
}
function planoCorredor(t) {
  cam({}); naMao(t, 1.4);
  const m = { t, modo: 'obediencia', olhar: { x: 0, y: 0 } };
  const telaMae = telaChamadaEntrando('Mãe', t);
  const vib = Math.sin(t * 80) * (t < tf('28') || (t > M.palma && t < M.palma + 3.2) || t > M.palma + 3.2 ? 4 : 1.5);
  if (t >= M.palma && t < tf('31')) { // três olhares: a chave, a mão dela, o celular
    const a = t - M.palma;
    camada(12, () => comZoom(960, 470, 1.2, () => corredor(t)));
    if (a < 1.0) maoChave(820 + C.px, 1080 + C.py, 2.6, t, 1.3);
    else if (a < 2.1) maoMarina(960 + C.px, 760 + C.py + (1 - entre(a, 1.0, 1.4)) * 60, 2.4, 0, { pose: 'palma', fio: true });
    else { aparelho(960 + vib + C.px, 520 + C.py, 2.0, 0.05, telaMae); maoMarina(960 + C.px, 820 + C.py, 1.6, 0, { pose: 'segura' }); }
    acabamento(t, { vinheta: 0.72 });
    return;
  }
  if (t >= tf('31')) { // colada, sussurrando; a mão dela aberta e o celular tocando
    camada(12, () => comZoom(960, 470, 1.3, () => corredor(t)));
    marina(820 + C.px, 470 + C.py, 2.1, Object.assign(m, { virada: 0.2, luzDeBaixo: 1 }));
    maoMarina(560 + C.px, 1080 + C.py, 1.5, 0.3, { pose: 'palma', fio: true });
    aparelho(1560 + vib + C.px, 850 + C.py, 1.1, -0.15, telaMae);
    acabamento(t, { vinheta: 0.78 });
    return;
  }
  const perto = t >= tf('29') - 0.15;
  comZoom(960, 470, 1 + (perto ? 0.05 + (t - tf('29')) * 0.01 : 0), () => {
    corredor(t);
    if (!perto) {
      marinaCorpo(960, 1060, 0.6, Object.assign({ sombra: true }, m));
      aparelho(960 + 132 * 0.6 + vib * 0.4, 1060 - 600 * 0.6, 0.6, 0, telaMae);
    }
  });
  if (perto) {
    marina(960 + C.px, 560 + C.py, 1.4, m);
    aparelho(1250 + vib * 0.6 + C.px, 940 + C.py, 0.8, 0.1, telaMae);
  }
  maoChave(560 + C.px * 0.6, 1180 + C.py * 0.6, 1.6, t, 0.8);
  acabamento(t, { vinheta: 0.7 });
}
function cartela(k) {
  fundoMarca(k);
  const a1 = entre(k, 0.2, 0.8), a2 = entre(k, 1.2, 1.8), a3 = entre(k, 2.4, 3.0);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = `900 104px ${FONTE}`; ctx.fillStyle = `rgba(240,234,224,${a1})`; ctx.fillText('O que você faria?', W / 2, 200);
  ctx.font = `800 60px ${FONTE}`; ctx.fillStyle = `rgba(240,234,224,${a2})`; ctx.fillText('Comenta:', W / 2 - 340, 360);
  ctx.save(); ctx.shadowColor = 'rgba(255,40,70,0.7)'; ctx.shadowBlur = 24 * a2;
  ctx.font = `900 100px ${FONTE}`; ctx.fillStyle = `rgba(255,59,78,${a2})`; ctx.fillText('PORTA', W / 2, 360);
  ctx.fillText('MÃE', W / 2 + 420, 360); ctx.restore();
  ctx.font = `800 60px ${FONTE}`; ctx.fillStyle = `rgba(240,234,224,${a2})`; ctx.fillText('ou', W / 2 + 232, 360);
  ctx.font = `600 50px ${FONTE}`; ctx.fillStyle = `rgba(200,192,182,${a3})`; ctx.fillText('A continuação vem em breve.', W / 2, 500);
  if (k > 2.8) marcaEcos(k - 2.8, W / 2, 800, 0.62);
}
CENA.corredor = (t) => {
  if (t >= M.cartela) { cartela(t - M.cartela); return { semLegenda: true }; }
  if (t >= M.preto) { ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); return { semLegenda: true }; }
  if (t >= M.congela) {
    planoCorredor(M.congela);
    const b = borraoCv.getContext('2d'); b.setTransform(1, 0, 0, 1, 0, 0); b.clearRect(0, 0, W, H); b.drawImage(cv, 0, 0);
    const z = 1 + (t - M.congela) * 0.03;
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
    ctx.filter = 'grayscale(0.85) contrast(1.3) brightness(0.85)';
    ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-W / 2, -H / 2); ctx.drawImage(borraoCv, 0, 0);
    ctx.restore();
    return { semLegenda: true };
  }
  planoCorredor(t);
};
