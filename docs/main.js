import { poses, bend } from "./folds.js";
import { draw } from "./paint.js";
import { prototype } from "./studies.js";
const $ = (s) => document.querySelector(s),
  all = (s) => document.querySelectorAll(s);
const canvas = $("#art"),
  hero = $(".hero"),
  ctx = canvas.getContext("2d");
const reduced = matchMedia("(prefers-reduced-motion:reduce)");
const mobile = matchMedia(
  "(max-aspect-ratio:10/11),(max-width:700px) and (orientation:portrait)",
);
let weights = poses[0],
  yaw = 0,
  pitch = 0,
  zoom = 1,
  expanded = false,
  playing = false;
let width, height, bounds;
function paint() {
  bounds = draw(
    ctx,
    width,
    height,
    weights,
    yaw,
    pitch,
    zoom,
    expanded,
    mobile.matches,
  );
  Object.assign($("#hit").style, {
    width: bounds.w + "px",
    height: bounds.h + "px",
    left: bounds.x + "px",
    top: bounds.y + "px",
  });
}
function resize() {
  const dpr = Math.min(2.5, devicePixelRatio);
  width = canvas.clientWidth;
  height = canvas.clientHeight;
  canvas.width = width * dpr;
  canvas.height = height * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  paint();
}
if (ctx) {
  resize();
  new ResizeObserver(resize).observe(canvas);
  hero.classList.add("ready");
} else document.body.classList.add("static");

const hit = $("#hit"),
  stage = $("#stage"),
  auto = $("#auto"),
  full = $("#full");
const clamp = (x, min, max) => Math.max(min, Math.min(max, x));
const active = new Map();
let motion,
  frame,
  orbitStart,
  orbitOrigin,
  dragYaw = 0,
  dragPitch = 0,
  velocity = 0,
  zoomTarget = 1;
let last = 0,
  visible = true;
