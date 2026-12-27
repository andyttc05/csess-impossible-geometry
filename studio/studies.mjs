import fs from "node:fs";
import sharp from "sharp";
import { prototype } from "../docs/studies.js";
let composites = [];
for (let j = 0; j < 4; j++)
  for (let i = 0; i < 3; i++) {
    const pal = ["#411372", "#6f36ac", "#9051c7", "#b17ded", "#dbb2fc"];
    const faces = prototype(j, (i - 1) * 0.55);
    const svg =
      '<svg width="600" height="640" xmlns="http://www.w3.org/2000/svg">' +
      faces
        .map(
          ({ points, color }) =>
            '<polygon fill="' +
            pal[color] +
            '" points="' +
            points.join(" ") +
            '" />',
        )
        .join("") +
      "</svg>";
    if (i === 1)
      fs.writeFileSync(
        "docs/assets/study-" + j + ".svg",
        svg.replace('width="600" height="640"', 'viewBox="-70 -50 740 740"'),
      );
    const input = await sharp(Buffer.from(svg)).resize(280).png().toBuffer();
    composites.push({ input, left: i * 300 + 10, top: j * 312 + 5 });
  }
await sharp({
  create: { width: 900, height: 1248, channels: 3, background: "#faf7f2" },
})
  .composite(composites)
  .png()
  .toFile("review/constructions.png");
