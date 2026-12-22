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
    camada(6, () => { // o teto do quarto no escuro: plafon, ventilador girando, rachadura, cortina com luz do poste
      ctx.save(); ctx.translate(C.px * 0.5, C.py * 0.5);
      K.textura(-100, -100, W + 200, H + 200, 'reboco', '#161a26', 8);
      ctx.fillStyle = '#10131c'; ctx.fillRect(-100, 900, W + 200, 300);
      forma(() => { ctx.moveTo(-100, 900); ctx.lineTo(W + 100, 900); }, null, 6, '#0a0c12');
      ctx.fillStyle = 'rgba(255,190,110,0.12)'; ctx.beginPath(); ctx.moveTo(1500, 900); ctx.lineTo(1700, 900); ctx.lineTo(1900, 300); ctx.lineTo(1650, 280); ctx.fill();
      forma(() => { ctx.moveTo(1640, 900); ctx.quadraticCurveTo(1700, 1000, 1660, 1200); ctx.lineTo(1900, 1200); ctx.lineTo(1900, 900); ctx.closePath(); }, '#2a2030', 4);
      forma(() => { ctx.moveTo(300, 120); ctx.lineTo(360, 180); ctx.lineTo(340, 240); ctx.lineTo(400, 320); }, null, 3, '#0a0c12');
      forma(() => elipse(960, 300, 90, 30), '#262b38', 4);
      ctx.save(); ctx.translate(960, 300); ctx.rotate(t * 2.2);
      for (let i = 0; i < 3; i++) { ctx.rotate(Math.PI * 2 / 3); forma(() => { ctx.ellipse(170, 0, 150, 26, 0, 0, Math.PI * 2); }, '#1e2230', 4); }
      ctx.restore();
      forma(() => elipse(960, 300, 36, 36), '#2e3442', 4);
      ctx.restore();
    });
    brilho(960 + C.px, 420 + C.py, 900, 'rgba(90,120,190,A)', 0.28);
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
  camada(10, () => { // o quarto: papel de parede, guarda-roupa, pôster, estante, janela, abajur
    K.parede(0, 0, W, 860, { tipo: 'papel', cor: '#5a4a5a', sem: 4 });
    K.chao(0, 860, W, 220, { tipo: 'taco', cor: '#6a4a34' });
    forma(() => ctx.rect(80, 120, 420, 760), '#7a5a40', 5); K.textura(84, 124, 412, 752, 'madeira', '#7a5a40', 3);
    forma(() => { ctx.moveTo(290, 120); ctx.lineTo(290, 880); }, null, 4); forma(() => retR(270, 480, 10, 60, 4), '#c8b070', 2); forma(() => retR(300, 480, 10, 60, 4), '#c8b070', 2);
    K.cartaz(620, 140, 220, 300, 9, { titulo: 'ROCK', fundo: '#2a2a3a' }); K.quadro(900, 200, 160, 120, 4);
    forma(() => ctx.rect(1120, 380, 300, 16), '#6a4a34', 3); K.produtos(1124, 380, 290, 21, { precos: false });
    K.janela(1460, 140, 300, 380, { cortina: '#3f4f6a', fora: () => { ctx.fillStyle = '#0d1022'; ctx.fillRect(1460, 140, 300, 380); for (let i = 0; i < 8; i++) { ctx.fillStyle = 'rgba(255,200,120,0.6)'; ctx.fillRect(1480 + (i % 4) * 70, 300 + Math.floor(i / 4) * 80, 24, 18); } } });
    K.interruptor(560, 520, 1.1); K.tomada(560, 760, 1);
    forma(() => retR(1500, 640, 360, 220, 10), '#5a3a2a', 5); forma(() => retR(1500, 640, 360, 30, 6), '#6a4a34', 4);
    K.vaso(1560, 640, 0.45, { tipo: 'cacto', corVaso: '#d8d0c0' });
    forma(() => { ctx.moveTo(1760, 640); ctx.lineTo(1760, 520); }, null, 6, '#3a3a3a'); forma(() => { ctx.moveTo(1710, 520); ctx.lineTo(1810, 520); ctx.lineTo(1790, 460); ctx.lineTo(1730, 460); ctx.closePath(); }, aceso ? '#ffdca0' : '#6a5a4a', 4);
    if (aceso) brilho(1760, 500, 500, 'rgba(255,190,120,A)', 0.45);
  });
  if (escuro) { ctx.fillStyle = 'rgba(3,4,10,0.88)'; ctx.fillRect(0, 0, W, H); brilho(1610, 330, 500, 'rgba(70,90,150,A)', 0.25); }
  else { ctx.fillStyle = 'rgba(30,15,10,0.2)'; ctx.fillRect(0, 0, W, H); }
  maoComPulso(980 + C.px + Math.sin(t * 70) * sh, 780 + C.py + Math.cos(t * 63) * sh, 2.2, -0.15, { pose: 'aberta', lado: 1, t, tremor: aceso ? 0.6 : 0 },
    () => pulseiraApertando(ap));
  if (escuro) { ctx.fillStyle = `rgba(3,4,10,${0.78 - ap * 0.25})`; ctx.fillRect(0, 0, W, H); }
  acabamento(t, { vinheta: 0.75 });
};