function schedule() {
  if (!frame && ctx && visible) frame = requestAnimationFrame(update);
}
function icon(button, id, label) {
  button.querySelector("use").setAttribute("href", "#" + id);
  button.title = label;
  button.setAttribute("aria-label", label);
}
function play(on) {
  playing = on;
  icon(auto, on ? "pause" : "play", on ? "Pause orbit" : "Play orbit");
  if (on) {
    velocity = 0;
    orbitStart = motion ? motion.start + motion.duration : performance.now();
    orbitOrigin = motion ? [0, 0] : [yaw, pitch];
    schedule();
  }
}
function update(now) {
  frame = 0;
  const dt = clamp(now - last, 1, 32);
  last = now;
  const friction = Math.exp(-dt / 88);
  if (motion) {
    const t = clamp((now - motion.start) / motion.duration, 0, 1);
    weights = bend(motion.from, motion.to, t);
    const curve = Math.sin(Math.PI * t) ** 2;
    if (!motion.manual) {
      yaw = motion.yaw * (1 - t) ** 2 + curve * motion.turn;
      pitch = motion.pitch * (1 - t) ** 2 - 0.105 * curve;
    } else {
      yaw = dragYaw;
      pitch = dragPitch;
    }
    if (t === 1) {
      if (!motion.manual) yaw = pitch = dragPitch = dragYaw = 0;
      motion = null;
    }
  } else if (playing) {
    const u = (now - orbitStart) / 1000;
    const lead = Math.exp(-u * 2);
    yaw = orbitOrigin[0] * lead + 0.47 * Math.sin(u * 0.49) * (1 - lead);
    pitch = orbitOrigin[1] * lead + 0.17 * Math.sin(u * 0.83) * (1 - lead);
    dragYaw = yaw;
    dragPitch = pitch;
  } else {
    if (!active.size && Math.abs(velocity) > 0.00004) {
      dragYaw = clamp(dragYaw + velocity * dt, -0.5, 0.5);
      velocity *= Math.exp(-dt / 134);
    }
    const f = reduced.matches ? 0 : friction;
    yaw = dragYaw + (yaw - dragYaw) * f;
    pitch = dragPitch + (pitch - dragPitch) * f;
  }
  zoom = zoomTarget + (zoom - zoomTarget) * (reduced.matches ? 0 : friction);
  paint();
  if (
    playing ||
    motion ||
    Math.abs(zoomTarget - zoom) +
      Math.abs(dragYaw - yaw) +
      Math.abs(dragPitch - pitch) >
      0.0001 ||
    (!active.size && Math.abs(velocity) > 0.00004)
  )
    schedule();
}
function select(i) {
  if (!ctx) {
    $(".fallback").src = "assets/" + ["signature", "c", "s", "e"][i] + ".webp";
  }
  all("[data-pose]").forEach((b, j) => b.setAttribute("aria-pressed", j === i));
  play(false);
  velocity = 0;
  zoomTarget = 1;
  dragYaw = dragPitch = 0;
  if (reduced.matches) {
    motion = null;
    weights = poses[i];
    yaw = pitch = 0;
    zoom = 1;
  } else {
    motion = {
      start: performance.now(),
      duration: 1080,
      from: weights,
      to: poses[i],
      yaw,
      pitch,
      turn: i % 2 ? -0.25 : 0.25,
    };
    if (weights.every((v, k) => Math.abs(v - poses[i][k]) < 0.001)) {
      motion.duration = 540;
      motion.turn = 0;
    }
  }
  schedule();
}
function enlarge() {
  expanded = !expanded;
  hero.scrollIntoView({ behavior: "instant" });
  hero.classList.toggle("expanded", expanded);
  document
    .querySelectorAll("main > :not(.hero)")
    .forEach((el) => (el.inert = expanded));
  icon(
    full,
    expanded ? "exit" : "expand",
    expanded ? "Exit expanded view" : "Expand artwork",
  );
  zoomTarget = zoom = 1;
  schedule();
}
function interrupt() {
  play(false);
  velocity = 0;
  if (motion) {
    // A drag takes over the camera without stranding a half-finished fold.
    motion.manual = true;
    dragYaw = yaw;
    dragPitch = pitch;
  }
}
function magnify(value) {
  if (!ctx) return;
  zoomTarget = clamp(
    value,
    0.72,
    expanded
      ? 1.06
      : mobile.matches
        ? 1.076
        : Math.min(1.145, (0.49 * width) / (bounds.w / zoom)),
  );
  schedule();
}
const gap = () => {
  const [a, b] = [...active.values()];
  return Math.hypot(a.x - b.x, a.y - b.y);
};
stage.addEventListener("pointerdown", (e) => {
  if (e.button !== 0 || !ctx) return;
  interrupt();
  stage.setPointerCapture(e.pointerId);
  active.set(e.pointerId, {
    x: e.clientX,
    y: e.clientY,
    time: performance.now(),
  });
});
stage.addEventListener("pointermove", (e) => {
  if (!active.has(e.pointerId)) return;
  const prev = active.get(e.pointerId),
    now = performance.now();
  const distance = active.size === 2 ? gap() : 0;
  active.set(e.pointerId, { x: e.clientX, y: e.clientY, time: now });
  if (distance > 1) {
    magnify((zoomTarget * gap()) / distance);
    return;
  }
  const dx = ((e.clientX - prev.x) * 1.62) / bounds.w;
  dragYaw = clamp(dragYaw + dx, -0.5, 0.5);
  dragPitch = clamp(
    dragPitch + ((prev.y - e.clientY) * 1.06) / bounds.h,
    -0.25,
    0.25,
  );
  velocity = reduced.matches
    ? 0
    : clamp(dx / Math.max(10, now - prev.time), -0.0015, 0.0015);
  schedule();
});
for (const evt of ["pointerup", "pointercancel", "lostpointercapture"])
  stage.addEventListener(evt, (e) => {
    if (!active.has(e.pointerId)) return;
    if (performance.now() - active.get(e.pointerId).time > 80) velocity = 0;
    active.delete(e.pointerId);
    schedule();
  });
