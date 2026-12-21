// ICONS. `Icon(name)` draws Claude's own line icons, in 1 color (`tint`), 24 dp unless `Modifier.size` says more, heavier with `bold: true`. No Material or SF names. The drawing is smaller than its square: give all of a widget 1 size, 20. A name with * also has a filled twin: starFilled.
// Actions: add minus x check checkDouble addCircle xCircle checkCircle* circle stop* (a box) play* pause* playCircle* stopCircle fastforward shuffle arrowClockwise (refresh) arrowCounterClockwise (reset) arrowBendUpLeft (undo) arrowsClockwise (swap) edit* trash copy share download upload search filter sort sliders settings link press dotsHorizontal
// Arrows: arrowUp arrowDown arrowLeft arrowRight arrowUpRight arrowDownRight arrowUpLeft arrowDownLeft arrowUpCircle arrowDownCircle arrowLeftCircle arrowRightCircle arrowOutSquare caretUp caretDown caretLeft caretRight caretUpDown
// State: warning warningCircle info help prohibit verified trust lock lockOpen eye eyeSlash notification notificationSlash cloudSlash (offline) star* heart flag bookmark* pin* thumbsUp* thumbsDown* smiley pro (a crown) goal lightning lightbulb
// Time, sky, place: clock timer alarm history calendar sun* sunHorizon sunset moon* moonStars cloud* temperature globe orbit location locationSlash mapPin signpost home organization bank
// Things: email chat* chats* phone user users id hand handWave handHeart book bookClosed library graduationCap note file folder* clipboard checklist listBullet grid box archive gift ticket key coffeeCup concierge (a dish) creditCard dollarSign percentSign token (a coin) chart chartLine activity usageGaugeHigh scale ruler camera image recording microphone* speaker voice computer laptop* mobilePhone paperPlane bullhorn palette* brush hammer wrench* broom beaker atom dna memory (a brain) bug owl ghost* binoculars quote code gitBranch. All names: `check.mjs --icons`.
// What they lack is in parts.js: `glyph` (drop flame leaf sparkle meal paw die trophy car plane bag note pill umbrella weight bike bed walk wave wind snow fish ball cake heart) and `skyGlyph` (partly cloudy, fog, rain, snow, storm). Else draw the thing, say it in a word, or leave it out: no icon of another meaning, no emoji in its place. A thin icon over 48 dp is no hero: draw it.

