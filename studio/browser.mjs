import { chromium, webkit } from "playwright";
import fs from "node:fs";
export function launch(safari = false) {
  const chrome = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
  return safari
    ? webkit.launch()
    : chromium.launch(fs.existsSync(chrome) ? { executablePath: chrome } : {});
}
