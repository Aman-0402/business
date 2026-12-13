// Adds Google review counts from a gosom/google-maps-scraper JSON Lines file to data/leads.json.
// Usage: npm run reviews -- path/to/results.jsonl
import { readFileSync, renameSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { addReviews } from "./lib.mjs";

const source = process.argv[2];
if (!source) {
  console.error("Usage: npm run reviews -- path/to/results.jsonl");
  process.exit(1);
}
const file = fileURLToPath(new URL("../data/leads.json", import.meta.url));
const leads = JSON.parse(readFileSync(file, "utf8"));
const results = readFileSync(source, "utf8").split("\n").flatMap((line) => {
  try {
    return [JSON.parse(line)];
  } catch {
    return []; // blank or half-written last line
  }
});
const counted = addReviews(leads, results);
writeFileSync(`${file}.tmp`, JSON.stringify(leads, null, 2));
renameSync(`${file}.tmp`, file);
console.log(`${results.length} results read. ${counted} of ${leads.length} leads now have a review count.`);
