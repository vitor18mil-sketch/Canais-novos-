// ATO 0 (mercado, ponto, feira de longe, celular), ATO 1 (feira) e ATO 1B (parque).
const CENA = {};

// Marina rindo com as amigas, virada pra elas (modo normal)
function rindo(t, sem = 0) {
  return { modo: 'normal', virada: -0.55, piscada: 0.82 + 0.18 * Math.sin(t * 7 + sem), fala: 0.3 + 0.3 * Math.abs(Math.sin(t * 9 + sem)),
    inclinacao: -0.08 + Math.sin(t * 9 + sem) * 0.04, olhar: { x: -1, y: 0 } };
}
// o grupo: amiga 1, Marina, amiga 2 (pés em y)
function grupo(x, y, s, t, o = {}) {
  const hum = o.humor || 'rindo', b = hum === 'rindo' ? Math.sin(t * 8) * 0.05 : 0;
  amigaCorpo(x - 220 * s / 0.46, y, s * 0.96, 1, hum, b);
  amigaCorpo(x + 220 * s / 0.46, y + 6, s * 0.95, 2, hum, -b);
  marinaCorpo(x, y, s, Object.assign({ t }, o.marina || rindo(t)));
}

// =============== ATO 0 — mercado (tarde) ===============
CENA.mercado = (t, k) => {
  cam({ fx: 1150, fy: 430, zf: 12, z: k * 0.07 }); naMao(t, 0.8);
  prof(60, () => {
    ctx.fillStyle = gradV(-300, 1200, ['#efe2c8', '#e2cfa8', '#b9a07c']); ctx.fillRect(-1500, -600, W + 3000, 2000);
    for (let i = 0; i < 8; i++) { // janelas com sol da tarde
      const x = -400 + i * 420;
      ctx.fillStyle = 'rgba(255,236,190,0.95)'; ctx.fillRect(x, 120, 300, 340);
      forma(() => ctx.rect(x, 120, 300, 340), null, 6, '#8c7458');
      forma(() => { ctx.moveTo(x + 150, 120); ctx.lineTo(x + 150, 460); ctx.moveTo(x, 290); ctx.lineTo(x + 300, 290); }, null, 5, '#8c7458');
    }
    ctx.fillStyle = gradV(560, 1400, ['#cbb894', '#a88f6c']); ctx.fillRect(-1500, 560, W + 3000, 1400);
    for (let i = 0; i < 9; i++) { ctx.fillStyle = 'rgba(255,255,240,0.9)'; ctx.fillRect(-300 + i * 330, 30, 200, 16); }
  }, 8);
  prof(22, () => { // gôndolas do fundo, dos dois lados do corredor
    for (const gx of [-300, 1820]) {
      forma(() => ctx.rect(gx, 260, 560, 640), '#d8d2c6', 5);
      for (let r = 0; r < 4; r++) {
        forma(() => ctx.rect(gx, 300 + r * 150, 560, 14), '#9a8f80', 3);
        for (let i = 0; i < 9; i++) {
          const c = ['#3f7d6a', '#e0b84a', '#4f6fa8', '#e7e1d2', '#8a6bb0', '#d98d3a'][(i + r * 2) % 6];
          forma(() => ctx.rect(gx + 12 + i * 60, 300 + r * 150 - 70 - ruido(i + r) * 30, 48, 70 + ruido(i + r) * 30), c, 3);
        }
      }
    }
  });
  prof(12, () => grupo(1150, 900, 0.42, t));
  prof(3, () => { // a prateleira atrás da qual o Caio se esconde
    const prateleira = (y) => {
      forma(() => ctx.rect(-200, y, W + 400, 26), '#8d8376', 5);
      for (let i = 0; i < 24; i++) {
        const c = ['#3f7d6a', '#e0b84a', '#4f6fa8', '#efe9dc', '#8a6bb0', '#d98d3a', '#5b8f3e'][i % 7];
        const h = 120 + ruido(i * 3) * 80;
        forma(() => ctx.rect(-180 + i * 95, y - h, 80, h), c, 4);
      }
    };
    prateleira(250); prateleira(1080);
    forma(() => ctx.rect(-200, -400, 520, 1800), '#9b917f', 6);
    forma(() => ctx.rect(1760, -400, 520, 1800), '#9b917f', 6);
  });
  acabamento(t, { tinta: 'rgba(255,190,110,0.06)', vinheta: 0.5 });
};

