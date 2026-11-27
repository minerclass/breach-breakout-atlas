// Checks data.js before you commit. Run from this harness folder:
//   node tools/validate.mjs
// Exits with code 1 if anything is wrong.
import { readFileSync } from "node:fs";
import vm from "node:vm";

const code = readFileSync(new URL("../data.js", import.meta.url), "utf8");
const ctx = {};
vm.createContext(ctx);
vm.runInContext(code + "\n;globalThis.__d={META,HEADLINES,LANES,LANE_ORDER,STATUS,LABS,RUNGS,EVENTS,SOURCES,QUARTERS,HUB};", ctx);
const { META, HEADLINES, LANES, STATUS, LABS, RUNGS, EVENTS, SOURCES, QUARTERS, HUB } = ctx.__d;

const errors = [], warns = [];
const iso = /^\d{4}-\d{2}-\d{2}$/;
const ms = s => Date.parse(s + "T00:00:00Z");
const ids = new Set();
const usedSources = new Set();

if (!iso.test(META.checked)) errors.push(`META.checked must be YYYY-MM-DD, got ${META.checked}`);
if (!iso.test(META.windowStart) || !iso.test(META.windowEnd)) errors.push("META.windowStart/windowEnd must be YYYY-MM-DD");
if (!Array.isArray(HEADLINES) || HEADLINES.some(h => !h.k || !h.p || !h.s)) errors.push("Each HEADLINES item needs k, p and s");

for (const e of EVENTS) {
  const at = `EVENTS[${e.id || "?"}]`;
  if (!e.id || !/^[a-z0-9-]+$/.test(e.id)) errors.push(`${at}: id must be a lowercase slug`);
  if (ids.has(e.id)) errors.push(`${at}: duplicate id`);
  ids.add(e.id);
  if (!LANES[e.lane]) errors.push(`${at}: unknown lane "${e.lane}"`);
  if (!STATUS[e.status]) errors.push(`${at}: unknown status "${e.status}"`);
  for (const f of ["title", "what", "scale", "actor"]) if (!e[f]) errors.push(`${at}: missing ${f}`);
  if (e.lane !== "ai" && !e.where) errors.push(`${at}: missing where`);
  if (!Array.isArray(e.confirmed) || !e.confirmed.length) errors.push(`${at}: needs at least one confirmed fact`);
  if (!Array.isArray(e.claimed)) errors.push(`${at}: claimed must be an array (use [] if none)`);
  if (e.status === "partial" && !e.claimed.length) warns.push(`${at}: status "partial" usually has at least one claimed item`);
  for (const k of ["occ", "disc"]) {
    const v = e[k];
    if (k === "disc" && !v) { errors.push(`${at}: missing disc (first public acknowledgment)`); continue; }
    if (!v) continue;
    if (!iso.test(v.d)) errors.push(`${at}.${k}: date must be YYYY-MM-DD`);
    if (!["day", "month"].includes(v.p)) errors.push(`${at}.${k}: p must be "day" or "month"`);
    if (ms(v.d) < ms(META.windowStart) || ms(v.d) >= ms(META.windowEnd)) errors.push(`${at}.${k}: ${v.d} is outside the META window; extend windowEnd?`);
    if (ms(v.d) > ms(META.checked)) errors.push(`${at}.${k}: ${v.d} is after META.checked`);
  }
  if (e.occ && e.disc && ms(e.occ.d) > ms(e.disc.d)) errors.push(`${at}: occ is after disc`);
  if (e.lane === "ai") {
    if (!LABS[e.lab]) errors.push(`${at}: lab "${e.lab}" is not in LABS (add it with a colour variable)`);
    if (e.lab2 && !LABS[e.lab2]) errors.push(`${at}: lab2 "${e.lab2}" is not in LABS`);
    if (!RUNGS.some(r => r.id === e.rung)) errors.push(`${at}: unknown rung "${e.rung}"`);
    if (!e.instructed || !e.real) errors.push(`${at}: AI entries need instructed and real`);
    if (!e.discBy) errors.push(`${at}: AI entries need discBy (who disclosed it)`);
  }
  if (!(e.id in HUB)) errors.push(`${at}: needs a HUB entry (or null with a reason) for data.json`);
  else if (HUB[e.id] && !(e.src || []).some(s => SOURCES[s] && SOURCES[s].r)) warns.push(`${at}: no source marked r:1 (opened); the repo validator will reject it`);
  if (!Array.isArray(e.src) || !e.src.length) errors.push(`${at}: needs at least one source`);
  for (const s of e.src || []) { usedSources.add(s); if (!SOURCES[s]) errors.push(`${at}: source "${s}" is not defined in SOURCES`); }
}
for (const q of QUARTERS) {
  usedSources.add(q.src);
  if (!SOURCES[q.src]) errors.push(`QUARTERS ${q.q}: source "${q.src}" missing`);
  if (q.k12 !== null && q.k12 + q.higher > q.total) errors.push(`QUARTERS ${q.q}: k12 + higher exceeds total`);
}
for (const [id, s] of Object.entries(SOURCES)) {
  if (!s.t || !/^https?:\/\//.test(s.u || "")) errors.push(`SOURCES[${id}]: needs t and an http(s) URL`);
  if (!usedSources.has(id) && !["cmp_h1_edu", "govtech_h1", "dataprism"].includes(id)) warns.push(`SOURCES[${id}]: not cited by any entry`);
}

const byLane = {};
for (const e of EVENTS) byLane[e.lane] = (byLane[e.lane] || 0) + 1;
console.log(`checked ${META.checked} · ${EVENTS.length} entries · ${Object.entries(byLane).map(([k, v]) => `${k} ${v}`).join(", ")} · ${Object.keys(SOURCES).length} sources`);
warns.forEach(w => console.log("warn  " + w));
errors.forEach(e => console.log("ERROR " + e));
if (errors.length) { console.log(`${errors.length} error(s).`); process.exit(1); }
console.log("OK");
