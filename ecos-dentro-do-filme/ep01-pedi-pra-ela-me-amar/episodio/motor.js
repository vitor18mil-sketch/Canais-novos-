// ECOS DO ALÉM — Ep.01 — motor de animação (Canvas 2D, tudo desenhado por código).
// Câmera 2.5D, desfoque por camada, legendas palavra por palavra, celular, figurantes no mesmo traço da folha.
const W = 1920, H = 1080, FPS = 24;
const cv = document.getElementById('tela');
let ctx = cv.getContext('2d');
const P = window.Personagens, COR = P.COR, M = TL.m;
const FAL = {}; TL.falas.forEach(f => FAL[f.id] = f);
const TRACO = '#1b1220';
const FONTE = '"Inter", "DejaVu Sans", sans-serif';

// ---------- utilidades ----------
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const lerp = (a, b, k) => a + (b - a) * k;
const suave = k => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); };
const entre = (t, a, b) => suave((t - a) / (b - a));
const pulso = (t, a, b) => (t >= a && t < b) ? 1 : 0;
function ruido(i) { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
function forma(desenha, cor, linha = 5, traco = TRACO) {
  ctx.beginPath(); desenha();
  if (cor) { ctx.fillStyle = cor; ctx.fill(); }
  if (linha) { ctx.lineWidth = linha; ctx.strokeStyle = traco; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.stroke(); }
}
const elipse = (x, y, rx, ry, rot = 0) => ctx.ellipse(x, y, Math.abs(rx), Math.abs(ry), rot, 0, Math.PI * 2);
const retR = (x, y, w, h, r) => ctx.roundRect(x, y, w, h, r);
function brilho(x, y, r, cor, a) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, cor.replace('A', a)); g.addColorStop(1, cor.replace('A', 0));
  ctx.fillStyle = g; ctx.fillRect(x - r, y - r, 2 * r, 2 * r);
}
function gradV(y0, y1, cores) {
  const g = ctx.createLinearGradient(0, y0, 0, y1);
  cores.forEach((c, i) => g.addColorStop(i / (cores.length - 1), c));
  return g;
}

// ---------- camada desfocada (rápido: desfoca uma vez por camada) ----------
const camadaCv = document.createElement('canvas'); camadaCv.width = W; camadaCv.height = H;
const camadaCtx = camadaCv.getContext('2d');
function camada(blur, desenha) {
  if (blur < 0.4) { desenha(); return; }
  const principal = ctx, m = principal.getTransform();
  camadaCtx.setTransform(1, 0, 0, 1, 0, 0); camadaCtx.clearRect(0, 0, W, H); camadaCtx.setTransform(m);
  ctx = camadaCtx; desenha(); ctx = principal;
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.filter = `blur(${blur.toFixed(2)}px)`;
  ctx.drawImage(camadaCv, 0, 0); ctx.restore();
}

