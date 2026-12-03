/**
 * Deterministic, seeded geometry for the hand-built landscapes.
 * Everything here runs identically on the server and in the browser,
 * so the SVG markup hydrates without mismatches.
 */

export const W = 1600;
export const H = 1000;

export function mulberry32(seed: number) {
  let a = seed >>> 0;
  return function rand() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function valueNoise1D(rand: () => number, cells: number) {
  const lattice = Array.from({ length: cells + 2 }, () => rand() * 2 - 1);
  return (t: number) => {
    const x = t * cells;
    const i = Math.floor(x);
    const f = x - i;
    const u = (1 - Math.cos(f * Math.PI)) / 2;
    return lattice[i] * (1 - u) + lattice[i + 1] * u;
  };
}

type Peak = { x: number; w: number; h: number };

export type RidgeOptions = {
  seed: number;
  /** y of the ridge foot (where it meets the horizon) */
  base: number;
  /** maximum height above base */
  amp: number;
  peaks: Peak[];
  /** 0..1 amount of jagged detail */
  rough?: number;
  step?: number;
  width?: number;
};

export function ridgePoints(o: RidgeOptions): Array<[number, number]> {
  const rand = mulberry32(o.seed);
  const width = o.width ?? W;
  const step = o.step ?? 12;
  const rough = o.rough ?? 0.45;
  const octaves = [
    { n: valueNoise1D(rand, 5), a: 0.55 },
    { n: valueNoise1D(rand, 13), a: 0.27 },
    { n: valueNoise1D(rand, 31), a: 0.13 },
    { n: valueNoise1D(rand, 73), a: 0.05 },
  ];
  const pts: Array<[number, number]> = [];
  for (let x = 0; x <= width; x += step) {
    const t = x / width;
    let env = 0.12;
    for (const p of o.peaks) {
      const d = (t - p.x) / p.w;
      env += p.h * Math.exp(-d * d * 2.2);
    }
    let detail = 0;
    for (const oc of octaves) detail += (1 - Math.abs(oc.n(t))) * oc.a;
    const h = o.amp * Math.min(1.25, env) * (1 - rough + rough * detail);
    pts.push([x, o.base - h]);
  }
  return pts;
}

const f = (n: number) => n.toFixed(1);

/** Closed path (down to the bottom of the canvas) with smooth quadratic joins. */
export function ridgePath(points: Array<[number, number]>, bottom = H): string {
  if (points.length < 2) return "";
  let d = `M${f(points[0][0])},${f(bottom)} L${f(points[0][0])},${f(points[0][1])}`;
  for (let i = 1; i < points.length - 1; i++) {
    const [x, y] = points[i];
    const [nx, ny] = points[i + 1];
    d += ` Q${f(x)},${f(y)} ${f((x + nx) / 2)},${f((y + ny) / 2)}`;
  }
  const last = points[points.length - 1];
  d += ` L${f(last[0])},${f(last[1])} L${f(last[0])},${f(bottom)} Z`;
  return d;
}

/** A row of conifer silhouettes standing on a ridge. */
export function pinesPath(
  points: Array<[number, number]>,
  seed: number,
  opts: { density: number; minH: number; maxH: number; from?: number; to?: number },
): string {
  const rand = mulberry32(seed);
  const from = opts.from ?? 0;
  const to = opts.to ?? W;
  let d = "";
  for (let i = 0; i < points.length; i++) {
    const [x, y] = points[i];
    if (x < from || x > to) continue;
    if (rand() > opts.density) continue;
    const count = 1 + Math.floor(rand() * 2);
    for (let k = 0; k < count; k++) {
      const px = x + (rand() - 0.5) * 14;
      const h = opts.minH + rand() * (opts.maxH - opts.minH);
      const w = h * (0.26 + rand() * 0.08);
      const base = y + 6 + rand() * 6;
      // three stacked tiers give the silhouette a soft, natural edge
      const tiers = 3;
      for (let t = 0; t < tiers; t++) {
        const top = base - h + (t * h) / (tiers + 0.6);
        const bot = base - (h * (tiers - t - 1)) / (tiers + 1.2);
        const ww = (w * (t + 1.4)) / (tiers + 0.4);
        d += `M${f(px)},${f(top)} L${f(px + ww / 2)},${f(bot)} L${f(px - ww / 2)},${f(bot)} Z `;
      }
      d += `M${f(px - 1)},${f(base - h * 0.2)} h2 v${f(h * 0.25)} h-2 Z `;
    }
  }
  return d.trim();
}

/** Thin reeds / grass blades for the foreground shore. */
export function reedsPath(seed: number, x0: number, x1: number, baseY: number, maxH: number): string {
  const rand = mulberry32(seed);
  let d = "";
  for (let x = x0; x < x1; x += 3 + rand() * 6) {
    const h = maxH * (0.35 + rand() * 0.65);
    const lean = (rand() - 0.5) * h * 0.5;
    const w = 1.2 + rand() * 1.6;
    d += `M${f(x)},${f(baseY)} Q${f(x + lean * 0.4)},${f(baseY - h * 0.6)} ${f(x + lean)},${f(baseY - h)} Q${f(x + lean * 0.4 + w)},${f(baseY - h * 0.6)} ${f(x + w)},${f(baseY)} Z `;
  }
  return d.trim();
}

/* ── the mountain-lake composition used on the homepage ──────── */

export const HORIZON = 712;

const farPts = ridgePoints({
  seed: 11,
  base: HORIZON,
  amp: 300,
  rough: 0.5,
  peaks: [
    { x: 0.18, w: 0.16, h: 0.75 },
    { x: 0.42, w: 0.12, h: 1.05 },
    { x: 0.74, w: 0.2, h: 0.85 },
  ],
});
const midPts = ridgePoints({
  seed: 29,
  base: HORIZON,
  amp: 200,
  rough: 0.42,
  peaks: [
    { x: 0.05, w: 0.18, h: 0.9 },
    { x: 0.58, w: 0.16, h: 0.8 },
    { x: 0.95, w: 0.14, h: 1 },
  ],
});
const nearPts = ridgePoints({
  seed: 47,
  base: HORIZON,
  amp: 110,
  rough: 0.3,
  step: 10,
  peaks: [
    { x: 0.0, w: 0.2, h: 1.1 },
    { x: 0.3, w: 0.12, h: 0.35 },
    { x: 1.0, w: 0.22, h: 1.15 },
  ],
});

export const MOUNTAINS = {
  far: ridgePath(farPts, HORIZON),
  mid: ridgePath(midPts, HORIZON),
  near: ridgePath(nearPts, HORIZON),
  nearPines: pinesPath(nearPts, 7, { density: 0.55, minH: 16, maxH: 44 }),
  midPines: pinesPath(midPts, 3, { density: 0.25, minH: 8, maxH: 18, from: 0, to: 420 }),
  reedsLeft: reedsPath(5, -10, 420, H + 4, 120),
  reedsRight: reedsPath(9, 1240, 1620, H + 4, 150),
};

/* ── forest (seen from inside) ─────────────────────────────── */

export type TrunkLayer = { ground: string; trunks: string; depth: number };

/** five depth layers of trunks, far (0) to near (4); the near ones keep clear of the centre */
export const FOREST_DEPTH: TrunkLayer[] = (() => {
  const specs = [
    { count: 30, wMin: 8, wMax: 14, ground: 742, clear: 0 },
    { count: 20, wMin: 16, wMax: 26, ground: 792, clear: 0 },
    { count: 12, wMin: 30, wMax: 46, ground: 858, clear: 120 },
    { count: 6, wMin: 56, wMax: 84, ground: 940, clear: 300 },
    { count: 4, wMin: 96, wMax: 150, ground: 1030, clear: 430 },
  ];
  return specs.map((sp, depth) => {
    const rand = mulberry32(900 + depth * 17);
    let trunks = "";
    for (let i = 0; i < sp.count; i++) {
      let x = rand() * (W + 200) - 100;
      if (sp.clear && Math.abs(x - W / 2) < sp.clear) x = x < W / 2 ? W / 2 - sp.clear - rand() * 160 : W / 2 + sp.clear + rand() * 160;
      const w = sp.wMin + rand() * (sp.wMax - sp.wMin);
      const lean = (rand() - 0.5) * w * 0.6;
      const top = -20;
      const bot = sp.ground + 10;
      const flare = w * 0.35;
      d(x, w, lean, top, bot, flare);
    }
    function d(x: number, w: number, lean: number, top: number, bot: number, flare: number) {
      const tl = x + lean - w * 0.4;
      const tr = x + lean + w * 0.4;
      const bl = x - w / 2;
      const br = x + w / 2;
      const knee = bot - (bot - top) * 0.06;
      trunks += `M${f(tl)},${f(top)} L${f(tr)},${f(top)} L${f(br)},${f(knee)} Q${f(br)},${f(bot - 4)} ${f(br + flare)},${f(bot)} L${f(bl - flare)},${f(bot)} Q${f(bl)},${f(bot - 4)} ${f(bl)},${f(knee)} Z `;
    }
    const ground = ridgePath(
      ridgePoints({ seed: 300 + depth, base: sp.ground + 12, amp: 26 + depth * 6, rough: 0.3, step: 16, peaks: [{ x: 0.2 + depth * 0.13, w: 0.35, h: 0.7 }] }),
    );
    return { ground, trunks: trunks.trim(), depth };
  });
})();

/** leaf masses hanging into the top of the frame: overlapping clumps with a scalloped edge */
export const CANOPY = (() => {
  const rand = mulberry32(404);
  let d = `M-60,-60 V30 H${W + 60} V-60 Z `;
  for (let x = -60; x < W + 60; x += 26 + rand() * 40) {
    const edge = (Math.abs(x - W / 2) / (W / 2)) * 70;
    const clumps = 1 + Math.floor(rand() * 3);
    for (let k = 0; k < clumps; k++) {
      const cx = x + (rand() - 0.5) * 30;
      const cy = 10 + rand() * 70 + edge + k * 26;
      const rx = 22 + rand() * 46;
      const ry = rx * (0.55 + rand() * 0.3);
      d += `M${f(cx - rx)},${f(cy)}a${f(rx)},${f(ry)} 0 1,0 ${f(rx * 2)},0a${f(rx)},${f(ry)} 0 1,0 ${f(-rx * 2)},0Z`;
    }
  }
  return d;
})();

/** ferns and low shrubs along the bottom edge */
export const UNDERGROWTH = (() => {
  const rand = mulberry32(505);
  let d = "";
  for (let x = -30; x < W + 30; x += 14 + rand() * 22) {
    const h = 30 + rand() * 90;
    const r = 18 + rand() * 34;
    d += `M${f(x - r)},${f(H + 4)} Q${f(x - r * 0.6)},${f(H - h)} ${f(x)},${f(H - h - 6)} Q${f(x + r * 0.6)},${f(H - h)} ${f(x + r)},${f(H + 4)} Z `;
  }
  return d.trim();
})();

/* ── sea ────────────────────────────────────────────────────── */

export const SEA_HORIZON = 560;

/** a long gentle wave line, two periods wide so it can loop seamlessly */
export function wavePath(y: number, amp: number, period: number, width = W * 2, closeTo?: number) {
  let d = `M0,${f(y)}`;
  for (let x = 0; x <= width; x += period / 2) {
    const up = (x / (period / 2)) % 2 === 0;
    d += ` Q${f(x + period / 4)},${f(y + (up ? -amp : amp))} ${f(x + period / 2)},${f(y)}`;
  }
  if (closeTo !== undefined) d += ` L${f(width)},${f(closeTo)} L0,${f(closeTo)} Z`;
  return d;
}

export const HEADLAND = ridgePath(
  ridgePoints({ seed: 9, base: SEA_HORIZON, amp: 90, rough: 0.35, width: 520, peaks: [{ x: 0.25, w: 0.3, h: 1 }, { x: 0.7, w: 0.2, h: 0.4 }] }),
  SEA_HORIZON,
);

/* ── starry night ───────────────────────────────────────── */

export const NIGHT_HILLS = {
  far: ridgePath(ridgePoints({ seed: 61, base: 880, amp: 110, rough: 0.2, peaks: [{ x: 0.2, w: 0.3, h: 0.8 }, { x: 0.6, w: 0.35, h: 0.5 }] })),
  near: ridgePath(ridgePoints({ seed: 62, base: 970, amp: 130, rough: 0.12, peaks: [{ x: 0.8, w: 0.22, h: 1 }] })),
};

/** dust of faint stars concentrated along a diagonal band (the Milky Way) */
export const MILKY_WAY = (() => {
  const rand = mulberry32(808);
  const gauss = () => (rand() + rand() + rand() + rand() - 2) / 2;
  const buckets = ["", "", ""];
  // band axis from lower-left to upper-right
  const ax = 160;
  const ay = 980;
  const bx = 1460;
  const by = -60;
  const len = Math.hypot(bx - ax, by - ay);
  const nx = -(by - ay) / len;
  const ny = (bx - ax) / len;
  for (let i = 0; i < 1500; i++) {
    const t = rand();
    const spread = 150 * (0.55 + 0.45 * Math.sin(t * Math.PI));
    const off = gauss() * spread;
    const x = ax + (bx - ax) * t + nx * off;
    const y = ay + (by - ay) * t + ny * off;
    if (x < 0 || x > W || y < 0 || y > H) continue;
    const b = rand() < 0.75 ? 0 : rand() < 0.8 ? 1 : 2;
    buckets[b] += `M${f(x)} ${f(y)}h0`;
  }
  return buckets;
})();

/** a lone, wind-shaped tree on the near hill, grown by simple recursive branching */
export const LONE_TREE = (() => {
  const rand = mulberry32(21);
  let wood = "";
  let leaves = "";
  const lean = -0.12;
  function grow(x: number, y: number, len: number, angle: number, width: number, depth: number) {
    const x2 = x + Math.sin(angle) * len;
    const y2 = y - Math.cos(angle) * len;
    const w2 = width * 0.68;
    const px = Math.cos(angle);
    const py = Math.sin(angle);
    wood += `M${f(x - (px * width) / 2)},${f(y - (py * width) / 2)} L${f(x2 - (px * w2) / 2)},${f(y2 - (py * w2) / 2)} L${f(x2 + (px * w2) / 2)},${f(y2 + (py * w2) / 2)} L${f(x + (px * width) / 2)},${f(y + (py * width) / 2)} Z `;
    if (depth === 0 || len < 9) {
      for (let k = 0; k < 2; k++) {
        const cx = x2 + (rand() - 0.5) * 18;
        const cy = y2 + (rand() - 0.5) * 12;
        const rx = 9 + rand() * 10;
        const ry = rx * (0.55 + rand() * 0.25);
        leaves += `M${f(cx - rx)},${f(cy)}a${f(rx)},${f(ry)} 0 1,0 ${f(rx * 2)},0a${f(rx)},${f(ry)} 0 1,0 ${f(-rx * 2)},0Z`;
      }
      return;
    }
    const n = rand() < 0.3 ? 3 : 2;
    for (let k = 0; k < n; k++) {
      const spread = 0.32 + rand() * 0.34;
      const a = angle + (k - (n - 1) / 2) * spread * (n === 3 ? 1 : 1.6) + lean * 0.5 + (rand() - 0.5) * 0.2;
      grow(x2, y2, len * (0.7 + rand() * 0.12), a, w2, depth - 1);
    }
  }
  grow(1270, 862, 92, lean, 16, 7);
  return { wood: wood.trim(), leaves };
})();

/* ── light glints on water, in a 0..100 box (x across, y from the horizon down) ── */

export const SEA_GLINTS = (() => {
  const rand = mulberry32(606);
  const groups = ["", "", ""];
  for (let i = 0; i < 140; i++) {
    const y = Math.pow(rand(), 1.5) * 100;
    const spread = 8 + y * 0.42;
    const x = 50 + ((rand() + rand() + rand() - 1.5) / 1.5) * spread;
    const len = 0.6 + (y / 100) * 7 * (0.4 + rand());
    groups[i % 3] += `M${f(x - len / 2)} ${f(y)}h${f(len)}`;
  }
  return groups;
})();