// =============== ATO 0 — ponto de ônibus (entardecer) ===============
CENA.ponto = (t, k) => {
  cam({ fx: 1200, fy: 430, zf: 15, z: k * 0.05 }); naMao(t, 0.8);
  prof(80, () => ceu(['#3a2a5a', '#8a4a6a', '#e07a52', '#f2b26a'], '#3b2740', 0.35), 10);
  prof(16, () => {
    ctx.fillStyle = '#5a5560'; ctx.fillRect(-1200, 860, W + 2600, 120);  // calçada do outro lado
    forma(() => ctx.rect(900, 380, 760, 20), '#3a4250', 5);              // abrigo do ponto
    forma(() => ctx.rect(920, 400, 14, 480), '#3a4250', 4); forma(() => ctx.rect(1626, 400, 14, 480), '#3a4250', 4);
    ctx.fillStyle = 'rgba(190,220,235,0.16)'; ctx.fillRect(934, 400, 692, 380);
    forma(() => retR(1660, 300, 70, 70, 35), '#e8d36a', 4); forma(() => ctx.rect(1690, 370, 10, 510), '#3a4250', 3);
    const ajeita = k > M.onibus - TL.cenas.find(c => c.nome === 'ponto').ini + 1.2;
    const m = ajeita ? { modo: 'normal', virada: -0.25, piscada: piscaAuto(t, 1), fala: 0.15, olhar: { x: -0.6, y: 0 } } : rindo(t);
    grupo(1250, 880, 0.38, t, { marina: m });
  });
  prof(13, () => { // rua
    ctx.fillStyle = '#2f2c36'; ctx.fillRect(-1200, 980, W + 2600, 700);
    for (let i = 0; i < 16; i++) { ctx.fillStyle = '#d8cfa0'; ctx.fillRect(-1100 + i * 260, 1080, 140, 14); }
  });
  // o ônibus passa entre os dois e tapa a vista
  const tb = t - M.onibus;
  if (tb > -0.4 && tb < 2.0) prof(12, () => {
    const x = lerp(-2400, 2800, (tb + 0.4) / 2.4);
    forma(() => retR(x, 420, 1500, 560, 30), '#e7e3da', 7);
    forma(() => ctx.rect(x, 760, 1500, 70), '#3f7d6a', 0);
    for (let i = 0; i < 6; i++) forma(() => retR(x + 60 + i * 235, 470, 200, 220, 14), '#3d4a5c', 5);
    for (const r of [260, 1200]) forma(() => elipse(x + r, 990, 70, 70), '#1b1a20', 6);
    texto(ctx, '702 CENTRO', x + 1380, 450, 30, '#ffb74a', 800);
  }, 6, 2);
  prof(3.2, () => { // o ponto do Caio: poste e vidro em primeiro plano
    forma(() => ctx.rect(120, -200, 70, 1500), '#3a4250', 6);
    ctx.fillStyle = 'rgba(190,220,235,0.18)'; ctx.fillRect(1500, -200, 700, 1500);
    forma(() => ctx.rect(1490, -200, 24, 1500), '#3a4250', 5);
  });
  acabamento(t, { tinta: 'rgba(255,140,80,0.07)', vinheta: 0.55 });
};

