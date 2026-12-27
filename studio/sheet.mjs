import { launch } from "./browser.mjs";
const browser = await launch(),
  page = await browser.newPage({ viewport: { width: 1180, height: 1540 } });
await page.goto("http://localhost:4288/");
await page.evaluate(async () => {
  const { layout, sculpture } = await import("./paint.js");
  const { poses } = await import("./folds.js");
  document.body.innerHTML = '<canvas width="1180" height="1540"></canvas>';
  document.body.style = "margin:0;background:#faf7f2";
  const ctx = document.querySelector("canvas").getContext("2d");
  for (let i = 0; i < 4; i++)
    for (let j = 0; j < 3; j++) {
      const yaw = (j - 1) * 0.58,
        pitch = (1 - j) * 0.32;
      const m = layout(poses[i], yaw, pitch);
      ctx.save();
      ctx.translate(195 + j * 393, 192 + i * 385);
      const k = 344 / Math.max(m.w, m.h);
      ctx.scale(k, k);
      sculpture(ctx, m, yaw, pitch);
      ctx.restore();
    }
});
await page.screenshot({ path: "review/poses.png" });
await browser.close();
