// Little looping stick figures, one per exercise. Each pose gives the body's
// main points on a 100 x 80 canvas (floor at y=74); elbows and knees are worked out.
// h head, s shoulder, p hip, a/A near/far hand, f/F near/far foot
const HANG = { h: [50, 21], s: [50, 29], p: [50, 49], a: [41, 12], A: [59, 12], f: [56, 73], F: [54, 74] };
const BAR = '<path d="M22 12H78"/>';
const FLOOR = '<path d="M6 77H94"/>';
const PLANK = { h: [30, 51], s: [38, 55.5], p: [57, 61], a: [36, 74], A: [38, 74], f: [83, 73], F: [82, 73] };
const SQUAT = { h: [32, 50], s: [40, 56], p: [57, 63], a: [36, 74], A: [38, 74], f: [50, 74], F: [52, 74] };
const STAND = { h: [50, 18], s: [50, 27], p: [50, 47], a: [47, 45], A: [53, 45], f: [49, 74], F: [52, 74] };

// arm/leg: which way the joints bend (near, far). secs: one full loop. still: pose shown when motion is off.
const FIGURES = {
  pullup: { arm: [-1, 1], leg: [-1, -1], secs: 2.6, still: 1, prop: BAR, poses: [HANG,
    { h: [50, 7], s: [50, 17], p: [50, 37], a: [41, 12], A: [59, 12], f: [57, 61], F: [55, 62] }] },
  hang: { arm: [-1, 1], leg: [-1, -1], secs: 4, still: 0, prop: BAR, poses: [
    { ...HANG, p: [48.5, 49], f: [51, 74], F: [49, 74] }, { ...HANG, p: [51.5, 49], f: [57, 73], F: [55, 74] }] },
  knees: { arm: [-1, 1], leg: [1, 1], secs: 2.4, still: 1, prop: BAR, poses: [
    { ...HANG, f: [51, 76], F: [53, 76] },
    { ...HANG, p: [53, 48.5], f: [44, 57], F: [46, 58] }] },
  split: { arm: [-1, -1], leg: [1, 1], secs: 2.6, still: 1, prop: FLOOR, poses: [
    { h: [50, 20], s: [50, 29], p: [50, 49], a: [40, 38], A: [41, 39], f: [38, 74], F: [63, 74] },
    { h: [50, 31], s: [50, 40], p: [50, 60], a: [40, 49], A: [41, 50], f: [38, 74], F: [66, 74] }] },
  climber: { arm: [-1, -1], leg: [1, 1], secs: 1.1, still: 0, prop: FLOOR, poses: [
    { h: [18, 51], s: [26, 55.5], p: [45, 60], a: [24, 74], A: [27, 74], f: [44, 71], F: [71, 73] },
    { h: [18, 51], s: [26, 55.5], p: [45, 60], a: [24, 74], A: [27, 74], f: [71, 73], F: [44, 71] }] },
  pike: { arm: [1, 1], leg: [1, 1], secs: 2.6, still: 0, prop: FLOOR, poses: [
    { h: [39, 67], s: [36, 58], p: [53, 47.5], a: [23, 73], A: [26, 74], f: [63, 74], F: [65, 74] },
    { h: [37, 71], s: [33, 63], p: [51, 52], a: [23, 73], A: [26, 74], f: [63, 74], F: [65, 74] }] },
  starfish: { arm: [-1, -1], leg: [1, 1], secs: 3, still: 2, prop: FLOOR, poses: [
    { h: [22, 60], s: [30, 64], p: [49, 67], A: [21, 74], a: [48.5, 63], F: [76, 73], f: [76, 71] },
    { h: [22, 60], s: [30, 64], p: [49, 67], A: [21, 74], a: [43, 50.5], F: [76, 73], f: [76, 61] },
    { h: [22, 60], s: [30, 64], p: [49, 67], A: [21, 74], a: [28, 45], F: [76, 73], f: [72, 50] },
    { h: [22, 60], s: [30, 64], p: [49, 67], A: [21, 74], a: [43, 50.5], F: [76, 73], f: [76, 61] }] },
  row: { arm: [1, 1], leg: [-1, -1], secs: 2.6, still: 1,
    prop: FLOOR + '<path d="M46 2V32"/><circle cx="46" cy="36" r="4"/>', poses: [
    { h: [29, 54], s: [38, 57], p: [57, 63], a: [46, 39], A: [46, 39], f: [84, 73], F: [82, 73] },
    { h: [35, 41], s: [43, 47], p: [60, 57], a: [46, 39], A: [46, 39], f: [84, 73], F: [82, 73] }] },
  curl: { arm: [-1, -1], leg: [-1, -1], secs: 3, still: 0, prop: FLOOR, poses: [
    { h: [16, 70], s: [25, 71], p: [43, 60], a: [43, 74], A: [42, 74], f: [58, 74], F: [60, 74] },
    { h: [16, 70], s: [25, 71], p: [44, 66], a: [43, 74], A: [42, 74], f: [71, 73], F: [69, 73] }] },
  burpee: { arm: [-1, -1], leg: [1, 1], secs: 4.8, still: 3, prop: FLOOR, poses: [
    { h: [50, 13], s: [50, 22], p: [50, 42], a: [46, 4], A: [54, 4], f: [49, 69], F: [52, 69] },
    STAND, SQUAT, PLANK,
    { h: [28, 63], s: [36, 66], p: [56, 68], a: [36, 74], A: [38, 74], f: [83, 73], F: [82, 73] },
    PLANK, SQUAT, STAND] },
};

