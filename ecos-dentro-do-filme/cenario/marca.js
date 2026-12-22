// ECOS DO ALÉM — marca do canal (abertura e encerramento de todo episódio).
// Ideia: a palavra ECOS ecoa (cópias que se afastam e somem, como onda de som), o "O" é um olho que abre,
// "DO ALÉM" entre dois traços vermelhos, ondas de eco saindo do olho, um corte de interferência vermelho.
// marcaEcos(k, cx, cy, esc, o): k = segundos desde o início da animação.
function marcaEcos(k, cx = W / 2, cy = H / 2, esc = 1, o = {}) {
  const a = o.alfa ?? 1;
  const pisca = k < 0.5 ? (ruido(Math.floor(k * 30)) > 0.4 ? 1 : 0.2) : 1;
  const entra = entre(k, 0, 0.35) * pisca * a;
  const olhoAbre = entre(k, 0.45, 0.85) * (1 - piscaOlho(k) * 0.95);
  ctx.save(); ctx.translate(cx, cy); ctx.scale(esc, esc);
  ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
  ctx.font = `900 230px ${FONTE}`;
  const wE = ctx.measureText('EC').width, wS = ctx.measureText('S').width, wO = 190, gap = 14;
  const total = wE + gap + wO + gap + wS, x0 = -total / 2, yT = -40;
  // ondas de eco saindo do olho
  const ox = x0 + wE + gap + wO / 2;
  for (let i = 0; i < 4; i++) {
    const f = ((k * 0.55 + i / 4) % 1);
    ctx.strokeStyle = `rgba(214,40,60,${(1 - f) * 0.35 * entra})`; ctx.lineWidth = 4 * (1 - f) + 1;
    ctx.beginPath(); ctx.ellipse(ox, yT, 120 + f * 700, 90 + f * 420, 0, 0, Math.PI * 2); ctx.stroke();
  }
  // a palavra ecoando: cópias atrás, cada vez maiores e mais apagadas
  const palavra = (alfa, s, dx, dy, cor) => {
    ctx.save(); ctx.translate(ox + dx, yT + dy); ctx.scale(s, s); ctx.translate(-ox, -yT);
    ctx.fillStyle = cor.replace('A', alfa);
    ctx.fillText('EC', x0, yT); ctx.fillText('S', x0 + wE + gap + wO + gap, yT);
    ctx.lineWidth = 22; ctx.strokeStyle = cor.replace('A', alfa); ctx.beginPath(); ctx.ellipse(ox, yT + 6, wO / 2 - 16, 74, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
  };
  for (let i = 4; i >= 1; i--) { const f = (k * 0.6 + i * 0.22) % 1; palavra((0.22 - i * 0.04) * entra * (1 - f * 0.5), 1 + i * 0.09 + f * 0.04, 0, 0, 'rgba(214,40,60,A)'); }
  // separação de cor (interferência) que treme de vez em quando
  const treme = ruido(Math.floor(k * 12)) > 0.82 ? 1 : 0;
  palavra(0.55 * entra, 1, -6 - treme * 10, 0, 'rgba(255,40,70,A)');
  palavra(0.45 * entra, 1, 6 + treme * 10, 0, 'rgba(60,220,230,A)');
  // a palavra principal
  ctx.fillStyle = `rgba(240,234,224,${entra})`;
  ctx.fillText('EC', x0, yT); ctx.fillText('S', x0 + wE + gap + wO + gap, yT);
  // o "O": olho
  ctx.save(); ctx.translate(ox, yT + 6);
  ctx.lineWidth = 22; ctx.strokeStyle = `rgba(240,234,224,${entra})`;
  ctx.beginPath(); ctx.ellipse(0, 0, wO / 2 - 16, 74, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(0, 0, wO / 2 - 30, 60 * olhoAbre + 0.5, 0, 0, Math.PI * 2); ctx.clip();
  ctx.fillStyle = `rgba(248,243,235,${entra})`; ctx.fillRect(-100, -80, 200, 160);
  const g = ctx.createRadialGradient(0, 0, 4, 0, 0, 40); g.addColorStop(0, '#ff5a6a'); g.addColorStop(1, '#8a0f22');
  ctx.globalAlpha = entra; ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(Math.sin(k * 0.9) * 10, 0, 40, 40, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#0a0508'; ctx.beginPath(); ctx.ellipse(Math.sin(k * 0.9) * 10, 0, 9, 30, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(14 + Math.sin(k * 0.9) * 10, -14, 8, 8, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  // DO ALÉM, espaçado, entre traços vermelhos
  const b = entre(k, 0.5, 0.9) * a;
  ctx.font = `800 64px ${FONTE}`; ctx.textAlign = 'center';
  const sub = 'D O   A L É M', ws = ctx.measureText(sub).width;
  ctx.fillStyle = `rgba(240,234,224,${b})`; ctx.fillText(sub, 0, yT + 170);
  ctx.fillStyle = `rgba(214,40,60,${b})`;
  const lt = (total / 2 - ws / 2 - 40) * entre(k, 0.5, 1.0);
  ctx.fillRect(-ws / 2 - 30 - lt, yT + 166, lt, 8); ctx.fillRect(ws / 2 + 30, yT + 166, lt, 8);
  // corte de interferência vermelho atravessando
  const c = (k * 0.7) % 1;
  if (c < 0.12) { ctx.fillStyle = `rgba(255,40,70,${0.5 * a})`; ctx.fillRect(-total, yT - 140 + c * 2600, total * 2, 6); }
  if (o.subtitulo) { ctx.font = `600 46px ${FONTE}`; ctx.fillStyle = `rgba(232,58,80,${a * entre(k, 1.0, 1.4)})`; ctx.fillText(o.subtitulo, 0, yT + 270); }
  ctx.restore();
}
function piscaOlho(k) { const f = k % 3.2; return f > 2.9 && f < 3.1 ? 1 : 0; }
// fundo de marca: preto com vinheta vermelha e ruído
function fundoMarca(k) {
  ctx.fillStyle = '#050307'; ctx.fillRect(0, 0, W, H);
  const g = ctx.createRadialGradient(W / 2, H / 2, 100, W / 2, H / 2, H);
  g.addColorStop(0, 'rgba(90,10,25,0.35)'); g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  for (let i = 0; i < 6; i++) { ctx.fillStyle = 'rgba(255,255,255,0.025)'; ctx.fillRect(0, ((k * 90 + i * 190) % H), W, 2); }
}
