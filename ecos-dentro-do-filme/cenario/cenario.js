// ECOS DO ALÉM — kit de cenário (reutilizável em todos os episódios).
// Regra da série: nada chapado. Parede tem textura, rodapé e sujeira; porta tem batente, almofada,
// maçaneta e número; chão tem piso; árvore tem galho e folhagem em camadas; todo personagem tem sombra no chão.
// Depende do motor (ctx, forma, elipse, retR, ruido, brilho, gradV, TRACO, pessoa, pernas, tronco).
const K = {};
(function () {
  const r = (i, s = 0) => ruido(i * 1.37 + s * 91.3);
  const tom = (hex, f) => { // escurece (f<1) ou clareia (f>1) uma cor #rrggbb
    const n = parseInt(hex.slice(1), 16); let R = n >> 16, G = (n >> 8) & 255, B = n & 255;
    const m = v => Math.round(f >= 1 ? v + (255 - v) * (f - 1) : v * f);
    return `rgb(${m(R)},${m(G)},${m(B)})`;
  };
  K.tom = tom;
  const clip = (x, y, w, h, fn) => { ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip(); fn(); ctx.restore(); };

  // ---------------- superfícies ----------------
  // tipo: 'reboco' | 'tijolo' | 'azulejo' | 'madeira' | 'papel' | 'concreto' | 'metal'
  K.textura = (x, y, w, h, tipo, cor, sem = 1) => clip(x, y, w, h, () => {
    if (tipo === 'tijolo') {
      const bw = 92, bh = 38;
      ctx.fillStyle = tom(cor, 0.72); ctx.fillRect(x, y, w, h);
      for (let j = 0; j * bh < h + bh; j++) for (let i = -1; i * bw < w + bw; i++) {
        const bx = x + i * bw + (j % 2) * bw / 2, by = y + j * bh, q = r(i * 31 + j * 7, sem);
        ctx.fillStyle = tom(cor, 0.88 + q * 0.24); ctx.fillRect(bx + 3, by + 3, bw - 6, bh - 6);
        if (q > 0.8) { ctx.fillStyle = 'rgba(0,0,0,0.12)'; ctx.fillRect(bx + 8, by + bh - 12, bw - 20, 5); }
      }
    } else if (tipo === 'azulejo') {
      const a = 64;
      ctx.fillStyle = tom(cor, 0.8); ctx.fillRect(x, y, w, h);
      for (let j = 0; j * a < h + a; j++) for (let i = 0; i * a < w + a; i++) {
        const q = r(i * 13 + j * 17, sem);
        ctx.fillStyle = tom(cor, 0.96 + q * 0.08); ctx.fillRect(x + i * a + 2, y + j * a + 2, a - 4, a - 4);
        ctx.fillStyle = 'rgba(255,255,255,0.22)'; ctx.fillRect(x + i * a + 6, y + j * a + 6, a * 0.35, 4);
      }
    } else if (tipo === 'madeira') {
      const pw = 70;
      ctx.fillStyle = cor; ctx.fillRect(x, y, w, h);
      for (let i = 0; i * pw < w + pw; i++) {
        ctx.fillStyle = tom(cor, 0.9 + r(i, sem) * 0.2); ctx.fillRect(x + i * pw, y, pw - 3, h);
        ctx.strokeStyle = 'rgba(40,20,10,0.18)'; ctx.lineWidth = 2;
        for (let g = 0; g < 3; g++) { ctx.beginPath(); const gx = x + i * pw + 12 + g * 18; ctx.moveTo(gx, y); ctx.bezierCurveTo(gx + 8, y + h * 0.3, gx - 8, y + h * 0.6, gx + 4, y + h); ctx.stroke(); }
        if (r(i * 5, sem) > 0.6) { ctx.fillStyle = 'rgba(40,20,10,0.25)'; ctx.beginPath(); elipse(x + i * pw + 35, y + r(i * 9, sem) * h, 6, 10); ctx.fill(); }
      }
    } else if (tipo === 'papel') { // papel de parede listrado com motivo
      ctx.fillStyle = cor; ctx.fillRect(x, y, w, h);
      for (let i = 0; i * 60 < w + 60; i++) { ctx.fillStyle = 'rgba(0,0,0,0.06)'; ctx.fillRect(x + i * 60, y, 22, h); }
      ctx.fillStyle = 'rgba(255,255,255,0.12)';
      for (let j = 0; j * 90 < h; j++) for (let i = 0; i * 60 < w; i++) { ctx.beginPath(); elipse(x + i * 60 + 41, y + j * 90 + (i % 2) * 45, 5, 8); ctx.fill(); }
    } else if (tipo === 'metal') {
      ctx.fillStyle = cor; ctx.fillRect(x, y, w, h);
      for (let i = 0; i < w; i += 7) { ctx.fillStyle = `rgba(255,255,255,${0.04 + r(i, sem) * 0.06})`; ctx.fillRect(x + i, y, 2, h); }
    } else { // reboco / concreto: manchas, pontinhos e uma ou outra rachadura
      ctx.fillStyle = cor; ctx.fillRect(x, y, w, h);
      const n = Math.min(160, Math.floor(w * h / 9000));
      for (let i = 0; i < n; i++) {
        const q = r(i, sem);
        ctx.fillStyle = q > 0.5 ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.06)';
        ctx.beginPath(); elipse(x + r(i * 3, sem) * w, y + r(i * 7, sem) * h, 20 + q * 60, 12 + q * 30); ctx.fill();
      }
      if (tipo === 'concreto') for (let j = 0; j < h; j += 180) for (let i = 0; i < w; i += 240) { ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.beginPath(); elipse(x + i + 120, y + j + 90, 5, 5); ctx.fill(); }
      ctx.strokeStyle = 'rgba(0,0,0,0.16)'; ctx.lineWidth = 2;
      for (let i = 0; i < 3; i++) if (r(i * 11, sem) > 0.4) {
        let cx = x + r(i * 13, sem) * w, cy = y + r(i * 17, sem) * h * 0.6; ctx.beginPath(); ctx.moveTo(cx, cy);
        for (let k = 0; k < 5; k++) { cx += (r(i * 5 + k, sem) - 0.5) * 50; cy += 18 + r(k + i, sem) * 20; ctx.lineTo(cx, cy); } ctx.stroke();
      }
    }
  });
  // parede completa: textura + rodapé + sujeira perto do chão + luz de cima
  K.parede = (x, y, w, h, o = {}) => {
    const cor = o.cor || '#cfc6b4';
    K.textura(x, y, w, h, o.tipo || 'reboco', cor, o.sem || 1);
    if (o.meia) { // barra de azulejo/madeira até meia altura
      K.textura(x, y + h - o.meia.h, w, o.meia.h, o.meia.tipo, o.meia.cor, (o.sem || 1) + 3);
      ctx.fillStyle = tom(o.meia.cor, 0.7); ctx.fillRect(x, y + h - o.meia.h - 8, w, 10);
    }
    const g = ctx.createLinearGradient(0, y + h - 160, 0, y + h);
    g.addColorStop(0, 'rgba(30,20,10,0)'); g.addColorStop(1, 'rgba(30,20,10,0.22)');
    ctx.fillStyle = g; ctx.fillRect(x, y + h - 160, w, 160);
    if (o.rodape !== false) { ctx.fillStyle = o.rodape || tom(cor, 0.55); ctx.fillRect(x, y + h - 26, w, 26); ctx.fillStyle = 'rgba(255,255,255,0.15)'; ctx.fillRect(x, y + h - 26, w, 3); }
  };
  // chão visto de frente/levemente de cima: fileiras que crescem para perto
  // tipo: 'taco' | 'piso' | 'cimento' | 'asfalto' | 'calcada' | 'carpete' | 'terra'
  K.chao = (x, y, w, h, o = {}) => clip(x, y, w, h, () => {
    const cor = o.cor || '#9a8a74', tipo = o.tipo || 'piso', sem = o.sem || 2;
    ctx.fillStyle = cor; ctx.fillRect(x, y, w, h);
    let yy = y, j = 0, alt = o.fileira || 18;
    while (yy < y + h) {
      const a = alt * (1 + (yy - y) / 120);
      if (tipo === 'taco') {
        const tw = a * 6;
        for (let i = -1; i * tw < w + tw; i++) { const bx = x + i * tw + (j % 2) * tw / 2; ctx.fillStyle = tom(cor, 0.9 + r(i * 7 + j, sem) * 0.2); ctx.fillRect(bx + 1, yy + 1, tw - 2, a - 2); }
      } else if (tipo === 'piso' || tipo === 'calcada') {
        const tw = a * (tipo === 'calcada' ? 2.2 : 3);
        for (let i = -1; i * tw < w + tw; i++) { ctx.fillStyle = tom(cor, 0.94 + r(i * 3 + j * 5, sem) * 0.12); ctx.fillRect(x + i * tw + 2, yy + 2, tw - 4, a - 4); }
      } else if (tipo === 'asfalto' || tipo === 'cimento' || tipo === 'terra') {
        for (let i = 0; i < w / 40; i++) { ctx.fillStyle = r(i + j * 50, sem) > 0.5 ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.08)'; ctx.fillRect(x + r(i * 3 + j, sem) * w, yy + r(i + j * 3, sem) * a, 4 + a * 0.1, 3 + a * 0.05); }
        if (tipo === 'cimento') { ctx.fillStyle = 'rgba(0,0,0,0.15)'; ctx.fillRect(x, yy, w, 2); }
      } else if (tipo === 'carpete') {
        ctx.fillStyle = j % 2 ? 'rgba(0,0,0,0.05)' : 'rgba(255,255,255,0.03)'; ctx.fillRect(x, yy, w, a);
      }
      yy += a; j++;
    }
    const g = ctx.createLinearGradient(0, y, 0, y + 90); g.addColorStop(0, 'rgba(0,0,0,0.25)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.fillRect(x, y, w, 90);
  });

  // ---------------- arquitetura ----------------
  // porta: (x, y) = canto de cima à esquerda do vão; o = {cor, numero, vidro, olho, macaneta:'redonda'|'alavanca', batente, capacho, almofadas, placa}
  K.porta = (x, y, w, h, o = {}) => {
    const cor = o.cor || '#6a4632', bat = o.batente || '#e8e0d0', b = Math.max(12, w * 0.08);
    forma(() => ctx.rect(x - b, y - b, w + 2 * b, h + b), bat, 5);
    ctx.fillStyle = 'rgba(0,0,0,0.12)'; ctx.fillRect(x - b + 4, y - b + 4, 6, h + b - 4);
    if (o.aberta) { ctx.fillStyle = o.aberta; ctx.fillRect(x, y, w, h); return; }
    forma(() => ctx.rect(x, y, w, h), cor, 5);
    K.textura(x + 3, y + 3, w - 6, h - 6, 'madeira', cor, o.sem || 4);
    ctx.globalAlpha = 0.55; ctx.fillStyle = cor; ctx.fillRect(x, y, w, h); ctx.globalAlpha = 1;
    if (o.vidro) {
      forma(() => retR(x + w * 0.18, y + h * 0.1, w * 0.64, h * 0.36, 6), o.vidro, 4);
      ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.beginPath(); ctx.moveTo(x + w * 0.25, y + h * 0.42); ctx.lineTo(x + w * 0.42, y + h * 0.12); ctx.lineTo(x + w * 0.5, y + h * 0.12); ctx.lineTo(x + w * 0.33, y + h * 0.42); ctx.fill();
    } else if (o.almofadas !== false) for (const [py, ph] of [[0.08, 0.38], [0.54, 0.38]]) {
      forma(() => retR(x + w * 0.14, y + h * py, w * 0.72, h * ph, 4), tom(cor.startsWith('#') ? cor : '#6a4632', 0.9), 3, 'rgba(20,10,5,0.6)');
      ctx.fillStyle = 'rgba(255,255,255,0.1)'; ctx.fillRect(x + w * 0.14 + 4, y + h * py + 4, w * 0.72 - 8, 4);
    }
    const mx = x + w * 0.84, my = y + h * 0.52;
    if (o.macaneta === 'alavanca') { forma(() => retR(mx - 8, my - 30, 16, 60, 6), '#c8c0a8', 3); forma(() => retR(mx - 34, my - 8, 40, 14, 6), '#d8d0b8', 3); }
    else { forma(() => elipse(mx, my, 13, 13), '#d4b870', 3); ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.beginPath(); elipse(mx - 4, my - 4, 4, 4); ctx.fill(); }
    if (o.olho) forma(() => elipse(x + w / 2, y + h * 0.3, 7, 7), '#2a2a2a', 3, '#c8b070');
    if (o.numero) { forma(() => retR(x + w / 2 - 34, y + h * 0.16, 68, 40, 6), '#d8c890', 3); texto(ctx, o.numero, x + w / 2, y + h * 0.16 + 21, 26, '#3a2a10', 800); }
    if (o.placa) { forma(() => retR(x + w / 2 - 70, y - b - 60, 140, 44, 6), '#2a6a3a', 3); texto(ctx, o.placa, x + w / 2, y - b - 38, 24, '#eaf5e8', 800); }
    if (o.capacho) { forma(() => retR(x - 10, y + h + 4, w + 20, 26, 6), o.capacho, 3); for (let i = 0; i < 8; i++) { ctx.fillStyle = 'rgba(0,0,0,0.15)'; ctx.fillRect(x + i * (w / 8), y + h + 8, 4, 18); } }
    ctx.fillStyle = 'rgba(255,240,200,0.08)'; ctx.fillRect(x, y + h - 6, w, 6);
  };
  // janela com caixilho, vidro, reflexo, cortina opcional e parapeito
  K.janela = (x, y, w, h, o = {}) => {
    const cx = o.caixilho || '#e8e2d6';
    forma(() => ctx.rect(x - 14, y - 14, w + 28, h + 28), cx, 5);
    if (o.fora) { ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip(); o.fora(); ctx.restore(); }
    else { ctx.fillStyle = gradV(y, y + h, o.ceu || ['#9fc4dc', '#dbe8ee']); ctx.fillRect(x, y, w, h); }
    ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.beginPath(); ctx.moveTo(x + w * 0.1, y + h); ctx.lineTo(x + w * 0.45, y); ctx.lineTo(x + w * 0.6, y); ctx.lineTo(x + w * 0.25, y + h); ctx.fill();
    forma(() => { ctx.rect(x, y, w, h); ctx.moveTo(x + w / 2, y); ctx.lineTo(x + w / 2, y + h); if (o.travessa !== false) { ctx.moveTo(x, y + h * 0.45); ctx.lineTo(x + w, y + h * 0.45); } }, null, 8, cx);
    forma(() => ctx.rect(x, y, w, h), null, 4);
    if (o.cortina) for (const l of [-1, 1]) {
      const bx = l < 0 ? x - 30 : x + w + 30;
      forma(() => { ctx.moveTo(bx, y - 30); ctx.lineTo(bx - l * w * 0.28, y - 30); ctx.quadraticCurveTo(bx - l * w * 0.18, y + h * 0.5, bx - l * w * 0.24, y + h + 40); ctx.lineTo(bx, y + h + 40); ctx.closePath(); }, o.cortina, 4);
      for (let i = 1; i < 4; i++) forma(() => { ctx.moveTo(bx - l * i * w * 0.06, y - 20); ctx.lineTo(bx - l * i * w * 0.055, y + h + 30); }, null, 2, 'rgba(0,0,0,0.2)');
    }
    forma(() => ctx.rect(x - 30, y + h + 12, w + 60, 18), tom(cx.startsWith('#') ? cx : '#e8e2d6', 0.85), 4);
  };
  // quadro na parede
  K.quadro = (x, y, w, h, sem = 1, moldura = '#5a3a24') => {
    ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.fillRect(x + 8, y + 10, w, h);
    forma(() => ctx.rect(x, y, w, h), moldura, 4);
    const ix = x + 12, iy = y + 12, iw = w - 24, ih = h - 24;
    const q = r(sem * 7);
    if (q < 0.4) { // paisagem
      ctx.fillStyle = gradV(iy, iy + ih, ['#a8c8dc', '#f0e0b8']); ctx.fillRect(ix, iy, iw, ih);
      ctx.fillStyle = '#6a8a5a'; ctx.beginPath(); ctx.moveTo(ix, iy + ih); ctx.lineTo(ix, iy + ih * 0.6); ctx.quadraticCurveTo(ix + iw * 0.3, iy + ih * 0.3, ix + iw * 0.6, iy + ih * 0.65); ctx.quadraticCurveTo(ix + iw * 0.8, iy + ih * 0.5, ix + iw, iy + ih * 0.6); ctx.lineTo(ix + iw, iy + ih); ctx.fill();
      ctx.fillStyle = '#f4d070'; ctx.beginPath(); elipse(ix + iw * 0.75, iy + ih * 0.3, iw * 0.08, iw * 0.08); ctx.fill();
    } else if (q < 0.7) { // flores num vaso
      ctx.fillStyle = '#e8dcc4'; ctx.fillRect(ix, iy, iw, ih);
      ctx.fillStyle = '#6a7a8a'; ctx.fillRect(ix + iw * 0.4, iy + ih * 0.6, iw * 0.2, ih * 0.3);
      for (let i = 0; i < 5; i++) { ctx.fillStyle = ['#d9a44a', '#8a6ab0', '#e8c878', '#6a9a6a', '#d98a4a'][i]; ctx.beginPath(); elipse(ix + iw * (0.3 + i * 0.1), iy + ih * (0.3 + (i % 2) * 0.12), iw * 0.07, iw * 0.07); ctx.fill(); }
    } else { // abstrato
      ctx.fillStyle = '#efe8da'; ctx.fillRect(ix, iy, iw, ih);
      for (let i = 0; i < 4; i++) { ctx.fillStyle = ['#3f6f8e', '#d9a93a', '#7a5a9a', '#5a8a6a'][i]; ctx.fillRect(ix + r(i, sem) * iw * 0.6, iy + r(i + 9, sem) * ih * 0.6, iw * 0.35, ih * 0.3); }
    }
    ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.fillRect(ix, iy, iw * 0.3, ih);
  };
  K.interruptor = (x, y, s = 1) => { forma(() => retR(x - 22 * s, y - 34 * s, 44 * s, 68 * s, 6 * s), '#efeae0', 3); forma(() => retR(x - 8 * s, y - 16 * s, 16 * s, 32 * s, 4 * s), '#ddd6c8', 2); };
  K.tomada = (x, y, s = 1) => { forma(() => retR(x - 24 * s, y - 24 * s, 48 * s, 48 * s, 8 * s), '#efeae0', 3); forma(() => elipse(x, y, 13 * s, 13 * s), '#ddd6c8', 2); ctx.fillStyle = '#3a3a3a'; ctx.fillRect(x - 6 * s, y - 2 * s, 3 * s, 5 * s); ctx.fillRect(x + 3 * s, y - 2 * s, 3 * s, 5 * s); };
  K.extintor = (x, y, s = 1) => {
    forma(() => retR(x - 40 * s, y - 210 * s, 80 * s, 26 * s, 4 * s), '#3a3a3a', 3);
    forma(() => retR(x - 26 * s, y - 180 * s, 52 * s, 180 * s, 20 * s), '#b8323a', 4);
    forma(() => retR(x - 12 * s, y - 200 * s, 24 * s, 24 * s, 4 * s), '#2a2a2a', 3);
    forma(() => { ctx.moveTo(x + 10 * s, y - 196 * s); ctx.quadraticCurveTo(x + 50 * s, y - 180 * s, x + 34 * s, y - 120 * s); }, null, 5 * s, '#2a2a2a');
    forma(() => retR(x - 18 * s, y - 130 * s, 36 * s, 50 * s, 4 * s), '#f0e8d8', 2);
  };
  // luminária de teto (tubo fluorescente) e arandela de parede
  K.luminaria = (x, y, w, aceso = 1, cor = 'rgba(255,248,220,A)') => {
    if (aceso > 0.3) brilho(x, y + 40, w * 1.4, cor, 0.35 * aceso);
    forma(() => retR(x - w / 2, y, w, 22, 8), '#d8d6cc', 4);
    forma(() => retR(x - w / 2 + 10, y + 16, w - 20, 12, 6), aceso > 0.5 ? '#fffbe8' : '#8a8a80', 2);
  };
  K.arandela = (x, y, s = 1, aceso = 1) => {
    if (aceso > 0.3) { brilho(x, y, 220 * s, 'rgba(255,210,140,A)', 0.45 * aceso); ctx.fillStyle = `rgba(255,210,140,${0.12 * aceso})`; ctx.beginPath(); ctx.moveTo(x - 30 * s, y + 20 * s); ctx.lineTo(x + 30 * s, y + 20 * s); ctx.lineTo(x + 90 * s, y + 240 * s); ctx.lineTo(x - 90 * s, y + 240 * s); ctx.fill(); }
    forma(() => retR(x - 12 * s, y - 50 * s, 24 * s, 30 * s, 4 * s), '#6a5a40', 3);
    forma(() => { ctx.moveTo(x - 34 * s, y + 20 * s); ctx.lineTo(x - 20 * s, y - 24 * s); ctx.lineTo(x + 20 * s, y - 24 * s); ctx.lineTo(x + 34 * s, y + 20 * s); ctx.closePath(); }, aceso > 0.5 ? '#ffe2a8' : '#8a7a60', 3);
  };
  // cartaz colado na parede
  K.cartaz = (x, y, w, h, sem = 1, o = {}) => {
    const fundos = ['#e8d8b0', '#3f6f8e', '#2a2a3a', '#d9a93a', '#5a8a6a', '#efe8da'];
    const f = o.fundo || fundos[Math.floor(r(sem) * fundos.length)];
    ctx.save(); ctx.translate(x + w / 2, y + h / 2); ctx.rotate((r(sem * 3) - 0.5) * 0.06);
    forma(() => ctx.rect(-w / 2, -h / 2, w, h), f, 3);
    const claro = ['#3f6f8e', '#2a2a3a', '#5a8a6a'].includes(f);
    if (o.titulo) texto(ctx, o.titulo, 0, -h * 0.3, Math.min(w * 0.16, 40), claro ? '#f4ecd8' : '#2a2030', 900);
    else { ctx.fillStyle = claro ? '#f4ecd8' : '#2a2030'; ctx.fillRect(-w * 0.38, -h * 0.36, w * 0.76, h * 0.12); }
    ctx.fillStyle = claro ? 'rgba(244,236,216,0.7)' : 'rgba(42,32,48,0.55)';
    for (let i = 0; i < 4; i++) ctx.fillRect(-w * 0.38, -h * 0.1 + i * h * 0.1, w * (0.5 + r(i, sem) * 0.26), h * 0.04);
    ctx.fillStyle = 'rgba(255,255,255,0.5)'; for (const [px, py] of [[-1, -1], [1, -1]]) { ctx.beginPath(); elipse(px * (w / 2 - 8), py * (h / 2 - 8), 4, 4); ctx.fill(); }
    ctx.restore();
  };

  // ---------------- natureza ----------------
  // árvore: tronco com galhos + copa em camadas (sombra, meio, luz). Cada semente é uma árvore diferente.
  K.arvore = (x, y, s = 1, o = {}) => {
    const sem = o.sem || 1, alt = (420 + r(sem) * 200) * s, larg = (220 + r(sem * 2) * 120) * s;
    const cor = o.cor || '#5a8a4a', escura = tom(cor, 0.72), clara = tom(cor, 1.25), tronco = o.tronco || '#6a4a34';
    const bal = Math.sin((o.t || 0) * 0.9 + sem) * 4 * s;
    ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.beginPath(); elipse(x, y + 6 * s, larg * 0.6, 18 * s); ctx.fill();
    forma(() => { ctx.moveTo(x - 26 * s, y); ctx.quadraticCurveTo(x - 14 * s, y - alt * 0.4, x - 18 * s, y - alt * 0.62); ctx.lineTo(x + 18 * s, y - alt * 0.62); ctx.quadraticCurveTo(x + 14 * s, y - alt * 0.4, x + 30 * s, y); ctx.closePath(); }, tronco, 5 * s);
    for (const l of [-1, 1]) forma(() => { ctx.moveTo(x, y - alt * (0.48 + (l > 0 ? 0.06 : 0))); ctx.quadraticCurveTo(x + l * 60 * s, y - alt * 0.62, x + l * larg * 0.45, y - alt * 0.72); }, null, 12 * s, tronco);
    forma(() => { ctx.moveTo(x - 6 * s, y - 20 * s); ctx.lineTo(x - 2 * s, y - alt * 0.3); ctx.moveTo(x + 10 * s, y - 60 * s); ctx.lineTo(x + 8 * s, y - alt * 0.4); }, null, 3 * s, tom(tronco.startsWith('#') ? tronco : '#6a4a34', 0.7));
    const bolas = 11;
    const copa = (cor2, enc, dx, dy) => { for (let i = 0; i < bolas; i++) {
      const a = (i / bolas) * Math.PI * 2 + r(i, sem), rr = 0.55 + r(i * 3, sem) * 0.4;
      const bx = x + dx + Math.cos(a) * larg * 0.55 * rr + bal, by = y - alt * 0.78 + dy + Math.sin(a) * alt * 0.22 * rr;
      ctx.fillStyle = cor2; ctx.beginPath(); elipse(bx, by, larg * 0.32 * enc, larg * 0.28 * enc); ctx.fill();
    } };
    ctx.save(); ctx.lineWidth = 10 * s; ctx.strokeStyle = TRACO; ctx.lineJoin = 'round';
    // contorno: desenha as bolas maiores em traço, depois preenche por cima
    for (let i = 0; i < bolas; i++) { const a = (i / bolas) * Math.PI * 2 + r(i, sem), rr = 0.55 + r(i * 3, sem) * 0.4; ctx.beginPath(); elipse(x + Math.cos(a) * larg * 0.55 * rr + bal, y - alt * 0.78 + Math.sin(a) * alt * 0.22 * rr, larg * 0.32, larg * 0.28); ctx.stroke(); }
    ctx.restore();
    copa(escura, 1, 0, 0); ctx.fillStyle = escura; ctx.beginPath(); elipse(x + bal, y - alt * 0.78, larg * 0.55, alt * 0.22); ctx.fill();
    copa(cor, 0.8, -larg * 0.06, -alt * 0.04);
    copa(clara, 0.45, -larg * 0.14, -alt * 0.1);
    ctx.fillStyle = 'rgba(20,40,20,0.25)';
    for (let i = 0; i < 18; i++) { ctx.beginPath(); elipse(x + (r(i * 7, sem) - 0.5) * larg * 1.1 + bal, y - alt * 0.78 + (r(i * 5, sem) - 0.3) * alt * 0.3, 7 * s, 4 * s, r(i, sem) * 3); ctx.fill(); }
    if (o.flores) for (let i = 0; i < 14; i++) { ctx.fillStyle = o.flores; ctx.beginPath(); elipse(x + (r(i * 9, sem) - 0.5) * larg * 1.0 + bal, y - alt * 0.8 + (r(i * 4, sem) - 0.5) * alt * 0.3, 7 * s, 7 * s); ctx.fill(); }
  };
  K.arbusto = (x, y, s = 1, cor = '#4f7f4a', sem = 1) => {
    ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.beginPath(); elipse(x, y + 4 * s, 130 * s, 14 * s); ctx.fill();
    for (let i = 0; i < 6; i++) forma(() => elipse(x + (i - 2.5) * 40 * s, y - (40 + r(i, sem) * 40) * s, (50 + r(i * 3, sem) * 20) * s, (44 + r(i * 5, sem) * 14) * s), i % 2 ? cor : tom(cor, 0.85), 4 * s);
    for (let i = 0; i < 6; i++) { ctx.fillStyle = tom(cor, 1.3); ctx.beginPath(); elipse(x + (i - 2.5) * 40 * s - 10 * s, y - (60 + r(i, sem) * 40) * s, 14 * s, 9 * s); ctx.fill(); }
  };
  // grama: tufos de folhas, mexendo com o vento
  K.grama = (x0, x1, y, h = 30, o = {}) => {
    const cor = o.cor || '#5f8f4e', t = o.t || 0, sem = o.sem || 3, passo = o.passo || 9;
    ctx.lineCap = 'round';
    for (let x = x0; x < x1; x += passo) {
      const q = r(x * 0.37, sem), hh = h * (0.5 + q * 0.8), v = Math.sin(t * 1.6 + x * 0.02) * h * 0.12;
      ctx.strokeStyle = q > 0.6 ? tom(cor, 1.18) : q > 0.25 ? cor : tom(cor, 0.78); ctx.lineWidth = Math.max(1.5, h * 0.09);
      ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + (q - 0.5) * 8 + v * 0.5, y - hh * 0.6, x + (q - 0.5) * 14 + v, y - hh); ctx.stroke();
    }
    if (o.flores) for (let x = x0; x < x1; x += passo * 7) {
      const q = r(x * 0.11, sem + 5); if (q < 0.45) continue;
      const fx = x + q * 30, fy = y - h * (0.7 + q * 0.5), c = o.flores[Math.floor(q * 97) % o.flores.length];
      for (let p = 0; p < 5; p++) { ctx.fillStyle = c; ctx.beginPath(); elipse(fx + Math.cos(p * 1.26) * h * 0.1, fy + Math.sin(p * 1.26) * h * 0.1, h * 0.08, h * 0.08); ctx.fill(); }
      ctx.fillStyle = '#f4d060'; ctx.beginPath(); elipse(fx, fy, h * 0.06, h * 0.06); ctx.fill();
    }
  };
  // vaso com planta. tipo: 'folhagem' | 'flores' | 'cacto' | 'espada'
  K.vaso = (x, y, s = 1, o = {}) => {
    const tipo = o.tipo || 'folhagem', cv = o.corVaso || '#b8673a', sem = o.sem || 1;
    ctx.fillStyle = 'rgba(0,0,0,0.22)'; ctx.beginPath(); elipse(x, y + 4 * s, 70 * s, 12 * s); ctx.fill();
    if (tipo === 'espada') for (let i = 0; i < 7; i++) { const a = -0.5 + i / 6; forma(() => { ctx.moveTo(x + a * 30 * s, y - 100 * s); ctx.quadraticCurveTo(x + a * 80 * s, y - 220 * s, x + a * 70 * s + Math.sin(i) * 10 * s, y - (300 + r(i, sem) * 80) * s); ctx.quadraticCurveTo(x + a * 50 * s, y - 200 * s, x + a * 10 * s, y - 100 * s); }, i % 2 ? '#4f7f4a' : '#5f9a52', 3 * s); }
    else if (tipo === 'cacto') { forma(() => retR(x - 26 * s, y - 230 * s, 52 * s, 150 * s, 26 * s), '#5f8a52', 4 * s); forma(() => retR(x + 20 * s, y - 190 * s, 40 * s, 20 * s, 10 * s), '#5f8a52', 3 * s); forma(() => retR(x + 40 * s, y - 230 * s, 20 * s, 60 * s, 10 * s), '#5f8a52', 3 * s); }
    else {
      for (let i = 0; i < 9; i++) { const a = -Math.PI / 2 + (i - 4) * 0.36, l = (110 + r(i, sem) * 60) * s;
        forma(() => { ctx.moveTo(x, y - 90 * s); ctx.quadraticCurveTo(x + Math.cos(a) * l * 0.5 - 20 * s, y - 90 * s + Math.sin(a) * l * 0.6, x + Math.cos(a) * l, y - 90 * s + Math.sin(a) * l); ctx.quadraticCurveTo(x + Math.cos(a) * l * 0.5 + 20 * s, y - 90 * s + Math.sin(a) * l * 0.4, x, y - 90 * s); }, i % 2 ? '#4f8a4a' : '#62a058', 3 * s); }
      if (tipo === 'flores') for (let i = 0; i < 6; i++) { const fx = x + (r(i * 4, sem) - 0.5) * 140 * s, fy = y - (170 + r(i * 7, sem) * 80) * s, c = o.corFlor || ['#e8c040', '#d070a0', '#f0f0e8', '#9a70c8'][i % 4];
        for (let p = 0; p < 5; p++) forma(() => elipse(fx + Math.cos(p * 1.26) * 12 * s, fy + Math.sin(p * 1.26) * 12 * s, 9 * s, 9 * s), c, 2); forma(() => elipse(fx, fy, 6 * s, 6 * s), '#f4d060', 2); }
    }
    forma(() => { ctx.moveTo(x - 60 * s, y - 100 * s); ctx.lineTo(x + 60 * s, y - 100 * s); ctx.lineTo(x + 44 * s, y); ctx.lineTo(x - 44 * s, y); ctx.closePath(); }, cv, 5 * s);
    forma(() => retR(x - 66 * s, y - 112 * s, 132 * s, 22 * s, 6 * s), tom(cv, 0.85), 4 * s);
    ctx.fillStyle = 'rgba(255,255,255,0.15)'; ctx.fillRect(x - 40 * s, y - 86 * s, 12 * s, 76 * s);
  };

  // ---------------- rua ----------------
  K.poste = (x, y, s = 1, aceso = 1, lado = 1) => {
    if (aceso > 0.3) { brilho(x + lado * 70 * s, y - 560 * s, 320 * s, 'rgba(255,200,130,A)', 0.5 * aceso); ctx.fillStyle = `rgba(255,200,130,${0.1 * aceso})`; ctx.beginPath(); elipse(x + lado * 70 * s, y, 200 * s, 30 * s); ctx.fill(); }
    forma(() => retR(x - 9 * s, y - 600 * s, 18 * s, 600 * s, 4 * s), '#2e3038', 4 * s);
    forma(() => { ctx.moveTo(x, y - 590 * s); ctx.quadraticCurveTo(x + lado * 20 * s, y - 640 * s, x + lado * 70 * s, y - 610 * s); }, null, 10 * s, '#2e3038');
    forma(() => { ctx.moveTo(x + lado * 40 * s, y - 610 * s); ctx.lineTo(x + lado * 100 * s, y - 610 * s); ctx.lineTo(x + lado * 90 * s, y - 590 * s); ctx.lineTo(x + lado * 50 * s, y - 590 * s); ctx.closePath(); }, aceso > 0.5 ? '#ffe0a0' : '#5a5a60', 3 * s);
    forma(() => retR(x - 16 * s, y - 40 * s, 32 * s, 40 * s, 4 * s), '#2e3038', 3 * s);
  };
  K.lixeira = (x, y, s = 1, cor = '#3f6f5e') => {
    ctx.fillStyle = 'rgba(0,0,0,0.2)'; ctx.beginPath(); elipse(x, y + 2, 50 * s, 10 * s); ctx.fill();
    forma(() => { ctx.moveTo(x - 40 * s, y - 130 * s); ctx.lineTo(x + 40 * s, y - 130 * s); ctx.lineTo(x + 34 * s, y); ctx.lineTo(x - 34 * s, y); ctx.closePath(); }, cor, 4 * s);
    for (let i = 0; i < 4; i++) forma(() => { ctx.moveTo(x - 24 * s + i * 16 * s, y - 116 * s); ctx.lineTo(x - 22 * s + i * 15 * s, y - 14 * s); }, null, 2 * s, 'rgba(0,0,0,0.3)');
    forma(() => retR(x - 46 * s, y - 144 * s, 92 * s, 18 * s, 6 * s), tom(cor, 0.8), 4 * s);
  };
  K.banco = (x, y, s = 1, cor = '#7a5a3a') => {
    ctx.fillStyle = 'rgba(0,0,0,0.2)'; ctx.beginPath(); elipse(x, y + 4, 200 * s, 16 * s); ctx.fill();
    for (const l of [-1, 1]) forma(() => ctx.rect(x + l * 150 * s - 8 * s, y - 110 * s, 16 * s, 110 * s), '#2e3038', 3 * s);
    for (let i = 0; i < 3; i++) forma(() => retR(x - 190 * s, y - (200 - i * 34) * s, 380 * s, 22 * s, 6 * s), i % 2 ? cor : tom(cor, 0.9), 4 * s);
    forma(() => retR(x - 190 * s, y - 100 * s, 380 * s, 22 * s, 6 * s), cor, 4 * s);
  };
  K.placa = (x, y, s, txt, fundo = '#2a5a8a', letra = '#f4f0e6') => {
    forma(() => retR(x - 6 * s, y, 12 * s, 260 * s, 3 * s), '#6a6e76', 3 * s);
    ctx.font = `800 ${30 * s}px ${FONTE}`; const w = ctx.measureText(txt).width + 40 * s;
    forma(() => retR(x - w / 2, y - 60 * s, w, 60 * s, 8 * s), fundo, 4 * s);
    texto(ctx, txt, x, y - 30 * s, 30 * s, letra, 800);
  };
  // fachada de prédio: janelas com caixilho, algumas acesas com cortina, ar-condicionado, porta e toldo de loja
  K.predio = (x, y, w, h, o = {}) => {
    const cor = o.cor || '#4a4050', sem = o.sem || 1, noite = o.noite ?? 1;
    forma(() => ctx.rect(x, y, w, h), cor, 5);
    K.textura(x + 3, y + 3, w - 6, h - 6, o.tipo || 'reboco', cor, sem);
    forma(() => ctx.rect(x - 8, y - 16, w + 16, 20), tom(cor, 0.8), 4);
    const cols = Math.max(2, Math.floor(w / 110)), linhas = Math.max(1, Math.floor((h - (o.loja ? 220 : 40)) / 130));
    const jw = w / cols * 0.5;
    for (let j = 0; j < linhas; j++) for (let i = 0; i < cols; i++) {
      const jx = x + (i + 0.25) * w / cols, jy = y + 40 + j * 130, q = r(i * 7 + j * 13, sem);
      const acesa = noite ? q > 0.55 : false;
      forma(() => ctx.rect(jx, jy, jw, 80), acesa ? '#f2c27a' : (noite ? '#1a1826' : '#8fb4cc'), 3);
      if (acesa) { brilho(jx + jw / 2, jy + 40, 90, 'rgba(255,190,110,A)', 0.25); if (q > 0.75) { ctx.fillStyle = 'rgba(170,90,70,0.6)'; ctx.fillRect(jx, jy, jw * 0.3, 80); ctx.fillRect(jx + jw * 0.7, jy, jw * 0.3, 80); } }
      if (q > 0.85) { ctx.fillStyle = 'rgba(20,10,20,0.75)'; ctx.beginPath(); elipse(jx + jw * 0.5, jy + 50, 12, 14); ctx.fill(); ctx.fillRect(jx + jw * 0.5 - 18, jy + 62, 36, 18); }
      forma(() => { ctx.moveTo(jx + jw / 2, jy); ctx.lineTo(jx + jw / 2, jy + 80); }, null, 3, tom(cor, 0.6));
      forma(() => ctx.rect(jx - 6, jy + 80, jw + 12, 8), tom(cor, 1.2), 2);
      if (q < 0.12) forma(() => ctx.rect(jx + jw * 0.1, jy + 92, jw * 0.8, 30), '#cfcac0', 3);
    }
    if (o.loja) {
      const ly = y + h - 200;
      forma(() => ctx.rect(x + 20, ly + 40, w - 40, 160), o.lojaLuz || '#2a2430', 4);
      if (o.lojaLuz) brilho(x + w / 2, ly + 120, w * 0.6, 'rgba(255,200,130,A)', 0.3);
      for (let i = 0; i < 7; i++) forma(() => { ctx.moveTo(x + 10 + i * (w - 20) / 7, ly); ctx.lineTo(x + 10 + (i + 1) * (w - 20) / 7, ly); ctx.lineTo(x + 10 + (i + 1) * (w - 20) / 7, ly + 40); ctx.quadraticCurveTo(x + 10 + (i + 0.5) * (w - 20) / 7, ly + 56, x + 10 + i * (w - 20) / 7, ly + 40); ctx.closePath(); }, i % 2 ? (o.toldo || '#3f6f8e') : '#e8dcc0', 3);
      if (o.letreiro) texto(ctx, o.letreiro, x + w / 2, ly - 30, 34, '#f4ecd8', 900);
    }
  };
  K.carro = (x, y, s = 1, cor = '#4a6a8a', farol = 0) => {
    ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); elipse(x, y + 4, 300 * s, 20 * s); ctx.fill();
    forma(() => { ctx.moveTo(x - 300 * s, y - 40 * s); ctx.lineTo(x - 290 * s, y - 130 * s); ctx.lineTo(x - 170 * s, y - 140 * s); ctx.lineTo(x - 110 * s, y - 230 * s); ctx.lineTo(x + 130 * s, y - 230 * s); ctx.lineTo(x + 200 * s, y - 140 * s); ctx.lineTo(x + 290 * s, y - 120 * s); ctx.lineTo(x + 300 * s, y - 40 * s); ctx.closePath(); }, cor, 5 * s);
    forma(() => { ctx.moveTo(x - 95 * s, y - 215 * s); ctx.lineTo(x - 10 * s, y - 215 * s); ctx.lineTo(x - 10 * s, y - 145 * s); ctx.lineTo(x - 150 * s, y - 145 * s); ctx.closePath(); ctx.moveTo(x + 10 * s, y - 215 * s); ctx.lineTo(x + 120 * s, y - 215 * s); ctx.lineTo(x + 178 * s, y - 145 * s); ctx.lineTo(x + 10 * s, y - 145 * s); ctx.closePath(); }, '#1a2030', 4 * s);
    for (const rx of [-180, 180]) { forma(() => elipse(x + rx * s, y - 30 * s, 54 * s, 54 * s), '#1a1a20', 5 * s); forma(() => elipse(x + rx * s, y - 30 * s, 24 * s, 24 * s), '#8a8e96', 3 * s); }
    forma(() => retR(x + 270 * s, y - 110 * s, 30 * s, 22 * s, 6 * s), farol ? '#fff4c8' : '#e8e0c8', 3 * s);
    if (farol) brilho(x + 300 * s, y - 100 * s, 200 * s, 'rgba(255,240,200,A)', 0.5);
    forma(() => retR(x - 300 * s, y - 110 * s, 22 * s, 22 * s, 6 * s), '#b84a4a', 3 * s);
  };


  // ---------------- comércio ----------------
  // fileira de produtos de mercado em cima de uma prateleira (y = topo da tábua): lata, garrafa, caixa, pacote
  K.produtos = (x, y, w, sem = 1, o = {}) => {
    let px = x, i = 0;
    while (px < x + w) {
      const q = r(i, sem), tipo = Math.floor(r(i * 3 + 1, sem) * 4), cor = ['#c8463a', '#e0b84a', '#3f7d6a', '#4f6fa8', '#e8e2d2', '#8a6bb0', '#d98d3a', '#5b8f3e'][Math.floor(r(i * 5, sem) * 8)];
      const n = 2 + Math.floor(q * 3); // vários iguais lado a lado
      for (let k = 0; k < n && px < x + w; k++) {
        if (tipo === 0) { const lw = 40, lh = 56; forma(() => ctx.rect(px, y - lh, lw, lh), '#b8bcc0', 3); ctx.fillStyle = cor; ctx.fillRect(px + 2, y - lh + 12, lw - 4, 28); ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.fillRect(px + 8, y - lh + 22, lw - 16, 6); px += lw + 4; }
        else if (tipo === 1) { const lw = 34, lh = 110; forma(() => { ctx.moveTo(px + 4, y); ctx.lineTo(px + 4, y - lh * 0.6); ctx.quadraticCurveTo(px + 4, y - lh * 0.75, px + 12, y - lh * 0.8); ctx.lineTo(px + 12, y - lh); ctx.lineTo(px + 22, y - lh); ctx.lineTo(px + 22, y - lh * 0.8); ctx.quadraticCurveTo(px + 30, y - lh * 0.75, px + 30, y - lh * 0.6); ctx.lineTo(px + 30, y); ctx.closePath(); }, cor, 3); ctx.fillStyle = '#f4ecd8'; ctx.fillRect(px + 6, y - lh * 0.45, 22, 26); px += lw + 4; }
        else if (tipo === 2) { const lw = 62, lh = 90; forma(() => ctx.rect(px, y - lh, lw, lh), cor, 3); ctx.fillStyle = 'rgba(255,255,255,0.75)'; ctx.fillRect(px + 8, y - lh + 14, lw - 16, 14); ctx.beginPath(); elipse(px + lw / 2, y - lh / 2 + 12, 14, 14); ctx.fill(); px += lw + 4; }
        else { const lw = 56, lh = 74; forma(() => { ctx.moveTo(px + 4, y); ctx.lineTo(px, y - lh + 10); ctx.lineTo(px + 8, y - lh); ctx.lineTo(px + lw - 8, y - lh); ctx.lineTo(px + lw, y - lh + 10); ctx.lineTo(px + lw - 4, y); ctx.closePath(); }, cor, 3); ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.fillRect(px + 10, y - lh + 24, lw - 20, 20); px += lw + 4; }
      }
      // etiqueta de preço na borda da prateleira
      if (o.precos !== false) { forma(() => ctx.rect(px - 50, y + 4, 44, 24), '#f4e04a', 2); ctx.fillStyle = '#2a2020'; ctx.font = `800 13px ${FONTE}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(`${(2 + q * 20).toFixed(2).replace('.', ',')}`, px - 28, y + 16); }
      px += 14; i++;
    }
  };
  // gôndola completa com prateleiras cheias
  K.gondola = (x, y, w, h, sem = 1, cor = '#d8d2c6') => {
    forma(() => ctx.rect(x, y, w, h), tom(cor, 0.8), 5);
    ctx.fillStyle = tom(cor, 0.7); ctx.fillRect(x + 8, y + 8, w - 16, h - 16);
    const n = Math.max(2, Math.floor(h / 150));
    for (let k = 1; k <= n; k++) { const py = y + k * h / (n + 0.4); K.produtos(x + 14, py, w - 28, sem + k * 7); forma(() => ctx.rect(x, py, w, 14), cor, 3); }
    forma(() => ctx.rect(x - 10, y + h - 30, w + 20, 30), tom(cor, 0.6), 4);
  };
  // caixote de feira com frutas/legumes
  K.caixote = (x, y, w, sem = 1, fruta) => {
    const h = w * 0.45, cores = fruta || [['#e8862a', '#d0602a'], ['#c8463a', '#a83030'], ['#e8d040', '#d8b830'], ['#6c8f4e', '#5a7a40'], ['#7a4a8a', '#5a3a6a']][Math.floor(r(sem) * 5)];
    for (let j = 0; j < 3; j++) for (let i = 0; i < Math.floor(w / 34); i++) { ctx.fillStyle = TRACO; ctx.beginPath(); elipse(x + 20 + i * 34 + (j % 2) * 16, y - 8 - j * 18 + r(i + j * 9, sem) * 6, 19, 17); ctx.fill(); ctx.fillStyle = cores[(i + j) % 2] || cores[0]; ctx.beginPath(); elipse(x + 20 + i * 34 + (j % 2) * 16, y - 8 - j * 18 + r(i + j * 9, sem) * 6, 16, 14); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.beginPath(); elipse(x + 14 + i * 34 + (j % 2) * 16, y - 14 - j * 18, 5, 4); ctx.fill(); }
    forma(() => ctx.rect(x, y, w, h), '#c8a06a', 4);
    for (let k = 1; k < 3; k++) forma(() => { ctx.moveTo(x, y + k * h / 3); ctx.lineTo(x + w, y + k * h / 3); }, null, 3, '#8a6a40');
    forma(() => retR(x + w * 0.35, y + h * 0.3, w * 0.3, h * 0.4, 4), '#f4ecd8', 2);
    texto(ctx, `R$${(2 + r(sem * 3) * 8).toFixed(0)}`, x + w / 2, y + h * 0.5, Math.min(22, h * 0.3), '#2a2020', 800);
  };
  K.carrinho = (x, y, s = 1) => {
    ctx.fillStyle = 'rgba(0,0,0,0.2)'; ctx.beginPath(); elipse(x, y + 4, 130 * s, 14 * s); ctx.fill();
    forma(() => { ctx.moveTo(x - 120 * s, y - 220 * s); ctx.lineTo(x + 110 * s, y - 220 * s); ctx.lineTo(x + 90 * s, y - 80 * s); ctx.lineTo(x - 100 * s, y - 80 * s); ctx.closePath(); }, 'rgba(200,210,215,0.25)', 5 * s, '#8a9296');
    for (let i = 1; i < 6; i++) forma(() => { ctx.moveTo(x - 120 * s + i * 38 * s, y - 220 * s); ctx.lineTo(x - 104 * s + i * 33 * s, y - 80 * s); }, null, 3 * s, '#8a9296');
    forma(() => { ctx.moveTo(x - 120 * s, y - 220 * s); ctx.lineTo(x - 160 * s, y - 260 * s); }, null, 7 * s, '#3a6a8a');
    forma(() => { ctx.moveTo(x - 90 * s, y - 80 * s); ctx.lineTo(x - 90 * s, y - 20 * s); ctx.moveTo(x + 80 * s, y - 80 * s); ctx.lineTo(x + 80 * s, y - 20 * s); }, null, 5 * s, '#8a9296');
    for (const wx of [-90, 80]) forma(() => elipse(x + wx * s, y - 10 * s, 12 * s, 12 * s), '#2a2a2a', 3 * s);
  };

  // ---------------- gente ----------------
  // sombra de contato: TODO personagem de corpo inteiro pisa no chão
  K.sombra = (x, y, s = 1, a = 0.32) => { ctx.fillStyle = `rgba(10,5,15,${a})`; ctx.beginPath(); elipse(x, y, 150 * s, 24 * s); ctx.fill(); };
  // figurante: corpo inteiro, cada semente uma pessoa diferente, respira e balança (o corpo inteiro junto)
  const PELES = ['#f0c8a8', '#e0b08a', '#c99572', '#b07a58', '#8d5a3b', '#6a4230'];
  const ROUPAS = ['#55606e', '#6a5a3a', '#3f6f8e', '#7a4a6a', '#4a6a5a', '#8a7a5a', '#3a3a5a', '#a86a4a', '#5a7a9a', '#d9c8a0'];
  const CABELOS = ['curto', 'longo', 'coque', 'bone', 'curto', 'longo'];
  const CORCAB = ['#2a1d18', '#5a3a22', '#1a1414', '#8a5a30', '#b8b0a8', '#3a2a1a'];
  K.gente = (sem) => ({
    pele: PELES[Math.floor(r(sem, 1) * PELES.length)], roupa: ROUPAS[Math.floor(r(sem, 2) * ROUPAS.length)],
    cabelo: CABELOS[Math.floor(r(sem, 3) * CABELOS.length)], corCabelo: CORCAB[Math.floor(r(sem, 4) * CORCAB.length)],
    corBone: ROUPAS[Math.floor(r(sem, 5) * ROUPAS.length)], calca: ['#2b2f3a', '#3a3046', '#4a4a52', '#2e3a5a', '#5a4a3a'][Math.floor(r(sem, 6) * 5)],
    sapato: ['#1a1a1f', '#ece6dc', '#5a3a2a'][Math.floor(r(sem, 7) * 3)], bracos: r(sem, 8) > 0.6, bolsa: r(sem, 9) > 0.7,
  });
  K.figurante = (x, y, s, sem, o = {}) => {
    const g = Object.assign(K.gente(sem), o), t = o.t || 0;
    K.sombra(x, y, s);
    const resp = Math.sin(t * 1.8 + sem) * 0.012, bal = (o.anda ? Math.sin(t * 6 + sem) * 0.03 : Math.sin(t * 0.7 + sem) * 0.012);
    ctx.save(); ctx.translate(x, y); ctx.rotate(bal); ctx.scale(1, 1 + resp); ctx.translate(-x, -y);
    const yCab = y - 1150 * s;
    if (g.bolsa) forma(() => { ctx.moveTo(x - 90 * s, yCab + 200 * s); ctx.lineTo(x + 130 * s, y - 560 * s); }, null, 8 * s, '#3a2a22');
    const pose = o.pose || (g.bracos ? 'cruzados' : 'solta');
    bracosCorpo(x, yCab, y, s, g.roupa, g.pele, pose, false);
    tronco(x, yCab + 300 * s, y - 540 * s, s, g.roupa);
    if (o.anda) { const p = Math.sin(t * 6 + sem) * 40 * s; ctx.save(); ctx.translate(p * 0.2, 0); pernas(x, y - 560 * s, y, s, g.calca, g.sapato); ctx.restore(); }
    else pernas(x, y - 560 * s, y, s, g.calca, g.sapato);
    bracosCorpo(x, yCab, y, s, g.roupa, g.pele, pose, true);
    if (g.bolsa) forma(() => retR(x + 100 * s, y - 600 * s, 90 * s, 80 * s, 12 * s), '#5a3a2a', 4 * s);
    pessoa(x, yCab, s, Object.assign({}, g, { bracosCruzados: false, inclinacao: o.inclinacao ?? Math.sin(t * 0.9 + sem * 2) * 0.05, virada: o.virada ?? Math.sin(t * 0.4 + sem) * 0.6 }));
    ctx.restore();
  };

  // ---------------- primeiro plano (sempre desfocado, dá profundidade) ----------------
  K.folhasPerto = (lado, t = 0, cor = '#3f6a3a') => camada(18, () => {
    const x0 = lado < 0 ? -60 : W + 60;
    for (let i = 0; i < 9; i++) { const a = (lado < 0 ? 0 : Math.PI) + (i - 4) * 0.25, l = 300 + (i % 3) * 80, v = Math.sin(t * 1.3 + i) * 10;
      ctx.save(); ctx.translate(x0, 200 + i * 90 + v); ctx.rotate(-a * 0.3 + (lado < 0 ? 0.2 : -0.2));
      ctx.fillStyle = i % 2 ? cor : tom(cor, 0.8); ctx.beginPath(); ctx.ellipse(-lado * l * 0.5, 0, l * 0.5, 50, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore(); }
  });
  K.batentePerto = (x, cor = '#2a2026') => camada(16, () => { ctx.fillStyle = cor; ctx.fillRect(x - 70, -100, 140, H + 200); ctx.fillStyle = 'rgba(255,255,255,0.06)'; ctx.fillRect(x - 60, -100, 10, H + 200); });
})();
