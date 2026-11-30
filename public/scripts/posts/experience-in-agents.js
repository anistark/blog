// Interactive figures for the "Experience in Agents" post.
//
//   <xp-loop>       the experience loop, with the evaluation gate and the
//                   forget step as switches you can turn off
//   <xp-feedback>   one learner, ten years, three kinds of feedback
//   <xp-checklist>  the three conditions under which know-how is enough
//
// Each element upgrades in place. <xp-loop> wraps the static loop diagram, so
// feed readers and visitors without JavaScript still get the picture; the
// other two only add to what the text already says. The models behind them
// are small toys, and the page says so.
//
// loopSVG() and the two models are exported so
// scripts/post-illustrations-experience-in-agents.mjs can render the static
// diagram from the same geometry, and so the models can be checked in Node.

const C = {
  text: '#eef1f6',
  text2: '#c5cad6',
  muted: '#7d8597',
  dim: '#5a6273',
  grid: '#232834',
  axis: '#3a4152',
  panel: '#171b23',
  panel2: '#1b1f28',
  amber: '#f5b544',
  warm: '#fff1d0',
  red: '#f2676b',
  green: '#5ad08a',
  cyan: '#5cc8e6',
};

const FONT = "'JetBrains Mono', 'Source Code Pro', ui-monospace, SFMono-Regular, Menlo, monospace";

const esc = (s) =>
  String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

