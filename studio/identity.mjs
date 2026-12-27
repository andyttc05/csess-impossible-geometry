import sharp from "sharp";
import fs from "node:fs";
import { project } from "../docs/folds.js";
const palette = {
  roof: "#491779",
  cap: "#9959d5",
  base: "#491779",
  toe: "#bd92f1",
  wall: "#a574df",
  inner: "#b98dec",
  rise: "#9555cc",
  cross: "#491779",
  elbow: "#8b49c3",
  ceiling: "#d8bdf2",
  step: "#8141b8",
};
for (const type of ["mark", "ink", "reverse"]) {
  let shape = "";
  for (const { kind, pts } of project([0, 0, 0])) {
    if (!palette[kind] || Math.abs(pts[0][0] - pts[1][0]) < 1) continue;
    const mono = type !== "mark";
    const path = pts
      .map((p) => p.map((v) => Math.round(v)).join(","))
      .join(" ");
    if (mono && ["step", "inner", "ceiling"].includes(kind)) continue;
    const color = mono ? (type === "ink" ? "#271338" : "#fff") : palette[kind];
    shape +=
      '<polygon points="' +
      path +
      '" fill="' +
      color +
      '" stroke="' +
      color +
      '" stroke-width=".6"/>\n';
  }
  if (type !== "mark") {
    // A single closed outline avoids colour seams on cutting and printing equipment.
    shape =
      '<path fill="' +
      (type === "ink" ? "#281638" : "#fff") +
      '" d="M248 -157 6 -301 -272 -136V152L-26 297 159 187V90L-8 -8 67 -52 275 71V-26L67 -149 -90 -56V41L75 139 -26 200 -190 103V-88L6 -204 248 -60Z"/>';
  }
  const svg =
    '<svg viewBox="-300 -320 600 640" xmlns="http://www.w3.org/2000/svg">\n' +
    shape +
    "</svg>";
  fs.writeFileSync("docs/assets/" + type + ".svg", svg);
  await sharp(Buffer.from(svg), { density: 360 })
    .resize(1920)
    .png()
    .toFile("docs/assets/" + type + ".png");
}
await sharp("references/original.png")
  .resize(900)
  .webp({ quality: 94 })
  .toFile("docs/assets/original.webp");
