// ATO 0 (mercado, ponto, feira de longe, celular), ATO 1 (feira) e ATO 1B (parque).
const CENA = {};

// Marina rindo com as amigas, virada pra elas (modo normal)
function rindo(t, sem = 0) {
  return { modo: 'normal', virada: -0.55, piscada: 0.82 + 0.18 * Math.sin(t * 7 + sem), fala: 0.3 + 0.3 * Math.abs(Math.sin(t * 9 + sem)),
    inclinacao: -0.08 + Math.sin(t * 9 + sem) * 0.04, olhar: { x: -1, y: 0 } };
}
// o grupo: amiga 1, Marina, amiga 2 (pés em y). As amigas piscam fora de sincronia, olham pra Marina,
// reagem quando ela fica séria. o.poses = [amiga1, amiga2]; o.marina = opções da Marina (pode ter pose)
function grupo(x, y, s, t, o = {}) {
  const hum = o.humor || 'rindo', b = hum === 'rindo' ? Math.sin(t * 8) * 0.05 : 0;
  const poses = o.poses || ['solta', 'solta'], reage = hum !== 'rindo';
  const a = (tipo, sx, sem, dy) => amigaCorpo(x + sx * 220 * s / 0.46, y + dy, s * (tipo === 1 ? 0.96 : 0.95), tipo, hum === 'rindo' ? (Math.sin(t * 0.9 + sem) > 0.6 ? 'sorrindo' : 'rindo') : 'seria',
    sx * b, { t, pose: poses[tipo - 1], virada: reage ? -sx * 0.7 : -sx * (0.35 + Math.sin(t * 0.5 + sem) * 0.25), piscada: o.congelado ? 0 : piscaAuto(t, sem * 1.7), sobrancelha: reage ? 1 : 0 });
  a(1, -1, 1, 0); a(2, 1, 2, 6);
  marinaCorpo(x, y, s, Object.assign({ t }, o.marina || rindo(t)));
}

// =============== ATO 0 — mercado (tarde) ===============
CENA.mercado = (t, k) => {
  cam({ fx: 1150, fy: 430, zf: 12, z: k * 0.07 }); naMao(t, 0.8);
  prof(60, () => { // parede do fundo, placas penduradas, luz fria do mercado
    K.parede(-1500, -600, W + 3000, 1180, { cor: '#e6dcc4', tipo: 'reboco', sem: 3 });
    ctx.fillStyle = '#3f7d6a'; ctx.fillRect(-1500, 300, W + 3000, 46);
    texto(ctx, 'HORTIFRUTI  ·  MERCEARIA  ·  PADARIA  ·  LATICÍNIOS  ·  HORTIFRUTI  ·  MERCEARIA', 960, 323, 30, '#eaf5e8', 900);
    K.porta(1560, 170, 180, 400, { cor: '#8a9296', placa: 'SÓ FUNCIONÁRIOS', macaneta: 'alavanca', vidro: '#2a3038', almofadas: false });
    for (const [px, txt, cor] of [[380, 'OFERTA', '#e0b84a'], [1240, 'FRUTAS', '#3f7d6a'], [-120, 'BEBIDAS', '#4f6fa8']]) {
      forma(() => { ctx.moveTo(px - 60, -100); ctx.lineTo(px - 60, 60); ctx.moveTo(px + 60, -100); ctx.lineTo(px + 60, 60); }, null, 2);
      forma(() => retR(px - 110, 60, 220, 70, 8), cor, 4); texto(ctx, txt, px, 95, 34, '#ffffff', 900);
    }
    for (let i = 0; i < 9; i++) K.luminaria(-300 + i * 330, -40, 220);
    K.chao(-1500, 580, W + 3000, 1400, { tipo: 'piso', cor: '#d8d0c0', fileira: 20 });
    ctx.fillStyle = 'rgba(255,255,255,0.12)'; for (let i = 0; i < 9; i++) ctx.fillRect(-300 + i * 330 + 40, 620, 140, 300); // reflexo das luzes no piso
  }, 8);
  prof(22, () => { // gôndolas cheias dos dois lados, banca de frutas no fundo, carrinho
    K.gondola(-420, 200, 640, 720, 3); K.gondola(1750, 200, 640, 720, 9);
    forma(() => retR(620, 640, 760, 60, 6), '#8a6a40', 4);
    for (let i = 0; i < 5; i++) K.caixote(630 + i * 150, 600, 140, 20 + i);
    K.carrinho(400, 930, 0.9);
    K.figurante(1500, 930, 0.33, 31, { t, pose: 'cesta' });
  });
  prof(12, () => grupo(1150, 900, 0.42, t, { poses: ['cesta', 'celular'] }));
  prof(3, () => { // a prateleira atrás da qual o Caio se esconde (produtos de verdade, com preço)
    const prateleira = (y, sem) => { K.produtos(-180, y, W + 360, sem); forma(() => ctx.rect(-200, y, W + 400, 26), '#8d8376', 5); };
    prateleira(250, 5); prateleira(1080, 11);
    forma(() => ctx.rect(-200, -400, 520, 1800), '#9b917f', 6);
    forma(() => ctx.rect(1760, -400, 520, 1800), '#9b917f', 6);
    for (let j = 0; j < 12; j++) { ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.beginPath(); elipse(300, -300 + j * 140, 6, 14); ctx.fill(); ctx.beginPath(); elipse(1780, -300 + j * 140, 6, 14); ctx.fill(); }
  });
  acabamento(t, { tinta: 'rgba(255,190,110,0.06)', vinheta: 0.5 });
};