// =============== cenário da feira ===============
function feiraFundo(t, o = {}) {
  const ap = o.apagado || 0, noite = o.noite || 0;
  prof(80, () => {
    ceu(noite > 0.5 ? ['#0d0a18', '#1c1430', '#2b2040', '#3a2a4a'] : ['#24183a', '#5a2d55', '#b8504f', '#e98a52'], '#20162b', 0.55 * (1 - ap * 0.6) * (1 - noite * 0.4));
    ctx.fillStyle = noite > 0.5 ? '#231b26' : '#3b2a30'; ctx.fillRect(-3000, 690, W + 6000, 2000);
  }, 10);
  prof(14, () => varal(t, ap + (o.fechando || 0) * 0.5, 1));
  prof(13, () => {
    barraca(-60, 300, 460, '#e9dcc0', '#3f6f8e', ['#c9a44a', '#6c8f4e', '#e2c27d', '#7a5a9a'], o.fechando);
    barraca(1560, 290, 440, '#e9dcc0', '#3f6f5e', ['#d9b56a', '#7a5a9a', '#6c8f4e'], o.fechando);
    barraca(-700, 310, 420, '#d8cba8', '#6a4f7e', ['#e2c27d', '#6c8f4e'], o.fechando);
    barraca(2200, 300, 420, '#d8cba8', '#8a7a3a', ['#c9a44a', '#7a5a9a'], o.fechando);
  });
}
function multidao(t, parado, centro = 1250, livre = 330, grupos = [[9, 8.2], [7.4, 6.6], [5.8, 5]], qtd = 12) {
  for (const g of grupos) prof(g[0], () => {
    for (let i = 0; i < qtd; i++) {
      const z = g[0] - (i % 2) * (g[0] - g[1]), esc = 10 / z;
      const x = centro + (ruido(i * 7 + g[0] * 13) - 0.5) * 2600 + (parado ? 0 : Math.sin(t * 0.3 + i) * 30);
      if (Math.abs(x - centro) < livre) continue;
      silhueta(x, 470 + 330 * esc, 0.72 * esc, i % 2 ? '#2a1e33' : '#35263f', parado ? 0 : Math.sin(t * 2.2 + i) * 4);
    }
  });
}

// =============== ATO 0 — a feira de longe (noite) ===============
CENA.feira_longe = (t, k) => {
  cam({ fx: 1250, fy: 420, zf: 10, z: 0.5 + k * 0.05, px: -k * 14 });
  naMao(t, 0.9);
  feiraFundo(t, { noite: 0.4 });
  prof(10, () => grupo(1250, 820, 0.34, t));
  multidao(t, false, 1250, 260);
  // gente passando bem perto da câmera, tapando a vista de vez em quando
  for (const [a, dir] of [[1.0, 1], [6.4, -1]]) {
    const e = (k - a) / 1.6;
    if (e > 0 && e < 1) camada(16, () => silhueta(lerp(-500, 2400, dir > 0 ? e : 1 - e), 1500, 3.2, '#1a1220'));
  }
  prof(6.2, () => varal(t, 0, 0));
  acabamento(t, { vinheta: 0.62 });
};

