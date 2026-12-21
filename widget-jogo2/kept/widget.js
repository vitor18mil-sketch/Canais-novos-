// Lago dos Vaga-lumes: tap a cell to flip it and its neighbors; light every firefly to finish a level. Levels grow harder, each earns 1 to 3 stars, a hint shows a cell to tap. 3 pixel cats wake as the pond lights up and jump when it is done.
const M = Modifier, P = ColorProvider;
const O = { shell: "#123D2E", ink: "#EFFFF6", key: "#FFD95A", onKey: "#3A2A08" }, PANEL = "#0B2A20", DIM = "#2F6B55", SOFT = "#B9D8CB";
const WATER = "#245F4A", LIT = "#F2C94C", KEY = ["#FFD95A", "#A8780A", "#3A2A08"], KEY2 = ["#2F6B55", "#0B2A20", "#EFFFF6"];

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
const win = (m, fill, rim, ...kids) => Box(m, notch(fill, rim), Column(M.fillMaxSize().padding({ horizontal: 11, vertical: 7 }), { verticalArrangement: Arrangement.spacedBy(6, Alignment.CenterVertically), horizontalAlignment: Alignment.CenterHorizontally }, ...kids));
const key8 = (says, icon, onClick, [fill, side, ink], m = M, enabled = true) => Box((enabled ? m : m.alpha(0.5)).height(42).clickable(onClick, { enabled }), { contentAlignment: Alignment.Center }, Box(M.matchParentSize().padding({ horizontal: 3, top: 6 }).background(side)), Box(M.matchParentSize().padding({ bottom: 4 }), notch(fill, fill)), Box(M.padding({ bottom: 4 }), onKey(says, icon, ink, mono(says, 15, ink))));
const sprite = (rows, inks, x = 0, y = 0, half = false, u = 1) => { const runs = {}, open = {}; (half ? rows.map(r => r + [...r].reverse().join("")) : rows).forEach((r, j) => { for (const m of r.matchAll(/([^.])\1*/g)) { const id = m.index + "," + m[0], b = open[id]; if (b?.[1] + b?.[3] === j) b[3]++; else (runs[m[1]] ??= []).push(open[id] = [m.index, j, m[0].length, 1]); } });
  return Object.entries(runs).map(([c, all]) => Array.from({ length: Math.ceil(all.length / 38) }, (_, i) => form(all.slice(i * 38, i * 38 + 38).map(([a, b, w, h]) => "M" + (x + a * u) + " " + (y + b * u) + "h" + (w + 0.04) * u + "v" + (h + 0.04) * u + "H" + (x + a * u) + "z").join(""), inks[c]))); };
const stage = (m, w, h, says, ...parts) => Box(m.clip(RectangleShape), { contentAlignment: Alignment.BottomCenter }, fit(M.aspectRatio(w / h).clip(RectangleShape), w, h, says, ...parts));
const number = (m, text, color, drop) => { if (!/^[0-9:-]{1,5}$/.test(text)) return big(text ?? "–", 40, color, m); const g = pixels(text, { on: 1 }), rows = Array.from({ length: 5 }, (_, r) => g.data.slice(r * g.columns, (r + 1) * g.columns).map(v => (v ? "a" : ".")).join("")); return Canvas(m.aspectRatio((g.columns + 0.3) / 5.3), { viewport: [g.columns + 0.3, 5.3], contentDescription: String(text) }, d => paint(d, [drop && sprite(rows, { a: drop }, 0.22, 0.22), sprite(rows, { a: color })])); };
const tiles8 = (W, rows, inks, u = 4) => { const w = rows[0].length, n = Math.ceil(W / (w * u)); return band(M.fillMaxWidth().height(rows.length * u), sprite(rows.map(r => r.repeat(n)), inks, 0, 0, false, u)); };
const sparks = (w, h, n, color, seed = 1) => form(Array.from({ length: Math.min(38, Math.round(n)) }, (_, i) => "M" + (i < 2 ? i * (w - 0.7) : Math.floor(((i + seed) * 0.618034) % 1 * w)) + " " + Math.floor(((i + seed) * 0.754878 + 0.3) % 1 * h) + "h0.7v0.7h-0.7z").join(""), color);