// ---------- câmera 2.5D ----------
// cada camada tem profundidade z; a câmera anda em z rumo ao ponto (fx, fy).
// zf = plano de foco; foco = força do desfoque (0 = tudo nítido).
const C = { z: 0, px: 0, py: 0, fx: 960, fy: 540, zf: 10, foco: 1, rot: 0 };
function cam(o) { Object.assign(C, { z: 0, px: 0, py: 0, fx: 960, fy: 540, zf: 10, foco: 1, rot: 0 }, o); }
function prof(z, desenha, maxBlur = 12, extra = 0) {
  const d = z - C.z;
  if (d < 0.35) return;
  const k = z / d, dF = Math.max(0.6, C.zf - C.z);
  const blur = Math.min(maxBlur, clamp(Math.abs(d - dF) / dF * 7, 0, 14) * C.foco) + extra;
  camada(blur, () => {
    ctx.save();
    ctx.translate(C.fx + C.px, C.fy + C.py); ctx.rotate(C.rot); ctx.scale(k, k); ctx.translate(-C.fx, -C.fy);
    desenha();
    ctx.restore();
  });
}
// câmera na mão: respira, e respira mais quando ele tem medo
function naMao(t, amp = 1) {
  C.px += amp * (Math.sin(t * 1.3) * 3 + Math.sin(t * 2.9 + 1) * 2);
  C.py += amp * (Math.sin(t * 1.7 + 2) * 2.5 + Math.sin(t * 3.3) * 1.5);
}
function andando(t, amp = 1, passo = 1.9) { // balanço de passo
  C.py += amp * Math.abs(Math.sin(t * Math.PI * passo)) * -14;
  C.px += amp * Math.sin(t * Math.PI * passo / 2) * 9;
}
// giro rápido (whip pan) entre dois enquadramentos: devolve deslocamento e velocidade
function giro(t, tc, dir = 1, dur = 0.44, dist = 1100) {
  const a = tc - dur / 2, b = tc + dur / 2;
  if (t < a || t >= b) return { off: 0, vel: 0, depois: t >= tc };
  if (t < tc) { const e = (t - a) / (dur / 2); return { off: -dir * dist * e * e, vel: dist * 2 * e / (dur / 2), depois: false }; }
  const e = (t - tc) / (dur / 2); return { off: dir * dist * (1 - e) * (1 - e), vel: dist * 2 * (1 - e) / (dur / 2), depois: true };
}
const borraoCv = document.createElement('canvas'); borraoCv.width = W; borraoCv.height = H;
function borraoMovimento(dx, dy = 0) {
  if (Math.abs(dx) + Math.abs(dy) < 3) return;
  const b = borraoCv.getContext('2d');
  b.setTransform(1, 0, 0, 1, 0, 0); b.clearRect(0, 0, W, H); b.drawImage(cv, 0, 0);
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  const N = 10;
  for (let i = 0; i < N; i++) { ctx.globalAlpha = 1 / (i + 1); ctx.drawImage(borraoCv, dx * (i / (N - 1) - 0.5), dy * (i / (N - 1) - 0.5)); }
  ctx.restore();
}
// zoom de tela inteira (para planos desenhados em perspectiva fixa)
function comZoom(cx, cy, k, desenha) {
  ctx.save(); ctx.translate(W / 2 + C.px, H / 2 + C.py); ctx.rotate(C.rot); ctx.scale(k, k); ctx.translate(-cx, -cy);
  desenha(); ctx.restore();
}

// ---------- falas: boca e legenda ----------
function bocaDe(quem, t) {
  for (const f of TL.falas) {
    if (f.quem !== quem || t < f.ini || t >= f.fim) continue;
    const i = Math.floor((t - f.ini) * FPS);
    return Math.max(f.boca[i] || 0, (f.boca[i - 1] || 0) * 0.7);
  }
  return 0;
}
const falando = (id, t) => FAL[id] && t >= FAL[id].ini && t < FAL[id].fim;
const tf = id => FAL[id].ini, tfim = id => FAL[id].fim;
// tempo de uma palavra dentro de uma fala (para trocar expressão no meio da frase)
function tPalavra(id, texto) {
  for (const fr of FAL[id].frases) for (const p of fr.palavras) if (p.p.toLowerCase().startsWith(texto.toLowerCase())) return p.ini;
  return FAL[id].ini;
}

let SEM_LEGENDA = false;
function legenda(t) {
  if (SEM_LEGENDA) return;
  for (const f of TL.falas) {
    if (t < f.ini - 0.02 || t > f.fim + 0.3) continue;
    let fr = null;
    for (const x of f.frases) if (x.ini <= t + 0.02) fr = x;
    if (!fr) continue;
    const pal = fr.palavras.filter(p => p.ini <= t + 0.04);
    if (!pal.length) continue;
    const pensa = f.tipo === 'pensa';
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.font = `${pensa ? 'italic ' : ''}800 60px ${FONTE}`; ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
    const esp = ctx.measureText(' ').width;
    const larg = pal.map(p => ctx.measureText(p.p).width);
    // largura final da frase inteira, para a frase não "andar" enquanto aparece
    const total = fr.palavras.reduce((s, p) => s + ctx.measureText(p.p).width + esp, -esp);
    let x = W / 2 - total / 2; const y = H - 104;
    ctx.lineJoin = 'round';
    pal.forEach((p, i) => {
      const novo = clamp((t - p.ini) / 0.12, 0, 1);
      ctx.save(); ctx.translate(x + larg[i] / 2, y); ctx.scale(0.85 + 0.15 * novo, 0.85 + 0.15 * novo);
      ctx.lineWidth = 12; ctx.strokeStyle = '#000'; ctx.strokeText(p.p, -larg[i] / 2, 0);
      ctx.fillStyle = p.perigo ? '#ff3b4e' : '#ffffff';
      ctx.fillText(p.p, -larg[i] / 2, 0);
      ctx.restore();
      x += larg[i] + esp;
    });
    ctx.restore();
  }
}

