import { project } from "./folds.js";
const tones = {
  roof: ["#39105e", "#511284", "#371057"],
  cap: ["#b681f0", "#a566e8", "#8750c7"],
  wall: ["#7130ad", "#9253cb", "#c492fa"],
  inner: ["#a168e4", "#ba81f9", "#edcaff"],
  base: ["#521581", "#361050", "#491475"],
  step: ["#c78aff", "#974de1", "#6820a9"],
  toe: ["#945add", "#ce95fc", "#f0d9ff"],
  cross: ["#61178e", "#3a0b62", "#48167a"],
  rise: ["#e4baff", "#a865eb", "#541187"],
  elbow: ["#4c0d74", "#782cb5", "#ac6eea"],
  return: ["#ffecf9", "#f9deff", "#fff5fc"],
  ceiling: ["#f2d8ff", "#d193f5", "#c684ed"],
  shelf: ["#ebbaff", "#c58dfa", "#8852c1"],
};
function path(ctx, pts) {
  ctx.beginPath();
  for (const p of pts) ctx.lineTo(...p);
  ctx.closePath();
}
function gradient(ctx, a, b, colors) {
  const grad = ctx.createLinearGradient(...a, ...b);
  colors.forEach((color, i) =>
    grad.addColorStop(i / (colors.length - 1), color),
  );
  return grad;
}
function mid(a, b) {
  return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
}
function panel(ctx, { kind, pts }, yaw, pitch, mode) {
  const [a, b, c, d] = pts;
  const area = (a[0] - c[0]) * (b[1] - d[1]) - (b[0] - d[0]) * (a[1] - c[1]);
  if (Math.abs(area) < 3) return;
  path(ctx, pts);
  if (mode === "wire") {
    ctx.fillStyle = "#faf7f2a0";
    ctx.fill();
    ctx.strokeStyle = "#52217f";
    ctx.lineWidth = 1.55;
    ctx.stroke();
    return;
  }
  const colors = tones[kind];
  let start = mid(a, d),
    end = mid(b, c);
  if (kind === "toe" || kind === "wall" || kind === "inner") {
    start = b;
    end = d;
  }
  if (kind === "toe") {
    start = b;
    end = a;
  }
  if (kind === "roof") {
    start = a;
    end = c;
  }
  if (kind === "base") {
    start = b;
    end = d;
  }
  if (kind === "cross") {
    start = c;
    end = a;
  }
  ctx.fillStyle = gradient(ctx, start, end, colors);
  ctx.strokeStyle = ctx.fillStyle;
  ctx.lineWidth = 0.85;
  ctx.stroke();
  ctx.fill();
  ctx.save();
  ctx.clip();
  // Softbox reflection, masked to each plane. A second light grazes the creases.
  function light(center, radius, color) {
    let g = ctx.createRadialGradient(...center, 0, ...center, radius);
    g.addColorStop(0, color);
    g.addColorStop(1, color.slice(0, 7) + "00");
    ctx.fillStyle = g;
    ctx.fillRect(-650, -650, 1300, 1300);
  }
  function edge(a, b, inside, size, from, to) {
    let dx = b[0] - a[0],
      dy = b[1] - a[1],
      len = Math.hypot(dx, dy) || 1;
    let v =
      (Math.sign(dx * (inside[1] - a[1]) - dy * (inside[0] - a[0])) * size) /
      len;
    ctx.fillStyle = gradient(
      ctx,
      a,
      [a[0] - v * dy, a[1] + v * dx],
      [from, to],
    );
    ctx.fillRect(-650, -650, 1300, 1300);
  }
  switch (kind) {
    case "toe":
      light(mid(a, d), 185, "#fff7ffb8");
      light(c, 160, "#6b2ebb88");
      break;
    case "rise":
      light(d, 126, "#ffe0ffba");
      light(c, 108, "#421064f3");
      break;
    case "elbow":
      light(d, 178, "#350848d9");
      light(b, 146, "#dcb1ff24");
      break;
    case "base":
      light(a, 130, "#26064396");
      light(c, 137, "#6e22a757");
      break;
    case "cap":
      light(d, 220, "#ebcaff79");
      light(b, 87, "#9d62ff4f");
      break;
    case "wall":
    case "inner":
      edge(a, b, d, 127, "#431262ac", "#52269300");
      light(c, 99, "#f7caff88");
      break;
    case "cross":
      light(c, 110, "#3703538e");
      light(a, 120, "#320251a9");
      break;
    case "step":
      light(b, 116, "#3f0c74c4");
      light(d, 135, "#7523c982");
      break;
    case "return":
    case "ceiling":
      edge(a, b, d, 46, "#68287588", "#46105000");
      light(b, 117, "#ffc8e677");
      break;
    case "roof":
      light(b, 182, "#290638b9");
      light(d, 155, "#8550c64a");
  }
  const angle = yaw * (a[0] - b[0]) * 0.00095 + pitch * 0.19;
  ctx.globalAlpha = Math.min(0.3, Math.abs(angle));
  ctx.fillStyle = angle < 0 ? "#220133" : "#ffe6ff";
  ctx.fillRect(-650, -650, 1300, 1300);
  ctx.globalAlpha = 1;
  edge(d, c, a, 18, "#ffc6ff14", "#ffc6ff00");
  ctx.restore();
  ctx.lineWidth = kind === "rise" ? 0.4 : 1.25;
  ctx.strokeStyle = gradient(ctx, a, c, [
    "#ffdeff66",
    "#ffffff18",
    "#ffdbffc0",
  ]);
  ctx.stroke();
}
export function layout(weights, yaw, pitch) {
  const faces = project(weights, yaw, pitch);
  const points = faces.flatMap((f) => f.pts);
  const x = points.map((a) => a[0]),
    y = points.map((a) => a[1]);
  const xmin = Math.min(...x),
    xmax = Math.max(...x),
    ymin = Math.min(...y),
    ymax = Math.max(...y);
  return {
    faces,
    w: xmax - xmin,
    h: ymax - ymin,
    cx: (xmax + xmin) / 2,
    cy: (ymax + ymin) / 2,
  };
}
export function sculpture(ctx, model, yaw = 0, pitch = 0, mode = "") {
  ctx.save();
  ctx.translate(-model.cx, -model.cy);
  for (const face of model.faces) panel(ctx, face, yaw, pitch, mode);
  ctx.restore();
}
// Project the lower folds onto the exhibition floor with a soft area light.
function wash(ctx, x, y, w, h, rgb, strength) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(w, h);
  let g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
  for (const t of [0, 0.18, 0.45, 0.7, 1])
    g.addColorStop(t, "rgba(" + rgb + "," + strength * (1 - t) ** 1.8 + ")");
  ctx.fillStyle = g;
  ctx.fillRect(-1, -1, 2, 2);
  ctx.restore();
}
export function floor(ctx, model) {
  const foot = model.faces.find((f) => f.kind === "toe").pts[0];
  const x = foot[0] - model.cx,
    y = foot[1] - model.cy;
  ctx.save();
  ctx.translate(x, y);
  // Compress the mesh onto the floor. Accumulate the umbra once per union.
  ctx.save();
  const pixelScale = ctx.getTransform().a;
  ctx.shadowBlur = 12 * pixelScale;
  ctx.shadowColor = "#6427a743";
  const offset = ctx.canvas.height / pixelScale + 480;
  ctx.shadowOffsetY = offset * pixelScale;
  ctx.translate(0, -offset);
  ctx.beginPath();
  for (const { pts } of model.faces) {
    const shadow = pts.map(([a, b]) => [
      0.93 * (a - foot[0]) + 0.82 * (b - foot[1]),
      -0.154 * (a - foot[0]) + 0.056 * (b - foot[1]),
    ]);
    if (
      (shadow[0][0] - shadow[2][0]) * (shadow[1][1] - shadow[3][1]) <
      (shadow[1][0] - shadow[3][0]) * (shadow[0][1] - shadow[2][1])
    )
      shadow.reverse();
    ctx.moveTo(...shadow[0]);
    shadow.slice(1).forEach((v) => ctx.lineTo(...v));
    ctx.closePath();
  }
  ctx.fillStyle = "#fff";
  ctx.fill();
  ctx.restore();
  wash(ctx, -104, -6, 680, 168, "117,61,157", 0.19);
  wash(ctx, 6, 1, 292, 45, "71,15,109", 0.38);
  ctx.transform(1, -0.065, 0, 1, 0, 0);
  wash(ctx, -176, -20, 422, 55, "83,24,139", 0.42);
  wash(ctx, -103, -5, 268, 22, "53,11,93", 0.55);
  wash(ctx, -12, 0, 125, 10, "43,8,65", 0.76);
  wash(ctx, 1, 0, 44, 4, "42,4,55", 0.91);
  ctx.restore();
}
export function draw(
  ctx,
  width,
  height,
  weights,
  yaw,
  pitch,
  zoom,
  expanded = false,
  portrait = false,
) {
  const model = layout(weights, yaw, pitch);
  const x = width * (portrait || expanded ? 0.5 : 0.698),
    y =
      height *
      (portrait ? (expanded ? 0.418 : 0.566) : expanded ? 0.46 : 0.483);
  const W = width * (expanded ? 0.88 : portrait ? 0.89 : 0.45);
  const H =
    height * (portrait ? (expanded ? 0.72 : 0.433) : expanded ? 0.755 : 0.685);
  const scale = Math.min(
    Math.min(W / model.w, H / model.h) * zoom,
    (width * (expanded || portrait ? 0.955 : 0.49)) / model.w,
    (H * (expanded ? 1.06 : portrait ? 1.076 : 1.145)) / model.h,
  );
  ctx.clearRect(0, 0, width, height);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  floor(ctx, model);
  sculpture(ctx, model, yaw, pitch);
  ctx.restore();
  return { x, y, w: model.w * scale, h: model.h * scale };
}
