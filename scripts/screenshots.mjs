// Takes a screenshot of every project with Microsoft Edge or Chrome: npm run screenshots
import { execFileSync } from "node:child_process";
import { existsSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import sharp from "sharp";

const sites = {
  "cpec-saint-babeth": "https://saith-babeth-tss.onrender.com/",
  freelock: "https://freelock.onrender.com/",
  "portfolio-project": "https://portfolioproject.io/",
  "photo-connector": "https://photo-connector.onrender.com/",
  "school-management": "https://school-managment-system-k408.onrender.com/",
};
const browser = [
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "C:/Program Files/Microsoft/Edge/Application/msedge.exe",
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  process.env.BROWSER_PATH,
].find((p) => p && existsSync(p));
if (!browser) throw new Error("Edge or Chrome not found. Set BROWSER_PATH.");

for (const [name, url] of Object.entries(sites)) {
  if (existsSync(resolve("public/assets/projects", `${name}.webp`))) continue; // keep images you added
  try {
    console.log("Waking up", url);
    await fetch(url, { signal: AbortSignal.timeout(120000) }).catch(() => {}); // free Render sites sleep
    const png = join(tmpdir(), `${name}.png`);
    rmSync(png, { force: true });
    execFileSync(browser, ["--headless=new", "--hide-scrollbars", "--window-size=1280,797",
      "--virtual-time-budget=20000", `--user-data-dir=${join(tmpdir(), "shot-profile")}`,
      `--screenshot=${png}`, url], { timeout: 90000, stdio: "ignore" });
    await sharp(png).resize(900, 560, { fit: "cover", position: "top" }).webp({ quality: 82 })
      .toFile(resolve("public/assets/projects", `${name}.webp`));
    console.log("  saved", name);
  } catch (error) {
    console.log("  FAILED", name, error.message);
  }
}