stage.addEventListener(
  "wheel",
  (e) => {
    if (!ctx || e.ctrlKey || (!expanded && !e.shiftKey && e.target !== hit))
      return;
    const delta = e.deltaY || e.deltaX;
    if (
      !expanded &&
      ((delta > 0 && zoomTarget === 0.72) || (delta < 0 && zoomTarget >= 1.088))
    )
      return;
    e.preventDefault();
    magnify(zoomTarget * Math.exp(-0.0015 * delta));
  },
  { passive: false },
);
all("[data-pose]").forEach((b, i) => (b.onclick = () => select(i)));
all("[data-go]").forEach(
  (b) =>
    (b.onclick = () => {
      hero.scrollIntoView({ behavior: "instant" });
      select(+b.dataset.go);
      $(".views [aria-pressed=true]").focus({ preventScroll: true });
    }),
);
auto.onclick = () => play(!playing);
$("#home").onclick = () => select(0);
full.onclick = enlarge;
document.addEventListener("keydown", (e) => {
  if (
    $("dialog[open]") ||
    e.metaKey ||
    e.ctrlKey ||
    e.altKey ||
    scrollY > height * 0.45
  )
    return;
  if (e.key === "Escape" && expanded) enlarge();
  else if (/^[1-4]$/.test(e.key)) select(+e.key - 1);
  else if (e.key === "Home") select(0);
  else if (["-", "+", "="].includes(e.key))
    magnify(zoomTarget + (e.key === "-" ? -0.07 : 0.07));
  else if (
    e.key.startsWith("Arrow") &&
    (document.activeElement === canvas || expanded)
  ) {
    interrupt();
    dragYaw = clamp(
      dragYaw +
        (e.key === "ArrowLeft" ? -0.1 : e.key === "ArrowRight" ? 0.1 : 0),
      -0.5,
      0.5,
    );
    dragPitch = clamp(
      dragPitch +
        (e.key === "ArrowDown" ? -0.06 : e.key === "ArrowUp" ? 0.06 : 0),
      -0.25,
      0.25,
    );
    schedule();
  } else return;
  e.preventDefault();
});
all("[data-open]").forEach(
  (b) => (b.onclick = () => $("#" + b.dataset.open).showModal()),
);
all("dialog").forEach(
  (d) =>
    (d.onclick = (e) => {
      if (e.target.closest("button,a") || e.target === d) d.close();
    }),
);
new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting;
  schedule();
}).observe(hero);

function studies() {
  all(".studies canvas").forEach((el, i) => {
    const ctx = el.getContext("2d");
    if (!ctx) {
      el.replaceWith(
        Object.assign(new Image(), {
          src: "assets/study-" + i + ".svg",
          alt: "Study " + (i + 1),
        }),
      );
      return;
    }
    el.width = el.height = 740;
    ctx.translate(70, 50);
    for (const { points, color } of prototype(
      i,
      (+$("input").value * Math.PI) / 180,
    )) {
      ctx.beginPath();
      points.forEach((p) => ctx.lineTo(...p));
      ctx.closePath();
      ctx.fillStyle = ["#411372", "#6f36ac", "#9051c7", "#b17ded", "#dbb2fc"][
        color
      ];
      ctx.fill();
      ctx.strokeStyle = ctx.fillStyle;
      ctx.stroke();
    }
  });
}
$("input").oninput = studies;
studies();
$("#trace").onclick = (e) => {
  const on = e.target.getAttribute("aria-pressed") !== "true";
  e.target.setAttribute("aria-pressed", on);
  e.target.textContent = on ? "Show surfaces" : "Show construction";
  all(".details img").forEach(
    (img) =>
      (img.src = img.src.replace(
        /(-lines)?\.webp$/,
        on ? "-lines.webp" : ".webp",
      )),
  );
};