// =============== ATO 0 — o celular ===============
CENA.celular = (t, k) => {
  const baixa = entre(t, tf('n05') - 0.1, tf('n05') + 1.4);
  cam({ fx: 1250, fy: 420, zf: 10, z: 0.3, foco: 1 });
  // fundo: a feira ao entardecer, desfocada enquanto ele olha o celular
  camada(lerp(14, 2, baixa), () => { const f = C.foco; C.foco = 0; feiraFundo(t); grupo(1250, 820, 0.34, t); C.foco = f; });
  if (baixa > 0.02) camada(lerp(14, 4, baixa), () => { const f = C.foco; C.foco = 0; multidao(t, false, 1250, 260); C.foco = f; });
  // conversa: última mensagem dele, sem resposta há meses
  const msgs = [{ de: 'eu', txt: 'oi, tudo bem?', info: 'Entregue · 14 de março' }];
  const frase1 = 'você vem sábado?', frase2 = 'oi';
  let dig = '';
  if (t >= M.digita1 && t < M.apaga1) dig = frase1.slice(0, Math.floor(clamp((t - M.digita1) / 2.2, 0, 1) * frase1.length));
  else if (t >= M.apaga1 && t < M.digita2) dig = frase1.slice(0, Math.ceil((1 - clamp((t - M.apaga1) / 1.1, 0, 1)) * frase1.length));
  else if (t >= M.digita2 && t < M.apaga2) dig = frase2.slice(0, Math.floor(clamp((t - M.digita2) / 0.6, 0, 1) * 2));
  else if (t >= M.apaga2 && t < M.apaga2 + 1.4) dig = frase2.slice(0, t < M.apaga2 + 1.0 ? 2 : (t < M.apaga2 + 1.2 ? 1 : 0));
  const chat = telaChat('Marina', msgs, t, { digitando: dig, status: 'visto por último há 4 meses' });
  const tela = c => {
    chat(c);
    const a = t - M.audio_rafa;
    if (a > 0) { // áudio do Rafa chega por cima
      const e = clamp(a / 0.25, 0, 1);
      c.save(); c.translate(0, (1 - e) * -60); c.globalAlpha = e;
      c.fillStyle = '#27334a'; c.beginPath(); c.roundRect(-72, -144, 144, 58, 12); c.fill();
      c.fillStyle = '#2f8a86'; c.beginPath(); c.arc(-52, -126, 11, 0, 7); c.fill();
      texto(c, 'R', -52, -126, 11, '#fff', 800);
      texto(c, 'Rafa', -36, -131, 11, '#fff', 800, 'left');
      texto(c, 'mensagem de voz · 0:07', -36, -119, 8, '#a8b6cc', 500, 'left');
      const prog = falando('n04', t) ? (t - tf('n04')) / (tfim('n04') - tf('n04')) : (t > tfim('n04') ? 1 : 0);
      for (let i = 0; i < 26; i++) {
        const h = 3 + ruido(i * 5) * 12;
        c.fillStyle = i / 26 < prog ? '#5fd1c2' : '#6b7890';
        c.fillRect(-64 + i * 5, -100 - h / 2, 3, h);
      }
      c.restore();
    }
  };
  const y = 820 + baixa * 1100;
  P.maoCaio(ctx, 960 + Math.sin(t * 1.1) * 6, y, 2.35, { pose: 'celular', lado: 1, tela, t, semPulseira: true });
  acabamento(t, { vinheta: 0.55 });
};