// 1. FUNCTIONS. Copy into widget.js only those that you use, as they are, with those that they call. x, y, w, h, d, r are dp from the top left. A part goes into scene(w, h, ...), one Canvas. Nodes go over it with pin(at(x, y, node)).
// SCENE PARTS. Copy the ones that you need, as they are. x, y, w, h, d, r are dp from the top left of the scene. A part is no node: all parts go into scene(w, h, ...), which is ONE Canvas, far ones first. Words and nodes go over it: Box(scene(...), pin(at(x, y, node))).
const M = Modifier;
const hero = (K, value, room, m = M, most = 34) => say(value, heroSize(value, room, most), FontWeight.Bold, K.ink, m, { maxLines: 2 });
const pair = (K, title, meta, size = 15, m = M, lines = 1) => Column(m, { verticalArrangement: Arrangement.spacedBy(size > 13 ? 6 : 4) }, say(title, size, FontWeight.SemiBold, K.ink, M, { maxLines: lines }), meta ? say(meta, size, FontWeight.Normal, K.soft) : null);
const well = (K, m, ...kids) => Column(m.background(K.box, RoundedCornerShape(16)).padding({ horizontal: 14, vertical: 12 }), ...kids);
const tile = (K, icon) => Box(M.size(36).background(K.box, RoundedCornerShape(12)), { contentAlignment: Alignment.Center }, Icon(icon, M.size(20), { tint: K.ink }));
const quiet = (K, text, onClick, size = 15, m = M, high = 32) => OutlinedButton(m.height(high), { onClick, shape: CircleShape, border: BorderStroke(1, K.line), colors: ButtonDefaults.outlinedButtonColors({ contentColor: K.ink }), contentPadding: PaddingValues({ horizontal: 12 }) }, say(text, size, FontWeight.Medium));
const tick = (done, ring, fill, mark, says) => Box((done ? M.size(22).background(fill, CircleShape) : M.size(22).border(2, ring, CircleShape)).semantics({ contentDescription: says }), { contentAlignment: Alignment.Center }, done ? Icon("check", M.size(14), { tint: mark, bold: true }) : null);   // in a toggleable row
const scene = (w, h, ...parts) => Canvas(M.size(w, h), d => paint(d, parts));
const box = (x, y, ...parts) => d => d.translate(x, y, () => paint(d, parts));   // parts with their own top left corner
const pin = (...nodes) => CompositionLocalProvider(LocalLayoutDirection.provides(LayoutDirection.Ltr), Box(M.fillMaxSize(), nodes));   // nodes that stand on the scene, in every language at the same place
const at = (x, y, ...nodes) => Box(M.absoluteOffset(x, y), nodes);
const dice = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;   // the same chance at each render
const fade = (color, alpha) => (typeof color === "string" ? Color(color) : color).copy({ alpha });
const draw = (steps, w, h, color, more) => d => d.drawPath({ path: Path(steps.map(([k, ...v]) => k + v.map((n, i) => Math.round(n * (i % 2 ? h : w) * 100) / 100).join(" ")).join("")), color, ...more });   // steps: ["M",x,y] ["L",x,y] ["Q",..4] ["C",..6] ["Z"], from 0 to 1 in w x h
const line = (width = 2, dash, cap = StrokeCap.Round) => ({ style: Stroke({ width, cap, ...(dash ? { pathEffect: PathEffect.dashPathEffect(dash) } : {}) }) });   // the last argument of draw, oval and rect: a line in place of a fill
// DATES AND COUNTS. Do not work out a date, a count of days, a streak or the moon anew: copy these, as they are. The first 5 (DAY, dayAt, FORMATS and formatOf, dayOf, partsOf) go with each of the others.
// A day is a whole number here: the count of calendar days since Jan 1 1970. Days add and subtract as numbers, with no hours, no zone and no change of the clocks between them. dayAt, dayOf, nextOccurrence and nextWeekday give such a day.
// now is ctx.now and zone is ctx.timeZone, each time. when: ms, seconds (as many APIs send them), a Date, a day, or a text of an API ("2026-11-30", "2026-11-30T18:00": the day as it stands there. With "Z" or "+01:00" at its end: that moment, in the zone).
const DAY = 86400000;
const dayAt = (year, month, day) => Date.UTC(year, month - 1, day) / DAY;                                           // month: 1 to 12. dayAt(2026, 11, 31) is Dec 1
const FORMATS = new Map(), formatOf = (locale, options) => { const key = locale + JSON.stringify(options); if (!FORMATS.has(key)) FORMATS.set(key, new Intl.DateTimeFormat(locale, options)); return FORMATS.get(key); };   // each format is made 1 time: to make one is slow
const dayOf = (when, zone) => {   // NaN when there is no date: null, "", a text that is no date. Guard it, and show a dash
  if (typeof when === "string" && /^\d{4}-\d{2}-\d{2}([T ][\d:.]+)?$/.test(when)) return dayAt(+when.slice(0, 4), +when.slice(5, 7), +when.slice(8, 10));
  if (typeof when === "number" && Math.abs(when) < 1e7) return when;   // a day already
  const date = new Date(typeof when === "number" && when >= 1e9 && when < 4e9 ? when * 1000 : when ?? NaN), p = {};   // 1e9 to 4e9 are the seconds of 2001 to 2096. As ms they would be 5 weeks of 1970
  if (isNaN(date)) return NaN;
  for (const { type, value } of formatOf("en-US", { timeZone: zone, year: "numeric", month: "numeric", day: "numeric" }).formatToParts(date)) p[type] = +value;
  return dayAt(p.year, p.month, p.day);
};
const partsOf = day => { const d = new Date(day * DAY); return { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, n: d.getUTCDate(), weekday: d.getUTCDay() }; };   // weekday: 0 is Sunday
const sayDay = (day, locale, options = { weekday: "short", month: "short", day: "numeric" }) => formatOf(locale, { ...options, timeZone: "UTC" }).format(new Date(day * DAY));   // the weekday and the date from 1 number: "Sat, Nov 14"
const daysUntil = (when, now, zone) => dayOf(when, zone) - dayOf(now, zone);                                        // calendar days: 0 is today, 1 is tomorrow, below 0 is past
const sayIn = n => (n === 0 ? "today" : n === 1 ? "tomorrow" : n === -1 ? "yesterday" : n > 0 ? "in " + n + " days" : -n + " days ago");
const count = (n, one, many = one + "s") => n + " " + (+n === 1 ? one : many);                                       // "1 day", "2 days", "0 days"
const nextOccurrence = (month, n, now, zone) => { const today = dayOf(now, zone), year = partsOf(today).year; for (let y = year; y <= year + 8; y++) { const day = dayAt(y, +month, +n); if (day >= today && partsOf(day).n === +n) return day; } return undefined; };   // a birthday, a holiday: today counts. Feb 29 waits for a leap year. Feb 30: undefined
const nextWeekday = (weekday, now, zone) => { const today = dayOf(now, zone); return today + (weekday - partsOf(today).weekday + 7) % 7; };   // today counts
const daysFrom = (first, n) => Array.from({ length: n }, (_, i) => first + i);                                      // a forecast: daysFrom(dayOf(now, zone), 5)
// For `timeline`: 1 picture ahead at the start of each of the next n days, by the phone's own clock and zone. No code runs by itself at midnight. With `refreshMinutes: 720` the list is made anew long before it ends, and each entry costs memory and time, so 3 are enough: timeline(ctx) { return midnights(ctx.now); }
const midnights = (now, n = 3) => Array.from({ length: n }, (_, i) => { const d = new Date(now); return { at: new Date(d.getFullYear(), d.getMonth(), d.getDate() + i + 1).getTime() + 1000, state: {} }; });
const weekOf = (day, firstWeekday = 0) => daysFrom(day - (partsOf(day).weekday - firstWeekday + 7) % 7, 7);         // the 7 days of the week that holds the day. firstWeekday: 0 Sunday, 1 Monday
const weekNumber = day => { const thursday = day - (partsOf(day).weekday + 6) % 7 + 3; return 1 + Math.floor((thursday - dayAt(partsOf(thursday).year, 1, 1)) / 7); };   // ISO 8601
const dayOfYear = day => day - dayAt(partsOf(day).year, 1, 1) + 1;
const daysInMonth = (year, month) => partsOf(dayAt(year, month + 1, 0)).n;
const monthGrid = (year, month, firstWeekday = 0) => { const first = weekOf(dayAt(year, month, 1), firstWeekday)[0], weeks = Math.ceil((dayAt(year, month + 1, 1) - first) / 7); return Array.from({ length: weeks }, (_, w) => daysFrom(first + w * 7, 7).map(day => ({ day, n: partsOf(day).n, inMonth: partsOf(day).month === (month + 11) % 12 + 1 }))); };   // rows of 7 cells. Leave a cell empty, or faint, when inMonth is false
const weekdayLabels = (locale, firstWeekday = 0, width = "narrow") => daysFrom(3 + firstWeekday, 7).map(day => sayDay(day, locale, { weekday: width }));   // the head of the grid, in the same order
// markOf(day): true (or 1, or a time) when the day is done, false when it has failed, undefined when it has no mark. Today with no mark is still open and does not end the streak. Today failed gives 0. The count stops at the first day that is not done, and after 10 years.
const streak = (markOf, today) => { if (markOf(today) === false) return 0; let n = 0; for (let day = markOf(today) ? today : today - 1; markOf(day) && n < 3660; day--) n++; return n; };
const bestStreak = (markOf, first, today) => { let best = 0, run = 0; for (let day = first; day <= today; day++) { run = markOf(day) ? run + 1 : 0; best = Math.max(best, run); } return best; };
const share = (part, whole) => (!(whole > 0) || !(part > 0) ? 0 : part >= whole ? 100 : Math.min(Math.max(Math.round(part / whole * 100), 1), 99));   // the % for the words, rounded. 100 only when all is done, 0 only when nothing is. The bar takes part / whole
const F35 = { 0: "75557", 1: "26227", 2: "71747", 3: "71717", 4: "55711", 5: "74717", 6: "74757", 7: "71111", 8: "75757", 9: "75717", ":": "02020", "-": "00700" };   // 3 x 5: 5 rows, each 3 bits
const pixels = (text, { on = 1, off = null, shadow = null, fine = shadow ? 2 : 1 } = {}) => { const cs = (String(text) || " ").split("").map(c => F35[c] || "00000"), e = shadow ? 1 : 0, own = Math.max(0, cs.length * 4 - 1) * fine, data = [];   // chunky pixel digits: 0-9, colon, dash, blank, as the data of ONE Dots with shape "square" and gap 0. shadow: a color, 1 cell down and right (then on is a color too). fine: cells to a pixel's side, 2 with a shadow, so that the shadow is half a pixel and the holes of 6 and 8 stay open. Returns { data, columns, rows }
  const lit = (r, i) => { const y = Math.floor(r / fine), x = Math.floor(i / fine); return r >= 0 && y < 5 && i >= 0 && i < own && x % 4 < 3 && (+cs[Math.floor(x / 4)][y] >> (2 - x % 4) & 1) === 1; };
  for (let r = 0; r < 5 * fine + e; r++) for (let i = 0; i < own + e; i++) data.push(lit(r, i) ? on : shadow && lit(r - 1, i - 1) ? shadow : off);
  return { data, columns: own + e, rows: 5 * fine + e }; };