function mulberry32(seed) {
  return function () {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* ------------------------------------------------------------------------ */
/* The loop: geometry                                                        */
/* ------------------------------------------------------------------------ */

// Wide layout follows the original sketch: the loop runs clockwise through
// the top two rows, and the offline half hangs underneath.
const LOOP_WIDE = {
  w: 1000,
  h: 640,
  fs: { title: 17, sub: 13.5, edge: 13.5 },
  nodes: {
    retrieve: { x: 40, y: 210, w: 270, h: 76, title: 'Retrieve', sub: 'similar, current lessons' },
    act: { x: 345, y: 210, w: 270, h: 76, title: 'Act', sub: 'attempt the task' },
    env: { x: 560, y: 76, w: 270, h: 70, title: 'Environment', sub: 'tests, rewards, users', dashed: true },
    evaluate: { x: 690, y: 210, w: 270, h: 76, title: 'Evaluate', sub: 'outside signal, not self', key: true },
    distill: { x: 690, y: 370, w: 270, h: 76, title: 'Distill', sub: 'lessons from both outcomes' },
    store: { x: 40, y: 370, w: 270, h: 76, title: 'Store', sub: 'itemized, dated, scored' },
    consolidate: { x: 40, y: 530, w: 270, h: 76, title: 'Consolidate and forget', sub: 'merge, decay, retire stale' },
    skills: { x: 690, y: 530, w: 270, h: 76, title: 'Skills, then weights', sub: 'slow, durable layers' },
  },
  edges: [
    { id: 'retrieve-act', pts: [[310, 248], [345, 248]] },
    { id: 'act-env', pts: [[480, 210], [480, 111], [560, 111]], label: 'action', lx: 494, ly: 168, anchor: 'start' },
    { id: 'env-evaluate', pts: [[830, 111], [905, 111], [905, 210]], label: 'outcome', lx: 891, ly: 168, anchor: 'end' },
    { id: 'evaluate-distill', pts: [[825, 286], [825, 370]], label: 'graded only', lx: 841, ly: 333, anchor: 'start' },
    { id: 'distill-store', pts: [[690, 408], [310, 408]], label: 'write: add, edit, downvote', lx: 500, ly: 396, anchor: 'middle' },
    { id: 'store-retrieve', pts: [[175, 370], [175, 286]], label: 'read per task', lx: 191, ly: 333, anchor: 'start' },
    { id: 'store-consolidate', pts: [[175, 446], [175, 530]], label: 'offline', lx: 191, ly: 493, anchor: 'start', both: true },
    { id: 'consolidate-skills', pts: [[310, 568], [690, 568]], label: 'promote what keeps helping', lx: 500, ly: 556, anchor: 'middle' },
  ],
};

// Narrow screens get one column, read top to bottom, with the way back to
// Retrieve running up the left edge.
const LOOP_TALL = (() => {
  const x = 96;
  const w = 340;
  const h = 62;
  const cx = x + w / 2;
  const ys = [30, 136, 242, 348, 454, 560, 682, 788];
  const [yR, yA, yE, yV, yD, yS, yC, yK] = ys;
  const mid = (y) => y + h / 2;
  const lab = (a, b) => (a + h + b) / 2 + 5;
  return {
    w: 520,
    h: 880,
    fs: { title: 19, sub: 15, edge: 15 },
    nodes: {
      retrieve: { x, y: yR, w, h, title: 'Retrieve', sub: 'similar, current lessons' },
      act: { x, y: yA, w, h, title: 'Act', sub: 'attempt the task' },
      env: { x, y: yE, w, h, title: 'Environment', sub: 'tests, rewards, users', dashed: true },
      evaluate: { x, y: yV, w, h, title: 'Evaluate', sub: 'outside signal, not self', key: true },
      distill: { x, y: yD, w, h, title: 'Distill', sub: 'lessons from both outcomes' },
      store: { x, y: yS, w, h, title: 'Store', sub: 'itemized, dated, scored' },
      consolidate: { x, y: yC, w, h, title: 'Consolidate and forget', sub: 'merge, decay, retire stale' },
      skills: { x, y: yK, w, h, title: 'Skills, then weights', sub: 'slow, durable layers' },
    },
    edges: [
      { id: 'retrieve-act', pts: [[cx, yR + h], [cx, yA]] },
      { id: 'act-env', pts: [[cx, yA + h], [cx, yE]], label: 'action', lx: cx + 16, ly: lab(yA, yE), anchor: 'start' },
      { id: 'env-evaluate', pts: [[cx, yE + h], [cx, yV]], label: 'outcome', lx: cx + 16, ly: lab(yE, yV), anchor: 'start' },
      { id: 'evaluate-distill', pts: [[cx, yV + h], [cx, yD]], label: 'graded only', lx: cx + 16, ly: lab(yV, yD), anchor: 'start' },
      { id: 'distill-store', pts: [[cx, yD + h], [cx, yS]], label: 'write: add, edit, downvote', lx: cx + 16, ly: lab(yD, yS), anchor: 'start' },
      { id: 'store-retrieve', pts: [[x, mid(yS)], [46, mid(yS)], [46, mid(yR)], [x, mid(yR)]], label: 'read per task', lx: 34, ly: (mid(yR) + mid(yS)) / 2, anchor: 'middle', rotate: true },
      { id: 'store-consolidate', pts: [[cx, yS + h], [cx, yC]], label: 'offline', lx: cx + 16, ly: lab(yS, yC), anchor: 'start', both: true },
      { id: 'consolidate-skills', pts: [[cx, yC + h], [cx, yK]], label: 'promote what keeps helping', lx: cx + 16, ly: lab(yC, yK), anchor: 'start' },
    ],
  };
})();

export const LOOP_LAYOUTS = { wide: LOOP_WIDE, tall: LOOP_TALL };

const NODE_SUB_OFF = {
  evaluate: 'off: the agent grades itself',
  consolidate: 'off: nothing merged or retired',
};
const EDGE_LABEL_OFF = { 'evaluate-distill': 'self-graded' };

// Builds the loop diagram as an SVG string. With `card`, it carries its own
// background and label so it can stand alone as an image.
// `top` crops empty space above the diagram when an HTML header sits there instead.
export function loopSVG(L, { card = false, label = '', id = 'xp', top = 0 } = {}) {
  const out = [];
  out.push(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 ${top} ${L.w} ${L.h - top}" font-family="${FONT.replace(/"/g, "'")}">`
  );
  if (card) {
    out.push(
      `<title>The experience loop. Retrieve similar, current lessons, then act: attempt the task. The action goes to the environment (tests, rewards, users), and its outcome comes back to Evaluate, which uses an outside signal, not the agent itself. Only graded episodes go on to Distill, which writes lessons from both outcomes into the Store (add, edit, downvote), where they are itemized, dated and scored, and read again per task. Offline, the store is consolidated: merged, decayed, stale lessons retired, and what keeps helping is promoted to skills, then weights, the slow, durable layers</title>`,
      `<style id="jbm-font"></style>`
    );
  }
  out.push(
    `<defs>`,
    `<marker id="${id}-arrow" viewBox="0 0 10 10" refX="8.6" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M1.6 1.4 L8.6 5 L1.6 8.6" fill="none" stroke="${C.dim}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></marker>`,
    `<filter id="${id}-glow" x="-30%" y="-60%" width="160%" height="220%"><feGaussianBlur stdDeviation="7"/></filter>`,
    `<filter id="${id}-dot" x="-150%" y="-150%" width="400%" height="400%"><feGaussianBlur stdDeviation="4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`
  );
  if (card) {
    out.push(
      `<linearGradient id="${id}-bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#12151c"/><stop offset="1" stop-color="#0a0c10"/></linearGradient>`,
      `<radialGradient id="${id}-sheen" cx="0.5" cy="0" r="0.85"><stop offset="0" stop-color="#ffffff" stop-opacity="0.06"/><stop offset="1" stop-color="#ffffff" stop-opacity="0"/></radialGradient>`
    );
  }
  out.push(`</defs>`);
  if (card) {
    out.push(
      `<rect width="${L.w}" height="${L.h}" rx="20" fill="url(#${id}-bg)"/>`,
      `<rect width="${L.w}" height="${L.h}" rx="20" fill="url(#${id}-sheen)"/>`,
      `<rect x="0.5" y="0.5" width="${L.w - 1}" height="${L.h - 1}" rx="19.5" fill="none" stroke="#ffffff" stroke-opacity="0.08"/>`
    );
  }
  if (label) {
    out.push(
      `<circle cx="52" cy="44" r="3.5" fill="${C.amber}"/>`,
      `<text x="66" y="48" font-size="12" letter-spacing="2.4" fill="${C.muted}">${esc(label)}</text>`
    );
  }

  for (const e of L.edges) {
    const d = 'M' + e.pts.map((p) => p.join(' ')).join(' L');
    const start = e.both ? ` marker-start="url(#${id}-arrow)"` : '';
    out.push(
      `<path class="xp-edge" data-edge="${e.id}" d="${d}" fill="none" stroke="${C.dim}" stroke-width="1.5" stroke-linejoin="round" marker-end="url(#${id}-arrow)"${start}/>`
    );
    if (e.label) {
      const rot = e.rotate ? ` transform="rotate(-90 ${e.lx} ${e.ly})"` : '';
      out.push(
        `<text class="xp-edge-label" data-edge-label="${e.id}" x="${e.lx}" y="${e.ly}" text-anchor="${e.anchor}" font-size="${L.fs.edge}" fill="${C.muted}"${rot}>${esc(e.label)}</text>`
      );
    }
  }

  for (const [key, n] of Object.entries(L.nodes)) {
    const cx = n.x + n.w / 2;
    const ty = n.y + n.h / 2 - L.fs.sub * 0.3;
    const sy = n.y + n.h / 2 + L.fs.sub * 1.3;
    out.push(`<g class="xp-node${n.key ? ' is-key' : ''}" data-node="${key}">`);
    if (n.key) {
      out.push(
        `<rect class="xp-node-glow" x="${n.x}" y="${n.y}" width="${n.w}" height="${n.h}" rx="12" fill="none" stroke="${C.amber}" stroke-width="3" opacity="0.55" filter="url(#${id}-glow)"/>`
      );
    }
    const fill = n.key ? `fill="${C.amber}" fill-opacity="0.08"` : n.dashed ? `fill="#ffffff" fill-opacity="0.015"` : `fill="${C.panel}"`;
    const stroke = n.key
      ? `stroke="${C.amber}" stroke-width="1.6"`
      : n.dashed
        ? `stroke="${C.dim}" stroke-width="1.4" stroke-dasharray="6 5"`
        : `stroke="${C.axis}" stroke-width="1.4"`;
    out.push(
      `<rect class="xp-node-box" x="${n.x}" y="${n.y}" width="${n.w}" height="${n.h}" rx="12" ${fill} ${stroke}/>`,
      `<text class="xp-node-title" x="${cx}" y="${ty}" text-anchor="middle" font-size="${L.fs.title}" font-weight="600" fill="${C.text}">${esc(n.title)}</text>`,
      `<text class="xp-node-sub" x="${cx}" y="${sy}" text-anchor="middle" font-size="${L.fs.sub}" fill="${C.text2}">${esc(n.sub)}</text>`,
      `</g>`
    );
  }

  out.push('</svg>');
  return out.join('\n');
}

/* ------------------------------------------------------------------------ */
/* The loop: model                                                           */
/* ------------------------------------------------------------------------ */

// Six kinds of task, four ways to attempt each, one of them right. A lesson
// is either "do approach a on kind k" or "avoid approach a on kind k", with a
// score that goes up when it helps and down when it doesn't. Every 60
// episodes the world changes: two kinds get a new right approach.
const KINDS = 6;
const WAYS = 4;
const SCORE_CAP = 5;

export class LoopSim {
  constructor(seed = 7) {
    this.seed = seed;
    this.reset();
  }

  reset() {
    this.rng = mulberry32(this.seed);
    this.ep = 0;
    this.world = 0;
    this.right = Array.from({ length: KINDS }, () => Math.floor(this.rng() * WAYS));
    this.store = [];
    this.nextId = 1;
    this.results = [];
    this.rates = [];
    this.promoted = 0;
  }

  changeWorld() {
    const kinds = [];
    while (kinds.length < 2) {
      const k = Math.floor(this.rng() * KINDS);
      if (!kinds.includes(k)) kinds.push(k);
    }
    for (const k of kinds) {
      let a = this.right[k];
      while (a === this.right[k]) a = Math.floor(this.rng() * WAYS);
      this.right[k] = a;
    }
    this.world += 1;
  }

  // Whether a lesson fits the world as it is now, and if not, whether the
  // agent still trusts it (a confident error) or has downvoted it and just
  // hasn't thrown it away (stale weight in the store).
  classify(l) {
    const right = this.right[l.kind];
    const fits = l.type === 'do' ? l.approach === right : l.approach !== right;
    if (fits) return l.promoted ? 'skill' : 'good';
    return l.score > 0 ? 'wrong' : 'stale';
  }

  add(type, kind, approach) {
    const lesson = { id: this.nextId++, type, kind, approach, score: 1, born: this.ep, used: this.ep, promoted: false };
    this.store.push(lesson);
    return lesson;
  }

  step({ gate = true, forget = true } = {}) {
    const rng = this.rng;
    this.ep += 1;
    let worldChanged = false;
    if (this.ep % 60 === 0) {
      this.changeWorld();
      worldChanged = true;
    }

    const kind = Math.floor(rng() * KINDS);

    // Retrieve. The bigger the store, the more often retrieval grabs the
    // wrong note: context gets noisier as it grows.
    const noise = Math.min(0.6, Math.max(0, (this.store.length - 18) / 70));
    const mine = this.store.filter((l) => l.kind === kind);
    const dos = mine.filter((l) => l.type === 'do');
    const avoid = new Set(mine.filter((l) => l.type === 'avoid' && l.score > 0).map((l) => l.approach));
    let used = null;
    if (dos.length) {
      if (rng() < noise) used = dos[Math.floor(rng() * dos.length)];
      else {
        const best = dos.reduce((a, b) => (b.score > a.score || (b.score === a.score && b.id > a.id) ? b : a));
        if (best.score > 0) used = best;
      }
    }
    let approach;
    if (used) approach = used.approach;
    else {
      let options = [...Array(WAYS).keys()].filter((a) => !avoid.has(a));
      if (!options.length) options = [...Array(WAYS).keys()];
      approach = options[Math.floor(rng() * options.length)];
      for (const l of mine) if (l.type === 'avoid') l.used = this.ep;
    }

    // Act, and let the environment answer. It is honest but a little noisy.
    let success = approach === this.right[kind];
    if (rng() < 0.05) success = !success;

    // Evaluate. Without the gate the agent grades its own work, and it
    // misses most of its failures.
    const graded = gate ? success : success ? rng() < 0.95 : rng() < 0.8;

    // Distill and write: edit the lesson that was used, add a new one when
    // nothing was used or the attempt failed.
    let wrote = null;
    let edited = null;
    if (used) {
      used.score = graded ? Math.min(SCORE_CAP, used.score + 1) : used.score - 2;
      used.used = this.ep;
      edited = used;
    }
    if (!graded) wrote = this.add('avoid', kind, approach);
    else if (!used) wrote = this.add('do', kind, approach);

    this.results.push(success ? 1 : 0);
    const last = this.results.slice(-20);
    this.rates.push(last.reduce((a, b) => a + b, 0) / last.length);

    return {
      ep: this.ep,
      kind,
      approach,
      used,
      success,
      graded,
      wrote,
      edited,
      worldChanged,
      consolidate: forget && this.ep % 10 === 0,
    };
  }

  // The offline pass: merge duplicates, decay what hasn't been used, retire
  // anything whose score has run out, promote what keeps helping.
  consolidate() {
    const byKey = new Map();
    const kept = [];
    for (const l of this.store) {
      const key = `${l.type}:${l.kind}:${l.approach}`;
      const twin = byKey.get(key);
      if (twin) {
        twin.score = Math.min(SCORE_CAP, Math.max(twin.score, l.score));
        twin.used = Math.max(twin.used, l.used);
        twin.promoted = twin.promoted || l.promoted;
        twin.born = Math.max(twin.born, l.born);
      } else {
        byKey.set(key, l);
        kept.push(l);
      }
    }
    let promotedNow = 0;
    this.store = kept.filter((l) => {
      // An "avoid" note is never tested, since the agent stops trying that
      // move, so it fades with age instead of with use.
      if (this.ep - l.used > 30 || (l.type === 'avoid' && this.ep - l.born > 20)) l.score -= 1;
      if (l.score <= 0) return false;
      if (l.type === 'do' && !l.promoted && l.score >= SCORE_CAP) {
        l.promoted = true;
        promotedNow += 1;
      }
      return true;
    });
    this.promoted += promotedNow;
    return promotedNow;
  }

  counts() {
    const n = { good: 0, skill: 0, wrong: 0, stale: 0 };
    for (const l of this.store) n[this.classify(l)] += 1;
    return n;
  }

  rate() {
    return this.rates.length ? this.rates[this.rates.length - 1] : 0;
  }
}

/* ------------------------------------------------------------------------ */
/* Time x feedback: model                                                    */
/* ------------------------------------------------------------------------ */

// One learner, eight kinds of case, ten years at sixty cases a year. It
// starts out right about six kinds and wrong about two, the way school
// leaves you, and the world quietly changes twice. Only the feedback differs
// between runs: every run sees the same cases in the same order.
export const FEEDBACK_MODES = ['honest', 'none', 'wicked'];

export function feedbackRuns() {
  const CUES = 8;
  const STEPS = 600;
  const REL = 0.85;
  const truth0 = [1, 0, 1, 1, 0, 0, 1, 0];
  const startsWrong = new Set([6, 7]);
  const flips = new Map([
    [200, 2],
    [400, 4],
  ]);

  const rng = mulberry32(20261128);
  const cases = Array.from({ length: STEPS }, () => ({ c: Math.floor(rng() * CUES), u: rng(), v: rng() }));

  const runs = {};
  for (const mode of FEEDBACK_MODES) {
    const truth = truth0.slice();
    const a = [];
    const b = [];
    truth.forEach((t, i) => {
      const believes = startsWrong.has(i) ? 1 - t : t;
      a[i] = believes ? 2.5 : 1;
      b[i] = believes ? 1 : 2.5;
    });
    const series = [];
    const measure = () => {
      let acc = 0;
      let conf = 0;
      for (let i = 0; i < CUES; i++) {
        const p = a[i] / (a[i] + b[i]);
        const pred = p >= 0.5 ? 1 : 0;
        acc += pred === truth[i] ? REL : 1 - REL;
        conf += Math.max(p, 1 - p);
      }
      return { acc: acc / CUES, conf: conf / CUES };
    };
    series.push(measure());
    for (let s = 1; s <= STEPS; s++) {
      if (flips.has(s)) truth[flips.get(s)] ^= 1;
      const { c, u, v } = cases[s - 1];
      const y = u < REL ? truth[c] : 1 - truth[c];
      const pred = a[c] >= b[c] ? 1 : 0;
      if (mode === 'honest') {
        // Every case comes back graded; old evidence fades so the world can change.
        a[c] *= 0.95;
        b[c] *= 0.95;
        if (y) a[c] += 1;
        else b[c] += 1;
      } else if (mode === 'none') {
        // Nothing comes back. Familiarity alone hardens the habit, slowly.
        if (pred) a[c] += 0.06;
        else b[c] += 0.06;
      } else {
        // The feedback mostly agrees with whatever was predicted.
        const seen = v < 0.9 ? pred : y;
        if (seen) a[c] += 1;
        else b[c] += 1;
      }
      series.push(measure());
    }
    // A short trailing average turns belief flips into ramps.
    const W = 30;
    runs[mode] = series.map((_, i) => {
      const win = series.slice(Math.max(0, i - W + 1), i + 1);
      return {
        acc: win.reduce((t, d) => t + d.acc, 0) / win.length,
        conf: win.reduce((t, d) => t + d.conf, 0) / win.length,
      };
    });
  }
  return { runs, steps: STEPS, years: 10, flips: [...flips.keys()] };
}

/* ------------------------------------------------------------------------ */
/* Browser side                                                              */
/* ------------------------------------------------------------------------ */

const STYLE = `
xp-loop,xp-feedback,xp-checklist{display:block}
.xp-fig{margin:2rem auto 0;max-width:100%}
.xp-card{position:relative;isolation:isolate;overflow:hidden;border-radius:16px;background:linear-gradient(180deg,#12151c,#0a0c10);border:1px solid rgba(255,255,255,.08);color:${C.text2};font-family:${FONT};font-size:14px;line-height:1.55;text-align:left}
.xp-card::before{content:"";position:absolute;inset:0;z-index:-1;pointer-events:none;background:radial-gradient(120% 70% at 50% 0,rgba(255,255,255,.06),transparent 70%)}
.xp-head{display:flex;align-items:center;gap:10px;padding:22px 26px 4px;font-size:12px;letter-spacing:.2em;text-transform:uppercase;color:${C.muted}}
.xp-head::before{content:"";flex:none;width:7px;height:7px;border-radius:50%;background:${C.amber}}
.xp-stage svg{display:block;width:100%;height:auto}
.xp-row{display:flex;flex-wrap:wrap;align-items:center;gap:10px 12px;padding:0 26px}
.xp-row + .xp-row{margin-top:12px}
.xp-btn,.xp-seg button,.xp-chip-btn{appearance:none;-webkit-appearance:none;margin:0;font:inherit;font-size:13px;line-height:1.2;cursor:pointer;border-radius:999px}
.xp-btn{color:${C.text};background:${C.panel2};border:1px solid ${C.axis};padding:7px 14px}
.xp-btn:hover{border-color:${C.dim}}
.xp-btn.is-primary{background:${C.amber};border-color:${C.amber};color:#12151c;min-width:84px}
.xp-seg{display:inline-flex;gap:2px;padding:3px;border:1px solid ${C.axis};border-radius:999px;background:${C.panel}}
.xp-seg button{color:${C.text2};background:transparent;border:0;padding:6px 12px}
.xp-seg button:hover{color:${C.text}}
.xp-seg button[aria-pressed="true"]{background:${C.amber};color:#12151c}
.xp-switch{position:relative;display:inline-flex;align-items:center;gap:10px;cursor:pointer;font-size:13px;color:${C.text};user-select:none}
.xp-switch input{position:absolute;opacity:0;width:1px;height:1px;margin:0}
.xp-track{position:relative;flex:none;width:36px;height:20px;border-radius:999px;background:#2a303c;border:1px solid ${C.axis};transition:background .2s,border-color .2s}
.xp-track::after{content:"";position:absolute;top:2px;left:2px;width:14px;height:14px;border-radius:50%;background:${C.muted};transition:transform .2s,background .2s}
.xp-switch input:checked + .xp-track{background:rgba(245,181,68,.22);border-color:${C.amber}}
.xp-switch input:checked + .xp-track::after{transform:translateX(16px);background:${C.amber}}
.xp-btn:focus-visible,.xp-seg button:focus-visible,.xp-chip-btn:focus-visible,.xp-switch input:focus-visible + .xp-track{outline:2px solid ${C.amber};outline-offset:2px}
.xp-note{margin:14px 26px 0;color:${C.text2};font-size:13.5px;min-height:3.1em}
.xp-foot{margin:10px 26px 22px;color:${C.dim};font-size:12px}
.xp-k{font-size:11px;letter-spacing:.14em;text-transform:uppercase;color:${C.muted}}

.xp-loop .xp-stage{padding:6px 10px 0}
.xp-node-box,.xp-node-title,.xp-node-sub,.xp-edge,.xp-edge-label{transition:opacity .25s,stroke .25s,fill .25s}
.xp-node.is-active .xp-node-box{stroke:${C.amber};fill:${C.amber};fill-opacity:.14}
.xp-node.is-off{opacity:.42}
.xp-node.is-off .xp-node-box{stroke:${C.dim};stroke-dasharray:5 5;fill:${C.panel};fill-opacity:1}
.xp-node.is-off .xp-node-glow{opacity:0}
.xp-node.is-off .xp-node-sub{fill:${C.red}}
.xp-node.is-flash .xp-node-box{stroke:${C.cyan};fill:${C.cyan};fill-opacity:.14;stroke-dasharray:none}
.xp-edge-label.is-off{fill:${C.red}}
.xp-stats{display:grid;grid-template-columns:minmax(150px,1fr) 2.4fr;gap:14px;margin:16px 26px 0}
.xp-panel{background:rgba(255,255,255,.025);border:1px solid rgba(255,255,255,.06);border-radius:12px;padding:12px 14px}
.xp-big{font-size:28px;line-height:1.1;color:${C.text};font-weight:600;margin-top:4px}
.xp-spark{display:block;width:100%;height:40px;margin-top:8px}
.xp-chips{display:flex;flex-wrap:wrap;gap:4px;margin-top:10px;min-height:26px;align-content:flex-start}
.xp-chips i{display:block;width:11px;height:11px;border-radius:3px}
.xp-chips .more{font-style:normal;width:auto;height:auto;font-size:11px;color:${C.muted};padding-left:4px;line-height:11px}
.xp-legend{display:flex;flex-wrap:wrap;gap:4px 14px;margin-top:10px;font-size:12px;color:${C.muted}}
.xp-legend span{display:inline-flex;align-items:center;gap:6px}
.xp-legend b{display:inline-block;width:9px;height:9px;border-radius:2px}
.xp-legend em{font-style:normal;color:${C.text}}
.xp-log{margin:12px 26px 0;font-size:12.5px;color:${C.muted};min-height:1.6em}
.xp-log strong{font-weight:400;color:${C.text}}
@media (max-width:600px){
  .xp-head,.xp-row{padding-left:18px;padding-right:18px}
  .xp-note,.xp-foot,.xp-log{margin-left:18px;margin-right:18px}
  .xp-stats{grid-template-columns:1fr;margin-left:18px;margin-right:18px}
  .xp-loop .xp-stage{padding:6px 4px 0}
}

.xp-fb .xp-stage{padding:4px 10px 0}
.xp-fb-read{display:flex;flex-wrap:wrap;gap:6px 22px;margin:12px 26px 0;font-size:13px}
.xp-fb-read span{display:inline-flex;align-items:center;gap:8px}
.xp-fb-read b{font-weight:600;color:${C.text}}
.xp-swatch{display:inline-block;width:16px;height:0;border-top:2px solid}
@media (max-width:600px){.xp-fb-read{margin-left:18px;margin-right:18px}}

.xp-ck-try{display:flex;flex-wrap:wrap;align-items:center;gap:8px;padding:6px 26px 0}
.xp-chip-btn{color:${C.text2};background:transparent;border:1px solid ${C.axis};padding:5px 11px;font-size:12.5px}
.xp-chip-btn:hover{color:${C.text};border-color:${C.dim}}
.xp-chip-btn[aria-pressed="true"]{color:${C.text};border-color:${C.amber};background:rgba(245,181,68,.1)}
.xp-ck-body{display:grid;grid-template-columns:1.1fr 1fr;gap:16px;padding:16px 26px 0}
.xp-ck-list{list-style:none;margin:0;padding:0;display:grid;gap:8px;align-content:start}
.xp-ck-list li{margin:0;padding:0}
.xp-ck-item{appearance:none;-webkit-appearance:none;display:flex;gap:12px;align-items:flex-start;width:100%;margin:0;padding:12px 14px;text-align:left;font:inherit;font-size:14px;line-height:1.45;color:${C.text};background:rgba(255,255,255,.025);border:1px solid rgba(255,255,255,.07);border-radius:12px;cursor:pointer;transition:border-color .2s,background .2s}
.xp-ck-item:hover{border-color:${C.axis}}
.xp-ck-item:focus-visible{outline:2px solid ${C.amber};outline-offset:2px}
.xp-box{flex:none;display:grid;place-items:center;width:22px;height:22px;margin-top:1px;border-radius:6px;border:1.5px solid ${C.dim};color:transparent;font-size:14px;line-height:1;transition:all .2s}
.xp-ck-item[aria-checked="true"] .xp-box{border-color:${C.green};background:rgba(90,208,138,.15);color:${C.green}}
.xp-ck-item[aria-checked="false"] .xp-box{border-color:${C.red};background:rgba(242,103,107,.1);color:${C.red}}
.xp-ck-item small{display:block;margin-top:3px;color:${C.muted};font-size:12px}
.xp-verdict{border-radius:12px;padding:16px 18px;border:1px solid;transition:border-color .25s,background .25s}
.xp-verdict.is-ok{border-color:rgba(90,208,138,.45);background:rgba(90,208,138,.06)}
.xp-verdict.is-xp{border-color:rgba(245,181,68,.55);background:rgba(245,181,68,.07)}
.xp-verdict h4{margin:4px 0 8px;font-size:17px;line-height:1.35;color:${C.text};font-weight:600}
.xp-verdict p{margin:0 0 10px;font-size:13.5px;color:${C.text2}}
.xp-verdict p:last-child{margin-bottom:0}
.xp-stat-line{display:flex;gap:18px;flex-wrap:wrap;margin-top:12px}
.xp-stat-line div{font-size:12px;color:${C.muted}}
.xp-stat-line strong{display:block;font-size:19px;font-weight:600;color:${C.text}}
@media (max-width:640px){
  .xp-ck-body{grid-template-columns:1fr;padding-left:18px;padding-right:18px}
  .xp-ck-try{padding-left:18px;padding-right:18px}
}
@media (prefers-reduced-motion:reduce){.xp-card *{transition:none !important}}
`;

let baseReady = false;
function ensureBase() {
  if (baseReady || typeof document === 'undefined') return;
  baseReady = true;
  const style = document.createElement('style');
  style.id = 'xp-style';
  style.textContent = STYLE;
  document.head.appendChild(style);
  if (!document.querySelector('link[data-xp-font]')) {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = 'https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;600&display=swap';
    link.dataset.xpFont = '';
    document.head.appendChild(link);
  }
}

const reducedMotion = () =>
  typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

function onVisible(el, cb, threshold = 0.3) {
  if (typeof IntersectionObserver === 'undefined') {
    cb(true);
    return () => {};
  }
  const io = new IntersectionObserver((entries) => entries.forEach((e) => cb(e.isIntersecting)), { threshold });
  io.observe(el);
  return () => io.disconnect();
}

function polyLength(pts) {
  let len = 0;
  for (let i = 1; i < pts.length; i++) len += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
  return len;
}

function pointAt(pts, t) {
  const total = polyLength(pts);
  let d = Math.max(0, Math.min(1, t)) * total;
  for (let i = 1; i < pts.length; i++) {
    const seg = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    if (d <= seg || i === pts.length - 1) {
      const f = seg ? d / seg : 0;
      return [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * f, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * f];
    }
    d -= seg;
  }
  return pts[pts.length - 1];
}

/* ---------- <xp-loop> ---------- */

// Lets Node import this file for the models and the static diagram.
const Base = typeof HTMLElement === 'undefined' ? class {} : HTMLElement;

const LOOP_NOTES = {
  'true,true':
    'Graded by the environment, pruned offline. A lesson that stops working gets downvoted and retired; one that keeps helping moves on toward skills.',
  'false,true':
    'No evaluation gate. The agent grades its own work, misses most of its failures, and files them as wins. Forgetting can only retire what gets downvoted, so the confident errors stay.',
  'true,false':
    'No forget step. Nothing is merged or retired, so stale and downvoted lessons pile up, and retrieval gets noisier as the store grows.',
  'false,false': 'Neither. The log grows, but experience does not.',
};

const CHIP = { good: C.amber, skill: C.warm, wrong: C.red, stale: C.dim };
const LETTERS = 'ABCD';

class XpLoop extends Base {
  connectedCallback() {
    if (this.ready) return;
    this.ready = true;
    ensureBase();

    const alt = this.querySelector('img')?.getAttribute('alt') || 'The experience loop';
    this.sim = new LoopSim(11);
    this.opts = { gate: true, forget: true };
    this.speed = 1;
    this.playing = false;
    this.userPaused = false;
    this.visible = false;
    this.phases = [];
    this.layoutName = '';
    this.reduced = reducedMotion();

    this.innerHTML = `
      <div class="xp-card xp-loop">
        <div class="xp-head">The experience loop</div>
        <div class="xp-stage" role="img" aria-label="${esc(alt)}"></div>
        <div class="xp-row" style="margin-top:6px">
          <button type="button" class="xp-btn is-primary" data-act="play">Play</button>
          <button type="button" class="xp-btn" data-act="reset">Reset</button>
          <div class="xp-seg" role="group" aria-label="Speed">
            <button type="button" data-speed="1" aria-pressed="true">1×</button>
            <button type="button" data-speed="10" aria-pressed="false">10×</button>
          </div>
          <button type="button" class="xp-btn" data-act="drift">Change the world</button>
        </div>
        <div class="xp-row">
          <label class="xp-switch"><input type="checkbox" data-opt="gate" checked><span class="xp-track"></span>Evaluation gate</label>
          <label class="xp-switch"><input type="checkbox" data-opt="forget" checked><span class="xp-track"></span>Forget step</label>
        </div>
        <div class="xp-stats">
          <div class="xp-panel">
            <div class="xp-k">Success rate</div>
            <div class="xp-big" data-v="rate">0%</div>
            <div style="font-size:12px;color:${C.muted}">last 20 episodes</div>
            <svg class="xp-spark" viewBox="0 0 200 40" preserveAspectRatio="none" aria-hidden="true">
              <line x1="0" y1="39.5" x2="200" y2="39.5" stroke="${C.grid}"/>
              <path data-v="spark" d="" fill="none" stroke="${C.amber}" stroke-width="1.6" vector-effect="non-scaling-stroke" stroke-linejoin="round"/>
            </svg>
          </div>
          <div class="xp-panel">
            <div class="xp-k">Store: <span data-v="count">0</span> lessons · episode <span data-v="ep">0</span></div>
            <div class="xp-chips" data-v="chips" aria-hidden="true"></div>
            <div class="xp-legend">
              <span><b style="background:${CHIP.good}"></b>right now <em data-v="good">0</em></span>
              <span><b style="background:${CHIP.skill}"></b>promoted <em data-v="skill">0</em></span>
              <span><b style="background:${CHIP.wrong}"></b>wrong, still trusted <em data-v="wrong">0</em></span>
              <span><b style="background:${CHIP.stale}"></b>downvoted, not retired <em data-v="stale">0</em></span>
            </div>
          </div>
        </div>
        <p class="xp-log" data-v="log">Press play to run episodes through the loop.</p>
        <p class="xp-note" data-v="note" aria-live="polite"></p>
        <p class="xp-foot">A toy model... Six kinds of task, four ways to try each, and a world that changes every 60 episodes or when you press the button.</p>
      </div>`;

    this.stage = this.querySelector('.xp-stage');
    this.v = {};
    this.querySelectorAll('[data-v]').forEach((el) => (this.v[el.dataset.v] = el));
    this.playBtn = this.querySelector('[data-act="play"]');

    this.addEventListener('click', (e) => {
      const btn = e.target.closest('button');
      if (!btn || !this.contains(btn)) return;
      if (btn.dataset.act === 'play') {
        this.userPaused = this.playing;
        this.setPlaying(!this.playing);
      } else if (btn.dataset.act === 'reset') this.reset();
      else if (btn.dataset.act === 'drift') {
        this.sim.changeWorld();
        this.flashEnv();
        this.renderStats();
        this.log('<strong>The world changed.</strong> Two kinds of task now want a different approach.');
      } else if (btn.dataset.speed) {
        this.speed = Number(btn.dataset.speed);
        this.querySelectorAll('[data-speed]').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
        this.phases = [];
        this.hideToken();
        this.clearActive();
      }
    });
    this.addEventListener('change', (e) => {
      const opt = e.target.dataset?.opt;
      if (!opt) return;
      this.opts[opt] = e.target.checked;
      this.applyOpts();
    });

    this.layout();
    this.applyOpts();
    this.renderStats();
    this.ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => this.layout()) : null;
    this.ro?.observe(this);
    this.unobserve = onVisible(this, (vis) => {
      this.visible = vis;
      if (vis && !this.playing && !this.userPaused && !this.reduced) this.setPlaying(true);
    });
    this.last = 0;
    this.raf = requestAnimationFrame((t) => this.tick(t));
  }

  disconnectedCallback() {
    cancelAnimationFrame(this.raf);
    this.ro?.disconnect();
    this.unobserve?.();
    this.ready = false;
  }

  layout() {
    const name = this.clientWidth && this.clientWidth < 600 ? 'tall' : 'wide';
    if (name === this.layoutName) return;
    this.layoutName = name;
    this.L = LOOP_LAYOUTS[name];
    this.stage.innerHTML = loopSVG(this.L, { id: 'xp-loop', top: name === 'wide' ? 58 : 14 });
    const svg = this.stage.querySelector('svg');
    svg.setAttribute('aria-hidden', 'true');
    svg.insertAdjacentHTML(
      'beforeend',
      `<g class="xp-token" style="display:none"><circle r="15" fill="${C.amber}" opacity="0.18"/><circle r="7" fill="${C.amber}" filter="url(#xp-loop-dot)"/></g>` +
        `<g class="xp-promo" style="display:none"><circle r="6" fill="${C.warm}" filter="url(#xp-loop-dot)"/></g>`
    );
    this.token = svg.querySelector('.xp-token');
    this.promo = svg.querySelector('.xp-promo');
    this.nodes = {};
    svg.querySelectorAll('[data-node]').forEach((g) => (this.nodes[g.dataset.node] = g));
    this.edges = Object.fromEntries(this.L.edges.map((e) => [e.id, e]));
    this.applyOpts();
    if (this.tokenColor) this.setToken(this.tokenColor);
  }

  applyOpts() {
    if (!this.nodes) return;
    const { gate, forget } = this.opts;
    const toggle = (key, on) => {
      const g = this.nodes[key];
      g.classList.toggle('is-off', !on);
      g.querySelector('.xp-node-sub').textContent = on ? this.L.nodes[key].sub : NODE_SUB_OFF[key];
    };
    toggle('evaluate', gate);
    toggle('consolidate', forget);
    const lab = this.stage.querySelector('[data-edge-label="evaluate-distill"]');
    lab.textContent = gate ? 'graded only' : EDGE_LABEL_OFF['evaluate-distill'];
    lab.classList.toggle('is-off', !gate);
    this.stage.querySelector('[data-edge="store-consolidate"]').style.opacity = forget ? '' : '0.35';
    this.stage.querySelector('[data-edge-label="store-consolidate"]').style.opacity = forget ? '' : '0.35';
    this.v.note.textContent = LOOP_NOTES[`${gate},${forget}`];
  }

  setPlaying(on) {
    this.playing = on;
    this.playBtn.textContent = on ? 'Pause' : 'Play';
    this.playBtn.setAttribute('aria-pressed', String(on));
    if (!on) this.clearActive();
  }

  reset() {
    this.sim.reset();
    this.phases = [];
    this.hideToken();
    this.clearActive();
    this.renderStats();
    this.log('Reset. An empty store, and the same world as before.');
  }

  clearActive() {
    if (!this.nodes) return;
    Object.values(this.nodes).forEach((g) => g.classList.remove('is-active'));
  }

  hideToken() {
    if (this.token) this.token.style.display = 'none';
    if (this.promo) this.promo.style.display = 'none';
  }

  setToken(color) {
    this.tokenColor = color;
    if (!this.token) return;
    this.token.querySelectorAll('circle').forEach((c) => c.setAttribute('fill', color));
  }

  flashEnv() {
    const g = this.nodes?.env;
    if (!g) return;
    g.classList.add('is-flash');
    g.querySelector('.xp-node-sub').textContent = 'the world changed';
    clearTimeout(this.flashTimer);
    this.flashTimer = setTimeout(() => {
      g.classList.remove('is-flash');
      g.querySelector('.xp-node-sub').textContent = this.L.nodes.env.sub;
    }, 1600);
  }

  log(html) {
    this.v.log.innerHTML = html;
  }

  describe(r) {
    const task = `task ${r.kind + 1}, approach ${LETTERS[r.approach]}`;
    const outcome = r.success ? 'worked' : 'failed';
    const grade = this.opts.gate
      ? `graded: ${r.graded ? 'worked' : 'failed'}`
      : r.graded === r.success
        ? `self-graded: ${r.graded ? 'worked' : 'failed'}`
        : `<strong>self-graded as ${r.graded ? 'a win' : 'a loss'}</strong>`;
    let wrote = 'nothing new written';
    if (r.wrote) {
      const cls = this.sim.classify(r.wrote);
      const what = r.wrote.type === 'do' ? 'a "do this" lesson' : 'an "avoid this" lesson';
      wrote = cls === 'wrong' ? `<strong>wrote a wrong lesson</strong>` : `wrote ${what}`;
    } else if (r.edited) wrote = r.graded ? 'upvoted the lesson it used' : 'downvoted the lesson it used';
    return `Episode ${r.ep} · ${task} · ${outcome} · ${grade} · ${wrote}`;
  }

  lessonColor(r) {
    if (r.wrote) return CHIP[this.sim.classify(r.wrote)];
    if (r.edited) return CHIP[this.sim.classify(r.edited)];
    return C.amber;
  }

  // Lays out one episode as a list of phases for the animation to walk.
  plan(r) {
    const P = [];
    if (r.worldChanged) P.push({ fn: () => this.flashEnv() });
    P.push({ fn: () => this.setToken(C.amber) });
    P.push({ node: 'retrieve', ms: 150 });
    P.push({ edge: 'retrieve-act' });
    P.push({ node: 'act', ms: 150 });
    P.push({ edge: 'act-env' });
    P.push({ node: 'env', ms: 180, fn: () => this.setToken(r.success ? C.green : C.red) });
    P.push({ edge: 'env-evaluate' });
    P.push({ node: 'evaluate', ms: this.opts.gate ? 200 : 320, fn: () => this.setToken(r.graded ? C.green : C.red) });
    P.push({ edge: 'evaluate-distill' });
    P.push({ node: 'distill', ms: 160, fn: () => this.setToken(this.lessonColor(r)) });
    P.push({ edge: 'distill-store' });
    P.push({
      node: 'store',
      ms: 260,
      fn: () => {
        this.renderStats();
        this.log(this.describe(r));
      },
    });
    if (r.consolidate) {
      P.push({ fn: () => this.setToken(C.text2) });
      P.push({ edge: 'store-consolidate' });
      P.push({
        node: 'consolidate',
        ms: 420,
        fn: () => {
          const n = this.sim.consolidate();
          this.renderStats();
          if (n) this.promoStart = true;
        },
      });
      P.push({ edge: 'store-consolidate', reverse: true });
      P.push({ node: 'store', ms: 160 });
    }
    P.push({ fn: () => this.setToken(C.amber) });
    P.push({ edge: 'store-retrieve' });
    return P;
  }

  tick(now) {
    this.raf = requestAnimationFrame((t) => this.tick(t));
    const dt = this.last ? Math.min(80, now - this.last) : 16;
    this.last = now;
    if (!this.playing || !this.visible) return;

    if (this.speed > 1 || this.reduced) {
      // No travelling dot: just run episodes on a clock.
      const perSec = this.speed > 1 ? 14 : 2.5;
      this.acc = (this.acc || 0) + dt;
      let ran = false;
      while (this.acc >= 1000 / perSec) {
        this.acc -= 1000 / perSec;
        const r = this.sim.step(this.opts);
        if (r.worldChanged) this.flashEnv();
        if (r.consolidate) this.sim.consolidate();
        this.lastR = r;
        ran = true;
      }
      if (ran) {
        this.renderStats();
        this.log(this.describe(this.lastR));
        if (this.reduced && this.speed === 1) this.pulseOnce();
      }
      return;
    }

    let budget = dt;
    while (budget > 0) {
      if (!this.cur) {
        if (!this.phases.length) this.phases = this.plan(this.sim.step(this.opts));
        this.cur = this.phases.shift();
        this.curT = 0;
        if (this.cur.fn) this.cur.fn();
        if (this.cur.node) this.nodes[this.cur.node].classList.add('is-active');
        if (this.cur.edge) {
          const e = this.edges[this.cur.edge];
          this.cur.pts = this.cur.reverse ? e.pts.slice().reverse() : e.pts;
          this.cur.ms = Math.max(160, polyLength(this.cur.pts) * (this.layoutName === 'tall' ? 1.9 : 1.6));
          this.token.style.display = '';
        }
        if (!this.cur.ms) {
          this.cur = null;
          continue;
        }
      }
      const step = Math.min(budget, this.cur.ms - this.curT);
      this.curT += step;
      budget -= step;
      if (this.cur.edge) {
        const p = this.curT / this.cur.ms;
        const eased = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
        const [x, y] = pointAt(this.cur.pts, eased);
        this.token.setAttribute('transform', `translate(${x} ${y})`);
      }
      if (this.curT >= this.cur.ms) {
        if (this.cur.node) this.nodes[this.cur.node].classList.remove('is-active');
        this.cur = null;
      }
    }

    // A promoted lesson drifts across to the skills box on its own.
    if (this.promoStart) {
      this.promoStart = false;
      this.promoT = 0;
      this.promo.style.display = '';
    }
    if (this.promoT !== undefined && this.promoT !== null) {
      this.promoT += dt;
      const pts = this.edges['consolidate-skills'].pts;
      const p = Math.min(1, this.promoT / 900);
      const [x, y] = pointAt(pts, p);
      this.promo.setAttribute('transform', `translate(${x} ${y})`);
      if (p >= 1) {
        this.promoT = null;
        this.promo.style.display = 'none';
        const g = this.nodes.skills;
        g.classList.add('is-active');
        setTimeout(() => g.classList.remove('is-active'), 400);
      }
    }
  }

  pulseOnce() {
    const g = this.nodes.store;
    g.classList.add('is-active');
    clearTimeout(this.pulseTimer);
    this.pulseTimer = setTimeout(() => g.classList.remove('is-active'), 200);
  }

  renderStats() {
    const s = this.sim;
    const n = s.counts();
    this.v.rate.textContent = `${Math.round(s.rate() * 100)}%`;
    this.v.count.textContent = s.store.length;
    this.v.ep.textContent = s.ep;
    for (const k of ['good', 'skill', 'wrong', 'stale']) this.v[k].textContent = n[k];
    const MAX = 72;
    const shown = s.store.slice(-MAX);
    this.v.chips.innerHTML =
      shown.map((l) => `<i style="background:${CHIP[s.classify(l)]}"></i>`).join('') +
      (s.store.length > MAX ? `<i class="more">+${s.store.length - MAX}</i>` : '');
    const rates = s.rates.slice(-160);
    if (rates.length > 1) {
      const dx = 200 / Math.max(1, 159);
      const off = 200 - (rates.length - 1) * dx;
      this.v.spark.setAttribute(
        'd',
        rates.map((r, i) => `${i ? 'L' : 'M'}${(off + i * dx).toFixed(1)} ${(38 - r * 36).toFixed(1)}`).join(' ')
      );
    } else this.v.spark.setAttribute('d', '');
  }
}

/* ---------- <xp-feedback> ---------- */

const FB_COPY = {
  honest: {
    label: 'Honest',
    phrase: 'honest feedback',
    note: 'Every case comes back graded, in a kind world. Accuracy climbs, dips when the world changes, and recovers. Confidence rises with it, not ahead of it.',
  },
  none: {
    label: 'None',
    phrase: 'no feedback',
    note: 'Ten years, and nothing ever comes back graded. Familiarity makes the old habits feel surer, while accuracy slides each time the world moves on. Like the doctors whose care drifted with years in practice.',
  },
  wicked: {
    label: 'Misleading',
    phrase: 'misleading feedback',
    note: 'The feedback agrees with whatever was predicted, the way the typhoid doctor’s patients kept proving him right. Confidence races ahead; accuracy never improves.',
  },
};

class XpFeedback extends Base {
  connectedCallback() {
    if (this.ready) return;
    this.ready = true;
    ensureBase();
    this.data = feedbackRuns();
    this.mode = 'honest';
    this.progress = 0;
    this.started = false;
    this.innerHTML = `
      <div class="xp-card xp-fb">
        <div class="xp-head">Time × feedback</div>
        <div class="xp-row" style="margin-top:10px">
          <span class="xp-k">Feedback</span>
          <div class="xp-seg" role="group" aria-label="Feedback">
            ${Object.entries(FB_COPY)
              .map(([k, v]) => `<button type="button" data-mode="${k}" aria-pressed="${k === this.mode}">${v.label}</button>`)
              .join('')}
          </div>
          <button type="button" class="xp-btn" data-act="replay">Replay</button>
        </div>
        <div class="xp-stage"></div>
        <div class="xp-fb-read" aria-live="polite">
          <span><i class="xp-swatch" style="border-color:${C.amber}"></i>accuracy <b data-v="acc"></b></span>
          <span><i class="xp-swatch" style="border-color:${C.text2};border-top-style:dashed"></i>confidence <b data-v="conf"></b></span>
          <span data-v="gapwrap"><i class="xp-swatch" style="border-top:8px solid rgba(242,103,107,.35);width:14px"></i>overconfidence <b data-v="gap"></b></span>
        </div>
        <p class="xp-note" data-v="note"></p>
        <p class="xp-foot">A toy model, not data... The same learner sees the same 600 cases over ten years, starts right about six kinds of case and wrong about two, and the world changes twice. Only the feedback differs.</p>
      </div>`;
    this.stage = this.querySelector('.xp-stage');
    this.v = {};
    this.querySelectorAll('[data-v]').forEach((el) => (this.v[el.dataset.v] = el));
    this.addEventListener('click', (e) => {
      const btn = e.target.closest('button');
      if (!btn) return;
      if (btn.dataset.mode) {
        this.mode = btn.dataset.mode;
        this.querySelectorAll('[data-mode]').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
        this.play();
      } else if (btn.dataset.act === 'replay') this.play();
    });
    this.layoutName = '';
    this.layout();
    this.ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => this.layout()) : null;
    this.ro?.observe(this);
    this.unobserve = onVisible(
      this,
      (vis) => {
        if (vis && !this.started) {
          this.started = true;
          this.play();
        }
      },
      0.4
    );
    if (!this.started) this.draw(0);
  }

  disconnectedCallback() {
    cancelAnimationFrame(this.raf);
    this.ro?.disconnect();
    this.unobserve?.();
    this.ready = false;
  }

  layout() {
    const name = this.clientWidth && this.clientWidth < 600 ? 'tall' : 'wide';
    if (name === this.layoutName) return;
    this.layoutName = name;
    this.G =
      name === 'wide'
        ? { w: 1000, h: 400, l: 86, r: 150, t: 36, b: 64, fs: 14, end: 15 }
        : { w: 560, h: 440, l: 74, r: 24, t: 34, b: 70, fs: 20, end: 20 };
    this.draw(this.started ? this.progress : 0);
  }

  play() {
    cancelAnimationFrame(this.raf);
    this.started = true;
    if (reducedMotion()) {
      this.draw(1);
      return;
    }
    const t0 = performance.now();
    const dur = 2600;
    const frame = (now) => {
      const p = Math.min(1, (now - t0) / dur);
      this.draw(1 - Math.pow(1 - p, 2));
      if (p < 1) this.raf = requestAnimationFrame(frame);
    };
    this.raf = requestAnimationFrame(frame);
  }

  draw(progress) {
    this.progress = progress;
    const G = this.G;
    const { runs, steps, years, flips } = this.data;
    const series = runs[this.mode];
    const n = Math.max(1, Math.round(progress * steps));
    const pw = G.w - G.l - G.r;
    const ph = G.h - G.t - G.b;
    const Y0 = 0.3;
    const X = (i) => G.l + (i / steps) * pw;
    const Y = (v) => G.t + (1 - (v - Y0) / (1 - Y0)) * ph;
    const pts = (key) => series.slice(0, n + 1).map((d, i) => [X(i), Y(d[key])]);
    const line = (p) => p.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join(' ');
    const acc = pts('acc');
    const conf = pts('conf');

    // Shade only where confidence runs ahead of accuracy.
    let gapPath = '';
    for (let i = 1; i < acc.length; i++) {
      const c0 = conf[i - 1][1];
      const c1 = conf[i][1];
      const a0 = acc[i - 1][1];
      const a1 = acc[i][1];
      if (c0 < a0 || c1 < a1) {
        gapPath += `M${acc[i - 1][0].toFixed(1)} ${Math.min(c0, a0).toFixed(1)} L${acc[i][0].toFixed(1)} ${Math.min(c1, a1).toFixed(1)} L${acc[i][0].toFixed(1)} ${a1.toFixed(1)} L${acc[i - 1][0].toFixed(1)} ${a0.toFixed(1)} Z `;
      }
    }

    const grid = [];
    for (const v of [0.4, 0.6, 0.8, 1]) {
      grid.push(
        `<line x1="${G.l}" y1="${Y(v)}" x2="${G.l + pw}" y2="${Y(v)}" stroke="${C.grid}"/>`,
        `<text x="${G.l - 12}" y="${Y(v) + 5}" text-anchor="end" font-size="${G.fs}" fill="${C.muted}">${Math.round(v * 100)}%</text>`
      );
    }
    const yearStep = this.layoutName === 'wide' ? 1 : 2;
    for (let yv = 0; yv <= years; yv += yearStep) {
      const x = G.l + (yv / years) * pw;
      grid.push(
        `<line x1="${x}" y1="${G.t + ph}" x2="${x}" y2="${G.t + ph + 6}" stroke="${C.axis}"/>`,
        `<text x="${x}" y="${G.t + ph + G.fs + 12}" text-anchor="middle" font-size="${G.fs}" fill="${C.muted}">${yv}</text>`
      );
    }
    grid.push(
      `<line x1="${G.l}" y1="${G.t + ph}" x2="${G.l + pw}" y2="${G.t + ph}" stroke="${C.axis}" stroke-width="1.5"/>`,
      `<text x="${G.l + pw}" y="${G.h - 10}" text-anchor="end" font-size="${G.fs}" fill="${C.text2}">years on the job</text>`
    );
    flips.forEach((f, i) => {
      const x = X(f);
      grid.push(`<line x1="${x}" y1="${G.t}" x2="${x}" y2="${G.t + ph}" stroke="${C.cyan}" stroke-opacity="0.35" stroke-dasharray="3 5"/>`);
      // Narrow charts only have room to name the first one.
      if (i === 0 || this.layoutName === 'wide') {
        grid.push(`<text x="${x + 6}" y="${G.t + 14}" font-size="${G.fs - 2}" fill="${C.cyan}" fill-opacity="0.8">world changes</text>`);
      }
    });

    const last = series[n];
    const ends = [];
    if (this.layoutName === 'wide') {
      let ya = Y(last.acc);
      let yc = Y(last.conf);
      if (Math.abs(ya - yc) < 22) {
        const mid = (ya + yc) / 2;
        const up = last.conf >= last.acc;
        yc = mid + (up ? -11 : 11);
        ya = mid + (up ? 11 : -11);
      }
      const xe = X(n) + 12;
      ends.push(
        `<text x="${xe}" y="${ya + 5}" font-size="${G.end}" fill="${C.amber}">accuracy ${Math.round(last.acc * 100)}%</text>`,
        `<text x="${xe}" y="${yc + 5}" font-size="${G.end}" fill="${C.text2}">confidence ${Math.round(last.conf * 100)}%</text>`
      );
    }

    this.stage.innerHTML = `
      <svg viewBox="0 0 ${G.w} ${G.h}" font-family="${FONT.replace(/"/g, "'")}" role="img" aria-label="Accuracy and confidence over ten years with ${esc(FB_COPY[this.mode].phrase)}: after ten years, accuracy ${Math.round(series[steps].acc * 100)}% and confidence ${Math.round(series[steps].conf * 100)}%">
        <defs><filter id="xp-fb-glow" x="-10%" y="-40%" width="120%" height="180%"><feGaussianBlur stdDeviation="4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
        ${grid.join('')}
        <path d="${gapPath}" fill="${C.red}" fill-opacity="0.22" stroke="none"/>
        <path d="${line(conf)}" fill="none" stroke="${C.text2}" stroke-width="2" stroke-dasharray="7 6" stroke-linejoin="round"/>
        <path d="${line(acc)}" fill="none" stroke="${C.amber}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round" filter="url(#xp-fb-glow)"/>
        <circle cx="${X(n)}" cy="${Y(last.acc)}" r="4.5" fill="${C.amber}"/>
        <circle cx="${X(n)}" cy="${Y(last.conf)}" r="3.5" fill="${C.text2}"/>
        ${ends.join('')}
      </svg>`;

    const gap = Math.round((last.conf - last.acc) * 100);
    this.v.acc.textContent = `${Math.round(last.acc * 100)}%`;
    this.v.conf.textContent = `${Math.round(last.conf * 100)}%`;
    this.v.gap.textContent = gap > 0 ? `${gap} points` : 'none';
    this.v.note.textContent = FB_COPY[this.mode].note;
  }
}

/* ---------- <xp-checklist> ---------- */

const CK_CONDS = [
  {
    text: 'The steps can be put into words',
    miss: 'Much of what the expert knows can’t be said. We know more than we can tell.',
  },
  {
    text: 'The situation varies little from case to case',
    miss: 'Every case is a little different, so a fixed list keeps not quite fitting.',
  },
  {
    text: 'Mistakes come from missing a step, not from misreading the situation',
    miss: 'The failures come from misreading, like the kitchen fire that was really in the basement. No step says “leave when it’s too quiet”.',
  },
];

const CK_PRESETS = [
  { label: 'Pre-op safety checks', v: [1, 1, 1] },
  { label: 'Reading a house fire', v: [0, 0, 0] },
  { label: 'Agent: filling in a web form', v: [1, 1, 1] },
  { label: 'Agent: fixing a flaky test', v: [1, 0, 0] },
];

class XpChecklist extends Base {
  connectedCallback() {
    if (this.ready) return;
    this.ready = true;
    ensureBase();
    this.v = [1, 1, 1];
    this.innerHTML = `
      <div class="xp-card xp-ck">
        <div class="xp-head">Is know-how enough?</div>
        <div class="xp-ck-try">
          <span class="xp-k" style="margin-right:4px">Try</span>
          ${CK_PRESETS.map((p, i) => `<button type="button" class="xp-chip-btn" data-preset="${i}" aria-pressed="false">${esc(p.label)}</button>`).join('')}
        </div>
        <div class="xp-ck-body">
          <ul class="xp-ck-list">
            ${CK_CONDS.map(
              (c, i) => `<li><button type="button" class="xp-ck-item" role="switch" data-i="${i}" aria-checked="true"><span class="xp-box" aria-hidden="true"></span><span>${esc(c.text)}</span></button></li>`
            ).join('')}
          </ul>
          <div class="xp-verdict" aria-live="polite"></div>
        </div>
        <p class="xp-foot" style="margin-top:16px">Tick what holds for the task you have in mind. All three, and writing it down carries almost all the value. Any one missing, and you need someone who has been there.</p>
      </div>`;
    this.verdict = this.querySelector('.xp-verdict');
    this.addEventListener('click', (e) => {
      const item = e.target.closest('.xp-ck-item');
      const preset = e.target.closest('[data-preset]');
      if (item) {
        const i = Number(item.dataset.i);
        this.v[i] = this.v[i] ? 0 : 1;
        this.querySelectorAll('[data-preset]').forEach((b) => b.setAttribute('aria-pressed', 'false'));
      } else if (preset) {
        this.v = CK_PRESETS[Number(preset.dataset.preset)].v.slice();
        this.querySelectorAll('[data-preset]').forEach((b) => b.setAttribute('aria-pressed', String(b === preset)));
      } else return;
      this.render();
    });
    this.render();
  }

  render() {
    this.querySelectorAll('.xp-ck-item').forEach((el, i) => {
      el.setAttribute('aria-checked', String(!!this.v[i]));
      el.querySelector('.xp-box').textContent = this.v[i] ? '✓' : '✕';
    });
    const misses = CK_CONDS.filter((_, i) => !this.v[i]);
    if (!misses.length) {
      this.verdict.className = 'xp-verdict is-ok';
      this.verdict.innerHTML = `
        <div class="xp-k" style="color:${C.green}">Know-how is enough</div>
        <h4>Write it down</h4>
        <p>A checklist, a recipe, an SOP, or for an agent a tool or a skill, carries almost all the value. Nobody needs to gain experience; the habits of careful people move into everyone.</p>
        <div class="xp-stat-line">
          <div><strong>1.5% → 0.8%</strong>in-hospital deaths</div>
          <div><strong>11% → 7%</strong>complications</div>
        </div>
        <p style="margin-top:8px;font-size:12px;color:${C.muted}">The WHO surgical safety checklist, eight hospitals</p>`;
    } else {
      this.verdict.className = 'xp-verdict is-xp';
      this.verdict.innerHTML = `
        <div class="xp-k" style="color:${C.amber}">Experience needed</div>
        <h4>You need someone who has been there</h4>
        ${misses.map((m) => `<p>${esc(m.miss)}</p>`).join('')}
        <p style="color:${C.muted};font-size:12.5px">A checklist still helps with the parts that can be written. The rest is judgment calibrated by outcomes.</p>`;
    }
  }
}

if (typeof customElements !== 'undefined') {
  if (!customElements.get('xp-loop')) customElements.define('xp-loop', XpLoop);
  if (!customElements.get('xp-feedback')) customElements.define('xp-feedback', XpFeedback);
  if (!customElements.get('xp-checklist')) customElements.define('xp-checklist', XpChecklist);
}
