// Fetches Freddie Mac's weekly Primary Mortgage Market Survey averages (via FRED, no API key)
// and writes rates.json for the site's "Today's mortgage rates" section. Runs during the build.
// If the fetch fails, the existing rates.json (if any) is kept.
const fs = require("fs");
const URL = "https://fred.stlouisfed.org/graph/fredgraph.csv?id=MORTGAGE30US,MORTGAGE15US";
(async () => {
  try {
    const r = await fetch(URL, { headers: { "User-Agent": "site-build" } });
    if (!r.ok) throw new Error("HTTP " + r.status);
    const rows = (await r.text()).trim().split(/\r?\n/).slice(1).map(l => l.split(","));
    const ok = rows.filter(c => c.length >= 3 && !isNaN(parseFloat(c[1])) && !isNaN(parseFloat(c[2])));
    if (!ok.length) throw new Error("no data rows");
    const [d, a, b] = ok[ok.length - 1];
    const prev = ok[ok.length - 2];
    const out = {
      asOf: d, r30: +parseFloat(a).toFixed(2), r15: +parseFloat(b).toFixed(2),
      prev30: prev ? +parseFloat(prev[1]).toFixed(2) : null, prev15: prev ? +parseFloat(prev[2]).toFixed(2) : null,
      source: "Freddie Mac Primary Mortgage Market Survey (via FRED)",
      fetched: new Date().toISOString()
    };
    fs.writeFileSync("rates.json", JSON.stringify(out, null, 2) + "\n");
    console.log("rates.json:", out);
  } catch (e) {
    console.warn("Could not refresh mortgage rates:", e.message);
  }
})();