// PARTS, in place of pin() and at(). Copy those that you use, as they are, with those that they call. A color is P(day, night), or 1 value if it is deep.
const P = ColorProvider;
const shell = (O, ...kids) => MaterialTheme({ colorScheme: { primary: O.key, onPrimary: O.onKey } }, Surface({ color: O.shell, contentColor: O.ink }, Column(M.fillMaxSize(), ...kids)));   // the root, with no padding. O: shell (the ground), ink (words on it), key and onKey (checkboxes and charts take them)
const band = (m, ...parts) => Canvas(m.clip(RectangleShape), { autoMirror: true }, d => paint(d, parts));   // parts in dp, cut by the band. m: fillMaxWidth().height(h), width(w).fillMaxHeight(), a weight, or matchParentSize()
const fit = (m, w, h, says, ...parts) => Canvas(m, { viewport: [w, h], contentDescription: says }, d => paint(d, parts));   // a drawing in its own units w x h, as large as the room of m allows. says: for TalkBack, or null
const form = (svg, color) => d => d.drawPath({ path: Path(svg), color });   // a PART, as rect and oval
const onKey = (says, icon, ink, word) => (typeof icon === "string" ? Icon(icon, M.size(20), { tint: ink, bold: true, contentDescription: says }) : Row({ verticalAlignment: Alignment.CenterVertically, horizontalArrangement: Arrangement.spacedBy(6) }, icon && Icon(icon[0], M.size(18), { tint: ink, bold: true, contentDescription: icon[1] }), word));   // what a key shows. icon: "add" (the icon alone, says is for TalkBack), ["add", "Add"] (icon and word, the second is for TalkBack) or null (the word)
// THE GAME.
const big = (text, most, color, m = M, fontFamily = FontFamily.Monospace) => Text(String(text), m, { color, fontFamily, fontWeight: FontWeight.Bold, letterSpacing: 0, maxLines: 1, autoSize: TextAutoSize.StepBased({ minFontSize: 18, maxFontSize: most }) });   // the hero
const mono = (text, size, color, m = M, more) => say(text, size, FontWeight.Black, color, m, { fontFamily: FontFamily.Monospace, ...more });   // wide: count 0.62 x the size for a letter
const slim = (text, size, color, m = M, more) => say(text, size, FontWeight.Bold, color, m, { fontFamily: FontFamily.Condensed, letterSpacing: 0.4, ...more });
const notch = (fill, rim, t = 3) => [Box(M.matchParentSize().padding({ horizontal: t }).background(rim)), Box(M.matchParentSize().padding({ vertical: t }).background(rim)), Box(M.matchParentSize().padding(t).background(fill))];   // a box with pixel corners, first in a Box
const win = (m, fill, rim, ...kids) => Box(m, notch(fill, rim), Column(M.fillMaxSize().padding({ horizontal: 11, vertical: 7 }), { verticalArrangement: Arrangement.Center }, ...kids));   // a window for rows or a chart, 14 from the edge. m: a weight or a height
const key8 = (says, icon, onClick, [fill, side, ink], m = M, enabled = true) => Box((enabled ? m : m.alpha(0.5)).height(42).clickable(onClick, { enabled }), { contentAlignment: Alignment.Center }, Box(M.matchParentSize().padding({ horizontal: 3, top: 6 }).background(side)), Box(M.matchParentSize().padding({ bottom: 4 }), notch(fill, fill)), Box(M.padding({ bottom: 4 }), onKey(says, icon, ink, mono(says, 15, ink))));   // a button. side: the color of its rim. m: its width or weight
// SPRITES. rows: texts of equal length, 1 letter a pixel, "." is clear. inks: { letter: color }. half true: the rows are the left half, and the right one mirrors it.
const sprite = (rows, inks, x = 0, y = 0, half = false, u = 1) => { const runs = {}, open = {}; (half ? rows.map(r => r + [...r].reverse().join("")) : rows).forEach((r, j) => { for (const m of r.matchAll(/([^.])\1*/g)) { const id = m.index + "," + m[0], b = open[id]; if (b?.[1] + b?.[3] === j) b[3]++; else (runs[m[1]] ??= []).push(open[id] = [m.index, j, m[0].length, 1]); } });
  return Object.entries(runs).map(([c, all]) => Array.from({ length: Math.ceil(all.length / 38) }, (_, i) => form(all.slice(i * 38, i * 38 + 38).map(([a, b, w, h]) => "M" + (x + a * u) + " " + (y + b * u) + "h" + (w + 0.04) * u + "v" + (h + 0.04) * u + "H" + (x + a * u) + "z").join(""), inks[c]))); };   // a PART. In stage() u is 1, in band() the dp of a pixel
