import fs from "node:fs";
import assert from "node:assert/strict";
const url =
  process.env.EXHIBITION_URL ||
  "https://andyttc05.github.io/csess-impossible-geometry/";
const files = fs
  .readdirSync("docs", { recursive: true })
  .filter(
    (path) => path !== ".nojekyll" && fs.statSync("docs/" + path).isFile(),
  );
let total = 0;
for (let i = 0; i < files.length; i += 5) {
  await Promise.all(
    files.slice(i, i + 5).map(async (path) => {
      const local = fs.readFileSync("docs/" + path);
      const response = await fetch(new URL(path, url));
      assert(response.ok, path + " " + response.status);
      assert(
        local.equals(Buffer.from(await response.arrayBuffer())),
        path + " differs",
      );
      total += local.length;
    }),
  );
}
console.log(
  files.length + " published files match " + total + " bytes in docs",
);
