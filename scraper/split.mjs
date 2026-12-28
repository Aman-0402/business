// Splits data/leads.json into one file per district in data/districts/.
// leads.json stays as it is. Add a district file to the dashboard with "Update data".
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { DISTRICTS } from "./lib.mjs";

/** Leads saved before districts existed were all Bokaro. */
export function splitByDistrict(leads) {
  const groups = {};
  for (const lead of leads) {
    const district = lead.district || "Bokaro";
    const state = lead.state || DISTRICTS[district.toLowerCase()]?.state || "Jharkhand";
    (groups[district] ??= []).push({ ...lead, state, district });
  }
  return groups;
}

export const slug = (district) => district.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const leads = JSON.parse(readFileSync("data/leads.json", "utf8"));
  const groups = splitByDistrict(leads);
  mkdirSync("data/districts", { recursive: true });
  for (const [district, list] of Object.entries(groups).sort(([a], [b]) => a.localeCompare(b))) {
    writeFileSync(`data/districts/${slug(district)}.json`, JSON.stringify(list));
    console.log(`${district.padEnd(10)} ${String(list.length).padStart(6)} leads -> data/districts/${slug(district)}.json`);
  }
  console.log(`${leads.length} leads in ${Object.keys(groups).length} files. data/leads.json was not changed.`);
}