// =============== ATO 1 — a feira: o pedido ===============
function maosFeira(t, fase) {
  // fase 'segura': as duas mãos segurando a pulseira | 'senhora': mão aberta com a pulseira pendurada
  // 'amarra': amarrando no pulso direito, depois as mãos descem
  if (fase === 'segura') {
    const mexe = Math.sin(t * 6) * 5;
    P.maoCaio(ctx, 690, 960 + mexe, 1.5, { pose: 'segura', lado: -1, rot: 0.35, semPulseira: true });
    P.maoCaio(ctx, 1230, 960 - mexe, 1.5, { pose: 'segura', lado: 1, rot: -0.35, semPulseira: true });
    forma(() => { ctx.moveTo(790, 830 + mexe); ctx.bezierCurveTo(900, 900, 1030, 900, 1130, 830 - mexe); }, null, 9, COR.pulseira);
    forma(() => elipse(960, 885, 14, 10), COR.pulseira, 3);
    return;
  }
  if (fase === 'senhora') {
    P.maoCaio(ctx, 1380, 1010, 1.6, { pose: 'aberta', lado: 1, rot: -0.25, semPulseira: true, t });
    forma(() => { ctx.moveTo(1340, 870); ctx.bezierCurveTo(1300, 960, 1380, 1000, 1420, 880); }, null, 8, COR.pulseira);
    return;
  }
  const e = entre(t, M.amarra, M.amarra + 1.0), desce = entre(t, tf('05') + 1.0, M.silencio_ini) * 900;
  P.maoCaio(ctx, 1150, 980 + desce, 1.55, { pose: 'aberta', lado: 1, rot: -0.5, semPulseira: e < 0.85, t });
  if (e < 1) { // a outra mão dando o nó
    const w = Math.sin(t * 14) * 10;
    P.maoCaio(ctx, 860 + w, 990 + desce, 1.5, { pose: 'segura', lado: -1, rot: 0.9, semPulseira: true });
    forma(() => { ctx.moveTo(1050, 1015 + desce); ctx.quadraticCurveTo(1000, 950 + w, 930, 960 + desce); }, null, 8, COR.pulseira);
  }
}
function feiraVistaSenhora(t) {
  const push = entre(t, tf('04') - 0.2, tfim('04'));
  cam({ fx: 960, fy: 420, zf: 10, z: 3 + push * 2.6 + (t - M.giro_senhora) * 0.04 });
  naMao(t, 0.8 + push * 0.6);
  feiraFundo(t);
  prof(10, () => {
    // barraca da senhora: toldo, varão com pulseiras vermelhas penduradas, lampião
    forma(() => ctx.rect(560, 150, 800, 18), '#4a3a2a', 4);
    for (let i = 0; i < 16; i++) {
      const x = 590 + i * 48, l = 60 + ruido(i) * 40, bal = Math.sin(t * 1.5 + i) * 4;
      forma(() => { ctx.moveTo(x, 168); ctx.quadraticCurveTo(x + bal, 168 + l, x + 10, 168 + l * 0.4); }, null, 5, COR.pulseira);
    }
    brilho(1300, 230, 220, 'rgba(255,190,110,A)', 0.55);
    forma(() => retR(1285, 200, 30, 44, 8), '#ffd890', 3);
    P.senhora(ctx, 960, 400, 0.8);
    const b = bocaDe('senhora', t);
    if (b > 0.05) forma(() => elipse(960, 400 + 64 * 0.8, 12, 3 + 10 * b), '#4a1020', 3);
    forma(() => retR(480, 640, 960, 46, 8), '#6a4a5a', 5);              // mesa com toalha roxa
    forma(() => { ctx.moveTo(480, 686); ctx.lineTo(1440, 686); ctx.lineTo(1470, 980); ctx.lineTo(450, 980); ctx.closePath(); }, '#4b2a63', 5);
    for (let i = 0; i < 5; i++) forma(() => retR(560 + i * 170, 590, 70, 60, 10), ['#8a7a5a', '#5a6a8a', '#7a5a6a', '#6a7a5a', '#8a6a4a'][i], 4);
  });
  multidao(t, false, 960, 600, [[6, 5.2]], 8);
  ctx.save(); ctx.translate(C.px * 0.9, 0); maosFeira(t, 'senhora'); ctx.restore();
}
function feiraVistaMarina(t, cIni) {
  const ap = entre(t, M.silencio_ini, M.silencio_ini + 0.3) * (1 - entre(t, M.silencio_fim - 0.2, M.silencio_fim));
  const parado = ap > 0.5;
  const voltou = t >= M.giro_volta;
  const dolly = entre(t, M.vira, M.close);
  let z = voltou ? 0.4 + entre(t, tf('05'), tfim('05') + 0.3) * 1.5 : (t - cIni) * 0.05;
  z = lerp(z, 8.2, dolly) + Math.max(0, t - M.close) * 0.06;
  cam({ fx: 1250, fy: 380, zf: 10, z });
  C.px = lerp(0, 960 - 1250, dolly); C.py = lerp(0, 90, dolly);
  naMao(t, 1 + dolly * 0.4);
  if (!voltou) C.px += 750 * Math.pow(1 - entre(t, cIni, cIni + 0.55), 2);
  C.foco = 0.35 + 0.65 * entre(t, M.para_de_rir, M.vira + 0.3);
  feiraFundo(t, { apagado: ap });
  // Marina
  let m;
  const congelado = parado && t < M.para_de_rir;
  if (t < M.para_de_rir) m = rindo(congelado ? M.silencio_ini : t);
  else if (t < M.obedece) {
    const v = entre(t, M.vira, M.vira + 0.7);
    m = { modo: 'normal', virada: lerp(-0.55, 0, v), olhar: { x: lerp(-1, 0, v), y: 0 }, fala: 0,
      piscada: piscadas(t, [M.pisca + 0.1]), inclinacao: 0 };
  } else m = { modo: 'obediencia', virada: 0, olhar: { x: 0, y: 0 } };
  const humor = t < M.para_de_rir + 0.15 ? 'rindo' : 'seria';
  prof(10, () => grupo(1250, 900, 0.46, congelado ? M.silencio_ini : t, { humor, marina: Object.assign({ t }, m) }));
  multidao(t, parado);
  prof(6.2, () => varal(t, ap, 0));
  // mãos: primeiro segurando a pulseira, depois amarrando e descendo
  ctx.save(); ctx.translate(C.px * 0.9, 0);
  camada(5 * C.foco, () => maosFeira(t, voltou ? 'amarra' : 'segura'));
  ctx.restore();
  return ap;
}
CENA.feira = (t, k, cena) => {
  if (t >= M.titulo) { titulo(t - M.titulo); return { semLegenda: true }; }
  const g1 = giro(t, M.giro_senhora, 1), g2 = giro(t, M.giro_volta, -1);
  let ap = 0;
  const senhora = t >= M.giro_senhora && t < M.giro_volta;
  const off = g1.off + g2.off, vel = g1.vel + g2.vel;
  if (senhora) feiraVistaSenhora(t); else ap = feiraVistaMarina(t, cena.ini);
  // o deslocamento do giro é aplicado depois, na tela inteira, com borrão
  if (off) {
    const b = borraoCv.getContext('2d'); b.setTransform(1, 0, 0, 1, 0, 0); b.clearRect(0, 0, W, H); b.drawImage(cv, 0, 0);
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#120c18'; ctx.fillRect(0, 0, W, H); ctx.drawImage(borraoCv, off, 0); ctx.restore();
  }
  borraoMovimento(Math.min(420, vel / FPS));
  if (k < 0.55) borraoMovimento(Math.min(420, 750 * 2 * (1 - entre(t, cena.ini, cena.ini + 0.55)) / 0.55 / FPS));
  acabamento(t, { escuro: ap * 0.35, vinheta: 0.62 + entre(t, M.vira, M.close) * 0.15 });
};

