// Lago dos Vaga-lumes: tap a cell to flip it and its neighbors; light every firefly to win. 3 pixel cats wake as the pond lights up.
const M = Modifier, P = ColorProvider;
const O = { shell: "#123D2E", ink: "#EFFFF6", key: "#FFD95A", onKey: "#3A2A08" }, PANEL = "#0B2A20", DIM = "#2F6B55", SOFT = "#B9D8CB";
const WATER = "#245F4A", PAD = "#5DBB7A", LIT = "#F2C94C", KEY = ["#FFD95A", "#A8780A", "#3A2A08"];

// SYSTEM
const say = (text, size, weight, color, m = M, more) => Text(String(text), m, { fontSize: size, fontWeight: weight, color, letterSpacing: 0, maxLines: 1, overflow: TextOverflow.Ellipsis, ...(more?.maxLines > 1 && size < 20 ? { lineHeight: size * 1.3 } : {}), ...more });
const paint = (d, parts) => parts.flat(20).forEach(part => part && part(d));
const dice = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const DAY = 86400000;
const dayAt = (year, month, day) => Date.UTC(year, month - 1, day) / DAY;
const FORMATS = new Map(), formatOf = (locale, options) => { const key = locale + JSON.stringify(options); if (!FORMATS.has(key)) FORMATS.set(key, new Intl.DateTimeFormat(locale, options)); return FORMATS.get(key); };
const dayOf = (when, zone) => {
  if (typeof when === "string" && /^\d{4}-\d{2}-\d{2}([T ][\d:.]+)?$/.test(when)) return dayAt(+when.slice(0, 4), +when.slice(5, 7), +when.slice(8, 10));
  if (typeof when === "number" && Math.abs(when) < 1e7) return when;
  const date = new Date(typeof when === "number" && when >= 1e9 && when < 4e9 ? when * 1000 : when ?? NaN), p = {};
  if (isNaN(date)) return NaN;
  for (const { type, value } of formatOf("en-US", { timeZone: zone, year: "numeric", month: "numeric", day: "numeric" }).formatToParts(date)) p[type] = +value;
  return dayAt(p.year, p.month, p.day);
};
const F35 = { 0: "75557", 1: "26227", 2: "71747", 3: "71717", 4: "55711", 5: "74717", 6: "74757", 7: "71111", 8: "75757", 9: "75717", ":": "02020", "-": "00700" };
const pixels = (text, { on = 1, off = null, shadow = null, fine = shadow ? 2 : 1 } = {}) => { const cs = (String(text) || " ").split("").map(c => F35[c] || "00000"), e = shadow ? 1 : 0, own = Math.max(0, cs.length * 4 - 1) * fine, data = [];
  const lit = (r, i) => { const y = Math.floor(r / fine), x = Math.floor(i / fine); return r >= 0 && y < 5 && i >= 0 && i < own && x % 4 < 3 && (+cs[Math.floor(x / 4)][y] >> (2 - x % 4) & 1) === 1; };
  for (let r = 0; r < 5 * fine + e; r++) for (let i = 0; i < own + e; i++) data.push(lit(r, i) ? on : shadow && lit(r - 1, i - 1) ? shadow : off);
  return { data, columns: own + e, rows: 5 * fine + e }; };