// ---------- acabamento: vinheta, cor, grão ----------
function acabamento(t, o = {}) {
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (o.tinta) { ctx.fillStyle = o.tinta; ctx.fillRect(0, 0, W, H); }
  const v = ctx.createRadialGradient(W / 2, H / 2, H * 0.38, W / 2, H / 2, H * 1.05);
  v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, `rgba(5,0,10,${o.vinheta ?? 0.62})`);
  ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
  if (o.escuro) { ctx.fillStyle = `rgba(4,2,10,${o.escuro})`; ctx.fillRect(0, 0, W, H); }
  ctx.globalAlpha = 0.05;
  const q = Math.floor(t * FPS);
  for (let i = 0; i < 240; i++) {
    ctx.fillStyle = i % 2 ? '#fff' : '#000';
    ctx.fillRect(ruido(i + q * 7) * W, ruido(i * 3 + q) * H, 3, 3);
  }
  ctx.restore();
}

// ---------- Marina com boca automática ----------
function marina(x, y, s, o = {}) {
  o = Object.assign({}, o);
  if (o.fala === undefined) o.fala = bocaDe('marina', o.t ?? 0);
  P.marina(ctx, x, y, s, o);
}
function marinaCorpo(x, y, s, o = {}) {
  o = Object.assign({}, o);
  if (o.fala === undefined) o.fala = bocaDe('marina', o.t ?? 0);
  P.marinaCorpo(ctx, x, y, s, o);
}
// piscada natural (só no modo normal): lista de instantes
function piscadas(t, lista) { let p = 0; for (const a of lista) p = Math.max(p, 1 - Math.abs(t - a) / 0.09); return clamp(p, 0, 1); }
function piscaAuto(t, semente = 0) { // pisca a cada ~3 s
  const k = (t + semente) / 3.1, f = k - Math.floor(k), base = Math.floor(k);
  const off = 0.5 + ruido(base) * 0.4;
  return clamp(1 - Math.abs(f - off) * 3.1 / 0.09, 0, 1);
}

