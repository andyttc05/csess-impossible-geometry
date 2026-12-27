// One articulated band. Coordinates specify the lit image plane and depth at rest.
// A station carries both ends of a crease. The section changes at the left wall.
const signature = [
  [548, 163, -60],
  [306, 19, 12],
  [28, 184, 95],
  [28, 472, 95],
  [274, 617, 157],
  [459, 507, 57],
  [210, 361, -15],
  [367, 268, -120],
  [575, 391, -62],
];
const open = [
  [552, 164, -60],
  [304, 18, 12],
  [36, 177, 95],
  [36, 470, 95],
  [284, 617, 157],
  [552, 458, 14],
];
const snake = [
  [53, 455, 78],
  [296, 598, 155],
  [545, 450, 15],
  [55, 168, -35],
  [304, 20, -125],
  [547, 163, -40],
];
const comb = [
  [509, 114, -120],
  [389, 43, -65],
  [92, 203, 95],
  [92, 523, 95],
  [213, 594, 164],
  [510, 434, 5],
];
export const poses = [
  [0, 0, 0],
  [1, 0, 0],
  [0, 1, 0],
  [0, 0, 1],
];
const mix = (a, b, t) => a.map((n, i) => n + (b[i] - n) * t);
const add = (a, b) => a.map((n, i) => n + b[i]);
export function project([c, s, e], yaw = 0, pitch = 0) {
  const base = 1 - c - s - e,
    w = base + c + e;
  const h = 97 * base + 101 * c + 102 * s + 81 * e;
  const d = [0, -h, 0];
  const stations = signature.map((v, i) =>
    v.map(
      (n, k) =>
        n * base +
        c * open[Math.min(5, i)][k] +
        s * snake[Math.max(0, i - 3)][k] +
        e * comb[Math.min(5, i)][k],
    ),
  );
  const p = stations,
    q = p.map((v) => add(v, d));
  for (let i = 0; i <= 2; i++) {
    p[i] = add(mix(p[i], p[2], s * 0.72), [0, -102 * s, 0]);
    q[i] = add(p[i], [0, h * w, 0]);
  }
  // Bend the section from a vertical interval to a diagonal one.
  q[3] = add(p[3], [
    82 * base + 91 * c + 70 * e,
    -49 * base - 54 * c - 41 * e - 102 * s,
    -24 * base - 28 * c - 38 * e,
  ]);
  const camera = ([x, y, z]) => {
    const X = x - 300,
      Y = y - 320;
    let horizontal = X * Math.cos(yaw) + z * Math.sin(yaw);
    let depth = z * Math.cos(yaw) - X * Math.sin(yaw);
    let vertical = Y * Math.cos(pitch) - depth * Math.sin(pitch);
    return [horizontal, vertical];
  };
  const faces = [];
  function facet(kind, ...vertices) {
    const pts = vertices.map(camera);
    const [a, b, c, d] = pts;
    if (
      Math.abs((a[0] - c[0]) * (b[1] - d[1]) - (b[0] - d[0]) * (a[1] - c[1])) >
      0.01
    )
      faces.push({ kind, pts });
  }
  const band = (i, kind) => facet(kind, p[i], p[i + 1], q[i + 1], q[i]);
  const lip = [
    -54 * base - 45 * c - 30 * e,
    32 * base + 27 * c + 18 * e,
    -24 * w,
  ];

  // Extend a pleat from behind the left wall as the returning arm contracts.
  const anchor = add(p[3], [76 * w, -63 * w, -25 * w]);
  const armEnd = add(anchor, [287 * e, -152 * e, -70 * e]);
  const topStart = add(anchor, d),
    topEnd = add(armEnd, d);
  const back = [-48 * e, -28 * e, 3 * e];
  facet("shelf", topStart, topEnd, add(topEnd, back), add(topStart, back));
  facet("rise", anchor, armEnd, topEnd, topStart);
  const tail = [-55 * s, 31 * s, -31 * s];
  facet("ceiling", p[7], p[8], add(p[8], tail), add(p[7], tail));
  band(7, "elbow");
  band(6, "rise");
  facet(
    "ceiling",
    q[1],
    q[0],
    add(q[0], lip),
    mix(q[1], q[2], 0.194 * base + 0.168 * c + 0.102 * e),
  );
  const returnEdge = [-60 * base, 38 * base, 30 * base];
  facet(
    "return",
    p[6],
    p[5],
    mix(p[5], p[4], 0.408 * base),
    add(p[6], returnEdge),
  );
  band(5, "cross");
  // Continuous wall split at the diagonal seam, with a second narrow bevel.
  const b = mix(q[2], q[1], 0.295 * base + 0.34 * c + 0.237 * e);
  const r = mix(q[2], q[1], 0.44 * base + 0.42 * c + 0.34 * e);
  const l = add(q[3], [
    40 * base + 21 * c + 30 * e,
    -24 * base - 12 * c - 18 * e,
    -12 * base - 7 * c - 16 * e,
  ]);
  const foot = mix(q[4], q[5], 0.219 * base + 0.08 * c + 0.105 * e + 0.237 * s);
  facet("step", q[3], q[4], foot, add(l, [59 * s, -34 * s, -36 * s]));
  facet("inner", b, r, l, q[3]);
  facet("wall", q[2], b, q[3], p[3]);
  facet("base", p[3], p[4], q[4], q[3]);
  band(4, "toe");
  band(1, "roof");
  band(0, "cap");
  return faces;
}

// Relax most of the previous crease before tensioning another one.
export function bend(from, to, u) {
  const t = u * u * (3 - 2 * u);
  const coupling = Math.min(
    1,
    Math.abs(from[1] - to[1]) * (from[0] + to[0] + from[2] + to[2]),
  );
  return from.map(
    (v, k) => (v + (to[k] - v) * t) * (1 - coupling * 2.8 * t * (1 - t)),
  );
}
