import { launch } from "./browser.mjs";
import sharp from "sharp";
const b = await launch();
for (const [width, height] of [
  [1440, 900],
  [390, 844],
  [1024, 768],
  [820, 1180],
  [844, 390],
  [320, 640],
]) {
  const page = await b.newPage({ viewport: { width, height } });
  page.on("pageerror", console.error);
  await page.goto("http://localhost:4288/");
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: ".tmp/" + width + ".png" });
  await page.close();
}
await b.close();