// ---------- mão da Marina (manga vermelha, fio vermelho no pulso quando revelado) ----------
// pose: 'aberta' (dorso) | 'palma' (palma pra cima, oferecendo) | 'segura' (segura algo: desenha depois via o.objeto)
function maoMarina(x, y, s, rot = 0, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  forma(() => retR(-62, 90, 124, 360, 34), COR.blusa, 6);
  forma(() => { ctx.moveTo(-40, 150); ctx.quadraticCurveTo(-30, 260, -44, 440); }, null, 4, COR.blusaSombra);
  forma(() => retR(-58, 76, 116, 34, 12), COR.blusaGola, 5);
  forma(() => retR(-34, 20, 68, 70, 18), COR.pele, 5);
  if (o.fio) {
    forma(() => { ctx.moveTo(-35, 50); ctx.quadraticCurveTo(0, 62, 35, 50); }, null, 7, COR.pulseira);
    forma(() => elipse(8, 58, 8, 6), COR.pulseira, 3);
  }
  const pose = o.pose || 'aberta';
  if (pose === 'palma') {
    // palma pra cima: dedos curvados apontando pra frente
    forma(() => { ctx.moveTo(-46, 28); ctx.bezierCurveTo(-62, -30, -50, -80, 0, -84); ctx.bezierCurveTo(50, -80, 62, -30, 46, 28); ctx.closePath(); }, COR.pele, 6);
    forma(() => { ctx.moveTo(-26, -20); ctx.quadraticCurveTo(0, 0, 26, -24); }, null, 3, COR.peleSombra);
    forma(() => { ctx.moveTo(-20, -48); ctx.quadraticCurveTo(4, -36, 30, -52); }, null, 2.5, COR.peleSombra);
    for (let i = 0; i < 4; i++) {
      const dx = -30 + i * 20, c = [58, 66, 62, 50][i];
      forma(() => retR(dx - 9, -84 - c, 18, c + 12, 9), COR.pele, 5);
    }
    forma(() => { ctx.save(); ctx.translate(-50, -20); ctx.rotate(-0.9); retR(-10, -60, 20, 64, 10); ctx.restore(); }, COR.pele, 5);
  } else {
    const dob = pose === 'segura' ? 0.45 : 1;
    for (let i = 0; i < 4; i++) {
      const dx = -27 + i * 18, c = [70, 80, 74, 58][i] * dob;
      forma(() => retR(dx - 9, -40 - c, 18, c + 14, 9), COR.pele, 5);
    }
    forma(() => { ctx.save(); ctx.translate(-40, -6); ctx.rotate(-0.6); retR(-10, -62, 20, 66, 10); ctx.restore(); }, COR.pele, 5);
    forma(() => { ctx.moveTo(-40, 30); ctx.bezierCurveTo(-50, 0, -46, -36, -38, -46); ctx.lineTo(38, -46); ctx.bezierCurveTo(48, -30, 48, 10, 40, 30); ctx.closePath(); }, COR.pele, 6);
  }
  ctx.restore();
}

