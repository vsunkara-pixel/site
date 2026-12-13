// Builds the community pages (communities/<slug>.html) from scripts/communities-data.json.
// It copies the homepage's <header> and stylesheet so every page looks the same, and pulls
// the current listings out of the `homes` array in index.html, so the pages update whenever
// the listings on the homepage change. Usage: node scripts/communities.js <outDir> [<outDir>...]
const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");
const SITE = "https://venkarealty.com/";
const src = fs.readFileSync(path.join(root, "index.html"), "utf8");
const data = JSON.parse(fs.readFileSync(path.join(__dirname, "communities-data.json"), "utf8"));

const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const css = src.slice(src.indexOf("<style>") + 7, src.indexOf("</style>"));
const imgs = ["../assets/mark.png", "../assets/mark-white.png"];
let header = src.slice(src.indexOf("<header>"), src.indexOf("</header>") + 9)
  .replace(/data:image\/png;base64,[A-Za-z0-9+/=]+/g, () => imgs.shift() || "../assets/mark.png")
  .replace('href="#top"', 'href="../"').replace(/href="#/g, 'href="../#');

const PH = (src.match(/const PH="([^"]+)"/) || [])[1] || "";
const hm = src.match(/const homes=(\[[\s\S]*?\n\s*\]);/);
const homes = hm ? Function('"use strict";return ' + hm[1])() : [];
const money = n => "$" + Math.round(n).toLocaleString("en-US");
const lab = { sale: "For sale", rent: "For rent", sold: "Sold" };

const card = h => `<article class="card"><div class="art">${h.ph ? `<img src="${PH}${h.ph}-primaryphoto.jpg" alt="${esc(h.a)}, ${esc(h.t)}" loading="lazy" decoding="async" width="650" height="432" onerror="this.remove()">` : ""}<span class="pill p-${h.s}">${h.s === "sold" ? "Sold " + esc(h.d || "") : lab[h.s]}</span></div><div class="cb"><div class="pr">${money(h.p)}${h.s === "rent" ? "<small> /month</small>" : ""}</div><div class="ad">${esc(h.a)}</div><div class="tw">${esc(h.t)}</div><div class="sp"><span>${h.k === "town" ? "Townhouse" : "Single-family"}</span><span>${h.bd} bd</span><span>${h.ba} ba</span>${h.sf ? `<span>${h.sf.toLocaleString("en-US")} sq ft</span>` : ""}</div>${h.s !== "sold" ? `<a class="property-cta" href="#contact" data-property="${esc(h.a + ", " + h.t)}">Request details <span aria-hidden="true">↗</span></a>` : ""}</div></article>`;

const PAGE_CSS = `.cm{padding:28px 0 64px}.cm .in{padding:0 max(5vw,16px)}
.bc{font-size:.9rem;color:var(--mut);margin-bottom:10px}.bc a{color:var(--mut)}
.cm h1{font-size:clamp(2rem,4.5vw,3rem);margin:.2em 0 .3em}.cm h2{font-size:clamp(1.5rem,3vw,2rem);margin:0 0 14px}
.cm section{margin-top:48px}.cm .lede{max-width:70ch}
.cm ul.dt{padding-left:1.2em;max-width:75ch}.cm ul.dt li{margin:.35em 0}
.sd{display:grid;gap:10px;max-width:75ch}.sd a{font-weight:600}
.box{background:var(--soft);border-radius:16px;padding:18px 22px;max-width:75ch}
.cm .grid{margin-top:8px}.cm .art{background:var(--soft) url(../assets/mark.png) no-repeat center/28%}.cm .empty{color:var(--mut)}
.oth{display:flex;flex-wrap:wrap;gap:8px;list-style:none;padding:0}.oth a{display:inline-block;border:1px solid var(--line);border-radius:999px;padding:6px 14px;text-decoration:none;color:var(--ink)}
#contact form{max-width:720px}.cm p{margin:0 0 1em}`;

const FORM_JS = `(()=>{const LOADED=Date.now(),TO="https://formsubmit.co/ajax/venkarealty@gmail.com";
const f=document.getElementById("lead"),out=document.getElementById("fOut"),btn=f.querySelector("button[type=submit]");
document.querySelectorAll("[data-property]").forEach(a=>a.addEventListener("click",()=>{f.message.value="I would like more information about "+a.dataset.property+"."}));
f.addEventListener("submit",async e=>{e.preventDefault();out.hidden=false;
 const fake=()=>{out.textContent="Thanks. Your request is on its way to Venka.";f.reset()};
 if(f._honey.value||Date.now()-LOADED<3000){fake();return}
 const name=f.name.value.trim(),email=f.email.value.trim();
 if(!name||!email||!f.email.checkValidity()){out.textContent="Please add your name and a valid email so Venka can reply.";return}
 if(((f.message.value).match(/https?:\\/\\/|www\\./gi)||[]).length>1){out.textContent="Please remove links, or call or text Venka at (484) 636-6268.";return}
 try{if(Date.now()-(+localStorage.getItem("vr-sent")||0)<60000){out.textContent="You just sent a message. Please wait a minute, or call or text (484) 636-6268.";return}}catch(x){}
 const data={_template:"table",_honey:"",_blacklist:"crypto, bitcoin, casino, viagra, seo services, backlinks, loan offer",_subject:"Website inquiry: "+f.intent.value+" in "+f.dataset.town+" ("+name+")",_replyto:email,"Looking to":f.intent.value,Name:name,Phone:f.phone.value.trim()||"(not given)",Email:email,Area:f.dataset.town,Timeline:f.when.value,Message:f.message.value.trim()||"(no message)",Page:location.pathname};
 const classic=()=>{const h=document.createElement("form");h.method="POST";h.action=TO.replace("/ajax/","/");h.style.display="none";Object.entries({...data,_next:location.origin+location.pathname+"?sent=1#contact",_captcha:"true"}).forEach(([k,v])=>{const i=document.createElement("input");i.type="hidden";i.name=k;i.value=v;h.appendChild(i)});document.body.appendChild(h);h.submit()};
 btn.disabled=true;btn.textContent="Sending...";out.textContent="Sending...";
 try{const r=await fetch(TO,{method:"POST",headers:{"Content-Type":"application/json",Accept:"application/json"},body:JSON.stringify(data)});const j=await r.json().catch(()=>({}));
  if(!(r.ok&&String(j.success)==="true")){classic();return}
  out.textContent="Thanks, "+name+". Your message is on its way to Venka. For anything urgent, call or text (484) 636-6268.";f.reset();try{localStorage.setItem("vr-sent",Date.now())}catch(x){}
 }catch(x){classic()}finally{btn.disabled=false;btn.textContent="Send message"}});
if(/[?&]sent=1/.test(location.search)){out.hidden=false;out.textContent="Thanks. Your message was sent to Venka."}})();`;

function page(c) {
  const place = `${c.town}, ${c.st}`;
  const stName = c.st === "PA" ? "Pennsylvania" : "Delaware";
  const url = `${SITE}communities/${c.slug}.html`;
  const title = `${c.town}, ${c.st} Homes for Sale | Venka Realty`;
  const desc = `${c.town}, ${c.st} homes for sale and rent, community details, school districts and local help from Venka Reddy Sunkara, REALTOR® in PA and DE.`;
  const mine = homes.filter(h => c.match.some(m => h.t.startsWith(m)));
  const active = mine.filter(h => h.s !== "sold"), sold = mine.filter(h => h.s === "sold");
  const others = data.filter(o => o.slug !== c.slug);
  const ld = { "@context": "https://schema.org", "@graph": [
    { "@type": "WebPage", "@id": url, url, name: title, description: desc, inLanguage: "en-US",
      about: { "@type": "Place", name: place, containedInPlace: { "@type": "AdministrativeArea", name: `${c.county}, ${c.st}` } },
      publisher: { "@id": SITE + "#agent" } },
    { "@type": "RealEstateAgent", "@id": SITE + "#agent", name: "Venka Realty", url: SITE, telephone: "+1-484-636-6268",
      address: { "@type": "PostalAddress", streetAddress: "941 N Providence Road", addressLocality: "Media", addressRegion: "PA", postalCode: "19063", addressCountry: "US" },
      areaServed: { "@type": "Place", name: place } },
    { "@type": "BreadcrumbList", itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE },
      { "@type": "ListItem", position: 2, name: `${place} homes for sale`, item: url }] }] };
  return `<!DOCTYPE html>
<html lang="en" data-theme="light">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<meta name="keywords" content="${esc(`${c.town} homes for sale, ${c.town} ${c.st} real estate, homes for rent ${c.town}, ${c.town} realtor, ${c.county} realtor, Telugu speaking realtor ${c.town}, Venka Realty`)}">
<link rel="canonical" href="${url}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Venka Realty">
<meta property="og:url" content="${url}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:image" content="${SITE}assets/mark.png">
<link rel="icon" type="image/png" href="../assets/favicon.png">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Outfit:wght@500;600;700;800&family=Figtree:wght@400;500;600&display=swap">
<script type="application/ld+json">
${JSON.stringify(ld, null, 1)}
</script>
<style>${css}</style>
<style>${PAGE_CSS}</style>
</head>
<body>
${header}
<main class="cm"><div class="in">
<div class="bc" role="navigation" aria-label="Breadcrumb"><a href="../">Home</a> › Communities › ${esc(place)}</div>
<h1>${esc(c.town)}, ${esc(c.st)} Homes for Sale</h1>
<p class="lede">${esc(c.intro)}</p>
<p><a class="btn b1" href="#contact">Ask Venka about ${esc(c.town)}</a> <a class="btn" href="tel:+14846366268">Call or text (484) 636-6268</a></p>

<section id="listings" aria-labelledby="h-homes">
<h2 id="h-homes">Homes Venka has for sale and rent in ${esc(c.town)}</h2>
${active.length ? `<div class="grid">${active.map(card).join("")}</div>` : `<p class="empty">Venka doesn't have a ${esc(c.town)} listing on the site right now. New homes come on the market every week, so ask Venka to set up a search and you'll hear about matches first.</p>`}
${sold.length ? `<h3 style="margin-top:28px">Recently sold by Venka in ${esc(c.town)}</h3><div class="grid">${sold.map(card).join("")}</div>` : ""}
<p class="note" style="margin-top:14px">Listings and photos from public Bright MLS data shown on Homes.com. Photos belong to their listing brokers and photographers. Availability changes quickly, so call or text Venka for the latest.</p>
</section>

<section aria-labelledby="h-about">
<h2 id="h-about">About ${esc(c.town)}</h2>
<ul class="dt">${c.details.map(d => `<li>${esc(d)}</li>`).join("")}</ul>
</section>

<section aria-labelledby="h-schools">
<h2 id="h-schools">School districts</h2>
<div class="sd">
<p>${esc(c.schoolNote)}</p>
<ul class="dt">${c.schools.map(([n, u]) => `<li><a href="${u}" target="_blank" rel="noopener">${esc(n)}</a></li>`).join("")}</ul>
<p class="box">School boundaries follow township and street lines, not ZIP codes. Confirm the assigned schools for any address with the district before you buy. For school information, see the district's own site and the ${c.st === "PA" ? `<a href="https://www.education.pa.gov" target="_blank" rel="noopener">Pennsylvania Department of Education</a>` : `<a href="https://education.delaware.gov" target="_blank" rel="noopener">Delaware Department of Education</a>`}.</p>
</div>
</section>

<section aria-labelledby="h-market">
<h2 id="h-market">${esc(c.town)} market report</h2>
<p>Prices and days on market change month to month. Ask Venka for a current ${esc(c.town)} report with recent sales, active listings and price trends for the type of home you're interested in.</p>
</section>

<section id="contact" aria-labelledby="h-contact">
<h2 id="h-contact">Talk to Venka about ${esc(c.town)}</h2>
<p>Buying, selling, renting or investing in ${esc(c.town)}? Send a note and Venka will get back to you within one business day.</p>
<form id="lead" data-town="${esc(place)}" novalidate>
  <fieldset><legend>I'm looking to</legend><div class="seg">
    <input type="radio" name="intent" id="iBuy" value="Buy" checked><label for="iBuy">Buy</label>
    <input type="radio" name="intent" id="iSell" value="Sell"><label for="iSell">Sell</label>
    <input type="radio" name="intent" id="iRent" value="Rent"><label for="iRent">Rent</label>
    <input type="radio" name="intent" id="iLease" value="Lease out my home"><label for="iLease">Lease out my home</label>
  </div></fieldset>
  <div class="f2"><label for="fName">Name<input id="fName" name="name" autocomplete="name" required></label><label for="fPhone">Phone<input id="fPhone" name="phone" type="tel" autocomplete="tel"></label></div>
  <div class="f2"><label for="fEmail">Email<input id="fEmail" name="email" type="email" autocomplete="email" required></label><label for="fWhen">Timeline<select id="fWhen" name="when"><option>Within 3 months</option><option>3 to 6 months</option><option>6+ months</option><option>Just exploring</option></select></label></div>
  <label for="fMsg">Message<textarea id="fMsg" name="message" placeholder="Price range, bedrooms, streets or neighborhoods you like"></textarea></label>
  <input type="text" name="_honey" tabindex="-1" autocomplete="off" aria-hidden="true" style="position:absolute;left:-9999px;width:1px;height:1px">
  <button class="btn b1" type="submit" style="justify-self:start">Send message</button>
  <p class="msg" id="fOut" hidden></p>
</form>
</section>

<section aria-labelledby="h-more">
<h2 id="h-more">More communities</h2>
<ul class="oth">${others.map(o => `<li><a href="${o.slug}.html">${esc(o.town)}, ${o.st}</a></li>`).join("")}</ul>
</section>
</div></main>
<footer class="band"><div class="in"><div class="lg">
<p>Venka Reddy Sunkara is a licensed real estate salesperson in Pennsylvania (License RS-350408) and Delaware (License RS-0038692), affiliated with Tesla Realty Group, LLC, 941 N Providence Road, Media, PA 19063. Each office is independently owned and operated.</p>
<p>Information is deemed reliable but not guaranteed and should be independently verified. Venka Realty is committed to the Fair Housing Act and Equal Housing Opportunity.</p>
</div></div></footer>
<script>${FORM_JS}</script>
</body>
</html>
`;
}

const outs = process.argv.slice(2);
if (!outs.length) outs.push(root);
for (const o of outs) {
  const dir = path.join(o, "communities");
  fs.mkdirSync(dir, { recursive: true });
  for (const c of data) fs.writeFileSync(path.join(dir, c.slug + ".html"), page(c));
}
console.log(`communities: ${data.length} pages, ${homes.length} homes read from index.html`);
