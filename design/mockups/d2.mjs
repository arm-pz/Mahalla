import { page, DATA, fig, icon, tabbar, esc } from "./common.mjs";

const N = DATA.notices;
// A saff block: rows of 20, filled centre-out row by row.
const rows = (count, nrows, w = 200) => {
  const order = [];
  for (let r = 0; r < nrows; r++) [...Array(20).keys()].sort((a, b) => Math.abs(a - 9.5) - Math.abs(b - 9.5) || a - b).forEach((c) => order.push(r * 20 + c));
  const rank = []; order.forEach((s, i) => (rank[s] = i));
  let g = "";
  for (let s = 0; s < nrows * 20; s++) { const r = Math.floor(s / 20), c = s % 20; g += fig(c * 10 + 5, 18 + r * 15, rank[s] < count ? "on" : "off").replace('class="fig', `data-rank="${rank[s]}" class="fig`); }
  return `<svg class="rows" viewBox="0 0 ${w} ${18 + nrows * 15 + 2}" role="img" aria-label="${count} of ${nrows * 20} places filled">${fig(100, 1, "imam")}<path d="M93 15h14" stroke="currentColor" stroke-opacity=".35" stroke-width=".6"/>${g}</svg>`;
};

const radar = `<div class="top"><p class="brand">Mahalla</p><p class="loc">${icon.pin} Ukkadam · 3 km</p></div>
<h4 class="h">2 Janazah<br>today</h4>
${N.slice(0, 2).map((j) => `<article class="row">
<div class="rh"><div><p class="tm">${j.time}<small>${j.ampm}</small></p><p class="sl">${j.salah}</p></div><span class="st ${j.verified ? "v" : ""}">${j.verified ? icon.check : ""}${esc(j.status)}</span></div>
<h3>${esc(j.name)}</h3><p class="mq">${esc(j.mosque)}</p>
${rows(Math.min(j.attending, 40), 2)}
<div class="foot"><p><b>${j.attending}</b> standing · ${j.attending >= 40 ? "40 reached" : `${40 - j.attending} for 40`}</p><button class="join" type="button">Stand</button></div></article>`).join("")}
${tabbar(0)}`;

const notice = `<div class="top"><a href="#" onclick="return false" class="back">← Today</a></div>
<p class="sl" style="padding:0 20px">Janazah prayer for</p><h4 class="h" style="font-size:38px">${esc(N[0].name)}</h4>
<p class="prov">${icon.check} Verified by Ukkadam Jamia Masjid</p>
<div class="bigcount"><b class="cnt">37</b><span>standing in the saff<br>3 more for the first 40</span></div>
<div class="pad">${rows(37, 5)}</div>
<div class="facts"><p><span>Prayer</span>6:30 pm, after Maghrib</p><p><span>Masjid</span>Ukkadam Jamia Masjid</p><p><span>Burial</span>Ukkadam Kabarstan</p></div>
<div class="pad" style="display:grid;gap:8px;padding-bottom:24px"><button class="join wide" type="button">Stand in the saff</button><button class="ghost" type="button">${icon.share} Send to family on WhatsApp</button></div>`;

const joined = `<div class="top"><a href="#" onclick="return false" class="back">← Abdul Kareem (demo)</a></div>
<div class="done"><svg viewBox="0 0 120 120" class="you" aria-hidden="true"><circle cx="60" cy="60" r="58" fill="none" stroke="currentColor" stroke-opacity=".2"/><g transform="translate(60 40) scale(4)"><circle cx="0" cy="2.2" r="2" fill="#d1a94f"/><path d="M-3 11.5v-4.2a3 3 0 0 1 6 0v4.2z" fill="#d1a94f"/></g></svg>
<h4 class="h" style="padding:0;text-align:center">You're in the saff</h4>
<p style="text-align:center;margin:0 0 18px;opacity:.85">38 standing. Two more and the first 40 is complete.</p></div>
<div class="pad">${rows(38, 2)}</div>
<div class="sheet"><p class="sl" style="margin:0 0 6px">Before you go</p><ul><li>${icon.clock} Leave by 6:10 pm · 12 min walk</li><li>${icon.pin} Men's entrance, Big Bazaar Street side</li><li>${icon.book} Four takbirs · how to pray</li></ul>
<button class="ghost" type="button" style="margin-top:12px">${icon.share} Ask two neighbours to stand</button></div>`;