// ---------- o celular do Caio (mesmo aparelho, mesma trinca) fora da mão dele ----------
function aparelho(x, y, s, rot, tela, telaCor) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  forma(() => retR(-92, -170, 184, 340, 26), COR.celular, 6);
  forma(() => retR(-78, -150, 156, 300, 14), telaCor || COR.tela, 0);
  if (tela) { ctx.save(); ctx.beginPath(); retR(-78, -150, 156, 300, 14); ctx.clip(); tela(ctx); ctx.restore(); }
  ctx.strokeStyle = 'rgba(235,240,250,0.85)'; ctx.lineWidth = 2.5; ctx.beginPath();
  ctx.moveTo(50, -150); ctx.lineTo(30, -100); ctx.lineTo(44, -60); ctx.moveTo(30, -100); ctx.lineTo(-6, -84);
  ctx.moveTo(78, -120); ctx.lineTo(44, -60); ctx.lineTo(70, -20); ctx.moveTo(44, -60); ctx.lineTo(18, -40);
  ctx.stroke();
  ctx.restore();
}
// telas do celular (coordenadas da tela: x -78..78, y -150..150)
function texto(c, s, x, y, tam, cor, peso = 600, alinha = 'center') {
  c.font = `${peso} ${tam}px ${FONTE}`; c.fillStyle = cor; c.textAlign = alinha; c.textBaseline = 'middle'; c.fillText(s, x, y);
}
function telaChamada(nome, sub, cor = '#1c2433') {
  return c => {
    c.fillStyle = cor; c.fillRect(-80, -152, 160, 304);
    c.fillStyle = '#3a4a66'; c.beginPath(); c.arc(0, -70, 30, 0, Math.PI * 2); c.fill();
    texto(c, nome[0], 0, -70, 30, '#dfe6f2', 800);
    texto(c, nome, 0, -18, 22, '#ffffff', 800);
    texto(c, sub, 0, 10, 13, '#b9c4d6', 500);
  };
}
function telaChamadaEntrando(nome, t) {
  return c => {
    telaChamada(nome, 'ligando...', '#162033')(c);
    const a = 0.5 + 0.5 * Math.sin(t * 8);
    c.fillStyle = `rgba(60,200,110,${0.7 + 0.3 * a})`; c.beginPath(); c.arc(-40, 100, 20, 0, 7); c.fill();
    c.fillStyle = 'rgba(220,60,70,0.95)'; c.beginPath(); c.arc(40, 100, 20, 0, 7); c.fill();
  };
}
// conversa: msgs = [{de:'eu'|'ela', txt, t}] (aparecem no tempo t); digitando = texto no campo
function telaChat(nome, msgs, agora, o = {}) {
  return c => {
    c.fillStyle = '#121822'; c.fillRect(-80, -152, 160, 304);
    c.fillStyle = '#1d2533'; c.fillRect(-80, -152, 160, 40);
    c.fillStyle = '#b0465a'; c.beginPath(); c.arc(-58, -132, 11, 0, 7); c.fill();
    texto(c, nome[0], -58, -132, 11, '#fff', 800);
    texto(c, nome, -40, -134, 13, '#ffffff', 800, 'left');
    if (o.status) texto(c, o.status, -40, -121, 8, '#8fa0b8', 500, 'left');
    const vis = msgs.filter(m => m.t === undefined || m.t <= agora);
    let y = o.base ?? 20;
    for (let i = vis.length - 1; i >= 0 && y > -104; i--) {
      const m = vis[i], eu = m.de === 'eu';
      c.font = `600 11px ${FONTE}`;
      const w = Math.min(146, c.measureText(m.txt).width + 18 + (m.coracao ? 16 : 0));
      const k = m.t === undefined ? 1 : clamp((agora - m.t) / 0.15, 0, 1);
      const x = eu ? 74 - w : -74;
      c.save(); c.globalAlpha = k; c.translate(0, (1 - k) * 10);
      c.fillStyle = eu ? '#2f5d4a' : '#2c3444'; c.beginPath(); c.roundRect(x, y - 12, w, 23, 9); c.fill();
      texto(c, m.txt, x + 9, y - 1, 11, '#eef2f7', 600, 'left');
      if (m.coracao) { c.font = `600 11px ${FONTE}`; coracao(c, x + 9 + c.measureText(m.txt).width + 9, y - 1, 5.5, '#ff5d73'); }
      if (m.info) texto(c, m.info, eu ? 70 : -70, y + 20, 8, '#7d8aa0', 500, eu ? 'right' : 'left');
      c.restore();
      y -= m.info ? 42 : 30;
    }
    // campo de digitação
    c.fillStyle = '#1d2533'; c.beginPath(); c.roundRect(-72, 124, 144, 22, 11); c.fill();
    const dig = o.digitando || '';
    texto(c, dig || 'Mensagem', -62, 135, 11, dig ? '#ffffff' : '#5d6a80', 500, 'left');
    if (dig && Math.floor(agora * 3) % 2) { c.font = `500 11px ${FONTE}`; c.fillStyle = '#fff'; c.fillRect(-60 + c.measureText(dig).width, 128, 1.5, 14); }
  };
}
// tela de celular na mão esquerda (lado -1): desfaz o espelho para o texto ficar legível
const espelhada = tela => c => { c.save(); c.scale(-1, 1); tela(c); c.restore(); };
function coracao(c, x, y, r, cor) {
  c.fillStyle = cor; c.beginPath(); c.moveTo(x, y + r * 0.9);
  c.bezierCurveTo(x - r * 1.6, y - r * 0.2, x - r * 0.6, y - r * 1.3, x, y - r * 0.4);
  c.bezierCurveTo(x + r * 0.6, y - r * 1.3, x + r * 1.6, y - r * 0.2, x, y + r * 0.9); c.fill();
}

