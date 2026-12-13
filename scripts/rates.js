// Fetches Optimal Blue Mortgage Market Indices (OBMMI, daily, published on FRED, no API key)
// and writes rates.json for the site's "Current mortgage rates" box. Runs during the build.
// A series that fails is left out; if every series fails, the existing rates.json (if any) is kept.
const fs = require("fs");
const SERIES = [
  { id: "OBMMIC30YF", label: "30-year fixed", yrs: 30 },
  { id: "OBMMIC15YF", label: "15-year fixed", yrs: 15 },
  { id: "OBMMIFHA30YF", label: "30-year FHA", yrs: 30 },
  { id: "OBMMIVA30YF", label: "30-year VA", yrs: 30 },
  { id: "OBMMIJUMBO30YF", label: "30-year jumbo", yrs: 30 }
];
const start = new Date(Date.now() - 45 * 864e5).toISOString().slice(0, 10);
const one = async s => {
  const r = await fetch(`https://fred.stlouisfed.org/graph/fredgraph.csv?id=${s.id}&cosd=${start}`, { headers: { "User-Agent": "site-build" } });
  if (!r.ok) throw new Error(s.id + " HTTP " + r.status);
  const rows = (await r.text()).trim().split(/\r?\n/).slice(1).map(l => l.split(",")).filter(c => !isNaN(parseFloat(c[1])));
  if (!rows.length) throw new Error(s.id + " no data");
  const [d, v] = rows[rows.length - 1], p = rows[rows.length - 2];
  return { ...s, asOf: d, rate: +parseFloat(v).toFixed(2), prev: p ? +parseFloat(p[1]).toFixed(2) : null };
};
(async () => {
  const got = await Promise.allSettled(SERIES.map(one));
  const items = got.filter(g => g.status === "fulfilled").map(g => g.value);
  got.filter(g => g.status === "rejected").forEach(g => console.warn("rates:", g.reason.message));
  if (!items.length) { console.warn("Could not refresh mortgage rates; keeping existing rates.json if present"); return; }
  const asOf = items.map(i => i.asOf).sort().pop();
  const out = { source: "Optimal Blue Mortgage Market Indices (via FRED)", asOf, items, fetched: new Date().toISOString() };
  fs.writeFileSync("rates.json", JSON.stringify(out, null, 2) + "\n");
  console.log("rates.json:", JSON.stringify(out));
})();