export default page({
  n: 2,
  title: "Mahalla · Saff",
  search: "A design direction for the Mahalla Janazah app in which every funeral notice is drawn as the rows of a prayer congregation that fill as neighbours join. Deep emerald screens, bone white figures, brass for you. Shows phone screens and the colour, type and motion system.",
  scheme: "dark",
  fonts: "https://fonts.googleapis.com/css2?family=Reem+Kufi:wght@400;500;600;700&family=Work+Sans:wght@400;500;600&display=swap",
  h1: "Saff",
  lead: "Every notice is drawn as the congregation itself. You don't press a button that says RSVP: you take your place in the row.",
  decisions: [
    "The whole screen is emerald, the colour of the prayer mat, with no white cards.",
    "Rows fill from directly behind the imam outward, exactly as a real saff forms.",
    "Your figure is the only brass thing on screen, so you can always find yourself.",
  ],
  stage: `<div class="bigstage">${rows(37, 5)}<div class="stagebar"><p><b class="cnt" id="sc">37</b> standing · <span id="sl">3 more for 40</span></p><button class="join" id="stand" type="button">Stand in the saff</button></div></div>`,
  phonesTitle: "The row is the interface",
  phonesSub: "One gesture across the product: stand. The count, the 40 and 100 thresholds and the share prompt all hang off the same rows.",
  screens: [
    { name: "Today", html: radar, cap: "Each notice is a two-row saff of the first 40." },
    { name: "Notice", html: notice, cap: "All 100 places, five rows, with the imam at the front." },
    { name: "After you stand", html: joined, cap: "Brass marks your place; the next step is practical." },
  ],
  sysSub: "A drenched surface: the emerald is the ground, not an accent. Contrast comes from bone white, and brass is kept for the viewer alone.",
  palette: [
    ["Prayer mat", "#0b3d2a", "ground", "#efe9dc"],
    ["Mihrab", "#072a1d", "depth, sheets", "#efe9dc"],
    ["Bone", "#efe9dc", "text, figures", "#0b3d2a"],
    ["Empty place", "#235a43", "unfilled figures", "#efe9dc"],
    ["Brass", "#d1a94f", "you, and only you", "#0b3d2a"],
  ],
  type: `<p class="spec" style="font-family:'Reem Kufi',sans-serif;color:#efe9dc">Stand in the saff</p><p class="note">Reem Kufi: geometric Kufic letterforms in Latin, rooted in masjid tilework.</p><p style="font:500 20px/1.3 'Work Sans',sans-serif;margin:18px 0 4px">6:30 pm, after Maghrib</p><p class="note">Work Sans for facts and controls: plain, wide, legible at night.</p>`,
  motion: [
    ["Open a notice", "Figures appear centre-out, front row first", "0.5s, 20ms stagger", "Mirrors how people line up"],
    ["Stand", "Your brass figure steps into the next place", "0.45s power3.out", "Confirms the tap with the outcome itself"],
    ["Count rises", "Number rolls to the new total", "0.5s power2.out", "Feedback without a toast"],
    ["40 reached", "The 40 row line warms to brass once", "0.6s ease-out", "Marks the Sunnah threshold, never loops"],
  ],
  shipSub: "Mostly a restyle of the current screens; the saff component already exists.",
  ship: [
    ["Emerald theme", "Swap the bone canvas for the emerald field across the app.", "index.css · ui-kit.tsx"],
    ["Saff as the card", "Make the rows the card's main content and the RSVP a “Stand” button.", "janazah-bits.tsx · radar.tsx"],
    ["After-stand sheet", "New sheet with walk time, entrance and share prompt.", "janazah-detail.tsx"],
  ],
  css: `
:root{--bg:#0b3d2a;--ink:#efe9dc;--muted:#bdc8bf;--accent:#d1a94f;--accent-ink:#0b3d2a;--sel:#d1a94f;--sel-ink:#0b3d2a;--focus:#d1a94f;--display:"Reem Kufi",sans-serif;--display-weight:500;--body:"Work Sans",system-ui,sans-serif;--stage:#072a1d;--screen:#0b3d2a;--screen-ink:#efe9dc;--rule:#235a43;--panel:#072a1d;--phones-bg:#072a1d;--device:#020d09;--btn-r:999px}
.bigstage{position:absolute;inset:0;display:flex;flex-direction:column;justify-content:center;padding:clamp(16px,4vw,40px);gap:18px;color:#efe9dc}
.rows{display:block;width:100%;color:#efe9dc}.rows .on{fill:#efe9dc}.rows .off{fill:#235a43}.rows .imam{fill:#efe9dc;opacity:.9}.rows .me{fill:#d1a94f}
.stagebar{display:flex;flex-wrap:wrap;gap:12px;align-items:center;justify-content:space-between}.stagebar p{margin:0;font-size:18px}.stagebar b{font:600 40px/1 'Reem Kufi',sans-serif;margin-right:6px}
.join{min-height:44px;padding:0 20px;border-radius:999px;border:0;background:#d1a94f;color:#0b3d2a;font-weight:600;cursor:pointer;transition:transform 160ms var(--ease-out)}.join:active{transform:scale(.97)}.join.wide{width:100%}
.ghost{min-height:44px;width:100%;border-radius:999px;border:1px solid #2f6b51;background:transparent;color:#efe9dc;font-weight:500;display:inline-flex;gap:8px;align-items:center;justify-content:center;cursor:pointer}
.top{display:flex;justify-content:space-between;align-items:center;padding:18px 20px 0}.brand{margin:0;font:600 18px 'Reem Kufi',sans-serif}.loc{margin:0;display:flex;gap:4px;align-items:center;font-size:13px;opacity:.85}
.back{color:#efe9dc;text-decoration:none;font-size:14px;opacity:.9}
.h{font:500 42px/1 'Reem Kufi',sans-serif;margin:18px 0 14px;padding:0 20px;letter-spacing:-.01em}
.row{margin:0 12px 12px;padding:14px;border-radius:20px;background:#072a1d}
.rh{display:flex;justify-content:space-between;gap:8px}.tm{margin:0;font:600 26px/1 'Reem Kufi',sans-serif}.tm small{font-size:13px;margin-left:3px;opacity:.8}.sl{margin:2px 0 0;font-size:13px;opacity:.8}
.st{font-size:11.5px;padding:3px 9px;border-radius:999px;background:#235a43;height:fit-content;display:inline-flex;gap:4px;align-items:center;white-space:nowrap}.st.v{background:#efe9dc;color:#0b3d2a;font-weight:600}
.row h3{font:500 21px/1.15 'Reem Kufi',sans-serif;margin:10px 0 2px}.mq{margin:0 0 6px;font-size:13px;opacity:.8}
.foot{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-top:8px}.foot p{margin:0;font-size:13px}.foot b{font-size:16px}
.prov{display:flex;gap:6px;align-items:center;padding:0 20px;margin:0 0 6px;color:#d1e7d8;font-size:14px}
.bigcount{display:flex;gap:12px;align-items:center;padding:6px 20px 10px}.bigcount b{font:600 64px/1 'Reem Kufi',sans-serif}.bigcount span{font-size:14px;opacity:.85}
.pad{padding:0 16px}
.facts{margin:16px 20px;display:grid;gap:0}.facts p{margin:0;padding:10px 0;border-top:1px solid #235a43;display:grid;grid-template-columns:80px 1fr;font-size:14px}.facts span{opacity:.7}
.done{padding:18px 20px 6px;display:grid;justify-items:center}.you{width:120px;color:#efe9dc;margin-bottom:6px}
.sheet{margin:18px 12px;padding:16px;border-radius:20px;background:#efe9dc;color:#0b3d2a}.sheet ul{list-style:none;padding:0;margin:0;display:grid;gap:10px;font-size:14px}.sheet li{display:flex;gap:8px;align-items:center}
.sheet .ghost{border-color:#0b3d2a33;color:#0b3d2a}
.tabbar{margin-top:auto;flex:none;position:sticky;bottom:0;display:grid;grid-template-columns:repeat(3,1fr);background:#072a1d;margin-top:8px}
.tabbar a{display:grid;justify-items:center;gap:2px;padding:9px 0 12px;font-size:11.5px;color:#9fb3a7;text-decoration:none}.tabbar a.on{color:#d1a94f}
`,
  js: `
function fill(svg){const on=[...svg.querySelectorAll('.fig.on')].sort((a,b)=>a.dataset.rank-b.dataset.rank);if(reduce||!on.length)return;gsap.fromTo(on,{opacity:0,y:4},{opacity:1,y:0,duration:.5,ease:'power2.out',stagger:Math.min(.02,1/on.length),clearProps:'opacity,transform'})}
function play(){$$('.rows').forEach(fill)}
play();$('#replay').addEventListener('click',play);
function stand(svg,btn,cntEl,lblEl){const next=[...svg.querySelectorAll('.fig.off')].sort((a,b)=>a.dataset.rank-b.dataset.rank)[0];if(!next)return;next.classList.replace('off','me');if(!reduce)gsap.fromTo(next,{opacity:0,y:-6},{opacity:1,y:0,duration:.45,ease:'power3.out'});
 if(cntEl){const from=+cntEl.textContent,o={v:from};gsap.to(o,{v:from+1,duration:reduce?0:.5,ease:'power2.out',onUpdate:()=>cntEl.textContent=Math.round(o.v)});if(lblEl){const n=from+1;lblEl.textContent=n>=40?'40 reached · '+(100-n)+' more for 100':(40-n)+' more for 40'}}}
$('#stand').addEventListener('click',()=>stand($('.bigstage .rows'),null,$('#sc'),$('#sl')));
$$('.screen .join').forEach(b=>b.addEventListener('click',()=>{const scope=b.closest('.row')||b.closest('.screen');const svg=scope.querySelector('.rows');if(b.dataset.done)return;b.dataset.done=1;b.textContent='Standing';stand(svg,b,scope.querySelector('.cnt'),null)}));
`,
});