const ARM = 9.5, LEG = 14;
const xy = p => p.map(n => +n.toFixed(1)).join(' ');
function limb(from, to, len, bend) { // two equal bones between two points
  const dx = to[0] - from[0], dy = to[1] - from[1], d = Math.hypot(dx, dy) || 1;
  const off = bend * Math.sqrt(Math.max(0, len * len - d * d / 4)) / d;
  const joint = [(from[0] + to[0]) / 2 - dy * off, (from[1] + to[1]) / 2 + dx * off];
  return `M${xy(from)}L${xy(joint)}L${xy(to)}`;
}
const PARTS = [
  ['far', (q, c) => limb(q.s, q.A, ARM, c.arm[1])],
  ['far', (q, c) => limb(q.p, q.F, LEG, c.leg[1])],
  ['torso', q => `M${xy(q.s)}L${xy(q.p)}`],
  ['near', (q, c) => limb(q.p, q.f, LEG, c.leg[0])],
  ['near', (q, c) => limb(q.s, q.a, ARM, c.arm[0])],
];

function figure(name) {
  const c = FIGURES[name], n = c.poses.length, STEPS = 6, frames = [];
  const moving = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  for (let i = 0; i < n; i++) for (let k = 0; k < STEPS; k++) {
    const A = c.poses[i], B = c.poses[(i + 1) % n], t = k / STEPS, e = t * t * (3 - 2 * t), q = {};
    for (const j in A) q[j] = A[j].map((v, m) => v + (B[j][m] - v) * e);
    frames.push(q);
  }
  frames.push(c.poses[0]);
  const anim = (attr, f) => moving
    ? `<animate attributeName="${attr}" dur="${c.secs}s" repeatCount="indefinite" values="${frames.map(f).join(';')}"/>` : '';
  const q = c.poses[c.still];
  return `<svg class="fig" viewBox="0 0 100 80" aria-hidden="true"><g class="prop">${c.prop}</g>` +
    PARTS.map(([cls, f]) => `<path class="${cls}" d="${f(q, c)}">${anim('d', p => f(p, c))}</path>`).join('') +
    `<circle class="head" cx="${q.h[0]}" cy="${q.h[1]}" r="5">${anim('cx', p => p.h[0].toFixed(1))}${anim('cy', p => p.h[1].toFixed(1))}</circle></svg>`;
}
