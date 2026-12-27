import { launch } from "./browser.mjs";
const browser = await launch(),
  page = await browser.newPage({ viewport: { width: 1250, height: 1310 } });
await page.goto("http://localhost:4288/");
await page.evaluate(async () => {
  const { layout, sculpture } = await import("./paint.js");
  const { poses, bend } = await import("./folds.js");
  document.body.innerHTML = '<canvas width="1250" height="1310"></canvas>';
  const ctx = document.querySelector("canvas").getContext("2d");
  for (const [i, [f, t]] of [
    [0, 1],
    [0, 2],
    [0, 3],
    [1, 2],
    [1, 3],
    [2, 3],
  ].entries())
    for (let j = 0; j < 6; j++) {
      const yaw = 0.28 * Math.sin(((j + 0.5) * Math.PI) / 6),
        pitch = 0.12;
      const m = layout(bend(poses[f], poses[t], (j + 0.5) / 6), yaw, pitch);
      ctx.save();
      ctx.translate(105 + j * 208, 110 + i * 218);
      const k = 183 / Math.max(m.w, m.h);
      ctx.scale(k, k);
      sculpture(ctx, m, yaw, pitch);
      ctx.restore();
    }
});
await page.screenshot({ path: "review/morphs.png" });
await browser.close();