// SPRITES: the 3 cats (gray tabby, white with gray, siamese) with pink ears and whiskers, a glowing firefly, lily pads (some in bloom), stars, hearts, the plank.
const CAT = awake => [".b....", ".bp...", ".bpaba", "aaaaaa", awake ? "aaeeam" : "aakkam", "haaamn", ".aaaam", "..aaaa", ".aaaww", ".aaaww", "aaaaww", "bbaaww"];
const CATS = [
  { a: "#9A9AA2", b: "#55555C", m: "#9A9AA2", w: "#E8E8E8", e: "#8BD36A", n: "#E58FA0", k: "#1B1B1B", p: "#E58FA0", h: "#E8E8E8" },
  { a: "#F2F2F2", b: "#8E8E94", m: "#F2F2F2", w: "#FFFFFF", e: "#5AA9E6", n: "#E58FA0", k: "#1B1B1B", p: "#F2B6C2", h: "#B9B9C0" },
  { a: "#EADBC4", b: "#4A3428", m: "#4A3428", w: "#F5EDE0", e: "#4F9BE0", n: "#2A1C14", k: "#1B1B1B", p: "#8C5A48", h: "#F5EDE0" },
];
const FLY = ["g.....g", ".ww.ww.", ".wwkww.", "..kkk..", "..kyk..", "g.yyy.g", "...y..."], FLY_INK = { w: "#FFFFFF", k: "#3A2A08", y: "#FFF8D6", g: "#FFE68A" };
const LILY = [".aaaa..", "aaabaa.", "aabaaa.", "aaaaaaa", ".aaaaa.", "..aaa.."], BLOOM = [".aaaa..", "aaabaa.", "aabarr.", "aaarwr.", ".aaarr.", "..aaa.."], LILY_INK = { a: "#5DBB7A", b: "#3E8F57", r: "#F5A3C7", w: "#FFF3B0" };
const RIPPLE = ["......", ".cc...", "......", "....cc", "......"];
const STAR = ["...a", "..aa", "aaaa", ".aaa", ".aaa", "aa.."], HEART = [".aa.", "abaa", "aaaa", ".aaa", "..aa", "...a"];
const PLANK = ["aaaaaaab", "bbbbbbbb"], PLANK_INK = { a: "#8A5A32", b: "#5E3A1E" };

// THE GAME. A board starts all lit and is scrambled by real taps on distinct cells; `sol` keeps which cells still need a tap, so each level can be solved and a hint is always right.
const toggle = (b, n, i) => { const r = Math.floor(i / n), c = i % n; [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dr, dc]) => { const rr = r + dr, cc = c + dc; if (rr >= 0 && rr < n && cc >= 0 && cc < n) b[rr * n + cc] ^= 1; }); };
const goal = (n, level) => Math.min(1 + level, n * n - 2);   // taps that the level was scrambled with: the target for 3 stars
const make = (n, seed, level = 1) => { for (let t = 0; t < 9; t++) { const rnd = dice(seed + t), cells = [...Array(n * n).keys()], b = Array(n * n).fill(1), sol = Array(n * n).fill(0), k = goal(n, level);
    for (let i = cells.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [cells[i], cells[j]] = [cells[j], cells[i]]; }
    cells.slice(0, k).forEach(i => { toggle(b, n, i); sol[i] = 1; });
    if (!b.every(v => v)) return { n, b, sol, level, par: k, moves: 0, won: false, hint: -1, hints: 0, stars: 0 }; }
  const b = Array(n * n).fill(1), sol = Array(n * n).fill(0); toggle(b, n, 0); sol[0] = 1; return { n, b, sol, level, par: 1, moves: 0, won: false, hint: -1, hints: 0, stars: 0 }; };
const sizeN = ctx => (ctx.size === "small" ? 3 : ctx.size === "wide" ? (ctx.height < 160 || ctx.width < 300 ? 3 : 4) : ctx.size === "tall" ? (ctx.width < 170 || ctx.height < 340 ? 3 : 4) : ctx.height < 340 ? 3 : 4);
const game = ctx => { const g = ctx.state.g?.[ctx.size], n = sizeN(ctx); return g && g.n === n && g.sol ? g : make(n, 7 + n, g?.level ?? 1); };
const starsFor = g => (g.moves <= g.par && !g.hints ? 3 : g.moves <= g.par + 4 && g.hints < 2 ? 2 : 1);   // what the level earns if it ended now
const save = (ctx, g) => { ctx.state.g = ctx.state.g || {}; ctx.state.g[ctx.size] = g; };

