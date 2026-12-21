// ECOS DO ALÉM — série POV — personagens travados (desenho por código, Canvas 2D).
// Uso: incluir este arquivo e chamar Personagens.marina(ctx, x, y, escala, opcoes) / Personagens.maoCaio(...).
// Regra da bíblia: mesmo rosto, roupa e cor em toda cena e episódio. Mudar aqui muda em tudo.
(function () {
  const TRACO = '#1b1220';
  const COR = {
    pele: '#c98b63', peleSombra: '#a86e4e', bochecha: 'rgba(214,112,104,0.30)',
    cabelo: '#16121b', cabeloBrilho: '#3a3242', blusa: '#c4233a', blusaSombra: '#9c1a2d',
    labio: '#a83a48', labioEsc: '#6e1a28', dente: '#f4eee4', olhoBranco: '#f7f2ea',
    iris: '#4a2a1a', pupila: '#0e0a0c', olheira: 'rgba(110,60,90,0.45)',
    // Caio
    peleCaio: '#e0a882', peleCaioSombra: '#c48a66', unha: '#f1cdb4', jaqueta: '#3d6640',
    jaquetaEsc: '#2c4c30', pulseira: '#d51f3b', celular: '#1d1b24', tela: '#2b3444',
  };
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const lerp = (a, b, k) => a + (b - a) * k;

  function forma(ctx, desenha, cor, linha = 5, traco = TRACO) {
    ctx.beginPath(); desenha();
    if (cor) { ctx.fillStyle = cor; ctx.fill(); }
    if (linha) { ctx.lineWidth = linha; ctx.strokeStyle = traco; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.stroke(); }
  }

  // ---------------------------------------------------------------- MARINA
  // opcoes:
  //   modo: 'normal' | 'obediencia'
  //   virada: -1..1 (0 = frente; 0.6 = 3/4 olhando para a direita da tela)
  //   piscada: 0..1 (só no modo normal; obediência nunca pisca)
  //   olhar: {x, y} -1..1 direção das pupilas
  //   inclinacao: radianos extras (obediência já inclina um pouco)
  //   luzDeBaixo: 0..1 (luz de baixo no rosto, para o modo obediência)
  //   corpo: true/false (desenha ombros e blusa)
  function marina(ctx, x, y, s, o = {}) {
    const modo = o.modo || 'normal';
    const ob = modo === 'obediencia';
    const v = clamp(o.virada || 0, -1, 1);
    const pis = ob ? 0 : clamp(o.piscada || 0, 0, 1);
    const olhar = o.olhar || { x: 0, y: 0 };
    const incl = (o.inclinacao || 0) + (ob ? 0.10 : 0);
    const luz = o.luzDeBaixo !== undefined ? o.luzDeBaixo : (ob ? 0.8 : 0);
    const f = (cb) => forma(ctx, cb.d, cb.c, cb.l, cb.t);
    const fx = 44 * v;                 // deslocamento dos traços do rosto quando ela vira

    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);

    // ----- corpo
    if (o.corpo !== false) {
      forma(ctx, () => { ctx.moveTo(-160, 380); ctx.quadraticCurveTo(-162, 205, -66, 188); ctx.lineTo(66, 188);
        ctx.quadraticCurveTo(162, 205, 160, 380); ctx.closePath(); }, COR.blusa, 6);
      // dobra/sombra da blusa
      forma(ctx, () => { ctx.moveTo(-120, 380); ctx.quadraticCurveTo(-110, 300, -86, 240); }, null, 4, COR.blusaSombra);
      forma(ctx, () => { ctx.moveTo(120, 380); ctx.quadraticCurveTo(110, 300, 86, 240); }, null, 4, COR.blusaSombra);
      // gola
      forma(ctx, () => { ctx.moveTo(-40, 188); ctx.quadraticCurveTo(0, 232, 40, 188); }, null, 6);
      // pescoço
      forma(ctx, () => { ctx.moveTo(-30, 112); ctx.lineTo(-32, 196); ctx.quadraticCurveTo(0, 212, 32, 196); ctx.lineTo(30, 112); ctx.closePath(); }, COR.pele, 5);
      forma(ctx, () => { ctx.moveTo(-28, 130); ctx.quadraticCurveTo(0, 150, 28, 130); ctx.lineTo(28, 118); ctx.lineTo(-28, 118); ctx.closePath(); }, COR.peleSombra, 0);
    }

    ctx.translate(0, 112); ctx.rotate(incl + v * 0.04); ctx.translate(0, -112);

    // ----- coque (atrás)
    forma(ctx, () => ctx.ellipse(-12 * v, -124, 48, 40, 0, 0, Math.PI * 2), COR.cabelo, 5);
    forma(ctx, () => { ctx.moveTo(-24 - 12 * v, -142); ctx.quadraticCurveTo(-12 * v, -156, 22 - 12 * v, -138); }, null, 4, COR.cabeloBrilho);

    // ----- orelha do lado de cá (aparece quando vira)
    const ladoOrelha = v >= 0 ? -1 : 1;
    if (Math.abs(v) > 0.15) {
      forma(ctx, () => ctx.ellipse(ladoOrelha * (92 - 10 * Math.abs(v)), 14, 16, 24, 0, 0, Math.PI * 2), COR.pele, 5);
    }

    // ----- rosto: oval suave, queixo mais fino
    const rostoPath = () => {
      ctx.moveTo(0, -112);
      ctx.bezierCurveTo(62 + 8 * v, -112, 96 + 6 * v, -64, 94 + 4 * v, 4);
      ctx.bezierCurveTo(92 + 2 * v, 70, 54 + 14 * v, 118, 0 + 16 * v, 124);
      ctx.bezierCurveTo(-54 + 14 * v, 118, -92 + 2 * v, 70, -94 + 4 * v, 4);
      ctx.bezierCurveTo(-96 + 6 * v, -64, -62 + 8 * v, -112, 0, -112);
      ctx.closePath();
    };
    forma(ctx, rostoPath, COR.pele, 6);

    // luz e sombra no rosto (recortado no formato do rosto)
    ctx.save(); ctx.beginPath(); rostoPath(); ctx.clip();
    // sombra do lado que se afasta
    if (Math.abs(v) > 0.05) {
      ctx.fillStyle = `rgba(120,60,50,${0.18 * Math.abs(v)})`;
      ctx.beginPath(); ctx.ellipse(-ladoOrelha * -1 * 110 * Math.sign(v), 10, 60, 140, 0, 0, Math.PI * 2); ctx.fill();
    }
    if (luz > 0) {
      const g = ctx.createLinearGradient(0, 130, 0, -120);
      g.addColorStop(0, `rgba(255,214,170,${0.35 * luz})`);
      g.addColorStop(0.45, 'rgba(255,214,170,0)');
      g.addColorStop(1, `rgba(30,12,48,${0.45 * luz})`);
      ctx.fillStyle = g; ctx.fillRect(-140, -140, 280, 280);
    }
    ctx.restore();

    // ----- bochechas (só no normal)
    if (!ob) {
      ctx.fillStyle = COR.bochecha;
      ctx.beginPath(); ctx.ellipse(-50 + fx, 48, 20, 12, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(50 + fx, 48, 20 * (1 - 0.3 * Math.max(0, v)), 12, 0, 0, Math.PI * 2); ctx.fill();
    }

    // ----- olhos
    const olhos = [{ cx: -38 + fx, esc: 1 - 0.22 * Math.max(0, -v) }, { cx: 38 + fx, esc: 1 - 0.22 * Math.max(0, v) }];
    for (const ol of olhos) {
      const sg = (ol.cx - fx) < 0 ? -1 : 1;
      const ox = olhar.x * 8 * sg, oy = olhar.y;
      ctx.save(); ctx.translate(ol.cx, 8); ctx.scale(ol.esc * sg, 1);
      if (ob) {
        // arregalado, redondo, pupila pequena, olheira
        ctx.fillStyle = COR.olheira; ctx.beginPath(); ctx.ellipse(0, 26, 28, 10, 0, 0, Math.PI); ctx.fill();
        forma(ctx, () => ctx.ellipse(0, 0, 25, 27, 0, 0, Math.PI * 2), COR.olhoBranco, 5);
        forma(ctx, () => ctx.ellipse(ox, oy * 7, 10, 10, 0, 0, Math.PI * 2), COR.iris, 0);
        forma(ctx, () => ctx.ellipse(ox, oy * 7, 5, 5, 0, 0, Math.PI * 2), COR.pupila, 0);
        ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(ox + 4 * sg, oy * 7 - 4, 2.6, 2.6, 0, 0, Math.PI * 2); ctx.fill();
      } else {
        // amendoado, íris grande com brilho, cílios simples
        const abre = 1 - pis;
        ctx.save();
        ctx.beginPath(); ctx.moveTo(-26, 2); ctx.quadraticCurveTo(0, -24 * abre, 26, -2); ctx.quadraticCurveTo(0, 18 * abre, -26, 2); ctx.closePath();
        ctx.fillStyle = COR.olhoBranco; ctx.fill(); ctx.clip();
        forma(ctx, () => ctx.ellipse(ox, oy * 5, 14, 15, 0, 0, Math.PI * 2), COR.iris, 0);
        forma(ctx, () => ctx.ellipse(ox, oy * 5, 7, 7, 0, 0, Math.PI * 2), COR.pupila, 0);
        ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(ox + 5 * sg, oy * 5 - 5, 4, 4, 0, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
        // pálpebra de cima (grossa) + cílios
        forma(ctx, () => { ctx.moveTo(-28, 3); ctx.quadraticCurveTo(0, -26 * abre - 2, 28, -2); }, null, 6);
        forma(ctx, () => { ctx.moveTo(24, -6 * abre); ctx.lineTo(34, -14 * abre - 2); }, null, 4);
        forma(ctx, () => { ctx.moveTo(18, -14 * abre); ctx.lineTo(26, -24 * abre - 2); }, null, 4);
        if (pis > 0.9) forma(ctx, () => { ctx.moveTo(-26, 4); ctx.quadraticCurveTo(0, 12, 26, 2); }, null, 5);
      }
      ctx.restore();
    }

    // ----- sobrancelhas marcadas (afinam na ponta)
    const sob = ob ? -50 : -38;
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

    // ----- nariz mínimo
    forma(ctx, () => { ctx.moveTo(4 + fx * 1.25, 30); ctx.quadraticCurveTo(10 + fx * 1.4 + 6 * v, 50, -2 + fx * 1.3, 56); }, null, 4);

    // ----- boca
    const bx = fx * 1.1;
    if (ob) {
      ctx.save(); ctx.translate(bx, 0); ctx.scale(1 - 0.28 * Math.abs(v), 1); ctx.translate(-bx, 0);
      // sorriso largo demais, dentes à mostra, lábios definidos — sem deformar o rosto
      forma(ctx, () => { ctx.moveTo(bx - 64, 72); ctx.quadraticCurveTo(bx, 128, bx + 64, 72); ctx.quadraticCurveTo(bx, 90, bx - 64, 72); ctx.closePath(); }, COR.dente, 0);
      // linha de dentes discreta
      ctx.strokeStyle = 'rgba(120,100,95,0.55)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(bx - 52, 84); ctx.quadraticCurveTo(bx, 100, bx + 52, 84); ctx.stroke();
      // lábios
      forma(ctx, () => { ctx.moveTo(bx - 68, 70); ctx.quadraticCurveTo(bx, 88, bx + 68, 70); ctx.quadraticCurveTo(bx, 80, bx - 68, 70); ctx.closePath(); }, COR.labio, 3);
      forma(ctx, () => { ctx.moveTo(bx - 66, 72); ctx.quadraticCurveTo(bx, 134, bx + 66, 72); ctx.quadraticCurveTo(bx, 124, bx - 66, 72); ctx.closePath(); }, COR.labio, 3);
      // cantos levantados
      forma(ctx, () => { ctx.moveTo(bx - 70, 70); ctx.lineTo(bx - 76, 62); }, null, 4);
      forma(ctx, () => { ctx.moveTo(bx + 70, 70); ctx.lineTo(bx + 76, 62); }, null, 4);
      ctx.restore();
    } else {
      // sorriso bonito, lábio inferior cheio
      forma(ctx, () => { ctx.moveTo(bx - 36, 78); ctx.quadraticCurveTo(bx, 96, bx + 36, 78); ctx.quadraticCurveTo(bx, 108, bx - 36, 78); ctx.closePath(); }, COR.labio, 3);
      forma(ctx, () => { ctx.moveTo(bx - 38, 77); ctx.quadraticCurveTo(bx - 14, 84, bx, 80); ctx.quadraticCurveTo(bx + 14, 84, bx + 38, 77); }, null, 5);
      forma(ctx, () => { ctx.moveTo(bx - 12, 101); ctx.quadraticCurveTo(bx, 104, bx + 12, 101); }, null, 3, 'rgba(255,220,210,0.6)');
    }

    // ----- cabelo preso (por cima da testa), risca no meio, duas mechas soltas
    const rx = 6 * v;
    forma(ctx, () => {
      ctx.moveTo(-98 + 4 * v, 14);
      ctx.bezierCurveTo(-106 + 6 * v, -80, -60 + 8 * v, -122, rx, -122);
      ctx.bezierCurveTo(60 + 8 * v, -122, 106 + 6 * v, -80, 98 + 4 * v, 14);
      ctx.bezierCurveTo(90, -40, 60, -70, rx + 4, -74);
      ctx.bezierCurveTo(-60, -70, -90, -40, -98 + 4 * v, 14);
      ctx.closePath();
    }, COR.cabelo, 6);
    forma(ctx, () => { ctx.moveTo(rx - 40, -104); ctx.quadraticCurveTo(rx - 10, -116, rx + 6, -96); }, null, 4, COR.cabeloBrilho);
    forma(ctx, () => { ctx.moveTo(rx + 30, -108); ctx.quadraticCurveTo(rx + 54, -100, rx + 66, -80); }, null, 4, COR.cabeloBrilho);
    // mechas soltas emoldurando o rosto
    for (const lado of [-1, 1]) {
      const mx = lado * (84 - 6 * lado * v) + 4 * v;
      forma(ctx, () => {
        ctx.moveTo(mx, -40);
        ctx.bezierCurveTo(mx + lado * 14, 0, mx - lado * 12, 50, mx + lado * 6, 96);
        ctx.bezierCurveTo(mx + lado * 14, 60, mx + lado * 18, 10, mx + lado * 9, -40);
        ctx.closePath();
      }, COR.cabelo, 4);
    }

    ctx.restore();
  }

  // ---------------------------------------------------------------- CAIO (mãos)
  // pose: 'aberta' | 'segura' (dedos dobrados segurando algo) | 'celular'
  // lado: 1 = mão direita, -1 = mão esquerda (vista de cima, POV)
  // tremor: 0..1 (mente ou tem medo)  t: tempo em segundos (para o tremor)
  function maoCaio(ctx, x, y, s, o = {}) {
    const lado = o.lado || 1, pose = o.pose || 'aberta', tr = o.tremor || 0, t = o.t || 0;
    const tx = tr * (Math.sin(t * 47) * 4 + Math.sin(t * 31) * 3), ty = tr * Math.sin(t * 53) * 3;
    ctx.save(); ctx.translate(x + tx, y + ty); ctx.rotate(o.rot || 0); ctx.scale(s * lado, s);

    // manga da jaqueta + punho
    forma(ctx, () => { ctx.roundRect(-78, 120, 156, 320, 36); }, COR.jaqueta, 6);
    forma(ctx, () => { ctx.moveTo(-50, 200); ctx.quadraticCurveTo(-40, 300, -56, 430); }, null, 4, COR.jaquetaEsc);
    forma(ctx, () => { ctx.roundRect(-74, 96, 148, 44, 14); }, COR.jaquetaEsc, 5);
    // punho/pulso
    forma(ctx, () => { ctx.roundRect(-46, 40, 92, 70, 20); }, COR.peleCaio, 5);
    // pulseira vermelha com nó (sempre visível no pulso)
    forma(ctx, () => { ctx.moveTo(-47, 74); ctx.quadraticCurveTo(0, 88, 47, 74); }, null, 9, COR.pulseira);
    forma(ctx, () => ctx.ellipse(10, 84, 10, 8, 0, 0, Math.PI * 2), COR.pulseira, 3);
    forma(ctx, () => { ctx.moveTo(10, 90); ctx.lineTo(4, 108); ctx.moveTo(12, 90); ctx.lineTo(20, 106); }, null, 4, COR.pulseira);

    const dobra = pose === 'segura' ? 0.62 : 1;
    // dedos: indicador, médio, anelar, mínimo (vista do dorso), polegar do lado de dentro
    const dedos = [{ x: -36, c: 92, a: -0.10 }, { x: -12, c: 102, a: -0.03 }, { x: 13, c: 96, a: 0.04 }, { x: 36, c: 76, a: 0.12 }];
    if (pose !== 'celular') {
      for (const d of dedos) {
        ctx.save(); ctx.translate(d.x, -46); ctx.rotate(d.a);
        const c = d.c * dobra;
        forma(ctx, () => { ctx.roundRect(-12, -c, 24, c + 14, 12); }, COR.peleCaio, 5);
        // unha
        forma(ctx, () => { ctx.roundRect(-7, -c + 4, 14, 16, 6); }, COR.unha, 3);
        // juntas
        forma(ctx, () => { ctx.moveTo(-6, -c * 0.45); ctx.quadraticCurveTo(0, -c * 0.45 - 4, 6, -c * 0.45); }, null, 3, COR.peleCaioSombra);
        ctx.restore();
      }
    }
    // palma/dorso
    forma(ctx, () => {
      ctx.moveTo(-50, 52); ctx.bezierCurveTo(-62, 0, -56, -48, -44, -56);
      ctx.lineTo(46, -56); ctx.bezierCurveTo(58, -46, 60, 0, 48, 52); ctx.closePath();
    }, COR.peleCaio, 6);
    // nós dos dedos
    for (const d of dedos) forma(ctx, () => { ctx.moveTo(d.x - 7, -40); ctx.quadraticCurveTo(d.x, -46, d.x + 7, -40); }, null, 3, COR.peleCaioSombra);
    // tendões discretos
    forma(ctx, () => { ctx.moveTo(-20, -30); ctx.lineTo(-14, 30); ctx.moveTo(14, -30); ctx.lineTo(10, 30); }, null, 2, 'rgba(160,100,70,0.35)');
    // polegar
    ctx.save(); ctx.translate(-50, 10); ctx.rotate(pose === 'segura' ? -0.5 : -0.9);
    forma(ctx, () => { ctx.roundRect(-13, -78, 28, 92, 14); }, COR.peleCaio, 5);
    forma(ctx, () => { ctx.roundRect(-7, -74, 16, 18, 7); }, COR.unha, 3);
    ctx.restore();

    if (pose === 'celular') {
      // celular trincado segurado pela mão (tela virada para o Caio)
      ctx.save(); ctx.translate(0, -150);
      forma(ctx, () => { ctx.roundRect(-92, -170, 184, 340, 26); }, COR.celular, 6);
      forma(ctx, () => { ctx.roundRect(-78, -150, 156, 300, 14); }, o.telaCor || COR.tela, 0);
      // trinca no canto (sempre igual)
      ctx.strokeStyle = 'rgba(235,240,250,0.85)'; ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(50, -150); ctx.lineTo(30, -100); ctx.lineTo(44, -60); ctx.moveTo(30, -100); ctx.lineTo(-6, -84);
      ctx.moveTo(78, -120); ctx.lineTo(44, -60); ctx.lineTo(70, -20); ctx.moveTo(44, -60); ctx.lineTo(18, -40);
      ctx.stroke();
      if (o.tela) o.tela(ctx);   // conteúdo da tela, desenhado em coordenadas da tela (centro 0,0)
      ctx.restore();
      // dedos aparecendo na lateral e polegar por cima
      for (let i = 0; i < 3; i++) forma(ctx, () => { ctx.roundRect(84, -250 + i * 46, 30, 38, 15); }, COR.peleCaio, 5);
      forma(ctx, () => { ctx.roundRect(-112, -120, 36, 120, 18); }, COR.peleCaio, 5);
      forma(ctx, () => { ctx.roundRect(-106, -114, 20, 22, 8); }, COR.unha, 3);
    }
    ctx.restore();
  }

  window.Personagens = { marina, maoCaio, COR };
})();
