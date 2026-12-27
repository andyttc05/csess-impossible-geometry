import { launch } from "./browser.mjs";
import assert from "node:assert/strict";
import { layout } from "../docs/paint.js";
import { poses, bend } from "../docs/folds.js";
import fs from "node:fs";
const url = process.env.EXHIBITION_URL || "http://localhost:4288/";
const target = url.startsWith("https:") ? "live" : "local";
const report = [],
  errors = [];
const log = (m) => {
  report.push(m);
  console.log(m);
};
let count = 0;
for (const from of poses)
  for (const to of poses)
    for (let t = 0; t <= 30; t++)
      for (let yaw = -0.5; yaw <= 0.501; yaw += 0.1)
        for (let pitch = -0.25; pitch <= 0.251; pitch += 0.125) {
          const m = layout(bend(from, to, t / 30), yaw, pitch);
          assert(
            m.w > 240 && m.h > 300 && m.faces.some((f) => f.kind === "toe"),
          );
          assert(m.faces.every((f) => f.pts.flat().every(Number.isFinite)));
          count++;
        }
log(count + " finite projected configurations with a lower contact face");
async function visit(
  browser,
  width,
  height,
  mobile = false,
  reduce = false,
  fallback = false,
) {
  const page = await browser.newPage({
    viewport: { width, height },
    hasTouch: mobile,
    isMobile: mobile,
    reducedMotion: reduce ? "reduce" : "no-preference",
  });
  page.setDefaultTimeout(12000);
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (e) => {
    if (e.type() === "error") errors.push(e.text());
  });
  page.on("response", (r) => {
    if (r.status() >= 400) errors.push(r.url() + " " + r.status());
  });
  if (fallback)
    await page.addInitScript(
      () => (HTMLCanvasElement.prototype.getContext = () => null),
    );
  await page.goto(url, { waitUntil: "domcontentloaded" });
  await page.waitForSelector(fallback ? ".static" : ".ready");
  await page.evaluate(() => document.fonts.ready);
  const metrics = await page.evaluate(() => {
    const rect = (s) => document.querySelector(s).getBoundingClientRect();
    const a = rect("#hit"),
      v = rect(".views"),
      text = rect(".copy"),
      tools = rect(".tools"),
      hint = rect(".hint");
    return {
      width: document.documentElement.scrollWidth,
      overlap:
        a.left < text.right &&
        a.top < text.bottom &&
        a.right > text.left &&
        a.bottom > text.top,
      within:
        a.left >= 0 &&
        a.right <= innerWidth &&
        a.top >= 0 &&
        a.bottom <= innerHeight &&
        tools.bottom <= innerHeight + 1,
      buttons: tools.left >= hint.right - 1 && v.right <= innerWidth,
      t: Math.round(performance.now()),
    };
  });
  assert(
    metrics.width <= width + 1 &&
      ((!metrics.overlap && metrics.within && metrics.buttons) || fallback),
    width + " " + JSON.stringify(metrics),
  );
  log(
    width +
      " × " +
      height +
      " layout passed, ready check at " +
      metrics.t +
      " ms",
  );
  return page;
}
async function snapshot(page, label) {
  if (target === "local" || label === "desktop")
    await page.screenshot({ path: "review/" + target + "-" + label + ".png" });
}
const pause = (p, ms = 450) => p.waitForTimeout(ms);
const fingerprint = (p) =>
  p.evaluate(() =>
    document.querySelector("#art").toDataURL("image/jpeg", 0.65).slice(-75000),
  );
