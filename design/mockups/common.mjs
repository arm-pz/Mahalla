// Shared page shell for the five Mahalla design directions.
export const DATA = {
  notices: [
    { name: "Abdul Kareem (demo)", time: "6:30", ampm: "pm", when: "Today · in 3h", salah: "After Maghrib", mosque: "Ukkadam Jamia Masjid", place: "Ukkadam, Coimbatore", status: "Mosque verified", verified: true, attending: 37, plan: "#CBE-06", km: 0.8 },
    { name: "Fathima Beevi (demo)", time: "9:30", ampm: "pm", when: "Today · in 6h", salah: "After Isha", mosque: "Karumbukadai Masjid", place: "Karumbukadai, Coimbatore", status: "Reported · 1 of 2", verified: false, attending: 0, km: 2.4 },
    { name: "Haji Mohammed Ismail (demo)", time: "5:15", ampm: "am", when: "Today · completed", salah: "After Fajr", mosque: "Kottaimedu Masjid", place: "Kottaimedu, Coimbatore", status: "Confirmed", verified: true, attending: 112, past: true, km: 1.6 },
  ],
  plan: { code: "#CBE-06", title: "Sole breadwinner care plan", story: "Widow and three school-age children. The sole earner has passed away.", vouch: "Vouched by Ukkadam Zone Rep · Mahalla Care Trust", goal: 7000, pledged: 3000, slots: [["Coimbatore", 1000], ["London", 1000], ["Dubai", 1000]] },
  ledger: [["Sep", 1500], ["Oct", 1800], ["Nov", 2000]],
};

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
export { esc };

export function page(d) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(d.title)}</title>
<meta name="claude:search" content="${esc(d.search)}">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="${d.fonts}" rel="stylesheet">
<style>
:root{color-scheme:${d.scheme};--ease-out:cubic-bezier(.23,1,.32,1);--ease-io:cubic-bezier(.77,0,.175,1)}
:root[data-theme=light],:root[data-theme=dark]{color-scheme:${d.scheme}}
*{box-sizing:border-box;min-width:0}
html{-webkit-text-size-adjust:100%}
body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.55 var(--body);overflow-x:clip;font-variant-numeric:tabular-nums}
::selection{background:var(--sel);color:var(--sel-ink)}
a{color:inherit;text-underline-offset:3px}
button{font:inherit;color:inherit}
:focus-visible{outline:2px solid var(--focus);outline-offset:3px}
.band{padding-block:clamp(36px,5vw,80px);padding-inline:max(5vw,16px)}
.wrap{max-width:1240px;margin-inline:auto}
.hero{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.1fr);gap:clamp(24px,4vw,64px);align-items:center}
@media(max-width:860px){.hero{grid-template-columns:minmax(0,1fr)}}
.hero h1{font:var(--display-weight,400) clamp(44px,7vw,88px)/.98 var(--display);letter-spacing:-.02em;margin:0}
.hero .lead{font-size:clamp(17px,1.6vw,20px);max-width:36ch;margin:20px 0 0;color:var(--muted)}
.decisions{list-style:none;padding:0;margin:28px 0 0;display:grid;gap:12px;max-width:44ch}
.decisions li{display:grid;grid-template-columns:22px minmax(0,1fr);gap:10px;font-size:16px}
.decisions svg{margin-top:4px}
.replay{margin-top:28px;display:inline-flex;align-items:center;gap:8px;min-height:44px;padding:0 18px;border-radius:var(--btn-r,10px);border:0;background:var(--accent);color:var(--accent-ink);font-weight:600;cursor:pointer;transition:transform 160ms var(--ease-out)}
.replay:active{transform:scale(.97)}
.stage{position:relative;min-height:clamp(320px,42vw,520px);border-radius:var(--stage-r,24px);overflow:hidden;background:var(--stage)}
.phones{display:flex;flex-wrap:wrap;gap:clamp(20px,3vw,40px);justify-content:center;align-items:flex-start}
.phone{width:min(360px,100%);flex:0 1 360px}
.device{border-radius:44px;padding:10px;background:var(--device,#0d0f0e);box-shadow:0 30px 60px -30px rgba(0,0,0,.45)}
.screen{display:flex;flex-direction:column;height:720px;border-radius:34px;overflow:hidden;overflow-y:auto;background:var(--screen);color:var(--screen-ink);position:relative;scrollbar-width:none}
.screen::-webkit-scrollbar{display:none}
.phone figcaption{margin-top:14px;font-size:15px;color:var(--muted);text-align:center}
.phone figcaption b{color:var(--ink);font-weight:600}
h2{font:var(--display-weight,400) clamp(30px,3.6vw,46px)/1.05 var(--display);letter-spacing:-.015em;margin:0 0 10px}
.sub{color:var(--muted);max-width:60ch;margin:0 0 32px}
.sys{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,340px),1fr));gap:clamp(20px,3vw,40px)}
.sw{display:grid;grid-template-columns:repeat(auto-fill,minmax(110px,1fr));gap:10px}
.sw div{border-radius:14px;padding:64px 12px 12px;font-size:13px;line-height:1.3}
.sw b{display:block;font-size:14px}
.spec{font-family:var(--display);font-size:clamp(34px,4vw,56px);line-height:1;margin:0 0 8px}
.tbl{overflow-x:auto}
table{border-collapse:collapse;width:100%;font-size:15px}
th,td{text-align:left;padding:10px 12px 10px 0;vertical-align:top;border-bottom:1px solid var(--rule)}
th{font-weight:600;color:var(--muted);font-size:14px}
td code{font-size:13px}
.ship{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,280px),1fr));gap:16px;list-style:none;padding:0;margin:0}
.ship li{background:var(--panel);border-radius:18px;padding:20px}
.ship b{display:block;font-size:17px;margin-bottom:4px}
.ship code{font-size:13px;color:var(--muted)}
.note{font-size:14px;color:var(--muted)}
${d.css}
@media (prefers-reduced-motion: reduce){*{animation:none!important;transition:none!important}}
</style>
</head>
<body>
<header class="band" style="background:var(--hero-bg,var(--bg));color:var(--hero-ink,var(--ink))">
<div class="wrap hero">
<div>
<h1>${d.h1}</h1>
<p class="lead">${d.lead}</p>
<ul class="decisions">${d.decisions.map((x) => `<li><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg><span>${x}</span></li>`).join("")}</ul>
<button class="replay" id="replay" type="button"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg>Replay the motion</button>
</div>
<div class="stage" id="stage">${d.stage}</div>
</div>
</header>

