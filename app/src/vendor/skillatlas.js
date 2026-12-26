/* SkillAtlas: a radial prerequisite map and a fill-block progress screen with an optional review cycle.
   Plain JavaScript, no build step, no network. Each project passes its data in through an adapter (see README.md). */
(function (root) {
"use strict";

const DEFAULT_LEVELS = [{ name: "Not seen", at: 0 }, { name: "Read", at: 1 / 6 }, { name: "Familiar", at: 2 / 6 }, { name: "Sticking", at: 4 / 6 }, { name: "Memorised", at: 1 }];
const STATE_WORDS = { none: "Not started", learning: "Learning", done: "Done", assumed: "Assumed, not shown", shown: "Passed a marked task" };
const localDay = () => Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000) / 86400000);
const dayText = d => new Date(d * 86400000).toISOString().slice(0, 10);

/* The no-quiz review rule: read, click Reviewed, the block fills a step and comes back later. Replace it by giving the adapter your own progress() and no review. */
function spacedReview(opts) {
  const gaps = opts.gaps || [1, 2, 4, 8, 16, 32], cap = opts.cap || 20, steps = gaps.length;
  const store = () => opts.get(), today = opts.today || localDay;
  const record = id => store().rev?.[id];
  const count = id => record(id)?.c || 0;
  const isDue = id => !!record(id)?.c && today() >= record(id).due;
  const isLate = id => !!record(id)?.c && today() > record(id).due;
  function review(id) {
    const d = today(), old = record(id), s = store();
    if (old?.last === d) return false;
    const c = Math.min((old?.c || 0) + 1, steps), was = old && d >= old.due;
    (s.rev ||= {})[id] = { c, last: d, due: d + gaps[c - 1], h: [...(old?.h || []), d].slice(-40) };
    if (was) s.revDay = { d, n: (s.revDay?.d === d ? s.revDay.n : 0) + 1 };
    return true;
  }
  const snapshot = ids => ({ day: store().revDay && { ...store().revDay }, items: ids.map(id => [id, record(id)]) });
  function restore(snap) {
    const s = store();
    for (const [id, r] of snap.items) r ? (s.rev ||= {})[id] = r : delete s.rev?.[id];
    s.revDay = snap.day; opts.save();
  }
  const lateness = id => (today() - record(id).due) / gaps[count(id) - 1];
  const queue = ids => ids.filter(isDue).sort((p, q) => lateness(q) - lateness(p) || count(p) - count(q)).slice(0, Math.max(0, cap - (store().revDay?.d === today() ? store().revDay.n : 0)));
  return {
    steps, today, record, count, isDue, isLate, review, snapshot, restore, queue, save: () => opts.save(),
    saw: id => { (store().opened ||= {})[id] = 1; opts.save(); },
    progress: id => ({ fill: count(id) / steps, due: isDue(id), late: isLate(id), opened: !!store().opened?.[id], count: count(id), record: record(id) })
  };
}

/* ---------- shared helpers ---------- */
function prepare(a) {
  const ids = a.items.map(i => i.id), by = {}, kids = {};
  for (const it of a.items) { by[it.id] = it; kids[it.id] = []; }
  for (const it of a.items) { it.needs = (it.needs || []).filter(p => p !== it.id && by[p]); for (const p of it.needs) kids[p].push(it.id); }
  const areaBy = {}; for (const ar of a.areas) areaBy[ar.id] = ar;
  const groupBy = {}; for (const g of a.groups) groupBy[g.id] = g;
  const levels = a.levels || DEFAULT_LEVELS;
  const state = id => a.progress(id) || { fill: 0 };
  const fill = id => Math.min(1, Math.max(0, state(id).fill || 0));
  const level = id => { let n = 0; levels.forEach((l, k) => { if (fill(id) >= l.at - 1e-9) n = k; }); return n; };
  const done = a.done || (id => fill(id) >= .5);
  const pct = list => list.length ? list.reduce((s, id) => s + fill(id), 0) / list.length * 100 : 0;
  const pctText = v => v === 0 ? "0%" : v < 1 ? "<1%" : Math.floor(v + 1e-9) + "%";
  const ready = id => !done(id) && by[id].needs.every(done);
  const next = () => a.next ? a.next() : ids.filter(ready).sort((p, q) => by[p].stage - by[q].stage || (p < q ? -1 : 1))[0];
  const words = { item: "skills", area: "section", explain: n => `Progress is the average over ${n} skills.`, ...(a.words || {}) };
  return { a, ids, by, kids, areaBy, groupBy, levels, state, fill, level, done, pct, pctText, ready, next, words, stateWords: a.stateWords || STATE_WORDS };
}
const h = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; return n; };
const button = (parent, text, act, cls) => { const b = h("button", cls, text); b.type = "button"; b.onclick = act; parent.append(b); return b; };
const pref = (a, key, value) => { try { const k = (a.storageKey || "skillatlas") + "-" + key; if (value === undefined) return localStorage.getItem(k); localStorage.setItem(k, value); } catch (e) {} return null; };
function mount(opts, cls) {
  const host = opts.container || document.body, box = h("div", "sa " + cls + (opts.container ? " sa-inline" : ""));
  box.tabIndex = -1; host.append(box); return box;
}