// =============== ATO 1C — padaria (manhã) ===============
function padariaBalcao(t) {
  prof(40, () => {
    K.parede(-1600, -600, W + 3200, 1500, { tipo: 'azulejo', cor: '#f0e6d0', sem: 5, rodape: false });
    for (let r = 0; r < 3; r++) { // prateleiras de pão de verdade: francês, sovado, bisnaga
      forma(() => ctx.rect(-200, 200 + r * 150, 1400, 16), '#8a6440', 4);
      for (let i = 0; i < 9; i++) {
        const bx = -140 + i * 150, by = 182 + r * 150, tipo = (i + r) % 3;
        if (tipo === 0) { forma(() => elipse(bx, by, 56, 24), '#c98b4a', 4); forma(() => { ctx.moveTo(bx - 30, by - 8); ctx.quadraticCurveTo(bx, by - 18, bx + 30, by - 8); }, null, 3, '#e8b878'); }
        else if (tipo === 1) { forma(() => elipse(bx, by - 4, 48, 30), '#d9a45a', 4); ctx.fillStyle = 'rgba(255,255,255,0.3)'; ctx.beginPath(); elipse(bx - 14, by - 16, 14, 7); ctx.fill(); }
        else { forma(() => retR(bx - 60, by - 22, 120, 34, 16), '#b8783a', 4); for (let k = -1; k <= 1; k++) forma(() => { ctx.moveTo(bx + k * 30 - 8, by - 16); ctx.lineTo(bx + k * 30 + 8, by - 2); }, null, 3, '#e0a868'); }
      }
    }
    forma(() => retR(700, -60, 520, 200, 10), '#2e3a34', 6);       // quadro de giz
    texto(ctx, 'CAFÉ  ·  PÃO NA CHAPA  ·  SUCO', 960, 10, 30, '#efe9dc', 700);
    texto(ctx, 'pingado R$4  ·  coxinha R$7  ·  bolo R$6', 960, 70, 24, '#d8d0a8', 600);
    forma(() => retR(1300, 360, 460, 330, 12), 'rgba(220,240,245,0.4)', 5); // vitrine de bolos
    for (let i = 0; i < 3; i++) { forma(() => retR(1330 + i * 145, 560, 120, 90, 10), ['#7a4a2a', '#f0e0c0', '#e8a0a8'][i], 4); forma(() => ctx.rect(1330 + i * 145, 590, 120, 10), '#fff8e8', 0); }
    forma(() => ctx.rect(1300, 520, 460, 10), '#c8d0d0', 3);
    forma(() => retR(1780, 420, 240, 300, 18), '#9aa3a8', 6);      // máquina de café
    forma(() => retR(1810, 450, 180, 90, 10), '#3a4248', 4); for (let i = 0; i < 2; i++) forma(() => retR(1830 + i * 90, 580, 50, 40, 6), '#2a2a2a', 3);
    for (let i = 0; i < 3; i++) { forma(() => { ctx.moveTo(200 + i * 600, -600); ctx.lineTo(200 + i * 600, -100); }, null, 3); forma(() => { ctx.moveTo(150 + i * 600, -60); ctx.lineTo(250 + i * 600, -60); ctx.lineTo(230 + i * 600, -100); ctx.lineTo(170 + i * 600, -100); ctx.closePath(); }, '#3f6f5e', 4); brilho(200 + i * 600, -40, 200, 'rgba(255,220,160,A)', 0.4); }
    K.vaso(-300, 700, 0.9, { tipo: 'espada' });
  }, 7);
  prof(12, () => {
    const s = 0.82;
    pessoa(960, 420, s, { cabelo: 'longo', corCabelo: '#7a4a2a', pele: '#e0b896', roupa: '#f2efe6', avental: '#3f6f5e',
      humor: 'sorrindo', fala: bocaDe('atendente', t), inclinacao: Math.sin(t * 1.2) * 0.04, virada: Math.sin(t * 0.6) * 0.3 });
    forma(() => ctx.rect(-400, 690, 2700, 40), '#6a4a34', 6);           // vitrine
    ctx.fillStyle = 'rgba(200,230,240,0.22)'; ctx.fillRect(-400, 730, 2700, 400);
    for (let i = 0; i < 12; i++) { const x = -200 + i * 210, tipo = i % 3;
      if (tipo === 0) { forma(() => { ctx.moveTo(x - 40, 870); ctx.quadraticCurveTo(x, 790, x + 40, 870); ctx.closePath(); }, '#d98a3a', 4); }        // coxinha
      else if (tipo === 1) { forma(() => elipse(x, 850, 60, 26), '#e8c27a', 4); forma(() => elipse(x, 846, 30, 12), '#f4e0a8', 2); } // pão de queijo / esfiha
      else { forma(() => retR(x - 55, 820, 110, 50, 8), '#c98b4a', 4); forma(() => ctx.rect(x - 55, 838, 110, 8), '#f8e8c8', 0); }
      forma(() => retR(x - 30, 900, 60, 24, 4), '#f4ecd8', 2); }
    forma(() => ctx.rect(-400, 730, 2700, 400), null, 6);
    ctx.fillStyle = 'rgba(255,255,255,0.15)'; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.moveTo(-200 + i * 420, 1100); ctx.lineTo(-100 + i * 420, 740); ctx.lineTo(-60 + i * 420, 740); ctx.lineTo(-160 + i * 420, 1100); ctx.fill(); }
    forma(() => retR(1500, 640, 80, 50, 6), '#c8c8c8', 3); forma(() => retR(1600, 630, 50, 60, 8), '#f0f0f0', 3); // porta-guardanapo e açucareiro
  });
}
function padariaPorta(t, perto) {
  prof(40, () => {
    K.parede(-1600, -600, W + 3200, 1680, { tipo: 'reboco', cor: '#f0dcc0', sem: 6, meia: { h: 520, tipo: 'azulejo', cor: '#3f6f5e' } });
    // porta de vidro com a rua clara lá fora (árvore, carro passando, gente)
    ctx.save(); ctx.beginPath(); ctx.rect(560, 80, 800, 1000); ctx.clip();
    ctx.fillStyle = gradV(80, 1000, ['#cfe4ee', '#f7e2b0']); ctx.fillRect(560, 80, 800, 1000);
    K.predio(500, 100, 500, 700, { cor: '#c8b8a0', sem: 3, noite: 0 }); K.predio(1000, 160, 420, 640, { cor: '#a8b8c0', sem: 6, noite: 0, tipo: 'tijolo' });
    K.chao(560, 800, 800, 280, { tipo: 'calcada', cor: '#c8c0b0' });
    K.arvore(1180, 820, 0.8, { sem: 4, t });
    K.carro(lerp(300, 1700, ((t * 0.12) % 1)), 860, 0.6, '#d9a93a');
    K.figurante(lerp(1500, 400, ((t * 0.05) % 1)), 840, 0.22, 12, { t, anda: true });
    ctx.restore();
    ctx.globalAlpha = 0.25; ctx.fillStyle = '#fff6de'; ctx.fillRect(560, 80, 800, 1000); ctx.globalAlpha = 1;
    forma(() => ctx.rect(560, 80, 800, 1000), null, 10, '#5a4030');
    forma(() => { ctx.moveTo(960, 80); ctx.lineTo(960, 1080); }, null, 8, '#5a4030');
    for (const hx of [930, 990]) forma(() => retR(hx - 6, 480, 12, 160, 6), '#c8c0a8', 3);
    texto(ctx, 'ABERTO', 760, 300, 40, '#3f6f5e', 900); texto(ctx, 'PADARIA DA PRAÇA', 1160, 300, 32, '#5a4030', 900);
    forma(() => elipse(240, 160, 70, 70), '#f4ecd8', 6); forma(() => { ctx.moveTo(240, 160); ctx.lineTo(240, 112); ctx.moveTo(240, 160); ctx.lineTo(276, 176); }, null, 5); // relógio
    K.quadro(1500, 120, 200, 150, 7);
    // mesinhas com cadeiras
    for (const mx of [220, 1700]) { forma(() => retR(mx - 130, 780, 260, 20, 6), '#6a4a34', 4); forma(() => ctx.rect(mx - 8, 800, 16, 220), '#3a3a3a', 3); for (const l of [-1, 1]) { forma(() => ctx.rect(mx + l * 180 - 50, 640, 100, 16), '#8a6a4a', 3); forma(() => ctx.rect(mx + l * 180 - 6, 640, 12, 380), '#3a3a3a', 3); } forma(() => retR(mx - 20, 740, 40, 40, 4), '#efe6d4', 3); }
    K.vaso(450, 1060, 0.9, { tipo: 'flores' }); K.vaso(1470, 1060, 0.9, { tipo: 'folhagem' });
  }, 6);
  const m = { t, modo: 'normal', piscada: 0, olhar: { x: 0, y: 0 } };
  const esc = t >= M.escorrega + 0.2 && t < M.escorrega + 0.7;
  if (esc) m.modo = 'obediencia';
  if (!perto) prof(10, () => {
    marinaCorpo(960, 1010, 0.6, Object.assign({ parada: true }, m));
    for (const sx of [-1, 1]) { // dois cafés, um em cada mão
      const x = 960 + sx * 136 * 0.6, y = 1010 - 545 * 0.6;
      forma(() => { ctx.moveTo(x - 22, y - 50); ctx.lineTo(x + 22, y - 50); ctx.lineTo(x + 16, y + 14); ctx.lineTo(x - 16, y + 14); ctx.closePath(); }, '#efe6d4', 4);
      forma(() => retR(x - 25, y - 60, 50, 14, 4), '#6a4a34', 4);
      if (!esc) for (let k = 0; k < 2; k++) forma(() => { ctx.moveTo(x - 6 + k * 12, y - 70); ctx.quadraticCurveTo(x + 6 + k * 12 + Math.sin(t * 3 + k) * 6, y - 100, x - 4 + k * 12, y - 130); }, null, 3, 'rgba(255,255,255,0.5)');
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
function garrafa(x, y, h, cor, rotulo) {
  forma(() => { ctx.moveTo(x - 16, y); ctx.lineTo(x - 16, y - h * 0.6); ctx.quadraticCurveTo(x - 16, y - h * 0.72, x - 6, y - h * 0.78); ctx.lineTo(x - 6, y - h); ctx.lineTo(x + 6, y - h); ctx.lineTo(x + 6, y - h * 0.78); ctx.quadraticCurveTo(x + 16, y - h * 0.72, x + 16, y - h * 0.6); ctx.lineTo(x + 16, y); ctx.closePath(); }, cor, 3);
  ctx.fillStyle = rotulo; ctx.fillRect(x - 13, y - h * 0.45, 26, h * 0.24);
  ctx.fillStyle = 'rgba(255,230,180,0.35)'; ctx.fillRect(x - 11, y - h * 0.6, 5, h * 0.5);
  ctx.fillStyle = '#c8b070'; ctx.fillRect(x - 6, y - h - 4, 12, 8);
}
function barFundo(t) {
  prof(60, () => {
    K.parede(-1600, -700, W + 3200, 2200, { tipo: 'tijolo', cor: '#6a3a30', sem: 9, rodape: false });
    forma(() => ctx.rect(-300, -40, 2500, 620), '#2a1a1a', 6);   // painel escuro atrás do balcão com espelho
    ctx.fillStyle = 'rgba(160,140,130,0.18)'; ctx.fillRect(-260, 0, 2420, 540);
    for (let r = 0; r < 3; r++) {
      forma(() => ctx.rect(-300, 140 + r * 150, 2500, 14), '#7a5030', 3);
      for (let i = 0; i < 32; i++) {
        const c = ['#5a3418', '#2f5a3a', '#2f4a6a', '#8a6a2a', '#5a3a5a', '#d8d0c0'][(i * 3 + r) % 6], h = 80 + ruido(i + r * 9) * 40;
        garrafa(-260 + i * 76, 140 + r * 150, h, c, ['#f0e6c8', '#d9a93a', '#e8e8e0', '#2a2a2a'][(i + r) % 4]);
      }
    }
    ctx.font = `800 80px ${FONTE}`; ctx.textAlign = 'center';
    ctx.shadowColor = '#5fd1e0'; ctx.shadowBlur = 30; ctx.fillStyle = '#bff4ff'; ctx.fillText('bar do Zé', 1500, 690); ctx.shadowBlur = 0;
    for (let i = 0; i < 6; i++) { forma(() => { ctx.moveTo(-100 + i * 420, -700); ctx.lineTo(-100 + i * 420, 10); }, null, 3); brilho(-100 + i * 420, 40, 260, 'rgba(255,180,100,A)', 0.5); forma(() => { ctx.moveTo(-140 + i * 420, 40); ctx.quadraticCurveTo(-100 + i * 420, -10, -60 + i * 420, 40); ctx.closePath(); }, '#ffcf8a', 4); }
    K.quadro(-500, 640, 200, 160, 3, '#2a1a10'); K.cartaz(2000, 620, 180, 240, 8, { titulo: 'SAMBA', fundo: '#d9a93a' });
    forma(() => ctx.rect(-300, 580, 2500, 40), '#4a2e22', 5);   // balcão
    for (let i = 0; i < 4; i++) { forma(() => retR(200 + i * 400, 520, 30, 60, 6), '#c8c0b0', 3); }  // chopeiras
  }, 4.5);
  prof(18, () => { // mesas com gente de verdade, desfocadas
    for (let i = 0; i < 7; i++) {
      const x = -300 + i * 380 + (i > 2 ? 400 : 0);
      if (Math.abs(x - 960) < 300) continue;
      K.figurante(x, 1080, 0.36, 90 + i, { t, pose: ['copo', 'solta', 'cruzados', 'celular'][i % 4] });
      forma(() => retR(x - 140, 800, 280, 26, 6), '#4a2e22', 4);
      garrafa(x - 60, 800, 90, '#5a3418', '#f0e6c8'); forma(() => retR(x + 20, 740, 34, 60, 4), 'rgba(230,200,140,0.6)', 3);
    }
  });
}
function barMesa() {
  forma(() => { ctx.moveTo(240, 700); ctx.lineTo(1680, 700); ctx.lineTo(2400, 1500); ctx.lineTo(-480, 1500); ctx.closePath(); }, '#6a4128', 6);
  forma(() => { ctx.moveTo(240, 700); ctx.lineTo(1680, 700); }, null, 6, '#8a5a38');
  ctx.save(); ctx.beginPath(); ctx.moveTo(240, 700); ctx.lineTo(1680, 700); ctx.lineTo(2400, 1500); ctx.lineTo(-480, 1500); ctx.clip();
  for (let i = 0; i < 12; i++) { ctx.strokeStyle = 'rgba(30,15,5,0.25)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(240 + i * 120, 700); ctx.quadraticCurveTo(lerp(240, -480, 0.5) + i * 240, 1100, -480 + i * 260, 1500); ctx.stroke(); }
  forma(() => elipse(900, 820, 70, 22), 'rgba(0,0,0,0.15)', 0);
  ctx.restore();
  forma(() => retR(700, 730, 140, 90, 10), '#e8e0d0', 3); texto(ctx, 'bar do Zé', 770, 775, 20, '#6a3a2a', 800); // porta-copo
  // copo dela
  forma(() => { ctx.moveTo(1180, 600); ctx.lineTo(1250, 600); ctx.lineTo(1240, 730); ctx.lineTo(1190, 730); ctx.closePath(); }, 'rgba(230,200,150,0.55)', 4);
}
CENA.bar = (t, k) => {
  const ins = inserto(t, [[tPalavra('09', 'senti') + 0.6, tPalavra('09', 'senti') + 2.4, 'olho']]);
  if (ins) { closeOlho(t, ins[0], ['#3a2420', '#2a1a1c']); return; }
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
  prof(3.4, () => { garrafa(160, 1000, 760, '#2f4a3a', '#d9a93a'); }, 14);
  acabamento(t, { tinta: 'rgba(255,150,80,0.05)', vinheta: 0.62 });
};

// =============== ATO 2B — calçada, o Rafa ao vivo ===============
function ruaNoite(t, desloc = 0) {
  prof(70, () => {
    ctx.fillStyle = gradV(-400, 700, ['#0b0a16', '#1c1830', '#2a2240']); ctx.fillRect(-2000, -800, W + 4000, 1600);
    for (let i = 0; i < 40; i++) { ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.fillRect(-1800 + ruido(i) * 5000, -500 + ruido(i * 3) * 600, 3, 3); }
    for (let i = 0; i < 12; i++) K.predio(-1700 + i * 480 + desloc * 0.3, 180 + ruido(i + 21) * 200, 440, 700, { cor: ['#1f1a2a', '#241c26', '#1a1a26'][i % 3], sem: i + 80, noite: 1, loja: i % 3 === 1, toldo: '#3a3450', tipo: i % 2 ? 'tijolo' : 'reboco' });
    K.chao(-2000, 640, W + 4000, 1400, { tipo: 'calcada', cor: '#22202a' });
  }, 10);
}
function rafaCorpo(x, y, s, o = {}) {
  const yc = y - 1150 * s;
  const pose = o.braco ? 'nenhum' : (o.humor === 'assustado' ? 'solta' : 'bolso');
  if (!o.braco) bracosCorpo(x, yc, y, s, '#2f8a86', '#8d5a3b', pose, false);
  tronco(x, yc + 300 * s, y - 540 * s, s, '#2f8a86');
  pernas(x, y - 560 * s, y, s, '#2e3a4a', '#e8e2d8');
  if (!o.braco) bracosCorpo(x, yc, y, s, '#2f8a86', '#8d5a3b', pose, true);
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
    prof(14, () => { // fachada do bar: tijolo, janelas com gente dentro, porta, mesinhas na calçada, vaso, poste
      forma(() => ctx.rect(460, 160, 1100, 720), '#4a2a26', 6); K.textura(464, 164, 1092, 712, 'tijolo', '#4a2a26', 12);
      for (const jx of [520, 1100]) { ctx.fillStyle = 'rgba(255,190,110,0.75)'; ctx.fillRect(jx, 300, 400, 300); for (let k = 0; k < 3; k++) { ctx.fillStyle = 'rgba(40,20,20,0.8)'; ctx.beginPath(); elipse(jx + 70 + k * 130, 470, 26, 30); ctx.fill(); ctx.fillRect(jx + 40 + k * 130, 500, 60, 100); } forma(() => ctx.rect(jx, 300, 400, 300), null, 8, '#2a1a1a'); forma(() => { ctx.moveTo(jx + 200, 300); ctx.lineTo(jx + 200, 600); }, null, 6, '#2a1a1a'); }
      K.porta(940, 380, 140, 500, { cor: '#3a2420', vidro: 'rgba(255,190,110,0.7)' });
      for (const mx of [300, 1720]) { forma(() => elipse(mx, 880, 90, 16), '#5a5a62', 4); forma(() => ctx.rect(mx - 6, 880, 12, 130), '#3a3a3a', 3); for (const l of [-1, 1]) forma(() => retR(mx + l * 120 - 30, 900, 60, 14, 4), '#8a6a4a', 3); }
      K.vaso(420, 1010, 0.8, { tipo: 'folhagem' }); K.vaso(1600, 1010, 0.8, { tipo: 'espada' });
      K.poste(2000, 1010, 1, 1, -1); K.carro(-300, 1010, 0.9, '#3a4a6a');
      ctx.font = `800 70px ${FONTE}`; ctx.textAlign = 'center'; ctx.shadowColor = '#5fd1e0'; ctx.shadowBlur = 26; ctx.fillStyle = '#bff4ff';
      ctx.fillText('bar do Zé', 1010, 240); ctx.shadowBlur = 0;
      K.chao(-1200, 1010, W + 2400, 200, { tipo: 'calcada', cor: '#2a2830' });
      brilho(1010, 600, 700, 'rgba(255,170,90,A)', 0.25);
    });
    let rx = 1000, rs = 0.6, humor = 'serio';
    if (t >= M.recua) { rs = 0.54; humor = 'assustado'; }
    if (t >= M.rafa_sai) { const e = entre(t, M.rafa_sai, M.rafa_sai + 1.6); rx = lerp(1000, 1900, e); rs = lerp(0.54, 0.4, e); }
    prof(10, () => { K.sombra(rx, 1010, rs); rafaCorpo(rx, 1010, rs, { t, humor, braco: t < M.recua }); });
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
