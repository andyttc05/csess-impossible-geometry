import { launch } from "./browser.mjs";
const b = await launch(),
  p = await b.newPage({
    viewport: { width: 1000, height: 1400 },
    deviceScaleFactor: 3,
  });
await p.goto("http://localhost:4288/");
await p.evaluate(async () => {
  const { layout, sculpture } = await import("./paint.js");
  document.body.innerHTML = `<style>
 body{background:#271237;color:#fff7fc;padding:58px 55px}
 body::after{opacity:.135;mix-blend-mode:soft-light}
 section{position:relative;display:flex;justify-content:space-between;align-items:center}
 canvas{position:absolute;inset:0;width:100%;height:100%}
 strong{font-size:30px;letter-spacing:.2em;display:flex;align-items:center;gap:16px}
 img{width:53px}
 label{font:20px Plex;letter-spacing:.02em;text-transform:uppercase}
 article{position:absolute;bottom:60px;left:55px;right:55px}
 h1{font-size:145px;letter-spacing:-.05em;line-height:.905;color:inherit;margin-bottom:42px}
 article section{border-top:1px solid #e9d8ff70;padding-top:22px;font-size:24px;font-weight:440}
 </style><canvas width="3000" height="4200"></canvas><section><strong><img src="assets/reverse.svg">CSESS</strong><label>Impossible Geometry</label></section>
 <article><h1>Beyond<br>Dimensions</h1><section>An impossible geometry for a new perspective.<label>C &nbsp;/&nbsp; S &nbsp;/&nbsp; E</label></section></article>`;
  const ctx = document.querySelector("canvas").getContext("2d");
  ctx.translate(1500, 1620);
  ctx.scale(3.77, 3.77);
  const model = layout([0, 0, 0], -0.1, 0.08);
  sculpture(ctx, model, -0.1, 0.08);
  await document.fonts.ready;
  await document.images[0].decode();
});
await p.screenshot({ path: "renders/Poster.png" });
await b.close();