const stage = (m, w, h, says, ...parts) => Box(m.clip(RectangleShape), { contentAlignment: Alignment.BottomCenter }, fit(M.aspectRatio(w / h).clip(RectangleShape), w, h, says, ...parts));   // w x h pixels, as large as the room of m allows, on its foot. says: for TalkBack, or null. Leave it out where its room is under 44 high
const number = (m, text, color, drop) => { if (!/^[0-9:-]{1,5}$/.test(text)) return big(text ?? "–", 40, color, m); const g = pixels(text, { on: 1 }), rows = Array.from({ length: 5 }, (_, r) => g.data.slice(r * g.columns, (r + 1) * g.columns).map(v => (v ? "a" : ".")).join("")); return Canvas(m.aspectRatio((g.columns + 0.3) / 5.3), { viewport: [g.columns + 0.3, 5.3], contentDescription: String(text) }, d => paint(d, [drop && sprite(rows, { a: drop }, 0.22, 0.22), sprite(rows, { a: color })])); };   // a whole number. m: its height. drop: the color of its square shadow, far from color
const tiles8 = (W, rows, inks, u = 4) => { const w = rows[0].length, n = Math.ceil(W / (w * u)); return band(M.fillMaxWidth().height(rows.length * u), sprite(rows.map(r => r.repeat(n)), inks, 0, 0, false, u)); };   // a strip along a whole edge. 2 to 6 rows of 6 to 16 letters. A far one (HILLS, TOWN) may stand right on it
const meter = (m, n, of, on, off, says) => Row(m.height(12).semantics({ contentDescription: says }), { horizontalArrangement: Arrangement.spacedBy(2) }, Array.from({ length: of }, (_, i) => Box(M.weight(1).fillMaxHeight().background(i < n ? on : off))));   // a bar of 5 to 16 blocks. says: its value, for TalkBack
const stacks = (m, values, high, colorOf, says) => { const most = Math.max(...values.filter(v => v > 0), 1e-9); return Canvas(m, { viewport: [values.length, high], contentScale: ContentScale.FillBounds, contentDescription: says }, d => paint(d, values.map((v, i) => v > 0 && form(Array.from({ length: Math.max(1, Math.round((v / most) * high)) }, (_, j) => "M" + (i + 0.1) + " " + (high - j - 0.9) + "h0.8v0.8h-0.8z").join(""), colorOf(i))))); };   // bars from 0: 1 column of up to `high` blocks (6 to 10) for each value. says: the values, for TalkBack
const sparks = (w, h, n, color, seed = 1) => form(Array.from({ length: Math.min(38, Math.round(n)) }, (_, i) => "M" + (i < 2 ? i * (w - 0.7) : Math.floor(((i + seed) * 0.618034) % 1 * w)) + " " + Math.floor(((i + seed) * 0.754878 + 0.3) % 1 * h) + "h0.7v0.7h-0.7z").join(""), color);   // stars, snow, rain in stage(), behind the sprites: 1 for about 25 pixels
const HEART = [".aa.", "abaa", "aaaa", ".aaa", "..aa", "...a"], COIN = [".aa", "aab", "aba", "aba", "aab", ".aa"], STAR = ["...a", "..aa", "aaaa", ".aaa", ".aaa", "aa.."], CLOUD = ["...aa", ".aaaa", "aaaaa"];   // all halves
const GRASS = ["a.aa.a..", "aaaaaaaa", "bbabbbab", "bbbbbbbb"], BRICKS = ["aaaaaaaa", "bbbabbbb", "aaaaaaaa", "bbbbbbba"], WAVES = [".aa.....", "aaaa..aa", "bbbbbbbb", "bbbbbbbb"], ROAD = ["aaaaaaaa", "aaaaaaaa", "bbbbaaaa", "aaaaaaaa", "aaaaaaaa"], HILLS = ["....aaaa........", "..aaaaaaaa...aa.", "aaaaaaaaaaaaaaaa"], TOWN = ["..aaa.......", "..aba..aaaa.", "aaaaa..abaa.", "abaaaaaaaaaa"];
// COLORS: ground, panel, ink, key, its side. Words on a bright key take the darkest of the set, else the lightest. SKY #6EC6FF #FFF8E7 #14233C #FF5A3C #A82A14. POCKET #C6DE8C #E4F2BC #1D3A1F #1D3A1F #5E8C4A. TELETEXT #000000 #0000B8 #FFFFFF #FFFF00 #8A8A00, with #00FFFF and #00FF00. CANDY #FF9EC4 #FFF0F6 #4A1030 #7A1FA2 #43105C. DUSK #FF9A4D #FFF1DC #3A1208 #3A1208 #8C3B12. MINT #0E5A4A #08382E #EFFFF6 #FFD23F #A8780A. ARCADE #101018 #23233A #FFFFFF #FFD400 #A87400, with #FF4B4B and #3DD6FF. TERMINAL #04160B #0B2E18 #C8FFD4 #39FF7A #138A3C. NIGHT #0B1E4A #071330 #FFF1C9 #FFCB3D #C2571A.

