// Scrapes Google Maps listings into data/leads.json.
// Usage: npm run scrape -- coaching [more categories] [--district dhanbad] [--near "Sector 4"] [--limit 20] [--headed] [--redo]
// Finished searches are written to data/searches.json and skipped next time. --redo searches them all again.
import { mkdirSync, readFileSync, renameSync, writeFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { chromium } from "playwright";
import { betterArea } from "../src/areas.js";
import { CATEGORIES, DISTRICTS, placeId, toMobile, websiteStatus } from "./lib.mjs";

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: { limit: { type: "string" }, near: { type: "string" }, district: { type: "string", default: "bokaro" }, headed: { type: "boolean" }, redo: { type: "boolean" } },
});
const limit = values.limit ? Number(values.limit) : Infinity;
if (!Object.hasOwn(DISTRICTS, values.district)) {
  console.error(`Unknown district. Use one of: ${Object.keys(DISTRICTS).join(", ")}`);
  process.exit(1);
}
const district = DISTRICTS[values.district];
const areas = values.near ? [`${values.near}, ${district.city}`] : district.areas;
if (!positionals.length || !positionals.every((c) => Object.hasOwn(CATEGORIES, c)) || !(limit > 0)) {
  console.error(`Usage: npm run scrape -- <${Object.keys(CATEGORIES).join("|")}>... [--district ${Object.keys(DISTRICTS).join("|")}] [--near "Sector 4"] [--limit N] [--headed]`);
  process.exit(1);
}

const dataDir = fileURLToPath(new URL("../data/", import.meta.url));
const file = `${dataDir}leads.json`;
mkdirSync(dataDir, { recursive: true });
const leads = new Map(
  (existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : []).map((l) => [l.id, l]),
);

/** Searches that ran to the end, with the day they finished. A restart does not repeat them. */
const doneFile = `${dataDir}searches.json`;
const done = existsSync(doneFile) ? JSON.parse(readFileSync(doneFile, "utf8")) : {};
function saveDone() {
  writeFileSync(`${doneFile}.tmp`, JSON.stringify(done));
  renameSync(`${doneFile}.tmp`, doneFile);
}
let skippedDone = 0;

/** Listings opened and found outside the district. Remembered so no later search opens them again. */
const outsideFile = `${dataDir}outside.json`;
const outsideAll = existsSync(outsideFile) ? JSON.parse(readFileSync(outsideFile, "utf8")) : {};
const outside = new Set(outsideAll[district.name] ?? []);
function saveOutside() {
  outsideAll[district.name] = [...outside];
  writeFileSync(`${outsideFile}.tmp`, JSON.stringify(outsideAll));
  renameSync(`${outsideFile}.tmp`, outsideFile);
}

function save() {
  writeFileSync(`${file}.tmp`, JSON.stringify([...leads.values()], null, 2));
  renameSync(`${file}.tmp`, file);
}

const progressFile = `${dataDir}progress.json`;
const startedAt = Date.now();
let searchesDone = 0;
let activeMs = 0;
let lastWrite = startedAt;
/** Read by `npm run eta`. Holds counts only, no lead data. */
function writeProgress(finished = false) {
  // A gap over 30 minutes is a stall or a sleeping laptop, not scraping time.
  const gap = Date.now() - lastWrite;
  if (gap < 30 * 60 * 1000) activeMs += gap;
  lastWrite = Date.now();
  writeFileSync(progressFile, JSON.stringify({
    district: district.name, startedAt, updatedAt: Date.now(), total: terms.length * areas.length,
    done: searchesDone, added, finished, activeMs,
  }));
}

const pause = () => new Promise((r) => setTimeout(r, 2000 + Math.random() * 2000));

async function open(page, url) {
  try {
    await page.goto(url, { waitUntil: "domcontentloaded", timeout: 45000 });
  } catch (err) {
    if (!/ERR_(INTERNET_DISCONNECTED|NETWORK_CHANGED|NAME_NOT_RESOLVED)/.test(err.message)) throw err;
    throw new Error("No internet connection. Stopping. Run the same command again to resume.");
  }
  if (/\/sorry\/|consent\.google/.test(page.url())) {
    throw new Error(`Google blocked or interrupted the scraper at ${page.url()}. Stopping.`);
  }
}

/** Place URLs for one search, scrolling the result list to its end. */
async function search(page, query) {
  await open(page, `https://www.google.com/maps/search/${encodeURIComponent(query)}?hl=en`);
  const feed = page.locator('div[role="feed"]');
  await feed.waitFor({ timeout: 20000 });
  const links = page.locator('a[href*="/maps/place/"]');
  let last = 0;
  let still = 0;
  while (still < 3 && last < limit) {
    await feed.evaluate((el) => el.scrollTo(0, el.scrollHeight));
    await pause();
    const count = await links.count();
    still = count === last ? still + 1 : 0;
    last = count;
  }
  return links.evaluateAll((els) => els.map((a) => a.href));
}

