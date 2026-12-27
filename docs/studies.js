// Prototypes on a 600 x 640 drawing plane. The third coordinate is depth.
export function prototype(id, turn = 0) {
  const faces = [];
  const face = (color, ...points) => faces.push({ color, points });
  if (id === 0) {
    // Three incompatible corner frames of a Penrose staircase
    let pts = [
        [300, 34, 40],
        [344, 110, -10],
        [145, 456, 60],
        [101, 530, 15],
        [10, 530, -100],
      ],
      hinge = [300, 186, 10],
      foot = [233, 454, -30];
    const spin = ([x, y, z]) => [
      300 - 0.5 * (x - 300) - 0.866 * (y - 365),
      365 + 0.866 * (x - 300) - 0.5 * (y - 365),
      z,
    ];
    for (let i = 0; i < 3; i++) {
      const [a, b, c, d, e] = pts;
      face([0, 3, 1][i], a, b, c, d, e);
      face([2, 1, 4][i], b, hinge, foot, c);
      pts = pts.map(spin);
      hinge = spin(hinge);
      foot = spin(foot);
    }
  } else if (id === 1) {
    // opposing C hooks with a half-turn between them
    const half = [
      [523, 150, 0],
      [300, 22, -45],
      [54, 164, 0],
      [54, 382, 30],
      [273, 508, 110],
      [468, 397, 84],
      [468, 240, 60],
      [392, 284, 25],
      [392, 355, -10],
      [273, 420, -30],
      [131, 338, 20],
      [131, 208, -5],
      [300, 110, 40],
      [447, 194, 60],
    ];
    const flip = half.map(([x, y, z]) => [600 - x, 640 - y, -z]);
    function part(P, i, c) {
      face(c, P[i], P[i + 1], P[12 - i], P[13 - i]);
    }
    for (let i = 0; i < 6; i++)
      for (const P of [half, flip]) part(P, i, [3, 0, 2, 0, 3, 1][i]);
    part(half, 3, 0);
    part(flip, 3, 0);
  } else if (id === 2) {
    // Split the seam of a concertina at two corners, turn its underside outward
    const p = [
      [545, 160, -40],
      [309, 20, 6],
      [30, 185, 35],
      [30, 475, 35],
      [270, 614, 96],
      [458, 503, 55],
      [211, 364, 0],
      [366, 274, -30],
      [575, 397, -42],
    ];
    const q = [
      [545, 257, -40],
      [309, 120, 6],
      [30, 285, 35],
      [111, 425, 0],
      [270, 518, 96],
      [458, 407, 55],
      [211, 269, 0],
      [366, 179, -30],
      [575, 300, -42],
    ];
    const r = [
      [465, 295, -80],
      [228, 158, -40],
      [149, 215, -19],
      [149, 403, -19],
      [317, 500, 40],
      [369, 460, 14],
      [294, 313, 55],
      [361, 274, 25],
      [493, 439, 0],
    ];
    function strip(P, Q, i, c) {
      face(c, P[i], P[i + 1], Q[i + 1], Q[i]);
    }
    strip(q, r, 0, 4);
    strip(p, q, 7, 2);
    strip(p, q, 6, 3);
    strip(q, r, 5, 4);
    strip(p, q, 5, 0);
    strip(q, r, 3, 2);
    strip(q, r, 2, 4);
    strip(p, q, 2, 3);
    strip(p, q, 3, 0);
    strip(p, q, 4, 4);
    strip(p, q, 1, 0);
    strip(p, q, 0, 3);
  } else {
    // Hinged square rings. The leading rim cuts back across the previous ring.
    let rings = [];
    for (let j = -1; j <= 1; j++) {
      const t = j * (0.65 + turn * 0.6);
      const corner = (u, v) => [
        300 + u * Math.cos(t) - v * Math.sin(t) * 0.45,
        320 + v * Math.cos(t) + u * Math.sin(t) * 0.45 + j * 93,
        v * Math.sin(t) + j * 28,
      ];
      const loop = (h) => [
        corner(0, -h),
        corner(h, 0),
        corner(0, h),
        corner(-h, 0),
      ];
      const a = loop(258),
        b = loop(164);
      rings.push((i) =>
        face(
          [0, 2, 3, 1][(i + j + 5) % 4],
          a[i],
          a[(i + 1) % 4],
          b[(i + 1) % 4],
          b[i],
        ),
      );
    }
    for (const i of [0, 3, 1, 2])
      for (const ring of i === 2 ? [...rings].reverse() : rings) ring(i);
  }
  return faces.map(({ points, color }) => ({
    points: points.map(([x, y, z]) => [
      300 + (x - 300) * Math.cos(turn) + z * Math.sin(turn),
      y + turn * (x - 300) * 0.13 - z * turn * 0.35,
    ]),
    color,
  }));
}