// PARTS
const shell = (O, ...kids) => MaterialTheme({ colorScheme: { primary: O.key, onPrimary: O.onKey } }, Surface({ color: O.shell, contentColor: O.ink }, Column(M.fillMaxSize(), ...kids)));
const band = (m, ...parts) => Canvas(m.clip(RectangleShape), { autoMirror: true }, d => paint(d, parts));
const fit = (m, w, h, says, ...parts) => Canvas(m, { viewport: [w, h], contentDescription: says }, d => paint(d, parts));
const form = (svg, color) => d => d.drawPath({ path: Path(svg), color });
const onKey = (says, icon, ink, word) => (typeof icon === "string" ? Icon(icon, M.size(20), { tint: ink, bold: true, contentDescription: says }) : Row({ verticalAlignment: Alignment.CenterVertically, horizontalArrangement: Arrangement.spacedBy(6) }, icon && Icon(icon[0], M.size(18), { tint: ink, bold: true, contentDescription: icon[1] }), word));
const big = (text, most, color, m = M, fontFamily = FontFamily.Monospace) => Text(String(text), m, { color, fontFamily, fontWeight: FontWeight.Bold, letterSpacing: 0, maxLines: 1, autoSize: TextAutoSize.StepBased({ minFontSize: 18, maxFontSize: most }) });
const mono = (text, size, color, m = M, more) => say(text, size, FontWeight.Black, color, m, { fontFamily: FontFamily.Monospace, ...more });
const slim = (text, size, color, m = M, more) => say(text, size, FontWeight.Bold, color, m, { fontFamily: FontFamily.Condensed, letterSpacing: 0.4, ...more });
const notch = (fill, rim, t = 3) => [Box(M.matchParentSize().padding({ horizontal: t }).background(rim)), Box(M.matchParentSize().padding({ vertical: t }).background(rim)), Box(M.matchParentSize().padding(t).background(fill))];
const win = (m, fill, rim, ...kids) => Box(m, notch(fill, rim), Column(M.fillMaxSize().padding({ horizontal: 11, vertical: 7 }), { verticalArrangement: Arrangement.Center, horizontalAlignment: Alignment.CenterHorizontally }, ...kids));
const key8 = (says, icon, onClick, [fill, side, ink], m = M, enabled = true) => Box((enabled ? m : m.alpha(0.5)).height(42).clickable(onClick, { enabled }), { contentAlignment: Alignment.Center }, Box(M.matchParentSize().padding({ horizontal: 3, top: 6 }).background(side)), Box(M.matchParentSize().padding({ bottom: 4 }), notch(fill, fill)), Box(M.padding({ bottom: 4 }), onKey(says, icon, ink, mono(says, 15, ink))));
const sprite = (rows, inks, x = 0, y = 0, half = false, u = 1) => { const runs = {}, open = {}; (half ? rows.map(r => r + [...r].reverse().join("")) : rows).forEach((r, j) => { for (const m of r.matchAll(/([^.])\1*/g)) { const id = m.index + "," + m[0], b = open[id]; if (b?.[1] + b?.[3] === j) b[3]++; else (runs[m[1]] ??= []).push(open[id] = [m.index, j, m[0].length, 1]); } });
  return Object.entries(runs).map(([c, all]) => Array.from({ length: Math.ceil(all.length / 38) }, (_, i) => form(all.slice(i * 38, i * 38 + 38).map(([a, b, w, h]) => "M" + (x + a * u) + " " + (y + b * u) + "h" + (w + 0.04) * u + "v" + (h + 0.04) * u + "H" + (x + a * u) + "z").join(""), inks[c]))); };
const stage = (m, w, h, says, ...parts) => Box(m.clip(RectangleShape), { contentAlignment: Alignment.BottomCenter }, fit(M.aspectRatio(w / h).clip(RectangleShape), w, h, says, ...parts));
const number = (m, text, color, drop) => { if (!/^[0-9:-]{1,5}$/.test(text)) return big(text ?? "–", 40, color, m); const g = pixels(text, { on: 1 }), rows = Array.from({ length: 5 }, (_, r) => g.data.slice(r * g.columns, (r + 1) * g.columns).map(v => (v ? "a" : ".")).join("")); return Canvas(m.aspectRatio((g.columns + 0.3) / 5.3), { viewport: [g.columns + 0.3, 5.3], contentDescription: String(text) }, d => paint(d, [drop && sprite(rows, { a: drop }, 0.22, 0.22), sprite(rows, { a: color })])); };
const tiles8 = (W, rows, inks, u = 4) => { const w = rows[0].length, n = Math.ceil(W / (w * u)); return band(M.fillMaxWidth().height(rows.length * u), sprite(rows.map(r => r.repeat(n)), inks, 0, 0, false, u)); };
const sparks = (w, h, n, color, seed = 1) => form(Array.from({ length: Math.min(38, Math.round(n)) }, (_, i) => "M" + (i < 2 ? i * (w - 0.7) : Math.floor(((i + seed) * 0.618034) % 1 * w)) + " " + Math.floor(((i + seed) * 0.754878 + 0.3) % 1 * h) + "h0.7v0.7h-0.7z").join(""), color);

// SPRITES: the 3 cats (gray tabby, white with gray, siamese), a firefly, a lily pad, the plank.
const CAT = awake => [".b....", ".bb...", ".aabab", "aaaaaa", awake ? "aaeeam" : "aakkam", "aaaamn", ".aaaam", "..aaaa", ".aaaww", ".aaaww", "aaaaww", "bbaaww"];
const CATS = [
  { a: "#9A9AA2", b: "#55555C", m: "#9A9AA2", w: "#E8E8E8", e: "#8BD36A", n: "#E58FA0", k: "#1B1B1B" },
  { a: "#F2F2F2", b: "#8E8E94", m: "#F2F2F2", w: "#FFFFFF", e: "#5AA9E6", n: "#E58FA0", k: "#1B1B1B" },
  { a: "#EADBC4", b: "#4A3428", m: "#4A3428", w: "#F5EDE0", e: "#4F9BE0", n: "#2A1C14", k: "#1B1B1B" },
];
const FLY = ["ww.ww", "wwkww", ".kkk.", ".kyk.", "..y.."], FLY_INK = { w: "#FFFFFF", k: "#3A2A08", y: "#FFF6C2" };
const LILY = [".aaa.", "aa.aa", "aaaaa", ".aaa."];
const PLANK = ["aaaaaaab", "bbbbbbbb"], PLANK_INK = { a: "#8A5A32", b: "#5E3A1E" };

