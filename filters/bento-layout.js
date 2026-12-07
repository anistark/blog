// Lays out the home page's grid cards as a bento grid, row by row.
//
// Each breakpoint gets its own sequence of row shapes. At four columns a row
// is four single cards, or has a two-column card on the left, in the middle or
// on the right, or (at most once a page) is two two-column cards. The rules:
//   - two rows of singles never follow each other,
//   - the wide card moves: no two wide rows in a row put it in the same place,
//   - at most two wide rows in a row,
//   - about 40% of rows are all singles, so wide cards read as accents,
//   - each page's rows use up its cards exactly, so a page ends on a full row.
// Pages are planned in order, each one continuing from the last row of the
// page before, so the rules hold across the join when infinite scroll appends
// a page. The choices come from a PRNG seeded with each page's post URLs: they
// look random but are the same on every build.
//
// Usage: pagination.pages | bentoLayout(pagination.pageNumber, skip), where
// skip is how many posts page 1 shows above the grid. Returns, for each grid
// card on that page, its column-span classes and whether it is wide on large
// screens (the template gives those a longer excerpt).

// Row shapes per column count, as the span of each card in the row. Class
// names are written out in full so Tailwind's scanner finds them.
const BREAKPOINTS = [
  {
    cols: 2,
    span: { 1: 'md:col-span-1', 2: 'md:col-span-2' },
    rows: [[1, 1], [2]],
  },
  {
    cols: 3,
    span: { 1: 'lg:col-span-1', 2: 'lg:col-span-2' },
    rows: [[1, 1, 1], [2, 1], [1, 2]],
  },
  {
    cols: 4,
    span: { 1: '2xl:col-span-1', 2: '2xl:col-span-2' },
    rows: [[1, 1, 1, 1], [2, 1, 1], [1, 2, 1], [1, 1, 2], [2, 2]],
  },
];

const SINGLES_SHARE = 0.4;
const MAX_WIDE_RUN = 2;
const MAX_DOUBLES = 1;

const hash = (text) => {
  let h = 2166136261;
  for (const ch of String(text)) {
    h ^= ch.codePointAt(0);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h;
};

// mulberry32: a small seeded PRNG.
const prng = (seed) => () => {
  seed = (seed + 0x6d2b79f5) >>> 0;
  let t = seed;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

const isSingles = (row) => row.every((span) => span === 1);
const isDouble = (row) => row.filter((span) => span === 2).length > 1;
const key = (row) => row.join('');

// Rule sets, tried in order until one can fill the page: the full rules, then
// looser caps, then only the no-repeat rules, then anything that fills the
// rows exactly (a short last page may need that).
const RULE_TIERS = [
  { maxWideRun: MAX_WIDE_RUN, maxDoubles: MAX_DOUBLES, noRepeat: true },
  { maxWideRun: MAX_WIDE_RUN + 1, maxDoubles: MAX_DOUBLES + 1, noRepeat: true },
  { maxWideRun: Infinity, maxDoubles: Infinity, noRepeat: true },
  { maxWideRun: Infinity, maxDoubles: Infinity, noRepeat: false },
];

// Every sequence of rows that uses exactly n cards and follows `rules`,
// starting from `context` (where the page before left off).
const allPlans = (n, shapes, context, rules) => {
  // With only two shapes (two columns), forbidding a repeat would force a
  // strict wide/singles alternation that can't fill odd page sizes, so there
  // only singles rows are kept apart.
  const varied = shapes.length > 2;
  const plans = [];
  const walk = (remaining, rows, state) => {
    if (plans.length >= 20000) return;
    if (remaining === 0) {
      plans.push(rows);
      return;
    }
    for (const row of shapes) {
      if (row.length > remaining) continue;
      const singles = isSingles(row);
      if (rules.noRepeat) {
        if (state.prev && singles && isSingles(state.prev)) continue;
        if (varied && !singles && state.lastWide && key(row) === key(state.lastWide)) continue;
      }
      if (!singles && state.wideRun >= rules.maxWideRun) continue;
      if (isDouble(row) && state.doubles >= rules.maxDoubles) continue;
      walk(remaining - row.length, [...rows, row], {
        prev: row,
        lastWide: singles ? state.lastWide : row,
        wideRun: singles ? 0 : state.wideRun + 1,
        doubles: state.doubles + (isDouble(row) ? 1 : 0),
      });
    }
  };
  walk(n, [], { ...context, doubles: 0 });
  return plans;
};

// Picks a plan at random from the best ones: share of singles rows closest to
// SINGLES_SHARE first, then the most different wide shapes, so the wide card
// turns up on the left, in the middle and on the right.
const planPage = (n, shapes, context, random) => {
  let pool = [];
  for (const rules of RULE_TIERS) {
    pool = allPlans(n, shapes, context, rules);
    if (pool.length) break;
  }
  if (!pool.length) return [Array(n).fill(1)];
  const miss = (rows) => Math.abs(rows.filter(isSingles).length / rows.length - SINGLES_SHARE);
  const variety = (rows) => new Set(rows.filter((row) => !isSingles(row)).map(key)).size;
  const best = Math.min(...pool.map(miss));
  pool = pool.filter((rows) => miss(rows) - best < 0.05);
  const most = Math.max(...pool.map(variety));
  pool = pool.filter((rows) => variety(rows) === most);
  return pool[Math.floor(random() * pool.length)];
};

// Where a page's rows leave off, for the next page to continue from.
const contextAfter = (rows, before) => {
  let { lastWide, wideRun } = before;
  for (const row of rows) {
    if (isSingles(row)) {
      wideRun = 0;
    } else {
      lastWide = row;
      wideRun += 1;
    }
  }
  return { prev: rows[rows.length - 1] ?? before.prev, lastWide, wideRun };
};

// Every page is laid out once per build and shared by all page renders.
const cache = new WeakMap();

const layoutAll = (pages, skip) => {
  const chunks = pages.map((items, i) =>
    [].concat(items).filter((post) => !post.data?.draft).slice(i === 0 ? skip : 0),
  );
  const result = chunks.map((chunk) => chunk.map(() => ({ classes: [], wide: false })));

  for (const bp of BREAKPOINTS) {
    let context = { prev: null, lastWide: null, wideRun: 0 };
    chunks.forEach((chunk, i) => {
      if (!chunk.length) return;
      const random = prng(hash(chunk.map((post) => post.url).join('|')) + bp.cols);
      const rows = planPage(chunk.length, bp.rows, context, random);
      context = contextAfter(rows, context);
      rows.flat().forEach((span, j) => {
        result[i][j].classes.push(bp.span[span]);
        if (span === 2 && bp.cols >= 3) result[i][j].wide = true;
      });
    });
  }

  return result.map((cards) => cards.map((card) => ({ classes: card.classes.join(' '), wide: card.wide })));
};

module.exports = (pages, pageNumber, skip = 0) => {
  if (!cache.has(pages)) cache.set(pages, new Map());
  const bySkip = cache.get(pages);
  if (!bySkip.has(skip)) bySkip.set(skip, layoutAll(pages, skip));
  return bySkip.get(skip)[pageNumber] || [];
};
