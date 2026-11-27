// Writes data.json (format breach-breakout-atlas/1, see SCHEMA.md at the repo root)
// from data.js, so the hub can read this compilation. Run from this folder:
//   node tools/export.mjs
import { readFileSync, writeFileSync } from "node:fs";
import vm from "node:vm";

const here = new URL("../", import.meta.url);
const ctx = {};
vm.createContext(ctx);
vm.runInContext(readFileSync(new URL("data.js", here), "utf8") +
  "\n;globalThis.__d={META,EVENTS,SOURCES,HUB};", ctx);
const { META, EVENTS, SOURCES, HUB } = ctx.__d;

const records = [];
const skipped = [];
for (const e of EVENTS) {
  const h = HUB[e.id];
  if (h === undefined) throw new Error(`No HUB entry for ${e.id}`);
  if (h === null) { skipped.push(e.id); continue; }
  const ai = e.lane === "ai";
  const claims = e.claimed.length ? " Claimed, unverified: " + e.claimed.join("; ") + "." : "";
  records.push({
    id: `${e.id}-${e.disc.d.slice(0, 7)}`,
    track: ai ? "ai" : e.lane === "context" ? "context" : "education",
    sector: h.sector,
    organization: h.org,
    title: e.title.length > 79 ? e.title.slice(0, 78) + "…" : e.title,
    status: "confirmed",
    confirmed_by: h.by,
    type: ai ? null : h.type,
    ai_category: ai ? h.aiCat : null,
    models: ai ? (h.models ?? null) : null,
    disclosed: e.disc.d,
    occurred: h.occurred,
    occurred_start: e.occ && e.occ.p === "day" ? e.occ.d : null,
    country: h.country,
    state: h.state ?? null,
    people_affected: h.people ?? null,
    people_affected_note: h.peopleNote ?? null,
    actor: h.actor ?? (e.actor && !/^(Not named|Model|Models|Deployed|Lab)/.test(e.actor) ? e.actor : null),
    data_involved: h.data ?? null,
    summary: e.what,
    limits: h.limits + claims,
    lesson: null,
    sources: e.src.map(id => {
      const s = SOURCES[id];
      const [publisher, ...rest] = s.t.split(" · ");
      return { url: s.u, publisher, title: rest.join(" · ") || publisher, date: null,
               kind: s.p ? "primary" : "press", read: Boolean(s.r) };
    }),
    checked: META.checked,
    ...(ai ? { aggregate: Boolean(h.aggregate), what_it_reached: h.reached ?? null, detected_by: h.detected ?? null } : {})
  });
}

const bundle = {
  schema: "breach-breakout-atlas/1",
  meta: {
    asOf: META.checked,
    harness: "claude-cloud",
    note: "Exported from data.js by tools/export.mjs. 'read' is true only where the compiler opened the page.",
    skipped
  },
  records
};
writeFileSync(new URL("data.json", here), JSON.stringify(bundle, null, 1) + "\n");
const unread = records.filter(r => !r.sources.some(s => s.read)).map(r => r.id);
console.log(`data.json: ${records.length} records; skipped ${skipped.join(", ") || "none"}`);
console.log(`records with no opened source (${unread.length}): ${unread.join(", ")}`);