// THE GAME. A board starts all lit and is scrambled by real taps, so each puzzle can be solved.
const toggle = (b, n, i) => { const r = Math.floor(i / n), c = i % n; [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dr, dc]) => { const rr = r + dr, cc = c + dc; if (rr >= 0 && rr < n && cc >= 0 && cc < n) b[rr * n + cc] ^= 1; }); };
const make = (n, seed) => { const rnd = dice(seed), b = Array(n * n).fill(1); for (let k = 0; k < n * n; k++) if (rnd() < 0.6) toggle(b, n, Math.floor(rnd() * n * n)); if (b.every(v => v)) toggle(b, n, Math.floor(n * n / 2)); return { n, b, moves: 0, won: false }; };
const sizeN = ctx => (ctx.size === "small" ? 3 : ctx.size === "wide" ? (ctx.height < 160 || ctx.width < 300 ? 3 : 4) : ctx.size === "tall" ? (ctx.width < 170 || ctx.height < 340 ? 3 : 4) : 4);
const game = ctx => { const g = ctx.state.g?.[ctx.size], n = sizeN(ctx); return g && g.n === n ? g : make(n, 7 + n); };

widget = {
  initialState: { g: {}, best: {}, wins: 0, days: {} },
  actions: {
    tap(ctx, a) {
      const s = ctx.state, g = JSON.parse(JSON.stringify(game(ctx)));
      if (g.won || !(a?.i >= 0 && a.i < g.n * g.n)) return;
      toggle(g.b, g.n, a.i); g.moves++;
      if (g.b.every(v => v)) {
        g.won = true; s.wins = (s.wins || 0) + 1;
        s.best = s.best || {}; s.best[g.n] = Math.min(s.best[g.n] ?? Infinity, g.moves);
        const today = dayOf(ctx.now, ctx.timeZone); s.days = s.days || {}; s.days[today] = (s.days[today] || 0) + 1;
        for (const k of Object.keys(s.days)) if (+k < today - 60) delete s.days[k];
      }
      s.g = s.g || {}; s.g[ctx.size] = g;
    },
    novo(ctx) { ctx.state.g = ctx.state.g || {}; ctx.state.g[ctx.size] = make(sizeN(ctx), (ctx.now % 2147480000) + 1); },
  },
  render(ctx) {
    const W = ctx.width, H = ctx.height, f = ctx.size, s = ctx.state, g = game(ctx), n = g.n, N = n * n, lit = g.b.reduce((a, v) => a + v, 0), best = s.best?.[n];
    const awake = g.won ? 3 : Math.min(2, Math.floor((lit / N) * 3));
    const label = g.won ? "TUDO ACESO" : "VAGA-LUMES", moves = "JOGADAS " + g.moves, rec = "RECORDE " + (best ?? "–");
    const reset = m => key8("Novo jogo", "arrowCounterClockwise", action("novo"), KEY, m);
    const newKey = m => key8("NOVO JOGO", ["arrowCounterClockwise", "Novo jogo"], action("novo"), KEY, m);
    const gap = 3, plank = tiles8(W, PLANK, PLANK_INK, 3);
    const cell = i => { const on = g.b[i] === 1;
      return Box(M.weight(1).fillMaxHeight().background(on ? LIT : WATER).clickable(action("tap", { i }), { enabled: !g.won }).semantics({ contentDescription: (on ? "Aceso" : "Apagado") + ", linha " + (Math.floor(i / n) + 1) + ", coluna " + (i % n + 1) }), { contentAlignment: Alignment.Center },
        fit(M.fillMaxSize(0.62), 5, 5, null, on ? sprite(FLY, FLY_INK) : sprite(LILY, { a: PAD }, 0, 0.5))); };
    const board = (m, free) => Box(m, { contentAlignment: Alignment.Center }, Column(free ? M.fillMaxSize() : M.aspectRatio(1), { verticalArrangement: Arrangement.spacedBy(gap) },
      Array.from({ length: n }, (_, r) => Row(M.weight(1).fillMaxWidth(), { horizontalArrangement: Arrangement.spacedBy(gap) }, Array.from({ length: n }, (_, c) => cell(r * n + c))))));
    const cats = m => stage(m, 44, 14, "3 gatos, " + awake + " acordados", sparks(44, 14, 4 + lit, O.key, 3), [0, 1, 2].map(k => sprite(CAT(k < awake), CATS[k], 2 + k * 14, 2, true)));
    const count = hi => Row({ verticalAlignment: Alignment.Bottom, horizontalArrangement: Arrangement.spacedBy(6) }, number(M.height(hi), String(lit), O.ink, DIM), slim("DE " + N, 14, SOFT, M.padding({ bottom: 1 })));
    const head = (m, hi, more) => Column(m, { verticalArrangement: Arrangement.spacedBy(6) }, slim(label, 14, SOFT), count(hi), slim(moves + (more ? " · " + rec : ""), 14, O.ink));

    if (f === "small") return shell(O, Column(M.weight(1).fillMaxWidth().padding({ horizontal: 8, top: 8, bottom: 2 }), { verticalArrangement: Arrangement.spacedBy(4) },
      Row(M.fillMaxWidth(), { verticalAlignment: Alignment.Top }, Row(M.weight(1).padding({ start: 8, top: 8 }), { verticalAlignment: Alignment.CenterVertically, horizontalArrangement: Arrangement.spacedBy(6) }, mono(lit + "/" + N, 14, O.ink),
        W >= 160 ? slim(g.won ? "TUDO ACESO" : "ACESOS", 14, SOFT) : fit(M.size(14), 5, 5, "vaga-lumes acesos", sprite(FLY, { w: O.ink, k: O.key, y: O.key }))), reset(M.size(34))),
      g.won ? win(M.weight(1).fillMaxWidth(), PANEL, DIM, cats(M.weight(1).fillMaxWidth()), slim(moves, 14, O.ink)) : board(M.weight(1).fillMaxWidth())), plank);

    if (f === "wide" && H < 160) return shell(O, Row(M.fillMaxSize().padding({ start: 16, end: 8, vertical: 8 }), { verticalAlignment: Alignment.CenterVertically, horizontalArrangement: Arrangement.spacedBy(8) },
      Column(M.weight(1), { verticalArrangement: Arrangement.spacedBy(4) }, Row({ verticalAlignment: Alignment.Bottom, horizontalArrangement: Arrangement.spacedBy(4) }, mono(lit + "/" + N, 17, O.ink), slim(g.won ? "TUDO ACESO" : "ACESOS", 14, SOFT)), slim(moves, 14, O.ink)),
      reset(M.size(42)), board(M.fillMaxHeight().aspectRatio(1))));

    if (f === "wide") { const side = Math.min(H - 6, Math.round(W * 0.5)), left = W - side - 16;
      return shell(O, Row(M.weight(1).fillMaxWidth(),
        Column(M.weight(1).fillMaxHeight().padding({ start: 16, top: 14, bottom: 10 }), { verticalArrangement: Arrangement.spacedBy(6) }, head(M, H < 190 ? 24 : 30, left >= 200), H >= 190 ? cats(M.weight(1).fillMaxWidth()) : Spacer(M.weight(1)), left >= 150 ? newKey(M.fillMaxWidth()) : reset(M.fillMaxWidth())),
        board(M.fillMaxHeight().width(side).padding(8))), plank); }

    if (f === "tall") { const shown = H >= 360;
      return shell(O, Column(M.weight(1).fillMaxWidth().padding({ horizontal: 12, top: 16, bottom: 12 }), { verticalArrangement: Arrangement.spacedBy(12) }, head(M.padding({ start: 4 }), 30, false), board(M.weight(1).fillMaxWidth(), true), shown ? cats(M.height(52).fillMaxWidth()) : null, W >= 170 ? newKey(M.fillMaxWidth()) : reset(M.fillMaxWidth())), plank); }

    const keyW = W >= 330 ? 150 : 42, room = W - 40 - keyW;
    return shell(O, Row(M.fillMaxWidth().padding({ horizontal: 16, top: 14 }), { verticalAlignment: Alignment.Top, horizontalArrangement: Arrangement.spacedBy(8) },
        Column(M.weight(1), { verticalArrangement: Arrangement.spacedBy(6) }, slim(label, 14, SOFT), count(H < 360 ? 28 : 34), slim(moves + (room >= 200 ? " · " + rec : ""), 14, O.ink), slim(room >= 200 ? "VITÓRIAS " + (s.wins || 0) : rec, 14, SOFT)),
        keyW > 42 ? newKey(M.width(keyW)) : reset(M.width(42))),
      board(M.weight(1).fillMaxWidth().padding({ horizontal: 16, top: 8, bottom: 6 })),
      H >= 400 ? cats(M.fillMaxWidth().height(H >= 480 ? 72 : 52)) : null, plank);
  },
};
