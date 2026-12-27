import { launch } from "./browser.mjs";
import { spawn } from "node:child_process";
import { once } from "node:events";
import sharp from "sharp";
import fs from "node:fs";
const browser = await launch(),
  page = await browser.newPage();
await page.goto("http://localhost:4288/");
await page.evaluate(async () => {
  const { sculpture, layout, floor } = await import("./paint.js");
  const { bend, poses } = await import("./folds.js");
  const tile = new Image();
  tile.src = "assets/grain.png";
  await tile.decode();
  const el = document.createElement("canvas"),
    ctx = el.getContext("2d");
  window.picture = (size, index, detail, frame = -1, wire = false) => {
    const video = frame >= 0;
    el.width = size;
    el.height = video ? 1080 : size;
    ctx.fillStyle = "#faf7f2";
    ctx.fillRect(0, 0, el.width, el.height);
    const k = video ? 1.355 : size / 766;
    let yaw = 0,
      pitch = 0,
      weights = poses[index];
    if (video) {
      const part = Math.floor(frame / 90),
        pos = frame / 90 - part;
      const u = Math.max(0, Math.min(1, (pos - 0.24) / 0.66));
      weights = bend(poses[part], poses[(part + 1) % 4], u);
      yaw = Math.sin((Math.PI * 2 * frame) / 360) * 0.35;
      pitch = Math.sin((Math.PI * 4 * frame) / 360) * 0.145;
    }
    const m = layout(weights, yaw, pitch);
    ctx.save();
    if (detail) {
      ctx.translate(size / 2, size / 2);
      ctx.scale(size / 228, size / 228);
      ctx.translate(-detail[0], -detail[1]);
    } else {
      ctx.translate(size * 0.5, el.height * 0.484);
      let scale = (k * 598) / m.h;
      ctx.scale(scale, scale);
      floor(ctx, m);
    }
    sculpture(ctx, m, yaw, pitch, wire ? "wire" : "");
    ctx.restore();
    ctx.globalAlpha = 0.07;
    ctx.globalCompositeOperation = "overlay";
    ctx.fillStyle = ctx.createPattern(tile, "repeat");
    ctx.fillRect(0, 0, size, el.height);
    return el.toDataURL(video ? "image/jpeg" : "image/png", 0.96).split(",")[1];
  };
});
async function get(...args) {
  return Buffer.from(
    await page.evaluate((args) => window.picture(...args), args),
    "base64",
  );
}
if (!process.argv.includes("--video")) {
  for (const [i, name] of ["signature", "c", "s", "e"].entries()) {
    const image = await get(3000, i, null);
    fs.writeFileSync("renders/" + name + ".png", image);
    await sharp(image)
      .resize(1250)
      .webp({ quality: 94 })
      .toFile("docs/assets/" + name + ".webp");
  }
  for (const [n, center] of Object.entries({
    seam: [-195, -67],
    overlap: [101, -110],
    return: [17, 147],
  })) {
    for (const wire of [false, true]) {
      const image = await get(1400, 0, center, -1, wire);
      await sharp(image)
        .webp({ quality: 95 })
        .toFile("docs/assets/" + n + (wire ? "-lines" : "") + ".webp");
    }
  }
} else {
  const proc = spawn(
    "ffmpeg",
    [
      "-v",
      "error",
      "-y",
      "-f",
      "image2pipe",
      "-framerate",
      "30",
      "-c:v",
      "mjpeg",
      "-i",
      "pipe:0",
      "-pix_fmt",
      "yuv420p",
      "-c:v",
      "libx264",
      "-preset",
      "fast",
      "-crf",
      "16",
      "-movflags",
      "+faststart",
      "renders/Beyond-Dimensions.mp4",
    ],
    { stdio: ["pipe", "ignore", "inherit"] },
  );
  for (let i = 0; i < 360; i++) {
    const data = await get(1920, 0, null, i);
    if (!proc.stdin.write(data)) await once(proc.stdin, "drain");
  }
  proc.stdin.end();
  if ((await once(proc, "close"))[0]) throw Error("Encoding failed");
}
await browser.close();