// EXAMPLE. "Pages read today, goal 30", then "more fun": an owl at dusk. Take its build, never the owl or its colors. State and dates are cut short.
const O = { shell: P("#FF9A4D", "#3A1A10"), ink: P("#3A1208", "#FFF1DC"), key: "#FFE08A", onKey: "#3A1208" }, PANEL = P("#FFF1DC", "#24100A"), DIM = P("#D9732E", "#6B3A22"), GOAL = 30, DAYS = [["MON", 32], ["TUE", 18], ["WED", 41]];
const OWL = up => ["aa.....", "aaa....", "aaaaaaa", "awwwwaa", up ? "awkkwaa" : "awwwwaa", up ? "awkkwao" : "akkkkao", "awwwwao", "baaaaaa", "bbacccc", "bbaccac", "bbacccc", ".baacac", "..aaccc", "...o.o."];
widget = {
  initialState: { n: 0 },
  actions: { add(ctx) { ctx.state.n += 5; }, undo(ctx) { ctx.state.n = Math.max(0, ctx.state.n - 5); } },
  render(ctx) {
    const W = ctx.width, H = ctx.height, n = ctx.state.n, k = Math.min(1, n / GOAL), rest = M.weight(1).fillMaxSize();
    const owl = (m, w) => stage(m, w, 17, null, sparks(w, 12, w / 3, DIM), sprite(OWL(n > 0), { a: P("#6B3410", "#B5651D"), b: P("#3A1208", "#7A3E12"), c: "#F2C891", w: "#FFFFFF", k: "#1B1B1B", o: "#FFCB3D" }, Math.floor(w / 2) - 7, 3, true));   // it wakes at the first page
    const head = (m, high) => Column(m, { verticalArrangement: Arrangement.spacedBy(6) }, slim("PAGES OF " + GOAL + (W < 340 ? "" : ", " + Math.max(0, GOAL - n) + " TO GO"), 14, O.ink), number(M.height(n > 99 ? high * 0.7 : high), n, O.ink, DIM), meter(M.fillMaxWidth(), Math.floor(k * 10), 10, O.ink, DIM, Math.round(k * 100) + "%"));
    const keys = m => Row(m, { horizontalArrangement: Arrangement.spacedBy(8) }, key8("+5", null, action("add"), [O.key, "#C2571A", O.onKey], M.weight(1)), key8("Undo", "arrowBendUpLeft", action("undo"), ["#8C3B12", "#3A1208", "#FFFFFF"], M.width(42), n > 0));
    const ground = Box(M.fillMaxWidth().background("#5A3212"), Column(tiles8(W, GRASS, { a: "#2FA84F", b: "#5A3212" }), keys(M.padding({ horizontal: 14, bottom: 12 }).widthIn({ max: 240 }))));   // the keys lie in it
    if (H < 160) return shell(O, Row(rest.padding({ horizontal: 16, top: 12 }), { verticalAlignment: Alignment.CenterVertically }, head(M.weight(1), 24), keys(M.width(110).padding({ start: 10 }))), tiles8(W, GRASS, { a: "#2FA84F", b: "#5A3212" }));
    if (H < 280) return shell(O, Row(rest.padding({ horizontal: 16, top: 14 }), head(M.weight(W < 250 ? 1.2 : 1), H < 190 ? 24 : W < 250 ? 30 : 40), W >= 170 && owl(rest.padding({ start: 8 }), W < 250 ? 14 : 17)), ground);
    const room = H - 180 - 124 * ctx.fontScale;
    return shell(O, head(M.padding({ horizontal: 14, top: 16 }), room >= 48 ? 44 : 28), win(room >= 48 ? M.padding({ horizontal: 14, top: 12 }).height((room > 150 ? 190 : 124) * ctx.fontScale) : rest.padding({ horizontal: 14, vertical: 8 }), PANEL, O.ink, Row(Column(M.weight(1).fillMaxHeight(), DAYS.map(([day, p]) => Row(M.weight(1), { verticalAlignment: Alignment.CenterVertically }, slim(day, 16, O.ink, M.weight(1)), mono(p, 15, O.ink)))), W >= 300 && stacks(rest.padding({ start: 24, vertical: 6 }), [...DAYS.map(d => d[1]), n], 8, i => (i < 3 ? DIM : O.ink), DAYS.map(d => d.join(" ")).join(", ") + ", today " + n))), room >= 48 && owl(rest.padding({ top: 8 }), 17), ground);
  },
};

