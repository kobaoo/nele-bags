// Отладочные скриншоты: node scripts/shot.mjs <url> <out.png> [ширина] [высота] [full]
import puppeteer from "puppeteer-core";

const [, , url, out, w = "1280", h = "900", full] = process.argv;
const browser = await puppeteer.launch({
  executablePath:
    process.env.CHROME ??
    "C:/Program Files/Google/Chrome/Application/chrome.exe",
});
const page = await browser.newPage();
await page.setViewport({ width: +w, height: +h });
await page.goto(url, { waitUntil: "networkidle0", timeout: 45000 });
await page.screenshot({ path: out, fullPage: Boolean(full) });
await browser.close();