const box = (p) => p.locator("#hit").boundingBox();
for (const safari of [false, true]) {
  const browser = await launch(safari);
  try {
    log((safari ? "WebKit " : "Chromium ") + browser.version() + " " + target);
    const p = await visit(browser, 1440, 900);
    await snapshot(p, safari ? "webkit" : "desktop");
    const w = (await box(p)).width,
      initial = await fingerprint(p);
    await p.mouse.move(990, 408);
    await p.mouse.down();
    await p.mouse.move(610, 160, { steps: 7 });
    await p.mouse.up();
    await pause(p, 660);
    assert.notEqual((await box(p)).width, w);
    await p.click("#home");
    await pause(p, 710);
    assert(Math.abs((await box(p)).width - w) < 1);
    const marks = new Set([initial]);
    for (const i of [1, 2, 3]) {
      await p.click('[data-pose="' + i + '"]');
      await pause(p, 480);
      const mid = await fingerprint(p);
      await pause(p, 780);
      const end = await fingerprint(p);
      assert(mid !== end && !marks.has(end));
      marks.add(end);
    }
    log("Drag, reset, four distinct frames and intermediate motion passed");
    await p.click("#auto");
    await pause(p);
    const a = await box(p);
    await pause(p, 650);
    assert(Math.abs((await box(p)).width - a.width) > 1);
    await p.click("#auto");
    await p.click("#full");
    await p.waitForSelector(".expanded");
    await p.keyboard.press("Escape");
    assert(!(await p.locator(".expanded").count()));
    await p.keyboard.press("Home");
    await pause(p, 1220);
    await p.mouse.move(950, 410);
    await p.mouse.wheel(0, -1900);
    await pause(p, 680);
    assert((await box(p)).width > w * 1.12 && (await box(p)).width < w * 1.15);
    await p.mouse.wheel(0, 2100);
    await pause(p, 680);
    assert(Math.abs((await box(p)).width / w - 0.72) < 0.01);
    await p.focus("#art");
    await p.keyboard.press("ArrowRight");
    await pause(p);
    assert(Math.abs((await box(p)).width / w - 0.72) > 0.001);
    log("Play, pause, expand, Escape, wheel limits and arrow key passed");
    await p.click("[data-open=about]");
    await p.waitForSelector("#about[open]");
    await p.keyboard.press("Escape");
    await p.click("[data-open=index]");
    await p.click('#index a[href="#illusion"]');
    await pause(p, 1100);
    assert(Math.abs((await p.locator("#illusion").boundingBox()).y) < 3);
    await p.click("#trace");
    await p.waitForFunction(() =>
      [...document.querySelectorAll(".details img")].every(
        (el) => el.src.endsWith("-lines.webp") && el.naturalWidth,
      ),
    );
    await p.click("#trace");
    await p.click('[data-go="2"]');
    await pause(p, 1200);
    assert.equal(
      await p.getAttribute('[data-pose="2"]', "aria-pressed"),
      "true",
    );
    const study = () =>
      p.evaluate(
        () => document.querySelector(".studies canvas").toDataURL().length,
      );
    const old = await study();
    await p.focus("input");
    await p.keyboard.press("End");
    assert.notEqual(old, await study());
    await p.evaluate(async () => {
      await Promise.all(
        [...document.images]
          .filter((i) => !i.closest("canvas"))
          .map((img) => {
            img.loading = "eager";
            return img.decode();
          }),
      );
    });
    await p.close();
    log(
      "Dialogs, anchor navigation, construction drawings, letter link, study slider and image decoding passed",
    );
    const m = await visit(browser, 390, 844, true, true);
    await snapshot(m, safari ? "webkit-phone" : "phone");
    await m.tap('[data-pose="2"]');
    await pause(m, 100);
    const stable = await box(m);
    await pause(m, 160);
    assert.equal(stable.width, (await box(m)).width);
    assert(stable.width < 300);
    await m.tap("#home");
    await pause(m, 150);
    if (!safari) {
      const cdp = await m.context().newCDPSession(m);
      const touch = (type, ...points) =>
        cdp.send("Input.dispatchTouchEvent", {
          type,
          touchPoints: points.map(([x, y], id) => ({ x, y, id })),
        });
      const base = await box(m);
      await touch("touchStart", [190, 450]);
      await touch("touchMove", [305, 520]);
      await touch("touchEnd");
      await pause(m, 200);
      assert(Math.abs((await box(m)).width - base.width) > 5);
      await m.tap("#home");
      await pause(m, 100);
      await touch("touchStart", [100, 460], [290, 460]);
      await touch("touchMove", [140, 460], [240, 460]);
      await touch("touchEnd");
      await pause(m, 220);
      assert(Math.abs((await box(m)).width / base.width - 0.72) < 0.01);
      log("Touch drag and pinch passed in Chromium emulation");
    }
    await m.close();
    log("Reduced motion and tap selection passed");
    const tablet = await visit(browser, 820, 1180, true);
    if (!safari) await snapshot(tablet, "tablet");
    await tablet.close();
    if (!safari) {
      const fallback = await visit(browser, 1280, 800, false, true, true);
      await fallback.click('[data-pose="3"]');
      await fallback.waitForFunction(
        () =>
          document.querySelector(".fallback").src.endsWith("e.webp") &&
          document.querySelector(".fallback").naturalWidth > 0,
      );
      await fallback.close();
      log("Canvas unavailable fallback passed");
      if (target === "local")
        for (const [w, h] of [
          [320, 568],
          [568, 320],
          [320, 640],
          [375, 667],
          [412, 915],
          [768, 1024],
          [1024, 768],
          [1280, 720],
          [844, 390],
          [1920, 1080],
          [720, 740],
        ]) {
          const check = await visit(browser, w, h);
          await check.close();
        }
    }
  } finally {
    await browser.close();
  }
}
assert.deepEqual(errors, []);
log("No HTTP errors, console errors or uncaught exceptions observed");
fs.writeFileSync(
  "review/" + target + ".txt",
  url + "\n" + report.join("\n") + "\n",
);