// =============== ATO 0 — ponto de ônibus (entardecer) ===============
CENA.ponto = (t, k) => {
  cam({ fx: 1200, fy: 430, zf: 15, z: k * 0.05 }); naMao(t, 0.8);
  prof(80, () => ceu(['#3a2a5a', '#8a4a6a', '#e07a52', '#f2b26a'], '#3b2740', 0.35), 10);
  prof(30, () => { // quarteirão do outro lado: lojas, prédios, árvores
    K.predio(-700, 140, 560, 620, { cor: '#6a5060', sem: 2, noite: 0.6, loja: true, letreiro: 'FARMÁCIA', toldo: '#3f6f5e', lojaLuz: '#f2dca8' });
    K.predio(-100, 60, 480, 700, { cor: '#7a6a5a', sem: 5, noite: 0.6, tipo: 'tijolo' });
    K.predio(420, 200, 520, 560, { cor: '#5a5a6a', sem: 8, noite: 0.6, loja: true, letreiro: 'LANCHES', toldo: '#d9a93a', lojaLuz: '#f8e0b0' });
    K.predio(980, 100, 600, 660, { cor: '#6a5a6a', sem: 11, noite: 0.6 });
    K.predio(1620, 180, 560, 580, { cor: '#7a6050', sem: 14, noite: 0.6, loja: true, letreiro: 'PADARIA', toldo: '#8a7a3a', lojaLuz: '#f2dca8' });
    K.predio(2220, 120, 500, 640, { cor: '#5a5060', sem: 17, noite: 0.6, tipo: 'tijolo' });
  }, 9);
  prof(16, () => {
    K.chao(-1200, 860, W + 2600, 130, { tipo: 'calcada', cor: '#8a8290', fileira: 14 });
    forma(() => ctx.rect(-1200, 975, W + 2600, 16), '#b8b0b8', 3);  // meio-fio
    for (const [ax, sem] of [[-500, 3], [560, 7], [2050, 9]]) K.arvore(ax, 880, 1.05, { sem, cor: '#4f6a46', t });
    // abrigo do ponto: cobertura, vidro com cartaz iluminado, banco, placa
    forma(() => ctx.rect(880, 370, 800, 26), '#3a4250', 5); forma(() => ctx.rect(880, 396, 800, 8), '#2a3038', 0);
    forma(() => ctx.rect(910, 400, 14, 480), '#3a4250', 4); forma(() => ctx.rect(1636, 400, 14, 480), '#3a4250', 4);
    ctx.fillStyle = 'rgba(190,220,235,0.18)'; ctx.fillRect(924, 404, 712, 400);
    forma(() => ctx.rect(1470, 430, 150, 260), '#f4ecd8', 4); brilho(1545, 560, 180, 'rgba(255,250,230,A)', 0.4);
    K.cartaz(1478, 438, 134, 244, 4, { titulo: 'SHOW', fundo: '#3f6f8e' });
    K.banco(1060, 880, 0.55, '#5a6070');
    K.placa(1720, 560, 0.9, 'PONTO', '#2a5a8a');
    forma(() => retR(1682, 620, 76, 110, 6), '#f4ecd8', 3); for (let i = 0; i < 5; i++) { ctx.fillStyle = '#5a5a6a'; ctx.fillRect(1692, 640 + i * 16, 56, 5); }
    K.lixeira(820, 880, 0.7, '#3f6f5e');
    K.figurante(1110, 880, 0.35, 44, { t, pose: 'celular' });
    const ajeita = k > M.onibus - TL.cenas.find(c => c.nome === 'ponto').ini + 1.2;
    const cabelo = falando('n02', t) && t > tPalavra('n02', 'jeito');
    const m = ajeita ? { modo: 'normal', virada: -0.25, piscada: piscaAuto(t, 1), fala: 0.15, olhar: { x: -0.6, y: 0 }, pose: cabelo ? 'cabelo' : 'bolsa', sorriso: 0.4 } : Object.assign(rindo(t), { pose: 'bolsa' });
    grupo(1300, 880, 0.38, t, { marina: m, poses: ['cruzados', 'bolso'] });
  });
  prof(13, () => { // rua: asfalto, faixa, bueiro
    K.chao(-1200, 990, W + 2600, 700, { tipo: 'asfalto', cor: '#2f2c36' });
    for (let i = 0; i < 16; i++) { ctx.fillStyle = '#d8cfa0'; ctx.fillRect(-1100 + i * 260, 1080, 140, 14); }
    forma(() => retR(300, 1010, 110, 24, 4), '#1f1d24', 3); for (let i = 0; i < 6; i++) { ctx.fillStyle = '#3a3840'; ctx.fillRect(308 + i * 17, 1014, 8, 16); }
  });
  // o ônibus passa entre os dois e tapa a vista
  const tb = t - M.onibus;
  if (tb > -0.4 && tb < 2.0) prof(12, () => {
    const x = lerp(-2400, 2800, (tb + 0.4) / 2.4);
    forma(() => retR(x, 420, 1500, 560, 30), '#e7e3da', 7);
    forma(() => ctx.rect(x, 760, 1500, 70), '#3f7d6a', 0);
    for (let i = 0; i < 6; i++) { forma(() => retR(x + 60 + i * 235, 470, 200, 220, 14), '#3d4a5c', 5); ctx.fillStyle = 'rgba(20,20,30,0.8)'; ctx.beginPath(); elipse(x + 160 + i * 235, 600, 30, 36); ctx.fill(); ctx.fillRect(x + 125 + i * 235, 630, 70, 60); }
    forma(() => retR(x + 1300, 470, 160, 400, 10), '#3d4a5c', 5);
    for (const r of [260, 1200]) { forma(() => elipse(x + r, 990, 70, 70), '#1b1a20', 6); forma(() => elipse(x + r, 990, 30, 30), '#8a8e96', 3); }
    texto(ctx, '702 CENTRO', x + 1380, 450, 30, '#ffb74a', 800);
  }, 6, 2);
  prof(3.2, () => { // o ponto do Caio: poste e vidro em primeiro plano, com adesivo e horário
    forma(() => ctx.rect(120, -200, 70, 1500), '#3a4250', 6);
    forma(() => retR(60, 300, 190, 260, 8), '#f4ecd8', 4); for (let i = 0; i < 8; i++) { ctx.fillStyle = '#4a4a5a'; ctx.fillRect(80, 330 + i * 26, 150, 8); }
    ctx.fillStyle = 'rgba(190,220,235,0.18)'; ctx.fillRect(1500, -200, 700, 1500);
    forma(() => elipse(1700, 400, 60, 60), 'rgba(240,200,80,0.5)', 3);
    forma(() => ctx.rect(1490, -200, 24, 1500), '#3a4250', 5);
  });
  acabamento(t, { tinta: 'rgba(255,140,80,0.07)', vinheta: 0.55 });
};