/* ---------- the map ---------- */
function openMap(adapter, opts = {}) {
  const m = prepare(adapter), { a, ids, by, kids, areaBy, groupBy, levels, fill, done, ready } = m;
  const box = mount(opts, "sa-map"), panelTop = h("div", "sa-panel"), bar = h("div", "sa-bar"), key2 = h("div", "sa-key"), frame = h("div", "sa-frame");
  const c = h("canvas", "sa-canvas"), g = c.getContext("2d"), mini = h("canvas", "sa-mini"), card = h("div", "sa-card"), tip = h("div", "sa-tip"), help = h("div", "sa-help"), list = h("div", "sa-list"), sheet = h("div", "sa-sheet"), floats = h("div", "sa-floats"), say = h("div", "sa-only-reader");
  c.setAttribute("role", "img"); c.setAttribute("aria-label", "Map of all " + m.words.item + " and what each builds on. The skill list shows the same as text."); say.setAttribute("aria-live", "polite");

  // Layout: one wedge per area, one band per stage, tracks inside a band follow prerequisite order. Small sets get more room.
  const roomy = ids.length < 1200;
  const SUB = roomy ? 62 : 34, PAD = roomy ? 52 : 30, SPACE = roomy ? 54 : 24, CLEAR = roomy ? 90 : 520, EMPTY = 70, PADW = roomy ? 2 : 40, GAP = .012;
  const areas = a.areas.filter(ar => a.items.some(i => i.area === ar.id));
  const order = {}; areas.flatMap(ar => a.groups.filter(gr => gr.area === ar.id)).forEach((gr, n) => order[gr.id] = n);
  const perArea = {}; for (const it of a.items) perArea[it.area] = (perArea[it.area] || 0) + 1;
  const total = areas.reduce((s, ar) => s + perArea[ar.id] + PADW, 0), wedge = {};
  let at0 = -Math.PI / 2;
  for (const ar of areas) { const span = (2 * Math.PI - areas.length * GAP) * (perArea[ar.id] + PADW) / total; wedge[ar.id] = [at0, at0 + span]; at0 += span + GAP; }
  const P = {}, ang = {}, track = {}, depth = {}, bands = [];
  const deep = id => { if (id in depth) return depth[id]; depth[id] = 0; return depth[id] = by[id].needs.reduce((v, p) => by[p].stage === by[id].stage ? Math.max(v, deep(p) + 1) : v, 0); };
  const centreId = a.centre && by[a.centre] ? a.centre : null;
  if (centreId) P[centreId] = [0, 0];
  let inner = 0;
  a.stages.forEach((name, t) => {
    const todo = ids.filter(id => by[id].stage === t && id !== centreId).sort((p, q) => deep(p) - deep(q) || (p < q ? -1 : 1));
    if (!todo.length) { bands.push([t, inner, inner + EMPTY]); inner += EMPTY; return; }
    const first = Math.max(inner + PAD, bands.length ? 0 : CLEAR), filled = {}, rows = {};
    let last = 0;
    for (const id of todo) {
      const f = by[id].area, span = wedge[f][1] - wedge[f][0];
      let tr = by[id].needs.reduce((v, p) => by[p].stage === t && p in track ? Math.max(v, track[p] + 1) : v, 0);
      while ((filled[f + " " + tr] || 0) >= Math.max(1, Math.floor((first + tr * SUB) * span / SPACE))) tr++;
      filled[f + " " + tr] = (filled[f + " " + tr] || 0) + 1; track[id] = tr; ((rows[tr] ||= {})[f] ||= []).push(id); last = Math.max(last, tr);
    }
    for (let tr = 0; tr <= last; tr++) for (const [f, row] of Object.entries(rows[tr] || {})) {
      const [from, to] = wedge[f], r = first + tr * SUB, key = {};
      for (const id of row) { const known = by[id].needs.filter(p => p in ang).map(p => Math.min(to, Math.max(from, ang[p]))); key[id] = known.length ? known.reduce((s, v) => s + v, 0) / known.length : (from + to) / 2; }
      row.sort((p, q) => order[by[p].group] - order[by[q].group] || key[p] - key[q] || (p < q ? -1 : 1));
      row.forEach((id, n) => { ang[id] = from + (n + .5) / row.length * (to - from); P[id] = [r * Math.cos(ang[id]), r * Math.sin(ang[id])]; });
    }
    const outer = first + last * SUB + PAD; bands.push([t, inner, outer]); inner = outer;
  });
  const R = inner + 60;
  const groupAt = {}; for (const id of ids) { const s = groupAt[by[id].group] ||= [0, 0, 0]; s[0] += P[id][0]; s[1] += P[id][1]; s[2]++; }

  // Lines: drop a link that another chain already implies.
  const anc = {}, above = id => anc[id] || (anc[id] = new Set(), by[id].needs.forEach(p => { anc[id].add(p); above(p).forEach(q => anc[id].add(q)); }), anc[id]);
  const edges = []; for (const id of ids) for (const p of by[id].needs) if (!by[id].needs.some(q => q !== p && above(q).has(p))) edges.push([p, id]);

  const best = m.next();
  let w = 0, ht = 0, k, ox, oy, fitK, hot = null, sel = null, area = "", stage = "", queued = false, ghosts = [];
  let every = pref(a, "lines") !== "off", slices = pref(a, "slices") === "on";
  const css = () => { const s = getComputedStyle(box), v = (n, d) => s.getPropertyValue(n).trim() || d; return { bg: v("--sa-bg", "#141414"), ink: v("--sa-ink", "#f4f4f1"), soft: v("--sa-soft", "#9a9a9a"), line: v("--sa-line", "#333"), next: v("--sa-next", "#ffd27a"), trail: v("--sa-trail", "#8fd0ff"), font: v("--sa-font", "system-ui, sans-serif") }; };
  const colour = id => (areaBy[by[id].area] || {}).colour || "#ccc";
  const trail = id => { const s = new Set([id]), todo = [id]; while (todo.length) for (const p of by[todo.pop()].needs) if (!s.has(p)) { s.add(p); todo.push(p); } return s; };

  function draw() {
    queued = false; if (!box.isConnected) return;
    const th = css(), d = devicePixelRatio || 1, z = k / fitK, focus = sel || hot;
    g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, w, ht); g.translate(ox, oy); g.scale(k, k);
    if (slices) for (const ar of areas) { g.globalAlpha = .09; g.fillStyle = ar.colour; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, inner, wedge[ar.id][0], wedge[ar.id][1]); g.fill(); }
    g.globalAlpha = 1; g.lineWidth = 1 / k; g.strokeStyle = th.line;
    for (const [, , outer] of bands) { g.beginPath(); g.arc(0, 0, outer, 0, 7); g.stroke(); }
    for (const ar of areas) { const at = wedge[ar.id][0] - GAP / 2; g.beginPath(); g.moveTo(0, 0); g.lineTo(R * Math.cos(at), R * Math.sin(at)); g.stroke(); }
    const near1 = focus ? new Set([focus, ...by[focus].needs, ...kids[focus]]) : null, back = focus ? trail(focus) : null;
    const dim = id => near1 ? !near1.has(id) && !back.has(id) : area ? by[id].area !== area : stage !== "" ? by[id].stage !== +stage : false;
    const curve = (p, q) => { const [x1, y1] = P[p], [x2, y2] = P[q]; g.moveTo(x1, y1); g.quadraticCurveTo((x1 + x2) * .42, (y1 + y2) * .42, x2, y2); };
    const stroke = (set, alpha, style, width, dash) => { if (!set.length) return; g.globalAlpha = alpha; g.strokeStyle = style; g.lineWidth = width / k; g.setLineDash(dash ? [6 / k, 5 / k] : []); g.beginPath(); for (const [p, q] of set) curve(p, q); g.stroke(); g.setLineDash([]); };
    const isDone = {}; for (const id of ids) isDone[id] = done(id);
    const live = [], figure = [], begun = [], far = [];
    for (const e of edges) { const [p, q] = e; (isDone[p] && isDone[q] ? figure : isDone[p] ? live : fill(p) || fill(q) ? begun : far).push(e); }
    const share = id => by[id].needs.filter(p => isDone[p]).length / by[id].needs.length;
    live.sort((p, q) => share(q[1]) - share(p[1]));
    const fade = focus || area || stage !== "" ? .3 : 1, strong = z > 2 ? 60 : 30;
    if (every || z > 3) stroke(far, (roomy ? .25 : .1) * fade, th.soft, .6);
    stroke(begun.concat(live.slice(strong)), .2 * fade, th.soft, .7);
    stroke(figure, .35 * fade, th.ink, .9);
    stroke(live.slice(0, strong), .7 * fade, th.next, 1.3);
    if (area || (stage !== "" && !focus)) stroke(edges.filter(([p, q]) => !dim(p) && !dim(q)), .5, th.soft, .9);
    const head = (p, q, open) => {
      const [x1, y1] = P[p], [x2, y2] = P[q], at = Math.atan2(y2 - (y1 + y2) * .42, x2 - (x1 + x2) * .42), s = 9 / k, x = x2 - Math.cos(at) * 12 / k, y = y2 - Math.sin(at) * 12 / k;
      g.beginPath(); g.moveTo(x - s * Math.cos(at - .45), y - s * Math.sin(at - .45)); g.lineTo(x, y); g.lineTo(x - s * Math.cos(at + .45), y - s * Math.sin(at + .45));
      g.lineWidth = 1.5 / k; g.strokeStyle = g.fillStyle = th.ink; if (open) g.stroke(); else { g.closePath(); g.fill(); }
    };
    if (focus) {
      stroke(edges.filter(([p, q]) => back.has(p) && back.has(q) && q !== focus), .6, th.trail, 1.2);
      const into = by[focus].needs.map(p => [p, focus]), out = kids[focus].map(q => [focus, q]);
      stroke(into, 1, th.ink, 1.8); stroke(out, .9, th.ink, 1.5, true);
      g.globalAlpha = 1; into.forEach(([p, q]) => head(p, q, false)); out.forEach(([p, q]) => head(p, q, true));
    }
    const base = roomy ? 10 : 7, small = 1.3 / k;
    for (const id of ids) {
      const [x, y] = P[id], sx = x * k + ox, sy = y * k + oy; if (sx < -20 || sy < -20 || sx > w + 20 || sy > ht + 20) continue;
      const st = m.state(id), s = st.state || "none", f = fill(id), col = colour(id), big = id === focus || id === best, r = Math.max(big ? base * 1.8 : base, small * (big ? 3 : 1)), can = s === "none" && !f && ready(id);
      const disc = (rad, style) => { g.fillStyle = style; g.beginPath(); g.arc(x, y, rad, 0, 7); g.fill(); };
      const ring = (rad, style, width) => { g.strokeStyle = style; g.lineWidth = Math.max(width, .8 / k); g.beginPath(); g.arc(x, y, rad, 0, 7); g.stroke(); };
      g.globalAlpha = dim(id) ? .14 : s === "none" && !f && !can ? .7 : 1;
      if (f) { disc(r, th.bg); g.fillStyle = th.ink; g.beginPath(); const lift = Math.asin(1 - 2 * f); g.arc(x, y, r, lift, Math.PI - lift); g.fill(); ring(r, col, 1.5); if (s === "shown") ring(r + 4, col, 2); }
      else if (s === "learning") { ring(r, col, 2.5); disc(r * .4, col); }
      else if (s === "assumed") ring(r, th.ink, 2);
      else if (s === "done" || s === "shown") { disc(r, th.ink); if (s === "shown") ring(r + 4, col, 2); }
      else { disc(r, col); if (can && k * r > 2) ring(r + 3, th.ink, 1.5); }
      if (st.late) { g.setLineDash([3 / k, 3 / k]); ring(r + 5, th.next, 1.5); g.setLineDash([]); }
      if (id === best) { g.globalAlpha = 1; ring(r + 8, th.next, 2.5); }
    }
    // Ghost markers: where the chosen item returns in later stages.
    ghosts = [];
    if (sel && by[sel].alsoStages?.length) by[sel].alsoStages.forEach((t, n) => {
      const band = bands[t]; if (!band) return; const r = (band[1] + band[2]) / 2, gx = r * Math.cos(ang[sel] ?? 0), gy = r * Math.sin(ang[sel] ?? 0);
      g.globalAlpha = .9; g.strokeStyle = th.soft; g.lineWidth = 1 / k; g.setLineDash([2 / k, 4 / k]); g.beginPath(); g.moveTo(...P[sel]); g.lineTo(gx, gy); g.stroke(); g.setLineDash([]);
      g.fillStyle = th.bg; g.beginPath(); g.arc(gx, gy, 10 / k, 0, 7); g.fill(); g.stroke(); g.fillStyle = th.ink; g.font = `${11 / k}px ${th.font}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(String(n + 2), gx, gy);
      ghosts.push([gx, gy, t]);
    });
    // Words are drawn in screen pixels so they stay readable at every zoom.
    g.setTransform(d, 0, 0, d, 0, 0); g.textAlign = "center"; g.textBaseline = "middle"; g.lineWidth = 4; g.strokeStyle = th.bg;
    const taken = [];
    const label = (text, x, y, px, style, force, keep) => {
      let sx = x * k + ox; const sy = y * k + oy; if (sx < 0 || sy < 0 || sx > w || sy > ht) return;
      g.font = `${px}px ${th.font}`; const half = g.measureText(text).width / 2; if (keep) sx = Math.min(w - half - 4, Math.max(half + 4, sx)); const rect = [sx - half, sy - px / 2, sx + half, sy + px / 2];
      if (!force && taken.some(t => rect[0] < t[2] && rect[2] > t[0] && rect[1] < t[3] && rect[3] > t[1])) return;
      taken.push(rect); g.globalAlpha = 1; g.strokeStyle = th.bg; g.strokeText(text, sx, sy); g.fillStyle = style; g.fillText(text, sx, sy);
    };
    const cut = (s, n) => s.length > n ? s.slice(0, n - 1) + "…" : s;
    for (const id of [sel, hot, best]) if (id) label(cut(by[id].name, 44), P[id][0], P[id][1] + 20 / k, 14, th.ink, true);
    const here = best ? by[best].stage : -1;
    for (const [t, from, to] of bands) if ((to - from) * k > 14) { const text = a.stages[t] + (t === here ? " · you are here" : ""); label(text, 0, -to + 9 / k, 12, th.soft); label(text, 0, to - 9 / k, 12, th.soft); }
    for (const ar of areas) { const [from, to] = wedge[ar.id], at = (from + to) / 2; label(ar.name + " " + m.pctText(m.pct(ids.filter(id => by[id].area === ar.id))), (R + 30 / k) * Math.cos(at), (R + 30 / k) * Math.sin(at), w < 700 ? 11 : 14, ar.colour, false, true); }
    if (!roomy && z >= 2.5 && z < 9) for (const gr of a.groups) if (groupAt[gr.id]) { const s = groupAt[gr.id]; if (!area || gr.area === area) label(gr.name, s[0] / s[2], s[1] / s[2], 12, th.ink); }
    if (focus && near1.size <= 40) for (const id of near1) label(cut(by[id].name, 30), P[id][0], P[id][1] + 16 / k, 13, th.ink);
    if (z >= (roomy ? 3 : 7)) { const seen = ids.filter(id => { const [x, y] = P[id], sx = x * k + ox, sy = y * k + oy; return sx > 0 && sx < w && sy > 0 && sy < ht; }); if (seen.length <= 400) for (const id of seen) label(cut(by[id].name, 30), P[id][0], P[id][1] + 16 / k, 12, th.ink); }
    drawMini(th);
  }
  const dots = h("canvas"); dots.width = dots.height = 220;
  { const x = dots.getContext("2d"), dot = 1.8 * R / 105; x.translate(110, 110); x.scale(105 / R, 105 / R); for (const id of ids) { x.fillStyle = colour(id); x.fillRect(P[id][0] - dot / 2, P[id][1] - dot / 2, dot, dot); } }
  function drawMini(th) { mini.width = mini.height = 220; const x = mini.getContext("2d"); x.drawImage(dots, 0, 0); x.translate(110, 110); x.scale(105 / R, 105 / R); x.strokeStyle = th.ink; x.lineWidth = 2 * R / 105; x.strokeRect(-ox / k, -oy / k, w / k, ht / k); }
  const paint = () => { if (!queued) { queued = true; requestAnimationFrame(draw); } };
  const past = [];
  const remember = () => { past.push([k, ox, oy]); if (past.length > 20) past.shift(); };
  const limit = v => Math.min(6, Math.max(fitK * .5, v));
  const zoom = (by_, x, y) => { const to = limit(k * by_); ox = x - (x - ox) * to / k; oy = y - (y - oy) * to / k; k = to; paint(); };
  const centre = (x, y, at) => { k = limit(at); ox = w / 2 - x * k; oy = ht / 2 - y * k; paint(); };
  const fit = () => centre(0, 0, fitK);
  const needsText = id => by[id].needs.map(p => by[p].name).join(", ") || "nothing first";
  const describe = id => `${by[id].name}. ${a.stages[by[id].stage]}. ${m.levels[m.level(id)].name}${ready(id) ? ", ready to start" : ""}.`;

  function show() {
    a.onSelect?.(sel);
    card.replaceChildren(); card.style.display = sel && !a.onSelect ? "block" : "none"; if (!sel) return;
    const id = sel, it = by[id], line = (text, cls) => card.append(h("p", cls, text));
    line(it.name, "sa-title"); line([areaBy[it.area]?.name, groupBy[it.group]?.name, a.stages[it.stage]].filter(Boolean).join(" · "), "sa-soft");
    const s = m.state(id).state || "none"; line((s === "none" ? m.levels[m.level(id)].name : m.stateWords[s]) + (ready(id) ? ", ready to start" : ""));
    const jump = (title, set) => { if (!set.length) return line(title + ": nothing"); line(title + ":"); for (const p of set.slice(0, 12)) button(card, by[p].name, () => pick(p), "sa-small"); if (set.length > 12) line("and " + (set.length - 12) + " more"); };
    jump("Builds on (solid line)", it.needs); jump("Leads to (dashed line)", kids[id]);
    const row = h("div", "sa-row"); card.append(row);
    if (a.onOpen) button(row, a.openLabel || "Open skill", () => { close(); a.onOpen(id); });
    button(row, "Unselect", () => { sel = null; show(); paint(); });
  }
  const pick = id => { remember(); sel = id; show(); const side = w > 700 ? 340 : 0, low = w <= 700 ? ht * .4 : 0; k = limit(Math.max(k, fitK * (roomy ? 2.5 : 7))); ox = (w - side) / 2 - P[id][0] * k; oy = (ht - low) / 2 - P[id][1] * k; say.textContent = describe(id) + " Needs " + needsText(id) + "."; paint(); };

  // Toolbar (also the phone's Filters sheet)
  const menu = (first, all, items, act) => { const s = h("select"); s.setAttribute("aria-label", first); s.append(new Option(first + ": " + all, "")); for (const [v, n] of items) s.append(new Option(first + ": " + n, v)); s.onchange = () => act(s.value); bar.append(s); return s; };
  const areaMenu = menu("Sections", "everything", areas.map(ar => [ar.id, ar.name]), v => { remember(); area = v; stage = ""; stageMenu.value = ""; sel = null; show(); if (!v) return fit(); const at = (wedge[v][0] + wedge[v][1]) / 2; centre(R * .6 * Math.cos(at), R * .6 * Math.sin(at), fitK * 2.6); });
  const stageMenu = menu("Stages", "all stages", a.stages.map((n, t) => [t, n]), v => { remember(); stage = v; area = ""; areaMenu.value = ""; sel = null; show(); fit(); });
  const asked = () => help.style.display === "block";
  const explain = on => { help.style.display = on ? "block" : "none"; if (!on) pref(a, "help", "seen"); };
  button(bar, "?", () => explain(!asked())).setAttribute("aria-label", "How to read the map");
  const find = h("input", "sa-find"), found = h("div", "sa-found");
  find.type = "search"; find.placeholder = "Find a skill"; find.setAttribute("aria-label", "Find a skill on the map"); bar.append(find);
  const zoomIn = () => zoom(1.3, w / 2, ht / 2), zoomOut = () => zoom(1 / 1.3, w / 2, ht / 2), fitAll = () => { remember(); area = stage = ""; areaMenu.value = stageMenu.value = ""; fit(); }, where = () => best && pick(best), goBack = () => { const v = past.pop(); if (v) { [k, ox, oy] = v; paint(); } };
  for (const [parent, extra] of [[bar, "sa-desk"], [floats, ""]]) {
    button(parent, "+", zoomIn, extra).setAttribute("aria-label", "Zoom in"); button(parent, "−", zoomOut, extra).setAttribute("aria-label", "Zoom out");
    const fitB = button(parent, extra ? "Fit all" : "⤢", fitAll, extra), hereB = button(parent, extra ? "Where I am" : "◎", where, extra), backB = button(parent, extra ? "‹ Back" : "‹", goBack, extra);
    fitB.setAttribute("aria-label", "Fit all"); hereB.setAttribute("aria-label", "Where I am"); backB.setAttribute("aria-label", "Back");
  }
  const listOn = on => { list.style.display = on ? "block" : "none"; listed.setAttribute("aria-expanded", on); if (on) list.querySelector("summary")?.focus(); };
  const listed = button(bar, "Skill list", () => listOn(list.style.display !== "block")); listed.setAttribute("aria-expanded", "false");
  const toggle = (text, get, flip) => { const b = button(bar, text, () => { flip(); b.setAttribute("aria-pressed", get()); paint(); }); b.setAttribute("aria-pressed", get()); };
  toggle("◔ Slice colours", () => slices, () => { slices = !slices; pref(a, "slices", slices ? "on" : "off"); });
  toggle("⚡ All connections", () => every, () => { every = !every; pref(a, "lines", every ? "on" : "off"); });
  const closeB = button(bar, "Close map", () => close(), "sa-close");
  bar.append(found);
  const filters = button(sheet, "Filters", () => { const on = !box.classList.contains("sa-open"); box.classList.toggle("sa-open", on); filters.setAttribute("aria-expanded", on); setTimeout(size); });
  filters.setAttribute("aria-expanded", "false"); if (!opts.container || opts.onClose) button(sheet, "Close map", () => close());
  find.oninput = () => { found.replaceChildren(); const q = find.value.trim().toLowerCase(); if (q.length < 2) return; for (const id of ids.filter(i => by[i].name.toLowerCase().includes(q) || i.toLowerCase() === q).slice(0, 8)) button(found, by[id].name, () => { found.replaceChildren(); find.value = ""; box.classList.remove("sa-open"); size(); pick(id); }, "sa-small"); };
  for (const l of levels) { const item = h("span", "sa-keyitem"), dot = h("i", "sa-dot"); dot.style.setProperty("--f", l.at * 100 + "%"); item.append(dot, l.name); key2.append(item); }
  key2.append(h("b", "", "Overall " + m.pctText(m.pct(ids))));
  for (const ar of areas) {
    list.append(h("h3", "", ar.name));
    for (const gr of a.groups.filter(x => x.area === ar.id)) {
      const d = h("details"), sum = h("summary", "", gr.name); d.append(sum); list.append(d);
      d.ontoggle = () => { if (!d.open || d.children.length > 1) return; for (const id of ids) if (by[id].group === gr.id) { const b = button(d, by[id].name, () => { listOn(false); pick(id); }, "sa-wide"); b.setAttribute("aria-label", describe(id)); } };
    }
  }
  help.append(h("h3", "", "Your map"), h("p", "", a.helpText || "Rings are stages: each ring outward is later. Slices are sections, named around the edge. Lines join a skill to the skills that build on it."), h("p", "", "A dot fills as your progress grows. The ringed dot is your next step. Drag to move, scroll or pinch to zoom. Nothing is locked: pick any skill."));
  button(help, "Got it", () => explain(false));
  mini.setAttribute("aria-label", "Overview of the map; click to move there");
  mini.onclick = e => { const r = mini.getBoundingClientRect(), x = ((e.clientX - r.left) / r.width * 220 - 110) / (105 / R), y = ((e.clientY - r.top) / r.height * 220 - 110) / (105 / R); remember(); centre(x, y, Math.max(k, fitK * 2)); };

  const at2 = e => { const r = c.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  const near = (mx, my) => { let hit = null, v = (14 / k) ** 2; const px = (mx - ox) / k, py = (my - oy) / k; for (const id of ids) { const d = (P[id][0] - px) ** 2 + (P[id][1] - py) ** 2; if (d < v) { v = d; hit = id; } } return hit; };
  const hint = "Drag to move, scroll or pinch to zoom, pick a skill to see its links. Solid lines: what it builds on. Dashed: what it opens.";
  const point = id => { if (id === hot) return; hot = id; tip.textContent = id ? `${by[id].name} · ${m.levels[m.level(id)].name} · needs ${needsText(id)}` : hint; paint(); };
  const fingers = new Map(); let moved = 0, spread = 0;
  c.onpointerdown = e => { if (!fingers.size) moved = 0; else moved = 99; fingers.set(e.pointerId, [e.clientX, e.clientY]); spread = 0; c.setPointerCapture(e.pointerId); };
  c.onpointermove = e => {
    const was = fingers.get(e.pointerId); if (!was) return point(near(...at2(e)));
    fingers.set(e.pointerId, [e.clientX, e.clientY]);
    const dx = (e.clientX - was[0]) / fingers.size, dy = (e.clientY - was[1]) / fingers.size; ox += dx; oy += dy; moved += Math.abs(dx) + Math.abs(dy);
    if (fingers.size === 2) { const [p, q] = [...fingers.values()], now = Math.hypot(p[0] - q[0], p[1] - q[1]); if (spread) zoom(now / spread, ...at2({ clientX: (p[0] + q[0]) / 2, clientY: (p[1] + q[1]) / 2 })); spread = now; }
    paint();
  };
  c.onpointerup = e => {
    fingers.delete(e.pointerId); spread = 0; if (moved >= (e.pointerType === "touch" ? 8 : 6) || fingers.size) return;
    const [mx, my] = at2(e), gh = ghosts.find(([x, y]) => Math.hypot(x * k + ox - mx, y * k + oy - my) < 14);
    if (gh) { remember(); centre(gh[0], gh[1], k); return; }
    sel = near(mx, my); show(); if (sel) say.textContent = describe(sel); paint();
  };
  c.onpointercancel = e => { fingers.delete(e.pointerId); spread = 0; };
  c.ondblclick = e => { remember(); zoom(1.8, ...at2(e)); };
  c.addEventListener("wheel", e => { e.preventDefault(); zoom(Math.exp(-e.deltaY * .0015), ...at2(e)); }, { passive: false });
  const key = e => {
    if (opts.container && !box.contains(e.target)) return;
    if (e.key === "Escape") { if (asked()) explain(false); else if (list.style.display === "block") listOn(false); else if (sel) { sel = null; show(); paint(); } else if (!opts.container || opts.onClose) close(); return; }
    if (/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) return;
    if (e.key === "+" || e.key === "=") zoomIn(); else if (e.key === "-") zoomOut();
    else if (e.key.startsWith("Arrow")) {
      if (!sel) { if (best && e.target === box) { e.preventDefault(); pick(best); } return; }
      const set = e.key === "ArrowRight" || e.key === "ArrowUp" ? kids[sel] : by[sel].needs, to = set.filter(i => !done(i))[0] || set[0]; if (to) { e.preventDefault(); pick(to); }
    } else if (sel && e.key === "Enter" && e.target === box && a.onOpen) { const id = sel; close(); a.onOpen(id); }
  };
  const size = () => { if (!box.isConnected) return; const d = devicePixelRatio || 1, was = w; w = frame.clientWidth; ht = frame.clientHeight; c.width = w * d; c.height = ht * d; c.style.width = w + "px"; c.style.height = ht + "px"; fitK = Math.max(.001, Math.min(w, ht - 20) / (2 * R + R * .2)); if (!was) { k = fitK; ox = w / 2; oy = ht / 2; } paint(); };
  const watch = new ResizeObserver(size);
  function close() {
    try { sessionStorage.setItem((a.storageKey || "skillatlas") + "-view", JSON.stringify([k, ox - w / 2, oy - ht / 2])); } catch (e) {}
    watch.disconnect(); removeEventListener("keydown", key); box.remove(); opts.onClose?.();
  }
  if (opts.container) closeB.hidden = !opts.onClose;
  panelTop.append(bar, key2); frame.append(c, mini, tip, floats, card, list, help); box.append(sheet, panelTop, frame, say); tip.textContent = hint;
  addEventListener("keydown", key); size(); watch.observe(frame);
  try { const v = JSON.parse(sessionStorage.getItem((a.storageKey || "skillatlas") + "-view")); if (v) { k = limit(v[0]); ox = w / 2 + v[1]; oy = ht / 2 + v[2]; } } catch (e) {}
  if (!pref(a, "help")) explain(true);
  box.focus(); paint();
  const clear = () => { if (sel) { sel = null; show(); paint(); } };
  return { close, pick, clear, fit, refresh: paint, element: box, layout: { P, bands, wedge, track, edges, roomy } };
}

/* ---------- blocks and the review cycle ---------- */
function openBlocks(adapter, opts = {}) {
  const m = prepare(adapter), { a, ids, by, areaBy, groupBy, levels, fill, level } = m, review = a.review;
  const box = mount(opts, "sa-blocks"), view = { area: "", hidden: false, flat: false, undo: null };
  let tipbox = null;
  const noTip = () => { tipbox?.remove(); tipbox = null; };
  const areas = a.areas.filter(ar => a.items.some(i => i.area === ar.id)), inArea = f => ids.filter(id => by[id].area === f);
  const top = levels[levels.length - 1].name.toLowerCase();
  const swatch = f => { const s = h("i", "sa-block"); s.style.setProperty("--f", f * 100 + "%"); return s; };
  const close = () => { noTip(); removeEventListener("keydown", key); box.remove(); opts.onClose?.(); };
  const key = e => { if (e.key === "Escape") close(); };
  const again = more => { Object.assign(view, more); const y = box.scrollTop; screen(); box.scrollTop = y; };

  function screen() {
    noTip(); box.replaceChildren();
    const wrap = h("div", "sa-wrap"); box.append(wrap);
    const scope = view.area ? inArea(view.area) : ids;
    const head = h("div", "sa-row sa-end"); wrap.append(head);
    if (review) {
      const waiting = review.queue(ids), seen = scope.filter(id => review.count(id));
      button(head, waiting.length ? `Review: ${waiting.length} due` : "Nothing due", () => cycle(waiting)).disabled = !waiting.length;
      button(head, "Review what you have seen", () => cycle(seen)).disabled = !seen.length;
      if (view.undo) button(head, "Undo", () => { review.restore(view.undo); again({ undo: null }); });
    }
    if (!opts.container || opts.onClose) button(head, "Close", close);
    const over = h("div", "sa-row sa-over"); wrap.append(over);
    const whole = m.pct(ids), ring = h("div", "sa-ring"), hub = h("span"); ring.style.setProperty("--p", whole + "%"); ring.setAttribute("role", "img"); ring.setAttribute("aria-label", m.pctText(whole) + " overall"); hub.append(h("b", "", m.pctText(whole)), h("small", "", "overall")); ring.append(hub); over.append(ring);
    const legend = h("div", "sa-legend"); over.append(legend);
    const counts = levels.map(() => 0); for (const id of ids) counts[level(id)]++;
    for (let n = levels.length - 1; n >= 0; n--) { const line = h("span"); line.append(swatch(levels[n].at), " ", h("b", "", String(counts[n])), " " + levels[n].name.toLowerCase()); legend.append(line); }
    const rule = h("div", "sa-rule"); wrap.append(rule);
    button(rule, view.hidden ? "⌄ Show skills by section" : "⌃ Hide skills by section", () => again({ hidden: !view.hidden }), "sa-round").setAttribute("aria-expanded", !view.hidden);
    if (view.hidden) return;
    const chips = h("div", "sa-chips"); wrap.append(chips);
    const chip = (f, text) => button(chips, text, () => again({ area: f, undo: null })).setAttribute("aria-pressed", view.area === f);
    chip("", "Everything · " + m.pctText(whole));
    for (const ar of areas) chip(ar.id, ar.name + " · " + m.pctText(m.pct(inArea(ar.id))));
    const big = ids.length > 1200;
    wrap.append(h("p", "sa-soft", m.words.explain(scope.length) + (view.area || !big ? "" : " Open a section to see one block per skill.")));
    button(wrap, view.flat ? "Show skill breakdown" : "Hide skill breakdown", () => again({ flat: !view.flat }), "sa-round");
    if (view.flat) return;
    // A small course shows every block at once; a large one shows a bar per area until an area is opened.
    const sections = view.area ? a.groups.filter(g => g.area === view.area).map(g => ({ name: g.name, list: scope.filter(id => by[id].group === g.id), colour: areaBy[view.area].colour })).filter(x => x.list.length)
      : areas.map(ar => ({ name: ar.name, list: inArea(ar.id), colour: ar.colour, opens: ar.id }));
    for (const sec of sections) {
      const line = h("div", "sa-section"); wrap.append(line);
      if (sec.opens) button(line, sec.name, () => { view.area = sec.opens; view.undo = null; screen(); box.scrollTop = 0; }, "sa-link"); else line.append(h("b", "", sec.name));
      const waiting = sec.list.filter(id => m.state(id).due).length;
      line.append(h("span", "sa-soft", ` ${m.pctText(m.pct(sec.list))} · ${sec.list.filter(id => fill(id) >= 1).length} ${top} of ${sec.list.length}` + (waiting ? ` · ${waiting} due` : "")));
      if (sec.opens && big) { const bar2 = h("div", "sa-barline"), inner = h("i"); inner.style.width = m.pct(sec.list) + "%"; inner.style.background = sec.colour; bar2.append(inner); wrap.append(bar2); continue; }
      const grid = h("div", "sa-grid"); wrap.append(grid);
      for (const id of sec.list) {
        const st = m.state(id), cell = button(grid, "", () => { noTip(); if (review) cycle([id]); else if (a.onOpen) { close(); a.onOpen(id); } }, "sa-block" + (st.late ? " sa-late" : "") + (!fill(id) && st.opened ? " sa-opened" : "") + (st.state === "assumed" ? " sa-assumed" : ""));
        cell.style.setProperty("--f", Math.round(fill(id) * 100) + "%");
        const r = st.record, text = `${by[id].name}\n${levels[level(id)].name}, ${Math.round(fill(id) * 100)}%` + (r ? ` · last ${dayText(r.last)}, next ${dayText(r.due)}` : "") + (by[id].detail ? `\n${by[id].detail}` : "");
        cell.setAttribute("aria-label", text);
        const tip = () => { noTip(); const rect = cell.getBoundingClientRect(); tipbox = h("div", "sa sa-hover", text); document.body.append(tipbox); tipbox.style.left = Math.max(8, Math.min(rect.left, innerWidth - 310)) + "px"; tipbox.style.top = (rect.bottom + tipbox.offsetHeight + 10 > innerHeight ? rect.top - tipbox.offsetHeight - 6 : rect.bottom + 6) + "px"; };
        cell.onmouseenter = cell.onfocus = tip; cell.onmouseleave = cell.onblur = noTip;
      }
    }
    box.onscroll = noTip;
    if (!view.area || !review) return;
    const foot = h("div", "sa-row sa-foot"); wrap.append(foot);
    const fresh = scope.filter(id => !review.count(id));
    button(foot, "Mark all here as read", () => { if (!confirm(`Mark ${fresh.length} skills in ${areaBy[view.area].name} as read today? Undo is at the top.`)) return; const undo = review.snapshot(fresh); fresh.forEach(review.review); review.save(); again({ undo }); }, "sa-round").disabled = !fresh.length;
  }

  function cycle(list, n = 0) {
    if (n >= list.length) return screen();
    noTip();
    const id = list[n], it = by[id];
    review.saw(id);
    box.replaceChildren(); box.scrollTop = 0;
    const wrap = h("div", "sa-wrap"), head = h("div", "sa-row"), card = h("div", "sa-reading"); box.append(wrap); wrap.append(head, card);
    button(head, "Back to blocks", screen);
    head.append(h("span", "", `${n + 1} of ${list.length}`));
    if (view.undo) button(head, "Undo last", () => { review.restore(view.undo); view.undo = null; cycle(list, Math.max(0, n - 1)); });
    const sw = swatch(fill(id)), title = h("h2"); title.append(sw, " " + it.name); card.append(title);
    card.append(h("p", "sa-soft", [areaBy[it.area]?.name, groupBy[it.group]?.name, levels[level(id)].name].filter(Boolean).join(" · ")));
    const body = a.card?.(id); if (body) card.append(body); else if (it.detail) card.append(h("p", "", it.detail));
    const act = h("div", "sa-row"); card.append(act);
    const already = review.record(id)?.last === review.today();
    const ok = button(act, already ? "Already counted today" : "Reviewed", () => {
      view.undo = review.snapshot([id]); review.review(id); review.save();
      sw.style.setProperty("--f", Math.round(fill(id) * 100) + "%"); ok.disabled = true; ok.textContent = "Filled to " + review.count(id) + " of " + review.steps;
      setTimeout(() => box.isConnected && cycle(list, n + 1), 500);
    }, "sa-primary");
    ok.disabled = already;
    const skip = button(act, "Skip", () => cycle(list, n + 1));
    if (a.onOpen) button(act, "Open full page", () => { close(); a.onOpen(id); });
    (already ? skip : ok).focus();
  }
  addEventListener("keydown", key); screen(); box.focus();
  return { close, refresh: screen, review: cycle, element: box };
}

root.SkillAtlas = { openMap, openBlocks, spacedReview, levels: DEFAULT_LEVELS, dayText };
})(typeof window !== "undefined" ? window : globalThis);
