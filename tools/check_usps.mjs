// Self-check of the USP paragraphs: node tools/check_usps.mjs [--all]
// Needs the private data/products.json. Fails on empty / odd text, wrong material claims and invented numbers.
import { readFileSync } from "node:fs";
import { uspFor, uspText } from "../js/usps.js";

const list = JSON.parse(readFileSync(new URL("../data/products.json", import.meta.url), "utf8"));
const src = readFileSync(new URL("../js/usps.js", import.meta.url), "utf8");
const bad = [], seen = new Map();
let generic = 0;
const must = {   // cases that were wrong once
  KA910011: /brass body/, KA910010: /stainless steel body/, KB111065: /3-Way/, KSP906: /drain/,
  KA550022: /head is made of light, rust-proof ABS.*stainless steel shower arm/, "KA570026-GBK": /^(?!.*15” head)/,
  "KBWOR0001-GBK": /2-in-1 Space-Saving/, "KAJ0469-PN": /cistern KAJ0533, KAJ0534 and KAJ0535/, KBWMCB001: /^(?!.*40 mm)/, KB111022: /40 mm/,
};
for (const [code, re] of Object.entries(must)) {
  const p = list.find((x) => x.code === code);
  if (!p || !re.test(uspText(p))) bad.push(`${code}: expected ${re}\n    ${p && uspText(p)}`);
}
for (const p of list) {
  const u = uspFor(p), t = uspText(p), own = [p.name, p.variant, p.details].join(" ");
  const fail = (why) => bad.push(`${p.code} | ${own.slice(0, 110)}: ${why}\n    ${t}`);
  if (u.generic) { generic++; fail("no rule"); }
  if (/undefined|null|NaN|\(\)| {2}| ,| \.|\.\.|\b0-(Way|Outlet)|\[object/.test(t)) fail("odd text");
  if (t.length < 70 || t.length > 450) fail(`length ${t.length}`);
  if (!/\.$/.test(t)) fail("full stop");
  if (/1101[67](-|$)/.test(p.code) && !/bath spout.*NEOPERL aerator/i.test(t)) fail("bath spout without its NEOPERL aerator");
  // materials: no brass, PVD or cartridge on plastic, steel or ceramic
  const ceramic = ["Sanitaryware", "Toilet", "Basin", "Vanity"].includes(p.category);
  const plastic = /\b(ABS|SS|POM|PVC|SUS|Stainless)\b/i.test(own) && !/brass/i.test(own);
  if ((ceramic || plastic) && /brass|PVD|cartridge/i.test(t) && !/SUS 304 Body|THERMOSTAT|Pop-Up Drainer/i.test(own)) fail("material claim");
  if (p.collection !== "AURUM" && /PVD/.test(t)) fail("PVD outside Aurum");
  if (/without[^)]*seat/i.test(own) && /seat cover/.test(t)) fail("sold without a seat cover");
  // every number comes from the product itself or is written in the rules
  for (const x of t.match(/\d+(?:\.\d+)?/g) || []) if (!own.includes(x) && !src.includes(x)) fail(`number ${x}`);
  if (!seen.has(t)) seen.set(t, []);
  seen.get(t).push(p);
}
if (process.argv.includes("--all")) for (const [t, c] of seen) console.log(`${c.length}x ${c[0].code} | ${[c[0].name, c[0].variant, c[0].details].join(" ; ")}\n   => ${t}`);
console.log(`${list.length} products, ${seen.size} different paragraphs, ${generic} without a rule, ${bad.length} problems`);
if (bad.length) { console.log(bad.slice(0, 60).join("\n")); process.exit(1); }
