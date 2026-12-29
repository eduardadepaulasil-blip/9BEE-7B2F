"use strict";
const path = require("path");
const { chromium } = require("playwright");

(async () => {
  const htmlPath = path.join(__dirname, "..", "planner.html");
  const outPath = path.join(__dirname, "..", "planner-2027-vertical-lote1.pdf");

  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.goto("file://" + htmlPath, { waitUntil: "load" });
  await page.evaluate(() => document.fonts.ready);

  await page.pdf({ path: outPath, printBackground: true, preferCSSPageSize: true });

  await browser.close();
  console.log("PDF gerado em:", outPath);
})().catch((err) => { console.error(err); process.exit(1); });