// ---------- figurantes no mesmo traço da folha ----------
function olhosRosto(humor) {
  if (humor === 'rindo') {
    forma(() => { ctx.moveTo(-46, 4); ctx.quadraticCurveTo(-32, -10, -18, 4); }, null, 5);
    forma(() => { ctx.moveTo(18, 4); ctx.quadraticCurveTo(32, -10, 46, 4); }, null, 5);
    forma(() => { ctx.moveTo(-22, 52); ctx.quadraticCurveTo(0, 82, 22, 52); ctx.closePath(); }, '#5a1622', 4);
  } else if (humor === 'dormindo') {
    forma(() => { ctx.moveTo(-46, 6); ctx.quadraticCurveTo(-32, 14, -18, 6); ctx.moveTo(18, 6); ctx.quadraticCurveTo(32, 14, 46, 6); }, null, 5);
    forma(() => elipse(0, 60, 8, 10), '#5a1622', 4);
  } else {
    const ar = humor === 'assustado' ? 9 : 6.5;
    forma(() => elipse(-32, 4, ar, ar), TRACO, 0);
    forma(() => elipse(32, 4, ar, ar), TRACO, 0);
    if (humor === 'sorrindo') forma(() => { ctx.moveTo(-18, 54); ctx.quadraticCurveTo(0, 68, 18, 54); }, null, 5);
    else if (humor === 'assustado') forma(() => elipse(0, 62, 10, 13), '#5a1622', 4);
    else forma(() => { ctx.moveTo(-14, 60); ctx.lineTo(14, 60); }, null, 5);
  }
}
// pessoa: busto completo; o = {pele, cabelo:'curto'|'longo'|'coque'|'careca'|'bone', corCabelo, roupa, humor, fala, avental, virada}
function pessoa(x, y, s, o = {}) {
  const pele = o.pele || '#c99572', roupa = o.roupa || '#55606e', cc = o.corCabelo || '#2a1d18';
  ctx.save(); ctx.translate(x, y); ctx.scale(s * (o.espelho ? -1 : 1), s); ctx.rotate(o.inclinacao || 0);
  if (o.cabelo === 'longo') forma(() => { ctx.moveTo(-100, 130); ctx.bezierCurveTo(-116, -60, -80, -116, 0, -116); ctx.bezierCurveTo(80, -116, 116, -60, 100, 130); ctx.closePath(); }, cc, 6);
  // ombros e roupa
  forma(() => { ctx.moveTo(-140, 380); ctx.bezierCurveTo(-142, 230, -110, 186, -40, 176); ctx.lineTo(40, 176); ctx.bezierCurveTo(110, 186, 142, 230, 140, 380); ctx.closePath(); }, roupa, 6);
  forma(() => { ctx.moveTo(-26, 110); ctx.lineTo(-28, 184); ctx.quadraticCurveTo(0, 196, 28, 184); ctx.lineTo(26, 110); ctx.closePath(); }, pele, 5);
  forma(() => { ctx.moveTo(-38, 178); ctx.quadraticCurveTo(0, 214, 38, 178); }, null, 5);
  if (o.avental) {
    forma(() => { ctx.moveTo(-70, 230); ctx.lineTo(70, 230); ctx.lineTo(80, 380); ctx.lineTo(-80, 380); ctx.closePath(); }, o.avental, 5);
    forma(() => { ctx.moveTo(-60, 232); ctx.lineTo(-30, 186); ctx.moveTo(60, 232); ctx.lineTo(30, 186); }, null, 5);
  }
  if (o.bracosCruzados) {
    forma(() => retR(-120, 250, 240, 56, 28), roupa, 6);
    forma(() => elipse(-96, 268, 26, 22), pele, 5);
    forma(() => elipse(96, 282, 26, 22), pele, 5);
  }
  forma(() => elipse(-84, 18, 13, 20), pele, 5);
  forma(() => elipse(84, 18, 13, 20), pele, 5);
  forma(() => elipse(0, 10, 86, 104), pele, 6);
  const v = (o.virada || 0) * 22;
  ctx.save(); ctx.translate(v, 0);
  if (o.cabelo === 'curto' || !o.cabelo) forma(() => { ctx.moveTo(-88, 0); ctx.bezierCurveTo(-96, -110, 96, -110, 88, 0); ctx.bezierCurveTo(70, -50, -70, -50, -88, 0); ctx.closePath(); }, cc, 5);
  if (o.cabelo === 'longo') forma(() => { ctx.moveTo(-88, 0); ctx.bezierCurveTo(-80, -90, 40, -110, 88, -10); ctx.bezierCurveTo(40, -60, -40, -60, -88, 0); ctx.closePath(); }, cc, 5);
  if (o.cabelo === 'coque') { forma(() => elipse(0, -112, 34, 28), cc, 5); forma(() => { ctx.moveTo(-88, 0); ctx.bezierCurveTo(-96, -110, 96, -110, 88, 0); ctx.bezierCurveTo(70, -60, -70, -60, -88, 0); ctx.closePath(); }, cc, 5); }
  if (o.cabelo === 'bone') {
    forma(() => { ctx.moveTo(-90, -10); ctx.bezierCurveTo(-92, -116, 92, -116, 90, -10); ctx.closePath(); }, o.corBone || '#2f3a55', 5);
    forma(() => { ctx.moveTo(-60, -16); ctx.quadraticCurveTo(40, -40, 130, -8); ctx.quadraticCurveTo(40, -18, -60, 0); ctx.closePath(); }, o.corBone || '#2f3a55', 5);
  }
  olhosRosto(o.humor || 'serio');
  if (o.fala > 0.05) forma(() => elipse(0, 62, 14, 4 + 14 * o.fala), '#5a1622', 4);
  ctx.restore();
  ctx.restore();
}
// pernas para bustos (calça + sapato), do quadril ao chão
function pernas(x, yQuadril, yPe, s, calca = '#2b2f3a', sapato = '#1a1a1f') {
  for (const lado of [-1, 1]) {
    forma(() => { ctx.moveTo(x + lado * 6 * s, yQuadril); ctx.lineTo(x + lado * 92 * s, yQuadril); ctx.lineTo(x + lado * 78 * s, yPe - 40 * s); ctx.lineTo(x + lado * 22 * s, yPe - 40 * s); ctx.closePath(); }, calca, 5 * s);
    forma(() => retR(x + (lado > 0 ? 16 : -94) * s, yPe - 46 * s, 78 * s, 46 * s, [18 * s, 18 * s, 8 * s, 8 * s]), sapato, 5 * s);
  }
}
// tronco entre o busto e o quadril
function tronco(x, yOmbro, yQuadril, s, roupa) {
  forma(() => { ctx.moveTo(x - 138 * s, yOmbro); ctx.lineTo(x + 138 * s, yOmbro); ctx.lineTo(x + 110 * s, yQuadril); ctx.lineTo(x - 110 * s, yQuadril); ctx.closePath(); }, roupa, 6 * s);
}
// pessoa de corpo inteiro (para planos abertos). (x, y) = pés.
function pessoaCorpo(x, y, s, o = {}) {
  const yCab = y - 1150 * s;
  tronco(x, yCab + 300 * s, y - 540 * s, s, o.roupa || '#55606e');
  pernas(x, y - 560 * s, y, s, o.calca, o.sapato);
  pessoa(x, yCab, s, o);
}
// silhueta de multidão (fundo desfocado)
function silhueta(x, y, s, cor, bob = 0) {
  ctx.fillStyle = cor;
  ctx.beginPath(); elipse(x, y - 210 * s + bob, 38 * s, 44 * s); ctx.fill();
  ctx.beginPath(); retR(x - 58 * s, y - 165 * s + bob, 116 * s, 230 * s, 40 * s); ctx.fill();
}