// =============== ATO 1B — o parque (o dia em que parece dar certo) ===============
function parqueFundo(t, desloc = 0, sentado = 0) {
  prof(80, () => {
    ctx.fillStyle = gradV(-300, 700, ['#8fb9d8', '#cfe0dc', '#f6dcae']); ctx.fillRect(-3000, -800, W + 6000, 1600);
    for (let i = 0; i < 26; i++) { ctx.fillStyle = '#6f8f6a'; ctx.beginPath(); elipse(-2000 + i * 230, 560, 160, 110); ctx.fill(); }
    ctx.fillStyle = '#7fa86a'; ctx.fillRect(-3000, 600, W + 6000, 2000);
  }, 9);
  prof(30, () => { // lago
    ctx.fillStyle = gradV(620, 760, ['#7fb0c8', '#5f90b0']); ctx.beginPath(); elipse(900, 690, 1700, 90); ctx.fill();
    for (let i = 0; i < 30; i++) { ctx.fillStyle = `rgba(255,250,230,${0.5 * (0.5 + 0.5 * Math.sin(t * 3 + i))})`; ctx.fillRect(-500 + ruido(i) * 2800, 650 + ruido(i * 2) * 70, 26, 3); }
  });
  prof(16, () => { // árvores passando
    for (let i = -6; i < 20; i++) {
      const x = ((i * 520 + desloc) % 10400 + 10400) % 10400 - 3000, h = 520 + ruido(i + 40) * 160;
      forma(() => retR(x - 26, 900 - h * 0.55, 52, h * 0.6, 14), '#6a4a34', 5);
      forma(() => { elipse(x, 900 - h * 0.62, 190, 150); }, ruido(i) > 0.5 ? '#4f7f4a' : '#5f8f4e', 6);
      forma(() => { elipse(x - 90, 900 - h * 0.5, 110, 90); }, '#4a7444', 5);
    }
  });
  prof(10, () => { // caminho
    ctx.fillStyle = '#d9c7a0'; ctx.beginPath(); ctx.moveTo(-2000, 1500); ctx.lineTo(700, 880); ctx.lineTo(1250, 880); ctx.lineTo(3800, 1500); ctx.fill();
    if (sentado) { forma(() => retR(-200, 880, 900, 40, 8), '#7a5a3a', 5); }
  });
}
CENA.parque = (t, k) => {
  const S = TL.cenas.find(c => c.nome === 'parque');
  const maos = t >= M.pega_mao && t < tf('n09');
  const banco = t >= M.banco;
  const semPiscar = t >= M.trilha_corta;
  if (maos) {
    // close: ela pega a mão dele; a pulseira bem no meio
    const e = entre(t, M.pega_mao, M.pega_mao + 0.8);
    cam({ fx: 960, fy: 540, zf: 4, z: 0, foco: 1 }); naMao(t, 0.6);
    camada(14, () => { ctx.fillStyle = gradV(0, H, ['#d9c7a0', '#c7b48c']); ctx.fillRect(0, 0, W, H); ctx.fillStyle = '#7fa86a'; ctx.fillRect(0, 0, W, 300); });
    P.maoCaio(ctx, 860 + C.px, 820 + C.py, 2.2, { pose: 'aberta', lado: 1, rot: -1.2, t });
    maoMarina(lerp(1900, 1170, e) + C.px, lerp(300, 520, e) + C.py, 2.0, -2.3, { pose: 'segura' });
    acabamento(t, { tinta: 'rgba(255,200,120,0.07)', vinheta: 0.45 });
    return;
  }
  if (!banco) {
    // andando lado a lado
    cam({ fx: 960, fy: 520, zf: 4.5, z: 0, foco: 0.8 }); andando(t, 0.8);
    parqueFundo(t, -k * 90);
    const olhaPulseira = falando('n09', t) ? 1 : 0;
    const rindoAgora = falando('n08', t) || falando('n07', t);
    const s = 1.25, bob = Math.abs(Math.sin(t * Math.PI * 1.9)) * -10;
    prof(4.5, () => marina(1330, 540 + bob, s, {
      t, modo: 'normal', virada: -0.3, olhar: { x: olhaPulseira ? -0.4 : -0.3, y: olhaPulseira ? 1 : 0 },
      piscada: rindoAgora ? 0.55 : piscaAuto(t, 2), inclinacao: rindoAgora ? Math.sin(t * 8) * 0.03 : 0.02 }), 12);
    acabamento(t, { tinta: 'rgba(255,200,120,0.06)', vinheta: 0.42 });
    return;
  }
  // sentados no banco; ela encosta a cabeça no ombro dele
  const enc = entre(t, M.encosta, M.encosta + 1.3);
  const aperta = entre(t, M.trilha_corta, M.trilha_corta + 3.0);
  cam({ fx: 960, fy: 560, zf: 3, z: aperta * 0.4, foco: 0.7 }); naMao(t, 0.5);
  parqueFundo(t, 0, 1);
  const x = lerp(1420, 1560, enc), y = lerp(520, 640, enc), s = lerp(1.1, 1.75, enc);
  prof(3, () => marina(x, y, s, {
    t, modo: 'normal', virada: lerp(-0.35, -0.65, enc), inclinacao: lerp(0, 0.38, enc),
    olhar: { x: lerp(-0.3, -1, enc), y: 0 }, piscada: semPiscar ? 0 : piscaAuto(t, 4) }), 10);
  acabamento(t, { tinta: `rgba(255,200,120,${0.07 * (1 - aperta)})`, vinheta: 0.42 + aperta * 0.25 });
};
