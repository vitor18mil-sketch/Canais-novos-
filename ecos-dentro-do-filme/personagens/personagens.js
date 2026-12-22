// ECOS DO ALÉM — série POV — personagens travados (desenho por código, Canvas 2D).
// Uso: incluir este arquivo e chamar Personagens.<nome>(ctx, x, y, escala, opcoes).
// Regra da bíblia: mesmo rosto, roupa e cor em toda cena e episódio. Mudar aqui muda em tudo.
(function () {
  const TRACO = '#1b1220';
  const COR = {
    pele: '#c98b63', peleSombra: '#a86e4e', bochecha: 'rgba(222,120,110,0.16)',
    cabelo: '#16121b', cabeloBrilho: '#3d3547', blusa: '#c4233a', blusaSombra: '#9c1a2d', blusaGola: '#a81d31',
    labio: '#b2404d', labioEsc: '#4a1020', dente: '#f6f0e6', olhoBranco: '#f8f3eb',
    iris: '#4a2a1a', pupila: '#0e0a0c', olheira: 'rgba(110,60,90,0.42)',
    jeans: '#2e3a5a', jeansSombra: '#232c45', tenis: '#ece6dc',
    // Caio
    peleCaio: '#e0a882', peleCaioSombra: '#c48a66', unha: '#f3d2bb', jaqueta: '#3d6640',
    jaquetaEsc: '#2c4c30', pulseira: '#d51f3b', celular: '#1d1b24', tela: '#2b3444',
  };
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));

  function forma(ctx, desenha, cor, linha = 5, traco = TRACO) {
    ctx.beginPath(); desenha();
    if (cor) { ctx.fillStyle = cor; ctx.fill(); }
    if (linha) { ctx.lineWidth = linha; ctx.strokeStyle = traco; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.stroke(); }
  }
  const circ = (ctx, x, y, r) => ctx.ellipse(x, y, r, r, 0, 0, Math.PI * 2);

  // =========================================================== MARINA
  // opcoes:
  //   modo: 'normal' | 'obediencia'
  //   virada: -1..1 (0 = frente; ±0.6 = 3/4)
  //   piscada: 0..1 (só no normal; obediência nunca pisca)
  //   fala: 0..1 (boca abrindo para o diálogo)
  //   olhar: {x, y} -1..1
  //   inclinacao: radianos extras (obediência já inclina um pouco)
  //   luzDeBaixo: 0..1 (padrão: 0.8 na obediência)
  //   corpo: true/false (busto: pescoço, ombros e blusa)
  function marina(ctx, x, y, s, o = {}) {
    const ob = o.modo === 'obediencia';
    const v = clamp(o.virada || 0, -1, 1);
    const pis = ob ? 0 : clamp(o.piscada || 0, 0, 1);
    const fala = clamp(o.fala || 0, 0, 1);
    const olhar = o.olhar || { x: 0, y: 0 };
    const incl = (o.inclinacao || 0) + (ob ? 0.10 : 0);
    const luz = o.luzDeBaixo !== undefined ? o.luzDeBaixo : (ob ? 0.8 : 0);
    const fx = 44 * v;

    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    if (o.corpo !== false) busto(ctx, !o.corpoInteiro);

    ctx.translate(0, 112); ctx.rotate(incl + v * 0.04); ctx.translate(0, -112);

    // coque (atrás)
    forma(ctx, () => ctx.ellipse(-12 * v, -124, 46, 38, 0, 0, Math.PI * 2), COR.cabelo, 5);
    forma(ctx, () => { ctx.moveTo(-22 - 12 * v, -142); ctx.quadraticCurveTo(-12 * v, -154, 20 - 12 * v, -138); }, null, 4, COR.cabeloBrilho);

    // orelha do lado de cá quando vira
    const ladoOrelha = v >= 0 ? -1 : 1;
    if (Math.abs(v) > 0.15) forma(ctx, () => ctx.ellipse(ladoOrelha * (90 - 10 * Math.abs(v)), 16, 14, 22, 0, 0, Math.PI * 2), COR.pele, 5);

    // rosto: oval suave, queixo fino
    const rostoPath = () => {
      ctx.moveTo(0, -112);
      ctx.bezierCurveTo(62 + 8 * v, -112, 94 + 6 * v, -64, 92 + 4 * v, 4);
      ctx.bezierCurveTo(90 + 2 * v, 70, 52 + 14 * v, 116, 0 + 16 * v, 122);
      ctx.bezierCurveTo(-52 + 14 * v, 116, -90 + 2 * v, 70, -92 + 4 * v, 4);
      ctx.bezierCurveTo(-94 + 6 * v, -64, -62 + 8 * v, -112, 0, -112);
      ctx.closePath();
    };
    forma(ctx, rostoPath, COR.pele, 6);
    ctx.save(); ctx.beginPath(); rostoPath(); ctx.clip();
    if (Math.abs(v) > 0.05) {
      ctx.fillStyle = `rgba(120,60,50,${0.18 * Math.abs(v)})`;
      ctx.beginPath(); ctx.ellipse(110 * Math.sign(v), 10, 60, 140, 0, 0, Math.PI * 2); ctx.fill();
    }
    if (luz > 0) {
      const g = ctx.createLinearGradient(0, 130, 0, -120);
      g.addColorStop(0, `rgba(255,214,170,${0.35 * luz})`); g.addColorStop(0.45, 'rgba(255,214,170,0)');
      g.addColorStop(1, `rgba(30,12,48,${0.45 * luz})`);
      ctx.fillStyle = g; ctx.fillRect(-140, -140, 280, 280);
    }
    // blush suave (gradiente)
    if (!ob) for (const bx0 of [-50 + fx, 50 + fx]) {
      const g = ctx.createRadialGradient(bx0, 50, 2, bx0, 50, 30);
      g.addColorStop(0, 'rgba(232,118,112,0.42)'); g.addColorStop(1, 'rgba(226,120,112,0)');
      ctx.fillStyle = g; ctx.fillRect(bx0 - 32, 18, 64, 64);
    }
    ctx.restore();

    // olhos
    const olhos = [{ cx: -38 + fx, esc: 1 - 0.22 * Math.max(0, -v) }, { cx: 38 + fx, esc: 1 - 0.22 * Math.max(0, v) }];
    for (const ol of olhos) {
      const sg = (ol.cx - fx) < 0 ? -1 : 1;
      const ox = olhar.x * 8 * sg, oy = olhar.y;
      ctx.save(); ctx.translate(ol.cx, 8); ctx.scale(ol.esc * sg, 1);
      if (ob) {
        ctx.fillStyle = COR.olheira; ctx.beginPath(); ctx.ellipse(0, 26, 28, 10, 0, 0, Math.PI); ctx.fill();
        forma(ctx, () => ctx.ellipse(0, 0, 25, 27, 0, 0, Math.PI * 2), COR.olhoBranco, 5);
        forma(ctx, () => circ(ctx, ox, oy * 7, 12.5), COR.iris, 0);
        forma(ctx, () => circ(ctx, ox, oy * 7, 6.8), COR.pupila, 0);
        ctx.fillStyle = '#fff'; ctx.beginPath(); circ(ctx, ox + 4.5 * sg, oy * 7 - 4.5, 3); ctx.fill();
      } else {
        const abre = 1 - pis;
        ctx.save();
        ctx.beginPath(); ctx.moveTo(-26, 2); ctx.quadraticCurveTo(0, -24 * abre, 26, -2); ctx.quadraticCurveTo(0, 18 * abre, -26, 2); ctx.closePath();
        ctx.fillStyle = COR.olhoBranco; ctx.fill(); ctx.clip();
        forma(ctx, () => ctx.ellipse(ox, oy * 5, 14, 15, 0, 0, Math.PI * 2), COR.iris, 0);
        forma(ctx, () => circ(ctx, ox, oy * 5, 7), COR.pupila, 0);
        // brilho maior (dois pontos)
        ctx.fillStyle = '#fff';
        ctx.beginPath(); circ(ctx, ox + 5 * sg, oy * 5 - 5, 5.6); ctx.fill();
        ctx.beginPath(); circ(ctx, ox - 5 * sg, oy * 5 + 5, 2.4); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.beginPath(); ctx.ellipse(ox, oy * 5 + 9, 9, 3.5, 0, 0, Math.PI); ctx.fill();
        ctx.restore();
        forma(ctx, () => { ctx.moveTo(-18, 14 * abre + 2); ctx.quadraticCurveTo(0, 20 * abre + 4, 20, 12 * abre + 2); }, null, 2, 'rgba(120,60,50,0.5)');
        forma(ctx, () => { ctx.moveTo(-28, 3); ctx.quadraticCurveTo(0, -26 * abre - 2, 28, -2); }, null, 6);
        forma(ctx, () => { ctx.moveTo(24, -6 * abre); ctx.lineTo(34, -14 * abre - 2); }, null, 4);
        forma(ctx, () => { ctx.moveTo(18, -14 * abre); ctx.lineTo(26, -24 * abre - 2); }, null, 4);
        if (pis > 0.9) forma(ctx, () => { ctx.moveTo(-26, 4); ctx.quadraticCurveTo(0, 12, 26, 2); }, null, 5);
      }
      ctx.restore();
    }

    // sobrancelhas marcadas; na obediência sobem
    const sob = ob ? -58 : -38;
    for (const lado of [-1, 1]) {
      const ex = lado * 38 + fx, enc = (lado > 0 ? 1 - 0.22 * Math.max(0, v) : 1 - 0.22 * Math.max(0, -v));
      ctx.save(); ctx.translate(ex, sob); ctx.scale(lado * enc, 1);
      forma(ctx, () => {
        if (ob) { ctx.moveTo(-26, -2); ctx.quadraticCurveTo(0, -18, 30, 6); ctx.quadraticCurveTo(2, -6, -26, 5); }
        else { ctx.moveTo(-26, 6); ctx.quadraticCurveTo(-4, -12, 30, 2); ctx.quadraticCurveTo(2, -2, -26, 12); }
        ctx.closePath();
      }, COR.cabelo, 2);
      ctx.restore();
    }

    // nariz mínimo
    forma(ctx, () => { ctx.moveTo(4 + fx * 1.25, 30); ctx.quadraticCurveTo(10 + fx * 1.4 + 6 * v, 50, -2 + fx * 1.3, 56); }, null, 4);

    // boca
    const bx = fx * 1.1;
    if (ob) bocaObediencia(ctx, bx, v, fala);
    else bocaNormal(ctx, bx, fala, o.sorriso ?? 0.7);

    // cabelo preso por cima da testa
    const rx = 6 * v;
    forma(ctx, () => {
      ctx.moveTo(-96 + 4 * v, 14);
      ctx.bezierCurveTo(-104 + 6 * v, -80, -60 + 8 * v, -122, rx, -122);
      ctx.bezierCurveTo(60 + 8 * v, -122, 104 + 6 * v, -80, 96 + 4 * v, 14);
      ctx.bezierCurveTo(88, -40, 60, -70, rx + 4, -74);
      ctx.bezierCurveTo(-60, -70, -88, -40, -96 + 4 * v, 14);
      ctx.closePath();
    }, COR.cabelo, 6);
    forma(ctx, () => { ctx.moveTo(rx - 40, -104); ctx.quadraticCurveTo(rx - 10, -116, rx + 6, -96); }, null, 4, COR.cabeloBrilho);
    forma(ctx, () => { ctx.moveTo(rx + 30, -108); ctx.quadraticCurveTo(rx + 54, -100, rx + 66, -80); }, null, 4, COR.cabeloBrilho);
    // duas mechas soltas e onduladas, na frente da borda do rosto
    for (const lado of [-1, 1]) {
      const vento = o.t !== undefined && !ob ? Math.sin(o.t * 1.9 + lado) * 7 + Math.sin(o.t * 3.1) * 3 : 0;
      const b0 = lado * 46 + 8 * v;
      ctx.save(); ctx.translate(b0, -74); ctx.transform(1, 0, vento / 170, 1, 0, 0); ctx.translate(-b0, 74);
      forma(ctx, () => {
        ctx.moveTo(b0, -74);
        ctx.bezierCurveTo(b0 + lado * 30, -50, b0 + lado * 18, -10, b0 + lado * 30, 24);
        ctx.bezierCurveTo(b0 + lado * 40, 52, b0 + lado * 24, 78, b0 + lado * 34, 100);
        ctx.bezierCurveTo(b0 + lado * 44, 78, b0 + lado * 54, 50, b0 + lado * 42, 22);
        ctx.bezierCurveTo(b0 + lado * 32, -10, b0 + lado * 42, -50, b0 + lado * 14, -78);
        ctx.closePath();
      }, COR.cabelo, 3);
      forma(ctx, () => { ctx.moveTo(b0 + lado * 24, -40); ctx.bezierCurveTo(b0 + lado * 28, -10, b0 + lado * 32, 16, b0 + lado * 38, 40); }, null, 2.5, COR.cabeloBrilho);
      ctx.restore();
    }
    ctx.restore();
  }

  function busto(ctx, longo) {
    // ombros com forma (caídos, arredondados) e braços sugeridos; longo: o tronco continua pra fora do quadro
    if (longo) {
      forma(ctx, () => { ctx.moveTo(-152, 300); ctx.lineTo(-162, 1100); ctx.lineTo(162, 1100); ctx.lineTo(152, 300); ctx.closePath(); }, COR.blusa, 6);
      forma(ctx, () => { ctx.moveTo(-118, 380); ctx.lineTo(-122, 1100); ctx.moveTo(118, 380); ctx.lineTo(122, 1100); }, null, 4, COR.blusaSombra);
    }
    ctx.save(); ctx.beginPath(); ctx.rect(-400, -400, 800, 790); ctx.clip(); // o contorno de baixo do busto não aparece (o corpo continua)
    forma(ctx, () => {
      ctx.moveTo(-24, 160);
      ctx.bezierCurveTo(-60, 168, -104, 176, -124, 196);
      ctx.bezierCurveTo(-146, 216, -152, 250, -152, 300);
      ctx.lineTo(-156, 400); ctx.lineTo(156, 400); ctx.lineTo(152, 300);
      ctx.bezierCurveTo(152, 250, 146, 216, 124, 196);
      ctx.bezierCurveTo(104, 176, 60, 168, 24, 160);
      ctx.closePath();
    }, COR.blusa, 6);
    // costura dos braços
    forma(ctx, () => { ctx.moveTo(-118, 238); ctx.bezierCurveTo(-112, 290, -114, 340, -118, 400); }, null, 4, COR.blusaSombra);
    forma(ctx, () => { ctx.moveTo(118, 238); ctx.bezierCurveTo(112, 290, 114, 340, 118, 400); }, null, 4, COR.blusaSombra);
    ctx.restore();
    // pescoço mais curto e fino
    forma(ctx, () => { ctx.moveTo(-22, 104); ctx.bezierCurveTo(-22, 130, -24, 150, -28, 168); ctx.quadraticCurveTo(0, 182, 28, 168); ctx.bezierCurveTo(24, 150, 22, 130, 22, 104); ctx.closePath(); }, COR.pele, 5);
    forma(ctx, () => { ctx.moveTo(-20, 116); ctx.quadraticCurveTo(0, 132, 20, 116); ctx.lineTo(20, 106); ctx.lineTo(-20, 106); ctx.closePath(); }, COR.peleSombra, 0);
    // gola definida (barra redonda)
    forma(ctx, () => {
      ctx.moveTo(-48, 162); ctx.quadraticCurveTo(0, 222, 48, 162);
      ctx.lineTo(36, 160); ctx.quadraticCurveTo(0, 204, -36, 160); ctx.closePath();
    }, COR.blusaGola, 5);
    // clavículas discretas
    forma(ctx, () => { ctx.moveTo(-30, 178); ctx.quadraticCurveTo(-18, 182, -10, 180); ctx.moveTo(30, 178); ctx.quadraticCurveTo(18, 182, 10, 180); }, null, 2.5, COR.peleSombra);
  }

  function bocaNormal(ctx, bx, fala, sorriso = 0) {
    if (fala < 0.05 && sorriso > 0.1) { // sorriso de canto: o lado direito sobe mais, covinha
      const e = 10 * sorriso, d = 16 * sorriso;
      forma(ctx, () => { ctx.moveTo(bx - 36, 80 - e); ctx.quadraticCurveTo(bx, 96, bx + 38, 78 - d); ctx.quadraticCurveTo(bx + 2, 110, bx - 36, 80 - e); ctx.closePath(); }, COR.labio, 3);
      forma(ctx, () => { ctx.moveTo(bx - 38, 79 - e); ctx.quadraticCurveTo(bx - 12, 90, bx, 88); ctx.quadraticCurveTo(bx + 16, 90, bx + 40, 77 - d); }, null, 5);
      forma(ctx, () => { ctx.moveTo(bx + 44, 72 - d); ctx.quadraticCurveTo(bx + 50, 78 - d, bx + 46, 86 - d); }, null, 2.5, 'rgba(120,60,50,0.55)');
      forma(ctx, () => { ctx.moveTo(bx - 12, 101); ctx.quadraticCurveTo(bx, 104, bx + 12, 101); }, null, 3, 'rgba(255,220,210,0.6)');
      return;
    }
    if (fala < 0.05) {
      forma(ctx, () => { ctx.moveTo(bx - 36, 78); ctx.quadraticCurveTo(bx, 96, bx + 36, 78); ctx.quadraticCurveTo(bx, 108, bx - 36, 78); ctx.closePath(); }, COR.labio, 3);
      forma(ctx, () => { ctx.moveTo(bx - 38, 77); ctx.quadraticCurveTo(bx - 14, 84, bx, 80); ctx.quadraticCurveTo(bx + 14, 84, bx + 38, 77); }, null, 5);
      forma(ctx, () => { ctx.moveTo(bx - 12, 101); ctx.quadraticCurveTo(bx, 104, bx + 12, 101); }, null, 3, 'rgba(255,220,210,0.6)');
      return;
    }
    const a = 8 + 20 * fala;
    // boca aberta: interior escuro, dentes de cima, língua, lábios
    forma(ctx, () => { ctx.moveTo(bx - 32, 80); ctx.quadraticCurveTo(bx, 74, bx + 32, 80); ctx.quadraticCurveTo(bx + 4, 82 + a * 1.4, bx - 32, 80); ctx.closePath(); }, COR.labioEsc, 4);
    ctx.save(); ctx.beginPath(); ctx.moveTo(bx - 32, 80); ctx.quadraticCurveTo(bx, 74, bx + 32, 80); ctx.quadraticCurveTo(bx + 4, 82 + a * 1.4, bx - 32, 80); ctx.clip();
    ctx.fillStyle = COR.dente; ctx.fillRect(bx - 30, 74, 60, 9);
    ctx.fillStyle = '#c0565f'; ctx.beginPath(); ctx.ellipse(bx + 2, 82 + a * 1.1, 18, 9, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    forma(ctx, () => { ctx.moveTo(bx - 34, 80); ctx.quadraticCurveTo(bx - 14, 72, bx, 76); ctx.quadraticCurveTo(bx + 14, 72, bx + 34, 80); }, null, 5, COR.labio);
    forma(ctx, () => { ctx.moveTo(bx - 26, 86); ctx.quadraticCurveTo(bx + 2, 82 + a * 1.4, bx + 26, 86); }, null, 6, COR.labio);
  }

  function bocaObediencia(ctx, bx, v, fala) {
    ctx.save(); ctx.translate(bx, 0); ctx.scale(1 - 0.28 * Math.abs(v), 1); ctx.translate(-bx, 0);
    const desce = 16 * fala;
    const boca = () => { ctx.moveTo(bx - 64, 72); ctx.quadraticCurveTo(bx, 84, bx + 64, 72); ctx.quadraticCurveTo(bx, 130 + desce, bx - 64, 72); ctx.closePath(); };
    forma(ctx, boca, COR.labioEsc, 0);
    ctx.save(); ctx.beginPath(); boca(); ctx.clip();
    // dentes de cima separados (poucos, largos)
    const larg = [14, 17, 19, 19, 17, 14];
    let xx = bx - 51;
    for (let i = 0; i < 6; i++) {
      const w = larg[i], yTopo = 74 + Math.abs(i - 2.5) * 1.5;
      forma(ctx, () => ctx.roundRect(xx + 1, yTopo - 6, w - 2, 26 - Math.abs(i - 2.5) * 2.5, [0, 0, 6, 6]), COR.dente, 0);
      xx += w;
    }
    // dentes de baixo (só aparecem um pouco)
    xx = bx - 36;
    for (let i = 0; i < 5; i++) {
      forma(ctx, () => ctx.roundRect(xx + 1, 106 + desce, 13, 20, [6, 6, 0, 0]), '#e8e0d4', 0);
      xx += 15;
    }
    ctx.restore();
    // lábios definidos
    forma(ctx, () => { ctx.moveTo(bx - 68, 70); ctx.quadraticCurveTo(bx, 88, bx + 68, 70); ctx.quadraticCurveTo(bx, 78, bx - 68, 70); ctx.closePath(); }, COR.labio, 3);
    forma(ctx, () => { ctx.moveTo(bx - 66, 72); ctx.quadraticCurveTo(bx, 134 + desce, bx + 66, 72); ctx.quadraticCurveTo(bx, 124 + desce, bx - 66, 72); ctx.closePath(); }, COR.labio, 3);
    forma(ctx, () => { ctx.moveTo(bx - 70, 70); ctx.lineTo(bx - 76, 62); }, null, 4);
    forma(ctx, () => { ctx.moveTo(bx + 70, 70); ctx.lineTo(bx + 76, 62); }, null, 4);
    ctx.restore();
  }

  // Marina de corpo inteiro (para escala no metrô/corredor). (x, y) = ponto entre os pés.
  // pose: 'solta' (braços caídos) | 'cruzados' | 'bolso' | 'copo' (segura um copo) | 'cabelo' (mão no coque) | 'bolsa'
  // acena: ângulo do aceno (substitui o braço esquerdo, nunca soma um terceiro)
  // t: respiração e balanço do corpo inteiro (o corpo se move junto: nada se parte na cintura)
  function marinaCorpo(ctx, x, y, s, o = {}) {
    const t = o.t || 0, pose = o.acena !== undefined ? 'acena' : (o.pose || 'solta');
    const resp = o.parada ? 0 : Math.sin(t * 1.7) * 0.008, bal = o.parada ? 0 : Math.sin(t * 0.8) * 0.012 + (o.balanco || 0);
    ctx.save(); ctx.translate(x, y); ctx.rotate(bal); ctx.scale(s, s * (1 + resp));
    const braco = (lado, cx1, cy1, ex, ey) => forma(ctx, () => { ctx.moveTo(lado * 118, -940); ctx.quadraticCurveTo(cx1, cy1, ex + lado * 20, ey); ctx.lineTo(ex - lado * 20, ey + 6); ctx.quadraticCurveTo(cx1 - lado * 44, cy1 + 10, lado * 96, -900); ctx.closePath(); }, COR.blusa, 6);
    const mao = (mx, my, r = 0) => forma(ctx, () => ctx.ellipse(mx, my, 24, 32, r, 0, Math.PI * 2), COR.pele, 5);
    // pernas (jeans escuro) e tênis; no 3/4 um pé fica à frente
    const pe = o.peFrente || 0;
    for (const lado of [-1, 1]) {
      const d = lado === 1 ? pe * 30 : 0;
      forma(ctx, () => { ctx.moveTo(lado * 8, -560); ctx.lineTo(lado * 96, -560); ctx.lineTo(lado * 80 + d, -40); ctx.lineTo(lado * 24 + d, -40); ctx.closePath(); }, COR.jeans, 6);
      forma(ctx, () => { ctx.moveTo(lado * 56, -500); ctx.lineTo(lado * 52 + d, -60); }, null, 3, COR.jeansSombra);
      forma(ctx, () => ctx.roundRect((lado > 0 ? 18 : -96) + d, -48, 78, 46, [18, 18, 8, 8]), COR.tenis, 5);
    }
    // braços que ficam atrás do tronco
    const frenteSolta = [];
    for (const lado of [-1, 1]) {
      if (pose === 'acena' && lado === -1) {
        const a = o.acena;
        forma(ctx, () => { ctx.moveTo(-100, -930); ctx.quadraticCurveTo(-210, -930, -236, -1080); ctx.lineTo(-196, -1092); ctx.quadraticCurveTo(-180, -980, -110, -880); ctx.closePath(); }, COR.blusa, 6);
        ctx.save(); ctx.translate(-216, -1086); ctx.rotate(-0.15 + a);
        forma(ctx, () => ctx.roundRect(-20, -150, 40, 160, 20), COR.blusa, 6);
        forma(ctx, () => ctx.ellipse(0, -176, 26, 34, 0, 0, Math.PI * 2), COR.pele, 5);
        for (let i = 0; i < 4; i++) forma(ctx, () => ctx.roundRect(-20 + i * 12, -232 + Math.abs(i - 1.5) * 6, 10, 36, 5), COR.pele, 3);
        forma(ctx, () => { ctx.moveTo(-18, -160); ctx.lineTo(-34, -196); }, null, 9, COR.pele);
        ctx.restore();
        continue;
      }
      if (pose === 'cabelo' && lado === -1) { // mão no coque (fica atrás da cabeça)
        forma(ctx, () => { ctx.moveTo(-100, -930); ctx.quadraticCurveTo(-230, -960, -210, -1130); ctx.lineTo(-170, -1140); ctx.quadraticCurveTo(-180, -990, -110, -880); ctx.closePath(); }, COR.blusa, 6);
        forma(ctx, () => { ctx.moveTo(-200, -1130); ctx.quadraticCurveTo(-180, -1200, -120, -1236); ctx.lineTo(-108, -1206); ctx.quadraticCurveTo(-156, -1180, -166, -1126); ctx.closePath(); }, COR.blusa, 6);
        mao(-104, -1236, 1.0);
        continue;
      }
      if (pose === 'bolso') { braco(lado, lado * 190, -760, lado * 104, -600); continue; }
      if (pose === 'cruzados') { braco(lado, lado * 176, -820, lado * 150, -760); continue; }
      if (pose === 'copo' && lado === 1) { braco(1, 176, -780, 150, -690); continue; }
      if (pose === 'bolsa' && lado === -1) { braco(-1, -170, -800, -150, -580); mao(-150, -560); forma(ctx, () => { ctx.moveTo(-160, -560); ctx.lineTo(-140, -430); }, null, 6, '#3a2a22'); forma(ctx, () => ctx.roundRect(-210, -440, 130, 110, 16), '#6a4a3a', 5); continue; }
      frenteSolta.push(lado);
    }
    // tronco (blusa por dentro da calça), com dobras
    forma(ctx, () => { ctx.moveTo(-110, -960); ctx.quadraticCurveTo(-124, -760, -100, -560); ctx.lineTo(100, -560); ctx.quadraticCurveTo(124, -760, 110, -960); ctx.closePath(); }, COR.blusa, 6);
    forma(ctx, () => { ctx.moveTo(-60, -620); ctx.quadraticCurveTo(-40, -660, -20, -640); ctx.moveTo(50, -640); ctx.quadraticCurveTo(70, -680, 84, -660); }, null, 3, COR.blusaSombra);
    forma(ctx, () => ctx.roundRect(-104, -580, 208, 30, 6), COR.jeansSombra, 5);
    forma(ctx, () => ctx.roundRect(-14, -578, 28, 26, 4), '#c8b070', 3);
    // braços que ficam na frente
    for (const lado of frenteSolta) {
      forma(ctx, () => { ctx.moveTo(lado * 104, -950); ctx.quadraticCurveTo(lado * 172, -900, lado * 158, -560); ctx.lineTo(lado * 112, -560); ctx.quadraticCurveTo(lado * 124, -800, lado * 96, -900); ctx.closePath(); }, COR.blusa, 6);
      forma(ctx, () => { ctx.moveTo(lado * 140, -760); ctx.quadraticCurveTo(lado * 134, -700, lado * 138, -620); }, null, 3, COR.blusaSombra);
      mao(lado * 136, -530);
    }
    if (pose === 'cruzados') {
      forma(ctx, () => ctx.roundRect(-150, -800, 300, 70, 34), COR.blusa, 6);
      forma(ctx, () => { ctx.moveTo(-120, -770); ctx.lineTo(110, -770); }, null, 3, COR.blusaSombra);
      mao(-120, -748, 1.4); mao(124, -770, 1.6);
    }
    if (pose === 'bolso') for (const l of [-1, 1]) forma(ctx, () => { ctx.moveTo(l * 80, -600); ctx.lineTo(l * 112, -520); }, null, 4, COR.jeansSombra);
    if (pose === 'copo') {
      forma(ctx, () => { ctx.moveTo(150, -700); ctx.quadraticCurveTo(110, -720, 40, -770); ctx.lineTo(56, -800); ctx.quadraticCurveTo(130, -760, 170, -730); ctx.closePath(); }, COR.blusa, 6);
      forma(ctx, () => { ctx.moveTo(-6, -880); ctx.lineTo(70, -880); ctx.lineTo(62, -760); ctx.lineTo(2, -760); ctx.closePath(); }, o.corCopo || '#efe6d4', 4);
      forma(ctx, () => ctx.roundRect(-10, -890, 84, 18, 5), '#6a4a34', 4);
      mao(34, -790, 0.6);
    }
    ctx.restore();
    // cabeça + busto (mesmo desenho do close), no mesmo balanço do corpo
    ctx.save(); ctx.translate(x, y); ctx.rotate(bal); ctx.scale(1, 1 + resp); ctx.translate(-x, -y);
    marina(ctx, x, y - 1150 * s, s, Object.assign({}, o, { corpoInteiro: true }));
    ctx.restore();
  }

  // =========================================================== CAIO (mãos, POV)
  // pose: 'aberta' | 'segura' (dedos dobrados) | 'celular'
  // lado: 1 = mão direita, -1 = mão esquerda (vista do dorso)
  // tremor: 0..1  t: segundos (para o tremor)  telaCor, tela(ctx): conteúdo do celular
  function maoCaio(ctx, x, y, s, o = {}) {
    const lado = o.lado || 1, pose = o.pose || 'aberta', tr = o.tremor || 0, t = o.t || 0;
    const tx = tr * (Math.sin(t * 47) * 4 + Math.sin(t * 31) * 3), ty = tr * Math.sin(t * 53) * 3;
    ctx.save(); ctx.translate(x + tx, y + ty); ctx.rotate(o.rot || 0); ctx.scale(s * lado, s);

    // manga + punho
    // manga longa: sempre sai da borda do quadro (o braço nunca nasce do nada)
    forma(ctx, () => { ctx.moveTo(-78, 150); ctx.lineTo(-96, 1400); ctx.lineTo(96, 1400); ctx.lineTo(78, 150); ctx.quadraticCurveTo(78, 120, 50, 120); ctx.lineTo(-50, 120); ctx.quadraticCurveTo(-78, 120, -78, 150); ctx.closePath(); }, COR.jaqueta, 6);
    forma(ctx, () => { ctx.moveTo(-50, 200); ctx.quadraticCurveTo(-40, 300, -56, 430); ctx.moveTo(30, 260); ctx.quadraticCurveTo(50, 300, 40, 360); ctx.moveTo(-60, 600); ctx.quadraticCurveTo(-30, 640, -50, 720); }, null, 4, COR.jaquetaEsc);
    forma(ctx, () => { ctx.moveTo(60, 500); ctx.lineTo(70, 1300); }, null, 3, 'rgba(255,255,255,0.12)');
    forma(ctx, () => ctx.roundRect(-74, 96, 148, 44, 14), COR.jaquetaEsc, 5);
    forma(ctx, () => ctx.roundRect(-44, 40, 88, 70, 20), COR.peleCaio, 5);
    // pulseira vermelha com nó (semPulseira: antes de amarrar; pulseira só na mão direita)
    if (!o.semPulseira) {
      forma(ctx, () => { ctx.moveTo(-45, 74); ctx.quadraticCurveTo(0, 88, 45, 74); }, null, 9, COR.pulseira);
      forma(ctx, () => ctx.ellipse(10, 84, 10, 8, 0, 0, Math.PI * 2), COR.pulseira, 3);
      forma(ctx, () => { ctx.moveTo(10, 90); ctx.lineTo(4, 108); ctx.moveTo(12, 90); ctx.lineTo(20, 106); }, null, 4, COR.pulseira);
    }

    if (pose === 'celular') { maoCelular(ctx, o); ctx.restore(); return; }

    // dedos com tamanhos variados (indicador, médio, anelar, mínimo)
    const dobra = pose === 'segura' ? 0.6 : 1;
    const dedos = [{ x: -35, c: 88, w: 23, a: -0.12 }, { x: -11, c: 102, w: 24, a: -0.04 }, { x: 13, c: 94, w: 23, a: 0.05 }, { x: 35, c: 70, w: 20, a: 0.16 }];
    for (const d of dedos) {
      ctx.save(); ctx.translate(d.x, -44); ctx.rotate(d.a);
      const c = d.c * dobra;
      forma(ctx, () => ctx.roundRect(-d.w / 2, -c, d.w, c + 16, d.w / 2), COR.peleCaio, 5);
      if (pose === 'segura') {
        forma(ctx, () => { ctx.moveTo(-d.w / 2 + 3, -c + 10); ctx.quadraticCurveTo(0, -c + 16, d.w / 2 - 3, -c + 10); }, null, 3, COR.peleCaioSombra);
      } else {
        forma(ctx, () => ctx.roundRect(-d.w / 2 + 5, -c + 4, d.w - 10, 15, 6), COR.unha, 3);
        forma(ctx, () => { ctx.moveTo(-6, -c * 0.48); ctx.quadraticCurveTo(0, -c * 0.48 - 4, 6, -c * 0.48); }, null, 3, COR.peleCaioSombra);
      }
      ctx.restore();
    }
    // polegar em ângulo natural, saindo da base da mão
    ctx.save(); ctx.translate(-44, 26); ctx.rotate(pose === 'segura' ? -0.42 : -0.62);
    forma(ctx, () => {
      ctx.moveTo(-14, 20); ctx.bezierCurveTo(-20, -10, -18, -50, -14, -76);
      ctx.quadraticCurveTo(0, -94, 14, -76); ctx.bezierCurveTo(16, -50, 18, -10, 16, 20); ctx.closePath();
    }, COR.peleCaio, 5);
    forma(ctx, () => ctx.roundRect(-7, -82, 15, 18, 7), COR.unha, 3);
    forma(ctx, () => { ctx.moveTo(-8, -40); ctx.quadraticCurveTo(0, -44, 8, -40); }, null, 3, COR.peleCaioSombra);
    ctx.restore();
    // dorso da mão (cobre a base dos dedos e do polegar)
    forma(ctx, () => {
      ctx.moveTo(-46, 52); ctx.bezierCurveTo(-60, 20, -56, -40, -44, -54);
      ctx.lineTo(46, -54); ctx.bezierCurveTo(58, -40, 58, 10, 46, 52); ctx.closePath();
    }, COR.peleCaio, 6);
    for (const d of dedos) forma(ctx, () => { ctx.moveTo(d.x - 7, -38); ctx.quadraticCurveTo(d.x, -44, d.x + 7, -38); }, null, 3, COR.peleCaioSombra);
    forma(ctx, () => { ctx.moveTo(-20, -28); ctx.lineTo(-14, 30); ctx.moveTo(14, -28); ctx.lineTo(10, 30); }, null, 2, 'rgba(160,100,70,0.35)');
    ctx.restore();
  }

  function maoCelular(ctx, o) {
    // dedos ATRÁS do aparelho: só as pontas aparecem na borda direita
    const dedos = [{ y: -262, c: 120, w: 30 }, { y: -218, c: 124, w: 31 }, { y: -174, c: 120, w: 30 }, { y: -134, c: 110, w: 26 }];
    for (const d of dedos) { // dedos articulados: falange, dobra e unha na ponta
      forma(ctx, () => ctx.roundRect(-20, d.y - d.w / 2, d.c, d.w, d.w / 2), COR.peleCaio, 5);
      forma(ctx, () => { ctx.moveTo(d.c * 0.45, d.y - d.w / 2 + 5); ctx.quadraticCurveTo(d.c * 0.45 + 5, d.y, d.c * 0.45, d.y + d.w / 2 - 5); ctx.moveTo(d.c * 0.75, d.y - d.w / 2 + 6); ctx.quadraticCurveTo(d.c * 0.75 + 4, d.y, d.c * 0.75, d.y + d.w / 2 - 6); }, null, 2.5, COR.peleCaioSombra);
      forma(ctx, () => ctx.roundRect(d.c - 34, d.y - d.w / 2 + 5, 16, d.w - 10, 6), COR.unha, 2.5);
    }
    // palma por baixo do aparelho
    forma(ctx, () => {
      ctx.moveTo(-46, 52); ctx.bezierCurveTo(-64, 10, -60, -20, -40, -30);
      ctx.lineTo(70, -30); ctx.bezierCurveTo(82, -10, 66, 30, 46, 52); ctx.closePath();
    }, COR.peleCaio, 6);
    // aparelho
    ctx.save(); ctx.translate(0, -150);
    forma(ctx, () => ctx.roundRect(-92, -170, 184, 340, 26), COR.celular, 6);
    forma(ctx, () => ctx.roundRect(-78, -150, 156, 300, 14), o.telaCor || COR.tela, 0);
    if (o.tela) { ctx.save(); ctx.beginPath(); ctx.roundRect(-78, -150, 156, 300, 14); ctx.clip(); o.tela(ctx); ctx.restore(); }
    // trinca no canto (sempre igual)
    ctx.strokeStyle = 'rgba(235,240,250,0.85)'; ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(50, -150); ctx.lineTo(30, -100); ctx.lineTo(44, -60); ctx.moveTo(30, -100); ctx.lineTo(-6, -84);
    ctx.moveTo(78, -120); ctx.lineTo(44, -60); ctx.lineTo(70, -20); ctx.moveTo(44, -60); ctx.lineTo(18, -40);
    ctx.stroke();
    ctx.restore();
    // polegar na frente, apoiado na borda esquerda
    ctx.save(); ctx.translate(-62, 6); ctx.rotate(0.28);
    forma(ctx, () => {
      ctx.moveTo(-16, 30); ctx.bezierCurveTo(-22, -10, -20, -70, -14, -104);
      ctx.quadraticCurveTo(2, -124, 16, -104); ctx.bezierCurveTo(20, -70, 20, -10, 18, 30); ctx.closePath();
    }, COR.peleCaio, 5);
    forma(ctx, () => ctx.roundRect(-8, -112, 17, 20, 8), COR.unha, 3);
    forma(ctx, () => { ctx.moveTo(-10, -60); ctx.quadraticCurveTo(0, -66, 12, -60); }, null, 3, COR.peleCaioSombra);
    ctx.restore();
  }

  // =========================================================== SECUNDÁRIOS (rosto simples)
  // humor: 'rindo' | 'sorrindo' | 'seria'
  function rostoSimples(ctx, humor, pisca = 0) {
    if (pisca > 0.6 && humor !== 'rindo') {
      forma(ctx, () => { ctx.moveTo(-42, 6); ctx.quadraticCurveTo(-32, 12, -22, 6); ctx.moveTo(22, 6); ctx.quadraticCurveTo(32, 12, 42, 6); }, null, 5);
      if (humor === 'sorrindo') forma(ctx, () => { ctx.moveTo(-18, 54); ctx.quadraticCurveTo(0, 68, 18, 54); }, null, 5);
      else forma(ctx, () => { ctx.moveTo(-14, 60); ctx.lineTo(14, 60); }, null, 5);
      return;
    }
    if (humor === 'rindo') {
      forma(ctx, () => { ctx.moveTo(-46, 4); ctx.quadraticCurveTo(-32, -10, -18, 4); }, null, 5);
      forma(ctx, () => { ctx.moveTo(18, 4); ctx.quadraticCurveTo(32, -10, 46, 4); }, null, 5);
      forma(ctx, () => { ctx.moveTo(-22, 52); ctx.quadraticCurveTo(0, 82, 22, 52); ctx.closePath(); }, '#5a1622', 4);
    } else {
      forma(ctx, () => circ(ctx, -32, 4, 6.5), TRACO, 0);
      forma(ctx, () => circ(ctx, 32, 4, 6.5), TRACO, 0);
      if (humor === 'sorrindo') forma(ctx, () => { ctx.moveTo(-18, 54); ctx.quadraticCurveTo(0, 68, 18, 54); }, null, 5);
      else forma(ctx, () => { ctx.moveTo(-14, 60); ctx.lineTo(14, 60); }, null, 5);
    }
  }
  function cabecaBase(ctx, pele) {
    forma(ctx, () => ctx.ellipse(0, 10, 86, 104, 0, 0, Math.PI * 2), pele, 6);
  }
  function ombros(ctx, cor, gola) {
    forma(ctx, () => { ctx.moveTo(-140, 380); ctx.bezierCurveTo(-142, 230, -110, 186, -40, 176); ctx.lineTo(40, 176); ctx.bezierCurveTo(110, 186, 142, 230, 140, 380); ctx.closePath(); }, cor, 6);
    forma(ctx, () => { ctx.moveTo(-26, 110); ctx.lineTo(-28, 184); ctx.quadraticCurveTo(0, 196, 28, 184); ctx.lineTo(26, 110); ctx.closePath(); }, gola.pele, 5);
    forma(ctx, () => { ctx.moveTo(-38, 178); ctx.quadraticCurveTo(0, 214, 38, 178); }, null, 5);
  }

  // amigas: tipo 1 = cabelo castanho liso, blusa mostarda | tipo 2 = cabelo claro ondulado, blusa azul
  function amiga(ctx, x, y, s, o = {}) {
    const tipo = o.tipo || 1, humor = o.humor || 'sorrindo';
    const c = tipo === 1 ? { cabelo: '#5a3a22', roupa: '#d9a93a', pele: '#d39f7e' } : { cabelo: '#9a6a36', roupa: '#4f7fa8', pele: '#e2b28e' };
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ombros(ctx, c.roupa, { pele: c.pele });
    ctx.translate(0, 150); ctx.rotate(o.inclinacao || 0); ctx.translate(0, -150);
    forma(ctx, () => { ctx.moveTo(-104, 130); ctx.bezierCurveTo(-120, -60, -80, -116, 0, -116); ctx.bezierCurveTo(80, -116, 120, -60, 104, 130); ctx.closePath(); }, c.cabelo, 6);
    forma(ctx, () => { ctx.moveTo(-26, 110); ctx.lineTo(-26, 150); ctx.lineTo(26, 150); ctx.lineTo(26, 110); ctx.closePath(); }, c.pele, 0);
    cabecaBase(ctx, c.pele);
    if (tipo === 1) forma(ctx, () => { ctx.moveTo(-88, 0); ctx.bezierCurveTo(-80, -90, 40, -110, 88, -10); ctx.bezierCurveTo(40, -60, -40, -60, -88, 0); ctx.closePath(); }, c.cabelo, 5);
    else for (let i = 0; i < 7; i++) forma(ctx, () => circ(ctx, -66 + i * 22, -76 + Math.abs(i - 3) * 9, 26), c.cabelo, 4);
    ctx.translate((o.virada || 0) * 22, 0);
    const sob = o.sobrancelha || 0; // 0 normal, 1 erguida (surpresa), -1 franzida
    forma(ctx, () => { ctx.moveTo(-46, -24 - sob * 8); ctx.quadraticCurveTo(-32, -32 - sob * 10, -18, -26 - sob * 4 + (sob < 0 ? 6 : 0)); ctx.moveTo(18, -26 - sob * 4 + (sob < 0 ? 6 : 0)); ctx.quadraticCurveTo(32, -32 - sob * 10, 46, -24 - sob * 8); }, null, 5, c.cabelo);
    rostoSimples(ctx, humor, o.piscada || 0);
    ctx.restore();
  }

  // Rafa: amigo do Caio. Cabelo curto cacheado, camiseta verde-água.
  function rafa(ctx, x, y, s, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ombros(ctx, '#2f8a86', { pele: '#8d5a3b' });
    cabecaBase(ctx, '#8d5a3b');
    forma(ctx, () => ctx.ellipse(-86, 18, 14, 22, 0, 0, Math.PI * 2), '#8d5a3b', 5);
    forma(ctx, () => ctx.ellipse(86, 18, 14, 22, 0, 0, Math.PI * 2), '#8d5a3b', 5);
    for (let i = 0; i < 8; i++) forma(ctx, () => circ(ctx, -70 + i * 20, -78 + Math.abs(i - 3.5) * 6, 22), '#1f1714', 4);
    forma(ctx, () => { ctx.moveTo(-48, -22); ctx.lineTo(-18, -26); ctx.moveTo(18, -26); ctx.lineTo(48, -22); }, null, 6);
    rostoSimples(ctx, o.humor || 'sorrindo');
    ctx.restore();
  }

  // Senhora da feira: lenço verde-oliva, xale cinza-arroxeado, brincos dourados, rugas.
  function senhora(ctx, x, y, s, o = {}) {
    const L = '#6b6a3a', LE = '#55542d', LC = '#8a8850';
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    // caimento do lenço atrás da cabeça, até os ombros
    forma(ctx, () => { ctx.moveTo(-112, 150); ctx.bezierCurveTo(-140, 20, -128, -150, 0, -150); ctx.bezierCurveTo(128, -150, 140, 20, 112, 150); ctx.closePath(); }, LE, 6);
    ombros(ctx, '#5a4d66', { pele: '#b07a58' });
    // xale por cima dos ombros, com franja
    forma(ctx, () => { ctx.moveTo(-142, 300); ctx.quadraticCurveTo(0, 240, 142, 300); ctx.lineTo(142, 380); ctx.lineTo(-142, 380); ctx.closePath(); }, '#4a3f55', 5);
    for (let i = 0; i < 14; i++) forma(ctx, () => { const fx = -120 + i * 18.5; ctx.moveTo(fx, 300 - Math.cos((fx / 142) * 1.4) * 34 + 6); ctx.lineTo(fx + 3, 324 - Math.cos((fx / 142) * 1.4) * 34 + 6); }, null, 2.5, '#6e6280');
    forma(ctx, () => { ctx.moveTo(-60, 276); ctx.quadraticCurveTo(-20, 300, 10, 340); ctx.moveTo(60, 276); ctx.quadraticCurveTo(30, 300, 8, 340); }, null, 3, '#3a3045');
    cabecaBase(ctx, '#b07a58');
    // cabelo grisalho aparecendo nas têmporas (cachinhos)
    for (const l of [-1, 1]) forma(ctx, () => { ctx.moveTo(l * 52, -40); ctx.quadraticCurveTo(l * 86, -30, l * 88, 10); ctx.quadraticCurveTo(l * 76, -6, l * 72, 6); ctx.quadraticCurveTo(l * 70, -20, l * 44, -30); ctx.closePath(); }, '#d8d2ca', 3);
    // lenço: cobre a cabeça toda, borda dobrada na testa
    const cap = () => { ctx.moveTo(-100, 20); ctx.bezierCurveTo(-118, -150, 118, -150, 100, 20); ctx.bezierCurveTo(90, -46, 50, -64, 0, -64); ctx.bezierCurveTo(-50, -64, -90, -46, -100, 20); ctx.closePath(); };
    forma(ctx, cap, L, 6);
    ctx.save(); ctx.beginPath(); cap(); ctx.clip();
    for (let i = 0; i < 26; i++) { ctx.fillStyle = 'rgba(230,220,170,0.45)'; ctx.beginPath(); circ(ctx, -100 + ((i * 37) % 200), -120 + ((i * 53) % 130), 4); ctx.fill(); }
    ctx.restore();
    forma(ctx, () => { ctx.moveTo(-96, 6); ctx.bezierCurveTo(-86, -48, -46, -70, 0, -70); ctx.bezierCurveTo(46, -70, 86, -48, 96, 6); }, null, 10, LC);
    forma(ctx, () => { ctx.moveTo(-40, -104); ctx.quadraticCurveTo(-10, -90, 6, -112); ctx.moveTo(30, -118); ctx.quadraticCurveTo(46, -96, 70, -98); }, null, 3, LE);
    // nó do lenço debaixo da orelha, com as pontas caindo
    forma(ctx, () => { ctx.moveTo(84, 70); ctx.quadraticCurveTo(130, 140, 112, 200); ctx.lineTo(92, 190); ctx.quadraticCurveTo(106, 140, 74, 90); ctx.closePath(); }, L, 5);
    forma(ctx, () => { ctx.moveTo(90, 80); ctx.quadraticCurveTo(150, 120, 150, 176); ctx.lineTo(130, 178); ctx.quadraticCurveTo(126, 130, 84, 100); ctx.closePath(); }, LE, 5);
    forma(ctx, () => ctx.ellipse(90, 76, 20, 16, 0.4, 0, Math.PI * 2), L, 5);
    // olhos semicerrados, rugas, boca fina
    forma(ctx, () => { ctx.moveTo(-44, 6); ctx.quadraticCurveTo(-32, 12, -20, 6); ctx.moveTo(20, 6); ctx.quadraticCurveTo(32, 12, 44, 6); }, null, 6);
    forma(ctx, () => { ctx.moveTo(-48, -16); ctx.lineTo(-18, -20); ctx.moveTo(18, -20); ctx.lineTo(48, -16); }, null, 5, '#cfc8c0');
    forma(ctx, () => { ctx.moveTo(-50, 18); ctx.quadraticCurveTo(-40, 24, -30, 20); ctx.moveTo(50, 18); ctx.quadraticCurveTo(40, 24, 30, 20); }, null, 2.5, '#7a4e36');
    forma(ctx, () => { ctx.moveTo(-36, 44); ctx.quadraticCurveTo(-42, 60, -34, 74); ctx.moveTo(36, 44); ctx.quadraticCurveTo(42, 60, 34, 74); }, null, 2.5, '#7a4e36');
    forma(ctx, () => { ctx.moveTo(2, 24); ctx.quadraticCurveTo(10, 40, -2, 44); }, null, 3.5);
    forma(ctx, () => { ctx.moveTo(-16, 64); ctx.lineTo(16, 64); }, null, 5);
    forma(ctx, () => circ(ctx, -86, 44, 7), '#d8b04a', 3);
    ctx.restore();
  }

  window.Personagens = { marina, marinaCorpo, maoCaio, amiga, rafa, senhora, COR };
})();
