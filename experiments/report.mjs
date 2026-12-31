import { readFileSync, writeFileSync, existsSync } from "node:fs";
const dir = "test-results/";
const rows = JSON.parse(readFileSync(dir + "results.json", "utf8"));
const labels = {
  next: "Next.js · Suspense",
  nextQuery: "Next.js · Query",
  astro: "Astro · Server island",
  astroQuery: "Astro · React Query",
  kit: "SvelteKit",
  plain: "Fetch",
  htmx: "htmx",
  team: "shadcn · Table",
  vue: "Vue · Directory",
  reserved: "Reserved card",
  shadow: "Shadow DOM",
  html: "HTML",
};
const escape = (value) =>
  String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
const format = (n) => (n == null ? "—" : (n > 0 ? "+" : "") + Number(n.toFixed(2)));
function item(row) {
  const { site, name, mode, width, pass, error, height, columnShift } = row;
  const path = dir + [name, site, mode, width].join("-");
  const states = pass ? ["pending", "loaded"] : ["failure"];
  const images = states
    .map((state) => {
      const file = path + "-" + state + ".png";
      if (!existsSync(file)) return "";
      return `<figure><figcaption>${state}</figcaption><img loading="lazy" alt="${state} ${labels[site]}" src="data:image/png;base64,${readFileSync(file).toString("base64")}"></figure>`;
    })
    .join("");
  return `<details data-engine="${name}" data-site="${site}" data-result="${pass}">
  <summary><span>${labels[site]}</span><span>${name}</span><span>${mode} · ${width}</span><b>${format(height)}</b><b>${format(columnShift)}</b><em>${pass ? "Pass" : "Fail"}</em></summary>
  ${error ? "<pre>" + escape(error) + "</pre>" : ""}
  ${images ? '<div class="pair">' + images + "</div>" : "<p>No image for this scenario. See the assertions in verify.mjs.</p>"}
 </details>`;
}
const options = (items) =>
  [...new Set(items)]
    .map((key) => `<option value="${key}">${labels[key] ?? key}</option>`)
    .join("");
const html = `<!doctype html><html lang="en"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>Bones integration results</title>
<style>
body{font:15px/1.5 system-ui;color:#162b32;background:#f6f8f8;padding:clamp(12px,4vw,44px);margin:auto;max-width:1000px}
h1{font-size:32px;letter-spacing:-.04em;line-height:1.2;margin:.3em 0}p{color:#50656b;max-width:76ch}
nav{display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin:22px 0}
select{font:inherit;padding:6px;border:1px solid #c0cbcd;border-radius:6px;background:white}
summary,.head{display:grid;gap:6px;grid-template-columns:2fr 1fr 1.4fr 1fr 1fr .6fr;align-items:center;padding:10px;font-variant-numeric:tabular-nums}
summary{cursor:pointer;list-style:none}summary:hover,details[open]{background:#e9f2f2}
summary span:first-child:before{content:'＋ ';color:#427576}
details[open] summary span:first-child:before{content:'− '}
details{border-top:1px solid #d4dede}em{font-style:normal;font-weight:600;color:#07715d}
[data-result=false] em{color:#a22d26}.head,figcaption{color:#526b71;font-size:13px;font-weight:600}
.pair{display:flex;gap:12px;padding:14px}figure{margin:0;flex:1;min-width:0}img{max-width:100%;margin-top:6px}figcaption{text-transform:capitalize}pre{white-space:pre-wrap;overflow-wrap:anywhere}
@media(max-width:680px){summary,.head{font-size:12px;grid-template-columns:1fr 1fr 1fr}.pair{flex-direction:column}}
</style>
<h1>Bones integration results</h1>
<strong>${rows.filter((r) => r.pass).length} of ${rows.length} scenarios passed</strong>
<p>${[...new Set(rows.map((r) => r.name + " " + r.version))].join(" · ")}</p>
<p>Expand a row to compare the pending and loaded states. Height tracks the panel. Column tracks the horizontal position of the seats column. Changes are in CSS pixels. A dash means the test made no such measurement.</p>
<p>Some passing cases intentionally reproduce movement or missing bars. Check long text, automatic table widths, variable row counts and the shadow root without its own stylesheet.</p>
<nav><select aria-label="Site"><option value="">All sites</option>${options(rows.map((r) => r.site))}</select>
<select aria-label="Browser"><option value="">All browsers</option>${options(rows.map((r) => r.name))}</select>
<select aria-label="Result"><option value="">All results</option><option value="true">Passed</option><option value="false">Failed</option></select><output></output></nav>
<div class="head"><span>Site</span><span>Browser</span><span>Case · width</span><span>Height</span><span>Column</span><span>Result</span></div>
${rows.map(item).join("")}
<script>
const [site,engine,result]=document.querySelectorAll('select');
const cases=[...document.querySelectorAll('details')];
function filter(){
 let visible=0;
 for(const row of cases){
  row.hidden=Boolean((site.value&&row.dataset.site!==site.value)||(engine.value&&row.dataset.engine!==engine.value)||(result.value&&row.dataset.result!==result.value));
  if(!row.hidden)visible++;
 }
 document.querySelector('output').value=visible+' shown';
}
document.querySelector('nav').onchange=filter;
filter();
cases[0].open=true;
</script></html>`;
writeFileSync(dir + "report.html", html);