${d.story || ""}
<section class="band" style="background:var(--phones-bg,var(--bg))">
<div class="wrap">
<h2>${d.phonesTitle}</h2>
<p class="sub">${d.phonesSub}</p>
<div class="phones">
${d.screens.map((s) => `<figure class="phone" style="margin:0"><div class="device"><div class="screen">${s.html}</div></div><figcaption><b>${s.name}.</b> ${s.cap}</figcaption></figure>`).join("\n")}
</div>
<p class="note" style="text-align:center;margin-top:24px">Sample data, based on the app's demo notices and plans.</p>
</div>
</section>

<section class="band" style="background:var(--sys-bg,var(--bg))">
<div class="wrap">
<h2>The system</h2>
<p class="sub">${d.sysSub}</p>
<div class="sys">
<div><h3 style="margin:0 0 14px;font-size:18px">Colour</h3><div class="sw">${d.palette.map(([n, hex, role, ink]) => `<div style="background:${hex};color:${ink}"><b>${n}</b>${hex}<br>${role}</div>`).join("")}</div></div>
<div><h3 style="margin:0 0 14px;font-size:18px">Type</h3>${d.type}</div>
</div>
<h3 style="margin:48px 0 14px;font-size:18px">Motion</h3>
<div class="tbl"><table><thead><tr><th>Moment</th><th>What moves</th><th>Timing</th><th>Why</th></tr></thead><tbody>${d.motion.map((r) => `<tr>${r.map((c, i) => `<td>${i === 2 ? `<code>${c}</code>` : c}</td>`).join("")}</tr>`).join("")}</tbody></table></div>
</div>
</section>

<section class="band" style="background:var(--ship-bg,var(--bg))">
<div class="wrap">
<h2>What shipping it takes</h2>
<p class="sub">${d.shipSub}</p>
<ul class="ship">${d.ship.map(([t, b, f]) => `<li><b>${t}</b>${b}<br><code>${f}</code></li>`).join("")}</ul>
<p class="note" style="margin-top:32px">Direction ${d.n} of 9 for Mahalla · built with GSAP 3.12${d.scroll ? " and ScrollTrigger" : ""}${d.three ? " and three.js" : ""} · motion turns off when the device asks for reduced motion.</p>
</div>
</section>

<script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js"></script>
${d.three ? '<script src="https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.min.js"></script>' : ""}
${d.scroll ? '<script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/ScrollTrigger.min.js"></script>' : ""}
<script>
{
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
if (window.ScrollTrigger) gsap.registerPlugin(ScrollTrigger);
${d.js}
}
</script>
</body>
</html>`;
}

// Standing-figure glyph used by several directions.
export const fig = (x, y, cls = "") => `<g transform="translate(${x} ${y})"><g class="fig ${cls}"><circle cx="0" cy="2.2" r="2"/><path d="M-3 11.5v-4.2a3 3 0 0 1 6 0v4.2z"/></g></g>`;

export const icon = {
  pin: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0z"/><circle cx="12" cy="10" r="3"/></svg>',
  clock: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg>',
  check: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>',
  share: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4"/></svg>',
  nav: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="m3 11 19-9-9 19-2-8-8-2z"/></svg>',
  plus: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
  moon: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>',
  hand: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" aria-hidden="true"><path d="M11 14h2a2 2 0 0 0 0-4h-3c-.6 0-1.1.2-1.4.6L3 16"/><path d="m7 20 1.6-1.4c.3-.4.8-.6 1.4-.6h4c1.1 0 2.1-.4 2.8-1.2l4.6-4.4a2 2 0 0 0-2.8-2.9l-4.2 3.9"/><path d="m2 15 6 6"/></svg>',
  book: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" aria-hidden="true"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>',
};

export const tabbar = (active, cls = "tabbar") => `<nav class="${cls}" aria-label="Primary">${[["Janazah", icon.moon], ["Care & Fitr", icon.hand], ["Ledger", icon.book]].map(([l, i], k) => `<a href="#" class="${k === active ? "on" : ""}" ${k === active ? 'aria-current="page"' : ""} onclick="return false">${i}<span>${l}</span></a>`).join("")}</nav>`;
