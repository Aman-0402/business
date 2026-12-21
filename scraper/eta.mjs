// Live countdown for the running scrape. Usage: npm run eta
// Reads data/progress.json, written by scrape.mjs after every search.
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const file = fileURLToPath(new URL("../data/progress.json", import.meta.url));
const read = () => { try { return JSON.parse(readFileSync(file, "utf8")); } catch { return null; } };
const clock = (ms) => {
  const s = Math.max(0, Math.round(ms / 1000));
  return `${String(Math.floor(s / 3600)).padStart(2, "0")}:${String(Math.floor(s / 60) % 60).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
};

let p = read();
let lastRead = 0;
setInterval(() => {
  if (Date.now() - lastRead > 5000) { p = read() ?? p; lastRead = Date.now(); }
  if (!p) return void process.stdout.write("\rNo scrape has written progress yet.        ");
  const now = Date.now();
  const frac = p.total ? p.done / p.total : 0;
  const bar = "#".repeat(Math.round(frac * 30)).padEnd(30, ".");
  let line;
  if (p.finished) line = `${p.district}: finished. ${p.added} new leads.`;
  else if (now - p.updatedAt > 10 * 60 * 1000) line = `${p.district}: no update for ${Math.round((now - p.updatedAt) / 60000)} min. Scraper may have stopped.`;
  else if (p.done < 3) line = `${p.district} [${bar}] ${p.done}/${p.total} searches. Measuring speed...`;
  else {
    const left = ((p.activeMs ?? p.updatedAt - p.startedAt) / p.done) * (p.total - p.done) - (now - p.updatedAt);
    line = `${p.district} [${bar}] ${p.done}/${p.total} searches, ${p.added} new leads. About ${clock(left)} left`;
  }
  process.stdout.write(`\r${line.padEnd(110)}`);
}, 1000);
