// Keeps data/chunks/leads-0001.json, leads-0002.json ... with at most 5000 leads each.
// A lead stays in the file it was first put in (its details are updated there). New leads fill the
// last file, and a new file starts when it holds 5000. leads.json is not changed.
// Also refreshes the per-district files in data/districts/.
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { splitByDistrict, slug } from "./split.mjs";

export const CHUNK_SIZE = 5000;
const name = (n) => `leads-${String(n).padStart(4, "0")}.json`;

/** Pure: puts `leads` into `chunks` (array of arrays). Returns the new chunks and which changed. */
export function syncChunks(chunks, leads, size = CHUNK_SIZE) {
  const now = new Map(leads.map((l) => [l.id, l]));
  const where = new Map();
  const next = chunks.map((chunk, i) => {
    const kept = [];
    for (const old of chunk) {
      const lead = now.get(old.id);
      if (!lead || where.has(old.id)) continue; // removed from leads.json, or a duplicate
      where.set(old.id, i);
      kept.push(lead);
    }
    return kept;
  });
  const changed = new Set();
  next.forEach((chunk, i) => {
    if (JSON.stringify(chunk) !== JSON.stringify(chunks[i])) changed.add(i);
  });
  for (const lead of leads) {
    if (where.has(lead.id)) continue;
    let last = next.length - 1;
    if (last < 0 || next[last].length >= size) next.push([]), last++;
    next[last].push(lead);
    where.set(lead.id, last);
    changed.add(last);
  }
  return { chunks: next, changed: [...changed].sort((a, b) => a - b) };
}

export function readChunks(dir) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter((f) => /^leads-\d{4}\.json$/.test(f))
    .sort()
    .map((f) => JSON.parse(readFileSync(`${dir}/${f}`, "utf8")));
}

export function run(leadsFile = "data/leads.json", dir = "data/chunks", districtsDir = "data/districts") {
  const leads = JSON.parse(readFileSync(leadsFile, "utf8"));
  mkdirSync(dir, { recursive: true });
  const { chunks, changed } = syncChunks(readChunks(dir), leads);
  for (const i of changed) writeFileSync(`${dir}/${name(i + 1)}`, JSON.stringify(chunks[i]));
  writeFileSync(`${dir}/index.json`, JSON.stringify({ size: CHUNK_SIZE, total: leads.length, files: chunks.map((c, i) => ({ file: name(i + 1), leads: c.length })) }));
  mkdirSync(districtsDir, { recursive: true });
  const groups = splitByDistrict(leads);
  for (const [district, list] of Object.entries(groups)) writeFileSync(`${districtsDir}/${slug(district)}.json`, JSON.stringify(list));
  return { total: leads.length, files: chunks.length, changed: changed.length, districts: Object.keys(groups).length };
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const r = run();
  console.log(`${r.total} leads in ${r.files} chunk files of up to ${CHUNK_SIZE} (${r.changed} written) in data/chunks/, and ${r.districts} district files in data/districts/.`);
}