// 2. THE EXAMPLE for your build, a whole widget that passed these checks. Take its logic and sizes, never its look. Its head holds more of the functions.
// EXAMPLE, level 5. Build: a creature or a toy with moods and a diary. The request: "Home Screen widget: make a tamagotchi kind of pet that gets hungry if i dont feed it, make it cute"
// Level 5, flat and calm: a mint creature of 5 forms stands on a low band at the foot of a deep green ground; its height, ears and eyes are its mood. Learn: the mood word is the hero under the label and the creature the 1 bold move, sized by the room it is given (a Canvas with a viewport); hunger comes from ctx.now, the timeline brings the next moods, the diary is whole rows with the newest in the accent.
// widget.json: "updates": [{"kind": "clock", "origin": "inferred", "every": 120}]
// look: {"level":5,"idea":"How my pet feels and when it eats","hero":"the mood word under the label and its 4 hearts, over a mint creature that stands on a low band","verdict":"Happy / Fine / Hungry / Sulking / Asleep","archetype":"picture","palette":"green: a deep green ground #0E6B4E (dark #0B3B2D), a low band in track #37846C (dark #345C51), a mint accent #A9F0D0","type":"Default, label 15, the mood Bold 34 or 28, rows and facts 15, buttons 15 SemiBold"}

const M = Modifier, P = ColorProvider, middle = Alignment.CenterVertically;
const K = { ground: P("#0E6B4E", "#0B3B2D"), ink: P("#FFFFFF", "#FFFFFF"), soft: P("#CFE1DC", "#B1C0BC"), accent: P("#A9F0D0", "#A9F0D0"), onAccent: P("#0B3B2D", "#0B3B2D"), track: P("#37846C", "#345C51") };
// SYSTEM. K: the colors. E = edge(ctx).
const edge = ctx => (ctx.width < 150 || ctx.height < 130 ? 16 : 20);
const say = (text, size, weight, color, m = M, more) => Text(String(text), m, { fontSize: size, fontWeight: weight, color, letterSpacing: 0, maxLines: 1, overflow: TextOverflow.Ellipsis, ...(more?.maxLines > 1 && size < 20 ? { lineHeight: size * 1.3 } : {}), ...more });
const label = (K, text, icon, m = M) => Row(m, { verticalAlignment: Alignment.CenterVertically, horizontalArrangement: Arrangement.spacedBy(6) }, icon ? Icon(icon, M.size(20), { tint: K.ink }) : null, say(text, 15, FontWeight.Normal, K.soft));
const heroSize = (value, room, most = 34) => [48, 34, 28].find(s => s <= most && [...String(value)].reduce((w, c) => w + (/[a-z .,:]/.test(c) ? 0.52 : c > '\u2E7F' ? 1 : 0.6), 0) * s <= room * 0.92) ?? 20;
const heroFit = room => Math.min(...["Sulking", "No more!", "Feed me!"].map(w => heroSize(w, room)));   // 1 size for every word that a size can show, with room to spare
const pill = (text, onClick, fill, ink, m = M, high = 40, icon, enabled = true) => Button(m.height(high), { onClick, enabled, shape: CircleShape, colors: ButtonDefaults.buttonColors({ containerColor: fill, contentColor: ink }), contentPadding: PaddingValues({ start: icon ? 12 : 14, end: icon ? 16 : 14 }) }, icon ? [Icon(icon, M.size(20), { bold: true }), Spacer(M.width(6))] : null, say(text, 15, FontWeight.SemiBold));
const disc = (icon, says, onClick, fill, ink, m = M, size = 40, enabled = true) => FilledIconButton(m.size(size), { onClick, enabled, colors: IconButtonDefaults.filledIconButtonColors({ containerColor: fill, contentColor: ink }) }, Icon(icon, M.size(20), { bold: true, contentDescription: says }));
const fits = (room, pitch, ctx) => Math.max(1, Math.floor(room / (pitch * Math.min(ctx.fontScale, 1.2)) + (ctx.fontScale > 1 ? 0.15 : 0)));   // how many rows show whole in about this room. pitch: 36 to 40 for 1 line, 48 to 52 for 2. These have room for large text
const paint = (d, parts) => parts.flat(20).forEach(part => part && part(d));
const oval = (x, y, w, h, color, more) => d => d.drawOval({ color, topLeft: Offset(x, y), size: Size(w, h), ...more });
const rect = (x, y, w, h, color, r = 0, more) => d => d.drawRoundRect({ color, topLeft: Offset(x, y), size: Size(w, h), cornerRadius: CornerRadius(Math.min(r, w / 2, h / 2)), ...more });   // r 99: a pill
// THE PET. 5 flat forms in an s x s square, feet on its floor: 2 ears, a body, 2 eyes. The mood is its height, its ears and its eyes.
const HEART_H = 3 * 3600000;   // 1 heart lasts 3 hours, 4 hearts half a day
const MOOD = { happy: [0.74, 1, 1.1], fine: [0.66, 1, 1], hungry: [0.6, 1, 1.5], sulk: [0.52, 0, 0.35], sleep: [0.46, 0, 0.18] };   // body height, ears up, eye height
const pet = (mood, hop, m, says) => { const [bh, up, eye] = MOOD[mood], b = 100 * bh, top = 100 - b - (hop ? 6 : 0), e = 11;   // in 100 x 100, fitted to the room that m gives
  return Canvas(m.aspectRatio(1).semantics({ contentDescription: says }), { viewport: [100, 100] }, d => paint(d, [up ? [oval(16, top - 20, 22, 36, K.accent), oval(62, top - 20, 22, 36, K.accent)] : [oval(4, top + 8, 34, 20, K.accent), oval(62, top + 8, 34, 20, K.accent)],
    rect(10, top, 80, b, K.accent, 40), [33, 67].map(p => oval(p - e / 2, top + b * 0.4 - e * eye / 2, e, e * eye, K.onAccent))])); };