// =============== cenário da feira ===============
function feiraFundo(t, o = {}) {
  const ap = o.apagado || 0, noite = o.noite || 0;
  prof(80, () => {
    ceu(noite > 0.5 ? ['#0d0a18', '#1c1430', '#2b2040', '#3a2a4a'] : ['#24183a', '#5a2d55', '#b8504f', '#e98a52'], '#20162b', 0.55 * (1 - ap * 0.6) * (1 - noite * 0.4));
    K.chao(-3000, 690, W + 6000, 2000, { tipo: 'asfalto', cor: noite > 0.5 ? '#231b26' : '#3b2a30' });
  }, 10);
  prof(20, () => { // fundo da rua: fachadas fechadas, árvores, poste
    for (let i = 0; i < 6; i++) K.predio(-1400 + i * 760, 120, 700, 580, { cor: ['#3a2a40', '#40303a', '#352a3a'][i % 3], sem: 40 + i, noite: 1, loja: i % 2 === 0, toldo: '#4a4458', tipo: i % 2 ? 'tijolo' : 'reboco' });
    for (let i = 0; i < 5; i++) K.arvore(-900 + i * 900, 700, 0.9, { sem: 60 + i, cor: '#3a4a3a', t });
  }, 10);
  prof(14, () => varal(t, ap + (o.fechando || 0) * 0.5, 1));
  prof(13, () => {
    barraca(-60, 300, 460, '#e9dcc0', '#3f6f8e', ['#e8862a', '#6c8f4e', '#e8d040', '#7a5a9a'], o.fechando, 1);
    barraca(1560, 290, 440, '#e9dcc0', '#3f6f5e', ['#d9b56a', '#7a5a9a', '#6c8f4e'], o.fechando, 2);
    barraca(-700, 310, 420, '#d8cba8', '#6a4f7e', ['#e2c27d', '#6c8f4e'], o.fechando, 3);
    barraca(2200, 300, 420, '#d8cba8', '#8a7a3a', ['#e8862a', '#7a5a9a'], o.fechando, 4);
    for (const [cx, sem] of [[520, 5], [1420, 6]]) { for (let j = 0; j < 3; j++) forma(() => ctx.rect(cx + (j % 2) * 20, 640 - j * 46, 90, 46), '#8a6a40', 3); }
  });
}
// multidão: os grupos de perto são figurantes de verdade (cada um diferente); os de longe, silhuetas
function multidao(t, parado, centro = 1250, livre = 330, grupos = [[9, 8.2], [7.4, 6.6], [5.8, 5]], qtd = 12) {
  for (const g of grupos) prof(g[0], () => {
    for (let i = 0; i < qtd; i++) {
      const z = g[0] - (i % 2) * (g[0] - g[1]), esc = 10 / z;
      const x = centro + ((i + 0.5) / qtd - 0.5) * 2800 + (ruido(i * 7 + g[0] * 13) - 0.5) * 160 + (parado ? 0 : Math.sin(t * 0.3 + i) * 30);
      if (Math.abs(x - centro) < livre) continue;
      if (g[0] >= 8.5) silhueta(x, 470 + 330 * esc, 0.72 * esc, i % 2 ? '#2a1e33' : '#35263f', parado ? 0 : Math.sin(t * 2.2 + i) * 4);
      else K.figurante(x, 470 + 330 * esc + 60 * esc, 0.2 * esc, i * 13 + Math.round(g[0] * 10), { t: parado ? 0 : t, pose: ['solta', 'bolso', 'cruzados', 'celular'][i % 4] });
    }
  });
}