async function readPlace(page, url) {
  await open(page, url);
  await page.locator("h1.DUwDvf").waitFor({ timeout: 20000 });
  await page.locator('[data-item-id="address"]').waitFor({ timeout: 8000 }).catch(() => {});
  return page.evaluate(() => {
    const text = (sel) => document.querySelector(sel)?.textContent?.trim() ?? "";
    const label = (sel) =>
      document.querySelector(sel)?.getAttribute("aria-label")?.replace(/^[^:]+:\s*/, "").trim() ?? "";
    return {
      name: text("h1.DUwDvf"),
      type: text('button[jsaction*="category"]'),
      address: label('[data-item-id="address"]'),
      phone: label('[data-item-id^="phone:tel:"]'),
      website: document.querySelector('a[data-item-id="authority"]')?.href ?? "",
      rating: Number(text('div.F7nice span[aria-hidden="true"]')) || null,
    };
  });
}

const browser = await chromium.launch({ channel: "chrome", headless: !values.headed });
let added = 0;
let failures = 0; // in a row; Google may be throttling, so stop instead of hammering
const failed = () => {
  if (++failures >= 8) throw new Error("8 failures in a row, Google may be throttling or the network is bad. Stopping. Wait and run the same command again.");
};
const terms = positionals.flatMap((category) => CATEGORIES[category].map((term) => ({ category, term })));
try {
  const page = await browser.newPage({ locale: "en-IN" });
  const seen = new Set();
  writeProgress();
  for (const { category, term } of terms) {
    for (const area of areas) {
      if (added >= limit) break;
      const query = `${term} in ${area}, ${district.state}`;
      if (!values.redo && done[query]) {
        skippedDone++;
        searchesDone++;
        if (skippedDone % 10 === 0) writeProgress();
        continue;
      }
      let listingFailed = false;
      let urls;
      try {
        urls = await search(page, query);
      } catch (err) {
        if (err.message.includes("Stopping")) throw err;
        console.warn(`Search failed: ${query}: ${err.message.split("\n")[0]}`);
        searchesDone++; writeProgress();
        failed();
        continue;
      }
      const known = urls.filter((url) => leads.has(placeId(url))).length;
      console.log(`${query}: ${urls.length} results, ${known} already saved`);
      if (urls.length) failures = 0;
      for (const url of urls) {
        if (added >= limit) break;
        const id = placeId(url);
        // Saved on an earlier run: do not open it again.
        if (seen.has(id) || leads.has(id) || outside.has(id)) continue;
        seen.add(id);
        await pause();
        try {
          const place = await readPlace(page, url);
          if (!place.name) continue;
          if (!district.has(place.address)) { outside.add(id); continue; }
          leads.set(id, {
            id,
            ...place,
            category,
            state: district.state,
            district: district.name,
            area: betterArea(district.areaOf(place.address), district.name, place.address),
            mobile: toMobile(place.phone),
            websiteStatus: websiteStatus(place.website),
            sourceUrl: url,
            collectedAt: new Date().toISOString(),
          });
          added++;
          failures = 0;
          save();
          console.log(`  ${added}. ${place.name}`);
        } catch (err) {
          if (err.message.includes("Stopping")) throw err;
          console.warn(`  skipped one listing: ${err.message.split("\n")[0]}`);
          listingFailed = true;
          failed();
        }
      }
      // Only a search that opened every listing is finished. One that was cut short is tried again.
      if (!listingFailed && added < limit) {
        done[query] = new Date().toISOString();
        saveDone();
        saveOutside();
      }
      searchesDone++; writeProgress();
    }
  }
} finally {
  await browser.close();
  saveOutside();
  writeProgress(searchesDone >= terms.length * areas.length);
  if (skippedDone) console.log(`Skipped ${skippedDone} searches finished on an earlier run (--redo to search them again).`);
  console.log(`Saved ${added} this run, ${leads.size} total in data/leads.json`);
  try {
    const { run: syncChunkFiles } = await import("./chunks.mjs");
    const r = syncChunkFiles();
    console.log(`Chunks: ${r.total} leads in ${r.files} files of up to 5000 (data/chunks/), ${r.districts} district files (data/districts/).`);
  } catch (error) {
    console.log(`Could not update the chunk files: ${error.message}`);
  }
}