const hourOf = ctx => Number(new Intl.DateTimeFormat("en-US", { timeZone: ctx.timeZone, hour: "numeric", hourCycle: "h23" }).format(new Date(ctx.now)));
const level = ctx => Math.max(0, Math.min(4, ctx.state.food - (ctx.now - (ctx.state.at || ctx.now)) / HEART_H));
const hatch = ctx => { const s = ctx.state; if (!s.born) { s.born = ctx.now; s.at = ctx.now; s.food = 1; s.log = [{ k: "meal", t: "First snack", at: ctx.now }, { k: "egg", t: "Hatched", at: ctx.now }, { k: "egg", t: "Egg came", at: ctx.now }]; } };
const note = (ctx, k, t, say) => { const s = ctx.state; if (k) s.log = [{ k, t, at: ctx.now }, ...s.log].slice(0, 12); s.say = say; s.sayAt = ctx.now; };

widget = {
  initialState: { born: 0, food: 1, at: 0, log: [], hop: 0, say: "", sayAt: 0, book: {} }, refreshMinutes: 360,   // book: which low sizes show the diary
  leftOut: { small: ["play"], tall: ["book"], large: ["book"] },   // small: feed alone; tall and large: the diary is always open
  async load(ctx) { hatch(ctx); },
  timeline(ctx) { const s = ctx.state, out = [], d = new Date(ctx.now), day = (n, h) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n, h).getTime() + 1000;
    for (let k = Math.ceil(level(ctx)) - 1; k >= 0; k--) out.push((s.at || ctx.now) + (s.food - k) * HEART_H + 1000);   // each lost heart
    out.push(s.sayAt + 61000, day(0, 7), day(0, 22), day(1, 0), day(1, 7));   // the word goes, morning, night, 1 day older
    return [...new Set(out)].filter(at => at > ctx.now).sort((a, b) => a - b).map(at => ({ at, state: { hop: 0 } })); },
  actions: {
    feed(ctx) { hatch(ctx); const c = level(ctx); ctx.state.book[ctx.size] = 0; if (c > 3) return note(ctx, null, "", ctx.state.say === "Full!" ? "No more!" : "Full!"); ctx.state.food = Math.min(4, c + 1); ctx.state.at = ctx.now; ctx.state.hop = 0; note(ctx, "meal", "Meal", "Yum!"); },
    play(ctx) { hatch(ctx); const c = level(ctx); ctx.state.book[ctx.size] = 0; if (c <= 0) return note(ctx, null, "", ctx.state.say === "Feed me!" ? "Food!" : "Feed me!"); ctx.state.food = Math.max(0, c - 0.25); ctx.state.at = ctx.now; ctx.state.hop = ctx.state.hop ? 0 : 1; note(ctx, "play", "Play", "Whee!"); },
    book(ctx) { hatch(ctx); ctx.state.book[ctx.size] = ctx.state.book[ctx.size] ? 0 : 1; },
  },
  render(ctx) { const W = ctx.width, H = ctx.height, f = ctx.size, s = ctx.state, E = edge(ctx), c = level(ctx), n = Math.ceil(c), hr = hourOf(ctx), night = hr >= 22 || hr < 7;
    const fresh = s.say && ctx.now - s.sayAt < 60000, mood = night && !fresh ? "sleep" : n >= 3 ? "happy" : n === 2 ? "fine" : n === 1 ? "hungry" : "sulk";
    const word = fresh ? s.say : { sleep: "Asleep", happy: "Happy", fine: "Fine", hungry: "Hungry", sulk: "Sulking" }[mood], age = Math.floor((ctx.now - (s.born || ctx.now)) / 86400000);
    const clock = (ms, long) => new Intl.DateTimeFormat(ctx.locale, { ...(long ? { weekday: "short" } : {}), hour: "numeric", minute: "2-digit", hour12: ctx.units.hours === 12, timeZone: ctx.timeZone }).format(new Date(ms));
    const last = s.log.find(e => e.k === "meal"), food = c <= 0 ? "Out of food" : "Food till " + clock((s.at || ctx.now) + s.food * HEART_H), wide = f === "wide";
    const hero = room => say(word, heroFit(room), FontWeight.Bold, K.ink);   // 1 size for every word of a size
    const hearts = (m = M) => Canvas(m.padding({ vertical: 4 }).width(56).height(8).semantics({ contentDescription: n + " of 4 hearts" }), { viewport: [56, 8] }, d => paint(d, [0, 1, 2, 3].map(i => rect(i * 15, 0, 11, 8, i < n ? K.accent : K.track, 99))));   // 4 hearts: 1 lasts 3 hours
    const head = () => Row({ verticalAlignment: middle, horizontalArrangement: Arrangement.spacedBy(10) }, label(K, "Pet"), hearts());   // the hearts beside the label
    const meta = t => say(t, 15, FontWeight.Normal, K.soft, M, { maxLines: 2 });
    const feed = m => pill("Feed", action("feed"), K.accent, K.onAccent, m, 44), round = name => disc(name === "play" ? "playFilled" : "book", name, action(name), K.track, K.ink, M, 44);
    // The pet stands on a low band that runs from edge to edge.
    const stage = (m, inset = 8, most) => Box(m.fillMaxWidth(), { contentAlignment: Alignment.BottomCenter }, Box(M.fillMaxWidth().height(f === "small" ? 12 : 20).background(K.track)), pet(mood, s.hop, (most ? M.size(most) : M.fillMaxHeight()).padding({ top: inset, bottom: f === "small" ? 6 : 12 }), "The pet, " + word));
    // The diary: whole rows of 1 size, the newest with the accent dot.
    const two = W < 250;   // narrow: the time under the name. The newest name is in the accent.
    const diary = (m, two = W < 250) => LazyColumn(m, items(s.log, e => row(e, s.log.indexOf(e), two)));
    const row = (e, i, two) => ( Row(M.fillMaxWidth().height(two ? (f === "small" ? 48 : 56) : 40), { verticalAlignment: middle },
      (two ? Column : Row)(M.weight(1), two ? { verticalArrangement: Arrangement.spacedBy(4) } : { verticalAlignment: middle }, say(e.t, 15, FontWeight.Medium, i ? K.ink : K.accent, two ? M : M.weight(1)), say(clock(e.at, !two), 15, FontWeight.Normal, K.soft))));
    const root = kids => Surface({ color: K.ground, contentColor: K.ink }, Column(M.fillMaxSize(), kids));
    const keys = (...more) => Row(M.fillMaxWidth().padding({ horizontal: E, bottom: E, top: 12 }), { horizontalArrangement: Arrangement.spacedBy(8), verticalAlignment: middle }, feed(M.weight(1)), round("play"), more);
    if (wide && H < 160) { const side = W < 320 ? 0 : H - 2 * E, mini = side ? null : pet(mood, s.hop, M.size(28), "The pet, " + word);   // narrow: a small pet beside the label
      return root([Row(M.fillMaxSize().padding({ horizontal: E }), { verticalAlignment: middle, horizontalArrangement: Arrangement.spacedBy(8) }, Column(M.weight(1), Row({ verticalAlignment: middle, horizontalArrangement: Arrangement.spacedBy(8) }, label(K, "Pet"), mini), hero(W - 2 * E - 126 - side), hearts()), side ? pet(mood, s.hop, M.size(side), "The pet, " + word) : null, feed(M), round("play"))]); }
    if (f === "small") { const open = s.book.small && s.log.length, hs = Math.min(28, heroSize(word, W - 2 * E)), tight = H - 116 - hs * 1.25 < 48, beside = tight;   // no room for the band: the pet stands beside the label, the word is 20
      return root([Row(M.fillMaxWidth().padding({ start: E, end: 12, top: 12 }), { verticalAlignment: middle }, label(K, "Pet", null, M.weight(1).padding({ top: E - 12 })), beside && !open ? pet(mood, s.hop, M.size(28).padding({ end: 8 }), "The pet, " + word) : null, disc("book", "book", action("book"), K.track, K.ink, M, 40)),
        open ? null : Row(M.fillMaxWidth().padding({ horizontal: E, top: 4 }), { verticalAlignment: Alignment.Bottom }, Column(M.weight(1), say(word, beside ? 20 : hs, FontWeight.Bold, K.ink), hearts())),
        open ? diary(M.weight(1).fillMaxWidth().padding({ horizontal: E }), true) : tight ? Spacer(M.weight(1)) : stage(M.weight(1), 4), Row(M.fillMaxWidth().padding({ horizontal: E, bottom: 12, top: open ? 4 : 8 }), pill("Feed", action("feed"), K.accent, K.onAccent, M.fillMaxWidth(), 40))]); }
    if (wide) { const open = s.book.wide && s.log.length, side = Math.round(W * 0.42);
      return root([Row(M.weight(1).fillMaxWidth(), Column(M.weight(1).fillMaxHeight().padding({ start: E, top: E }), head(), hero(W - side - 2 * E), meta(W < 320 ? food.replace("Food till ", "Till ") : food + " \u00B7 age " + age + " d"), Spacer(M.weight(1))),
        open ? diary(M.width(side).fillMaxHeight().padding({ end: E, top: E }), true) : stage(M.width(side).fillMaxHeight(), E, Math.min(side - 16, H - 76 - E - 32))), keys(round("book"))]); }
    // Tall and large: the head, the pet on its band, whole rows of the diary, the keys.
    const big = f === "large", facts = big && W >= 320, room = W - 2 * E - (facts ? 110 : 0), headH = E + (20 + heroFit(room) * 1.25 + 22) * ctx.fontScale;
    const k = Math.max(1, Math.min(s.log.length, fits(H - headH - (W < 170 ? 124 : 76) - 60, two ? 56 : 40, ctx))), shown = H - headH - (W < 170 ? 124 : 76) - k * (two ? 56 : 40) * ctx.fontScale >= 56;   // no room for the pet: the rows take it
    return root([Row(M.fillMaxWidth().padding({ horizontal: E, top: E }), { verticalAlignment: Alignment.Top }, Column(M.weight(1), head(), hero(room), meta(W < 180 ? food.replace("Food till ", "Till ") : food)),
        facts ? Column(M.width(110), { horizontalAlignment: Alignment.End, verticalArrangement: Arrangement.spacedBy(4) }, meta("Last meal"), say(last ? clock(last.at) : "None", 15, FontWeight.SemiBold, K.ink), meta("Age " + age + " d")) : null),
      shown ? stage(M.weight(1)) : null, shown ? null : Spacer(M.height(8)), diary((M.fillMaxWidth().height(k * (two ? 56 : 40) * ctx.fontScale)).padding({ horizontal: E })), shown ? null : Spacer(M.weight(1)), W < 170 ? Column(M.fillMaxWidth().padding({ horizontal: E, bottom: E, top: 8 }), { verticalArrangement: Arrangement.spacedBy(8) }, feed(M.fillMaxWidth()), pill("Play", action("play"), K.track, K.ink, M.fillMaxWidth(), 44)) : keys()]);
  },
};
