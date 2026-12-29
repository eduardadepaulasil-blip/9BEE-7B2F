"use strict";
const path = require("path");
const { chromium } = require("playwright");

(async () => {
  const htmlPath = path.join(__dirname, "build-tablet-indice.html");
  const outPath = path.join(__dirname, "..", "tablet-indice.pdf");
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.goto("file://" + htmlPath, { waitUntil: "load" });
  await page.evaluate(() => document.fonts.ready);
  await page.pdf({ path: outPath, printBackground: true, preferCSSPageSize: true });
  await browser.close();
  console.log("Índice PDF gerado em:", outPath);
})().catch((err) => { console.error(err); process.exit(1); });