widget = {
  initialState: { g: {}, best: {}, wins: 0, days: {}, stars: 0 },
  leftOut: { small: ["dica"] },   // small: the board fills it, a hint key would shrink the cells below a finger
  actions: {
    tap(ctx, a) {
      const s = ctx.state, g = JSON.parse(JSON.stringify(game(ctx)));
      if (g.won || !(a?.i >= 0 && a.i < g.n * g.n)) return;
      toggle(g.b, g.n, a.i); g.sol[a.i] ^= 1; g.moves++; if (g.hint === a.i || (g.hint >= 0 && !g.sol[g.hint])) g.hint = -1;
      if (g.b.every(v => v)) {
        g.won = true; g.hint = -1; g.stars = starsFor(g); s.wins = (s.wins || 0) + 1; s.stars = (s.stars || 0) + g.stars;
        s.best = s.best || {}; s.best[g.n] = Math.max(s.best[g.n] ?? 0, g.level);
        const today = dayOf(ctx.now, ctx.timeZone); s.days = s.days || {}; s.days[today] = (s.days[today] || 0) + 1;
        for (const k of Object.keys(s.days)) if (+k < today - 60) delete s.days[k];
      }
      save(ctx, g);
    },
    dica(ctx) { const g = JSON.parse(JSON.stringify(game(ctx))); if (g.won || g.hint >= 0) return; g.hint = g.sol.findIndex(v => v === 1); g.hints++; save(ctx, g); },
    novo(ctx) { save(ctx, make(sizeN(ctx), (ctx.now % 2147480000) + 1, game(ctx).level)); },
    next(ctx) { const g = game(ctx); save(ctx, make(sizeN(ctx), (ctx.now % 2147480000) + 1, g.won ? g.level + 1 : g.level)); },
  },
  render(ctx) {
    const W = ctx.width, H = ctx.height, f = ctx.size, s = ctx.state, g = game(ctx), n = g.n, N = n * n, lit = g.b.reduce((a, v) => a + v, 0);
    const awake = g.won ? 3 : Math.min(2, Math.floor((lit / N) * 3)), earn = g.won ? g.stars : starsFor(g);
    const label = "FASE " + g.level + (g.won ? " ✓" : ""), moves = "JOGADAS " + g.moves + " · META " + g.par, short = "JOGADAS " + g.moves;
    const gap = n === 3 ? 2 : 3, plank = tiles8(W, PLANK, PLANK_INK, 3);
    const reset = m => key8("Recomeçar fase", "arrowCounterClockwise", action("novo"), KEY2, m);
    const main = (m, words) => g.won ? key8(words ? "PRÓXIMA" : "Próxima fase", words ? ["caretRight", "Próxima fase"] : "caretRight", action("next"), KEY, m)
      : key8(words ? "DICA" : "Dica", words ? ["lightbulb", "Dica"] : "lightbulb", action("dica"), KEY, m, g.hint < 0);
    const keys = (m, w) => Row(m, { horizontalArrangement: Arrangement.spacedBy(8) }, reset(M.width(42)), main(M.weight(1), w - 50 >= 110));
    const stars = (m, u = 2) => Row(m.semantics({ contentDescription: earn + " de 3 estrelas" }), { horizontalArrangement: Arrangement.spacedBy(4) }, [0, 1, 2].map(k => fit(M.size(8 * u, 6 * u), 8, 6, null, sprite(STAR, { a: k < earn ? O.key : DIM }, 0, 0, true))));
    const cell = i => { const on = g.b[i] === 1, tip = g.hint === i, bloom = (i * 7 + g.level) % 5 === 0;
      return Box(M.weight(1).fillMaxHeight().background(on ? LIT : WATER).border(tip ? 3 : 0, tip ? O.ink : Color.Transparent).clickable(action("tap", { i }), { enabled: !g.won }).semantics({ contentDescription: (on ? "Aceso" : "Apagado") + (tip ? ", dica: toque aqui" : "") + ", linha " + (Math.floor(i / n) + 1) + ", coluna " + (i % n + 1) }), { contentAlignment: Alignment.Center },
        on ? fit(M.fillMaxSize(0.7), 7, 7, null, sprite(FLY, FLY_INK)) : fit(M.fillMaxSize(0.8), 7, 7, null, sprite(RIPPLE, { c: "#3A7A62" }, 0.5, 1), sprite(bloom ? BLOOM : LILY, LILY_INK, 0, 0.5)),
        tip ? Box(M.align(Alignment.TopEnd).padding(4).size(8).background(O.ink)) : null); };
    const board = (m, free) => Box(m, { contentAlignment: Alignment.Center }, Column(free ? M.fillMaxSize() : M.aspectRatio(1), { verticalArrangement: Arrangement.spacedBy(gap) },
      Array.from({ length: n }, (_, r) => Row(M.weight(1).fillMaxWidth(), { horizontalArrangement: Arrangement.spacedBy(gap) }, Array.from({ length: n }, (_, c) => cell(r * n + c))))));
    const cats = m => stage(m, 44, 17, "3 gatos, " + awake + " acordados", sparks(44, 17, 4 + lit, O.key, 3),
      [0, 1, 2].map(k => [g.won && sprite(HEART, { a: "#F5A3C7", b: "#FFFFFF" }, 4 + k * 14, 0, true, 0.5), sprite(CAT(k < awake), CATS[k], 2 + k * 14, g.won ? 4 : 5, true)]));
    const count = hi => Row({ verticalAlignment: Alignment.Bottom, horizontalArrangement: Arrangement.spacedBy(6) }, number(M.height(hi), String(lit), O.ink, DIM), slim("DE " + N, 14, SOFT, M.padding({ bottom: 1 })));
    const head = (m, hi, w) => Column(m, { verticalArrangement: Arrangement.spacedBy(6) }, Row({ verticalAlignment: Alignment.CenterVertically, horizontalArrangement: Arrangement.spacedBy(8) }, slim(label, 14, SOFT), stars(M, w < 170 ? 1.5 : 2)), count(hi), slim(w >= 160 ? moves : short, 14, O.ink));

    if (f === "small") return shell(O, Column(M.weight(1).fillMaxWidth().padding({ horizontal: 8, top: 8, bottom: 2 }), { verticalArrangement: Arrangement.spacedBy(4) },
      Row(M.fillMaxWidth(), { verticalAlignment: Alignment.Top }, Row(M.weight(1).padding({ start: 8, top: 8 }), { verticalAlignment: Alignment.CenterVertically, horizontalArrangement: Arrangement.spacedBy(6) }, mono(lit + "/" + N, 14, O.ink),
        W >= 160 ? slim("FASE " + g.level, 14, SOFT) : fit(M.size(14), 7, 7, "vaga-lumes acesos", sprite(FLY, { w: O.ink, k: O.key, y: O.key, g: O.key }))), g.won ? main(M.size(W >= 160 ? 72 : 34, 34), false) : reset(M.size(34))),
      g.won ? win(M.weight(1).fillMaxWidth(), PANEL, DIM, H >= 190 ? cats(M.weight(1).fillMaxWidth()) : null, stars(M, 2), slim(short, 14, O.ink)) : board(M.weight(1).fillMaxWidth())), plank);

    if (f === "wide" && H < 160) return shell(O, Row(M.fillMaxSize().padding({ start: 16, end: 8, vertical: 8 }), { verticalAlignment: Alignment.CenterVertically, horizontalArrangement: Arrangement.spacedBy(8) },
      Column(M.weight(1), { verticalArrangement: Arrangement.spacedBy(4) }, mono(lit + "/" + N, 17, O.ink), slim(label, 14, SOFT), slim(short, 14, O.ink)),
      Column({ verticalArrangement: Arrangement.spacedBy(4) }, main(M.size(38), false), reset(M.size(38))), board(M.fillMaxHeight().aspectRatio(1).padding(0.5))));

    if (f === "wide") { const side = Math.min(H - 6, Math.round(W * 0.5)), left = W - side - 16;
      return shell(O, Row(M.weight(1).fillMaxWidth(),
        Column(M.weight(1).fillMaxHeight().padding({ start: 16, top: 14, bottom: 10 }), { verticalArrangement: Arrangement.spacedBy(6) }, head(M, H < 190 ? 24 : 30, left), H >= 190 ? cats(M.weight(1).fillMaxWidth()) : Spacer(M.weight(1)), keys(M.fillMaxWidth(), left)),
        board(M.fillMaxHeight().width(side).padding(8))), plank); }

    if (f === "tall") { const low = H < 340, shown = H >= 400;
      return shell(O, Column(M.weight(1).fillMaxWidth().padding({ horizontal: 12, top: 16, bottom: 12 }), { verticalArrangement: Arrangement.spacedBy(low ? 8 : 12) },
        low ? Column(M.padding({ start: 4 }), { verticalArrangement: Arrangement.spacedBy(4) }, Row({ verticalAlignment: Alignment.CenterVertically, horizontalArrangement: Arrangement.spacedBy(6) }, mono(lit + "/" + N, 20, O.ink), stars(M, 1.5)), slim(label + " · " + g.moves, 14, SOFT)) : head(M.padding({ start: 4 }), 30, W - 28),
        board(M.weight(1).fillMaxWidth(), true), shown ? cats(M.height(52).fillMaxWidth()) : null, keys(M.fillMaxWidth(), W - 24)), plank); }

    const room = W - 32;
    return shell(O, Row(M.fillMaxWidth().padding({ horizontal: 16, top: 14 }), { verticalAlignment: Alignment.Top, horizontalArrangement: Arrangement.spacedBy(8) },
        head(M.weight(1), H < 360 ? 28 : 34, room), H >= 360 ? Column({ horizontalAlignment: Alignment.End, verticalArrangement: Arrangement.spacedBy(6) }, slim("ESTRELAS " + (s.stars || 0), 14, SOFT), slim("VITÓRIAS " + (s.wins || 0), 14, SOFT)) : null),
      board(M.weight(1).fillMaxWidth().padding({ horizontal: 16, top: 8, bottom: 6 })),
      H >= 420 ? cats(M.fillMaxWidth().height(H >= 480 ? 72 : 52)) : null, keys(M.fillMaxWidth().padding({ horizontal: 16, bottom: 8 }), room), plank);
  },
};