// ---------- amigas de corpo inteiro ----------
function amigaCorpo(x, y, s, tipo, humor, inclinacao = 0) {
  const roupa = tipo === 1 ? '#d9a93a' : '#4f7fa8', calca = tipo === 1 ? '#3b3046' : '#2b2a2f';
  const yCab = y - 1150 * s;
  tronco(x, yCab + 300 * s, y - 540 * s, s, roupa);
  pernas(x, y - 560 * s, y, s, calca, '#ece6dc');
  P.amiga(ctx, x, yCab, s, { tipo, humor, inclinacao });
}

// ---------- cenário comum: céu, varal de lâmpadas ----------
function ceu(cores, predios = '#2b1c35', janelas = 0.55) {
  ctx.fillStyle = gradV(-100, 640, cores); ctx.fillRect(-3000, -800, W + 6000, 1500);
  for (let i = 0; i < 30; i++) {
    const x = -2200 + i * 170, h = 120 + ruido(i + 5) * 170;
    ctx.fillStyle = predios; ctx.fillRect(x, 560 - h, 150, h + 140);
    if (janelas > 0) for (let j = 0; j < 4; j++) for (let k = 0; k < 2; k++) if (ruido(i * 9 + j * 3 + k) > 0.55) {
      ctx.fillStyle = `rgba(255,190,110,${janelas})`; ctx.fillRect(x + 28 + k * 62, 560 - h + 24 + j * 38, 30, 20);
    }
  }
}
function varal(t, apagado = 0, f = 0, desloc = 0) {
  const y0 = 120 + f * 90, flecha = 90 + f * 30;
  ctx.beginPath(); ctx.lineWidth = 3; ctx.strokeStyle = '#140d18';
  for (let x = -1400; x <= W + 1400; x += 20) {
    const k = (x + 200) / (W + 400), y = y0 + Math.sin(k * Math.PI) * flecha;
    x === -1400 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
  }
  ctx.stroke();
  for (let i = -8; i < 26; i++) {
    const x = -150 + i * 125 + f * 60 + desloc, k = (x + 200) / (W + 400), y = y0 + Math.sin(k * Math.PI) * flecha + 14;
    const b = 1 - apagado * (0.55 + 0.45 * (ruido(i + Math.floor(t * 12)) > 0.6 ? 1 : 0));
    brilho(x, y, 46, 'rgba(255,200,120,A)', 0.75 * b);
    forma(() => elipse(x, y, 9, 12), b > 0.5 ? '#ffe3a6' : '#7a6a58', 2);
  }
}
// barraca de feira (cores sem vermelho: vermelho é só perigo)
function barraca(x, y, w, l1, l2, itens, fechada = 0) {
  const h = 90;
  for (let i = 0; i < 6; i++) forma(() => {
    ctx.moveTo(x + i * w / 6, y); ctx.lineTo(x + (i + 1) * w / 6, y); ctx.lineTo(x + (i + 1) * w / 6, y + h);
    ctx.quadraticCurveTo(x + (i + 0.5) * w / 6, y + h + 26, x + i * w / 6, y + h); ctx.closePath();
  }, i % 2 ? l1 : l2, 4);
  forma(() => { ctx.rect(x + 6, y + h, 12, 300); ctx.rect(x + w - 18, y + h, 12, 300); }, '#3a2a2a', 3);
  forma(() => retR(x - 10, y + h + 200, w + 20, 40, 6), '#7a4b37', 4);
  forma(() => retR(x, y + h + 240, w, 90, 4), '#5c3729', 4);
  if (fechada > 0) { // lona fechando a barraca
    forma(() => retR(x + 4, y + h + 10, w - 8, 230 * fechada, 6), '#4a4458', 4);
    for (let i = 1; i < 5; i++) forma(() => { ctx.moveTo(x + i * w / 5, y + h + 14); ctx.lineTo(x + i * w / 5, y + h + 230 * fechada); }, null, 2, '#2f2a3a');
  } else itens.forEach((c, i) => forma(() => elipse(x + 30 + i * (w - 60) / Math.max(1, itens.length - 1), y + h + 186, 22, 18), c, 3));
}

// ---------- cartela e título ----------
function titulo(k) {
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  const pisca = k < 0.9 ? (ruido(Math.floor(k * 20)) > 0.45 ? 1 : 0.15) : 1;
  const a = entre(k, 0, 0.25) * pisca;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = `900 150px ${FONTE}`; ctx.fillStyle = `rgba(232,225,214,${a})`;
  ctx.fillText('ECOS DO ALÉM', W / 2, H / 2 - 30);
  ctx.font = `600 46px ${FONTE}`; ctx.fillStyle = `rgba(214,58,80,${a * entre(k, 0.7, 1.1)})`;
  ctx.fillText('Pedi pra ela me amar. Ela obedeceu.', W / 2, H / 2 + 90);
}