// =============== ATO 0 — a feira de longe (noite) ===============
CENA.feira_longe = (t, k) => {
  cam({ fx: 1250, fy: 420, zf: 10, z: 0.5 + k * 0.05, px: -k * 14 });
  naMao(t, 0.9);
  feiraFundo(t, { noite: 0.4 });
  prof(10, () => grupo(1250, 820, 0.34, t, { poses: ['copo', 'cruzados'] }));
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
  prof(10, () => grupo(1250, 900, 0.46, congelado ? M.silencio_ini : t, { humor, poses: ['copo', 'bolso'], congelado, marina: Object.assign({ t, parada: congelado }, m) }));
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
    for (let i = 0; i < 7; i++) { const nx = ((-1800 + i * 760 + t * 6) % 5200) - 2000; ctx.fillStyle = 'rgba(255,255,255,0.7)'; for (let k = 0; k < 4; k++) { ctx.beginPath(); elipse(nx + k * 60, 120 + (i % 3) * 60 - (k % 2) * 20, 70, 36); ctx.fill(); } }
    for (let i = 0; i < 40; i++) { ctx.fillStyle = ['#6f8f6a', '#7a9a6a', '#5f7f5a'][i % 3]; ctx.beginPath(); elipse(-2000 + i * 150, 560 - ruido(i) * 40, 120 + ruido(i * 3) * 60, 90 + ruido(i * 5) * 40); ctx.fill(); }
    for (let i = 0; i < 8; i++) { ctx.fillStyle = '#e8e0d0'; ctx.fillRect(-1600 + i * 600, 480, 90, 120); ctx.fillStyle = '#b86a4a'; ctx.beginPath(); ctx.moveTo(-1610 + i * 600, 480); ctx.lineTo(-1555 + i * 600, 440); ctx.lineTo(-1500 + i * 600, 480); ctx.fill(); }
    ctx.fillStyle = '#7fa86a'; ctx.fillRect(-3000, 600, W + 6000, 2000);
    K.grama(-3000, W + 3000, 610, 16, { cor: '#6f9a5e', passo: 14, t });
  }, 9);
  prof(30, () => { // lago com patos e reflexo
    ctx.fillStyle = gradV(620, 760, ['#7fb0c8', '#5f90b0']); ctx.beginPath(); elipse(900, 690, 1700, 90); ctx.fill();
    forma(() => elipse(900, 690, 1700, 90), null, 5, '#5a7a50');
    for (let i = 0; i < 30; i++) { ctx.fillStyle = `rgba(255,250,230,${0.5 * (0.5 + 0.5 * Math.sin(t * 3 + i))})`; ctx.fillRect(-500 + ruido(i) * 2800, 650 + ruido(i * 2) * 70, 26, 3); }
    for (let i = 0; i < 4; i++) { const px = 200 + i * 380 + Math.sin(t * 0.4 + i) * 40, py = 680 + (i % 2) * 24;
      forma(() => elipse(px, py, 26, 14), '#f4f0e6', 3); forma(() => elipse(px + 20, py - 16, 10, 10), i % 2 ? '#3f7d4a' : '#f4f0e6', 3); forma(() => { ctx.moveTo(px + 28, py - 16); ctx.lineTo(px + 40, py - 13); }, null, 5, '#e8a030'); }
    K.grama(-1000, 2800, 790, 22, { t, flores: ['#f0f0e8', '#e8c040', '#d070a0', '#9a70c8'] });
  });
  prof(16, () => { // árvores diferentes passando, postes, bancos e gente
    for (let i = -6; i < 20; i++) {
      const x = ((i * 520 + desloc) % 10400 + 10400) % 10400 - 3000;
      if (x < -1600 || x > 3500) continue;
      const q = ruido(i + 40);
      if (i % 4 === 1) { K.poste(x + 200, 900, 0.95, 0, 1); continue; }
      if (i % 5 === 3) { K.banco(x + 120, 900, 0.8); K.arbusto(x - 120, 900, 0.8, '#4f7f4a', i); continue; }
      K.arvore(x, 900, 1 + q * 0.35, { sem: i + 7, cor: ['#4f7f4a', '#5f8f4e', '#6a8f3e', '#3f6f4a'][((i % 4) + 4) % 4], t, flores: q > 0.75 ? '#f0b8c8' : undefined });
    }
    for (let i = 0; i < 4; i++) { const x = ((i * 900 + desloc * 0.6 + t * 40 * (i % 2 ? 1 : -1)) % 4800 + 4800) % 4800 - 1400; K.figurante(x, 905, 0.3, 70 + i, { t, anda: true, pose: i === 2 ? 'celular' : 'solta' }); }
  });
  prof(10, () => { // caminho de terra batida com borda de pedras e grama
    ctx.fillStyle = '#d9c7a0'; ctx.beginPath(); ctx.moveTo(-2000, 1500); ctx.lineTo(700, 880); ctx.lineTo(1250, 880); ctx.lineTo(3800, 1500); ctx.fill();
    for (let i = 0; i < 40; i++) { const k = i / 40; ctx.fillStyle = 'rgba(120,100,70,0.25)'; ctx.beginPath(); elipse(lerp(800, -1800, k) + ruido(i) * lerp(400, 3000, k), lerp(890, 1480, k), lerp(6, 30, k), lerp(3, 12, k)); ctx.fill(); }
    for (let i = 0; i < 18; i++) { const k = i / 18; for (const l of [0, 1]) { const x = l ? lerp(1250, 3800, k) : lerp(700, -2000, k), y = lerp(880, 1500, k); forma(() => elipse(x, y, lerp(10, 50, k), lerp(6, 24, k)), '#a8a090', 2); } }
    K.grama(-2000, 700, 880, 34, { t, flores: ['#f0f0e8', '#e8c040'] });
    K.grama(1250, 3800, 880, 34, { t, flores: ['#d070a0', '#f0f0e8'] });
    if (sentado) { forma(() => retR(-200, 880, 900, 40, 8), '#7a5a3a', 5); forma(() => retR(-200, 840, 900, 30, 8), '#8a6a4a', 4); }
  });
}
CENA.parque = (t, k) => {
  const maos = t >= M.pega_mao && t < tf('n09');
  const banco = t >= M.banco;
  const semPiscar = t >= M.trilha_corta;
  if (maos) {
    // close: ela pega a mão dele; a pulseira bem no meio
    const e = entre(t, M.pega_mao, M.pega_mao + 0.8);
    cam({ fx: 960, fy: 540, zf: 4, z: 0, foco: 1 }); naMao(t, 0.6);
    camada(14, () => { ctx.fillStyle = gradV(0, H, ['#d9c7a0', '#c7b48c']); ctx.fillRect(0, 0, W, H); ctx.fillStyle = '#7fa86a'; ctx.fillRect(0, 0, W, 300); K.grama(0, W, 300, 60, { t, flores: ['#f0f0e8', '#e8c040'] }); });
    comZoom(960, 600, 1 + (t - M.pega_mao) * 0.04, () => {
      P.maoCaio(ctx, 860 + C.px, 820 + C.py, 2.2, { pose: 'aberta', lado: 1, rot: -1.2, t });
      maoMarina(lerp(1900, 1170, e) + C.px, lerp(300, 520, e) + C.py, 2.0, -2.3, { pose: 'segura' });
    });
    acabamento(t, { tinta: 'rgba(255,200,120,0.07)', vinheta: 0.45 });
    return;
  }
  if (!banco) {
    // andando lado a lado; o plano muda a cada ~5 s (perto, médio, aberto com o parque)
    const ini = t < M.pega_mao ? TL.cenas.find(c => c.nome === 'parque').ini : tf('n09');
    const plano = Math.floor((t - ini) / 5.2) % 3;
    const olhaPulseira = falando('n09', t) ? 1 : 0;
    const rindoAgora = falando('n08', t) || falando('n07', t);
    const v = [{ x: 1330, y: 540, s: 1.25, zf: 4.5 }, { x: 1200, y: 600, s: 1.7, zf: 3.2 }, { x: 1380, y: 520, s: 0.95, zf: 6 }][plano];
    cam({ fx: 960, fy: 520, zf: v.zf, z: (t - ini) % 5.2 * 0.05, foco: 0.8 }); andando(t, 0.8);
    parqueFundo(t, -k * 90);
    const bob = Math.abs(Math.sin(t * Math.PI * 1.9)) * -10;
    prof(4.5, () => marina(v.x, v.y + bob, v.s, {
      t, modo: 'normal', virada: -0.3, olhar: { x: olhaPulseira ? -0.4 : -0.3, y: olhaPulseira ? 1 : 0 }, sorriso: rindoAgora ? 0.3 : 0.85,
      piscada: rindoAgora ? 0.55 : piscaAuto(t, 2), inclinacao: rindoAgora ? Math.sin(t * 8) * 0.03 : 0.02 + Math.sin(t * 0.7) * 0.02 }), 12);
    K.folhasPerto(1, t);
    acabamento(t, { tinta: 'rgba(255,200,120,0.06)', vinheta: 0.42 });
    return;
  }
  // sentados no banco; ela encosta a cabeça no ombro dele
  const enc = entre(t, M.encosta, M.encosta + 1.3);
  const aperta = entre(t, M.trilha_corta, M.trilha_corta + 3.0);
  // detalhe: a mão dela sobre a dele, com a pulseira (corte no meio do banco)
  if (t >= tf('n14') && t < tf('n15')) {
    cam({ fx: 960, fy: 540, zf: 4 }); naMao(t, 0.4);
    camada(12, () => { ctx.fillStyle = '#8a6a4a'; ctx.fillRect(0, 0, W, H); for (let i = 0; i < 5; i++) { ctx.fillStyle = 'rgba(0,0,0,0.15)'; ctx.fillRect(0, 160 + i * 200, W, 20); } });
    comZoom(960, 600, 1 + (t - tf('n14')) * 0.03, () => {
      P.maoCaio(ctx, 900 + C.px, 760 + C.py, 2.0, { pose: 'aberta', lado: 1, rot: -1.45, t });
      maoMarina(1220 + C.px, 640 + C.py, 1.9, -1.8, { pose: 'aberta' });
    });
    acabamento(t, { tinta: 'rgba(255,200,120,0.07)', vinheta: 0.5 });
    return;
  }
  // depois que a trilha corta: o olho dela, aberto demais, sem piscar
  if (t >= M.trilha_corta + 0.8) {
    const z = (t - M.trilha_corta - 0.8) * 0.06;
    cam({ fx: 960, fy: 560, zf: 3, z: 0, foco: 0.7 }); naMao(t, 0.4);
    camada(12, () => { const f = C.foco; C.foco = 0; parqueFundo(t, 0, 1); C.foco = f; });
    comZoom(1577, 648, 2.3 + z, () => marina(1560, 640, 1.75, { t, modo: 'normal', virada: -0.65, inclinacao: 0.38, olhar: { x: -1, y: 0 }, piscada: 0, sorriso: 0.2 }));
    acabamento(t, { vinheta: 0.7 });
    return;
  }
  cam({ fx: 960, fy: 560, zf: 3, z: aperta * 0.4 + (t - M.banco) * 0.03, foco: 0.7 }); naMao(t, 0.5);
  parqueFundo(t, 0, 1);
  const x = lerp(1420, 1560, enc), y = lerp(520, 640, enc), s = lerp(1.1, 1.75, enc);
  prof(3, () => marina(x, y, s, {
    t, modo: 'normal', virada: lerp(-0.35, -0.65, enc), inclinacao: lerp(0, 0.38, enc), sorriso: 0.9,
    olhar: { x: lerp(-0.3, -1, enc), y: 0 }, piscada: semPiscar ? 0 : piscaAuto(t, 4) }), 10);
  K.folhasPerto(-1, t);
  acabamento(t, { tinta: `rgba(255,200,120,${0.07 * (1 - aperta)})`, vinheta: 0.42 + aperta * 0.25 });
};
