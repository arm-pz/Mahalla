import { page, DATA, icon, tabbar, esc } from "./common.mjs";

const N = DATA.notices;
// Deterministic paper-cut street: three rows of houses, each with windows that can light up.
let seed = 7;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const row = (cls, y, h, count, lit, w = 1600) => {
  seed = 7 + y; let x = -20, out = "", wins = "", k = 0;
  while (x < w + 20) {
    const bw = 90 + rnd() * 90, bh = h * (0.55 + rnd() * 0.45), top = y - bh;
    const roof = rnd() > 0.7 ? `M${x} ${top} l${bw / 2} -${18 + rnd() * 14} l${bw / 2} ${18 + rnd() * 14}` : rnd() > 0.85 ? `M${x + bw / 2 - 20} ${top} a20 20 0 0 1 40 0` : "";
    out += `<rect x="${x.toFixed(0)}" y="${top.toFixed(0)}" width="${bw.toFixed(0)}" height="${(400 - top).toFixed(0)}"/>${roof ? `<path d="${roof}"/>` : ""}`;
    const cols = Math.max(1, Math.floor(bw / 36)), rows = Math.max(1, Math.floor(bh / 44));
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { const wx = x + 14 + c * ((bw - 28) / cols), wy = top + 16 + r * 40; wins += `<rect class="w${rnd() < lit / 40 ? " on" : ""}" x="${wx.toFixed(0)}" y="${wy.toFixed(0)}" width="14" height="18" rx="7" ry="7"/>`; k++; }
    x += bw + 4;
  }
  return `<svg class="pc ${cls}" viewBox="0 0 ${w} 400" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><g class="body">${out}</g><g class="wins">${wins}</g></svg>`;
};
const minaret = `<svg class="pc min" viewBox="0 0 1600 400" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><path d="M1120 400V150h10v-40l8-24 8 24v40h10v250z M1060 400v-90a50 50 0 0 1 100 0v90z"/><circle cx="1138" cy="82" r="3"/></svg>`;
const moon = `<svg class="moon" viewBox="0 0 60 60" aria-hidden="true"><path d="M38 6a24 24 0 1 0 16 38A20 20 0 0 1 38 6z"/></svg>`;
const street = (litBack, litMid, litFront) => `<div class="street">${moon}${row("back", 300, 200, 0, litBack)}${minaret}${row("midr", 350, 190, 0, litMid)}${row("front", 400, 170, 0, litFront)}</div>`;

const radar = `<div class="sband">${street(6, 10, 8)}<p class="st">Your street tonight<br><b>24 windows lit</b></p></div>
<div class="list">${N.slice(0, 2).map((j) => `<article class="c"><p class="tm">${j.time} ${j.ampm} · ${j.salah}</p><h3>${esc(j.name)}</h3><p class="m">${esc(j.mosque)}</p><p class="m"><b>${j.attending}</b> households coming</p><button class="b" type="button">Light my window</button></article>`).join("")}</div>${tabbar(0)}`;

const winGrid = (on, total = 60) => `<div class="wg" aria-label="${on} of ${total} households coming">${Array.from({ length: total }, (_, i) => `<i class="${i < on ? "on" : ""}"></i>`).join("")}</div>`;
const notice = `<div class="hd"><a href="#" onclick="return false">← Tonight</a></div>
<div class="np"><p class="m">Janazah prayer for</p><h3 class="big">${esc(N[0].name)}</h3><p class="ok">${icon.check} Verified by Ukkadam Jamia Masjid</p>
<p class="tm" style="font-size:30px;margin-top:10px">6:30 pm</p><p class="m">After Maghrib · Ukkadam Jamia Masjid</p>
${winGrid(37)}<p class="m"><b>37</b> windows lit · 3 more for 40</p><button class="b" type="button">Light my window</button></div>`;

const nb = `<div class="hd"><a href="#" onclick="return false">← Notice</a></div>
<div class="np"><h3 class="big">Who's coming</h3><p class="m">By street, never by name.</p>
<ul class="streets">${[["Big Bazaar Street", 9], ["Ukkadam 3rd Street", 7], ["Selvapuram Road", 6], ["Karumbukadai", 5], ["Kottaimedu", 4], ["Others nearby", 6]].map(([s, n]) => `<li><span>${s}</span><span class="dots">${"<i></i>".repeat(n)}</span><b>${n}</b></li>`).join("")}</ul>
<button class="b ghost" type="button">${icon.share} Ask my street to come</button></div>`;

export default page({
  n: 7,
  title: "Mahalla · Lit windows",
  search: "A design direction for the Mahalla Janazah app drawn as a paper-cut street at night, where every household that will attend lights a window. Layers move with the pointer for depth. Deep oxblood night, warm window light. Shows phone screens and the colour, type and motion system.",
  scheme: "dark",
  fonts: "https://fonts.googleapis.com/css2?family=Gloock&family=Manrope:wght@400;500;600;700&display=swap",
  h1: "Lit windows",
  lead: "Mahalla means neighbourhood. Here it is drawn as one: a paper-cut street at night where every household that's coming to the prayer lights a window.",
  decisions: [
    "Attendance is light in the street, counted by households, shown by street, never by name.",
    "Three paper layers move with your pointer, so the street has real depth.",
    "One warm light colour, used only for a lit window and the button that lights one.",
  ],
  stage: `${street(14, 12, 11)}<div class="hud"><p><b id="lit">37</b> windows lit</p><button class="b sm" id="light" type="button">Light my window</button></div>`,
  phonesTitle: "The street in your pocket",
  phonesSub: "The same paper street sits at the top of the app; counts become windows, and the call to action is to light yours.",
  screens: [
    { name: "Tonight", html: radar, cap: "Your street, lit by everyone coming tonight." },
    { name: "Notice", html: notice, cap: "Sixty windows; each lit one is a household." },
    { name: "Who's coming", html: nb, cap: "By street, so families aren't exposed." },
  ],
  sysSub: "Night in oxblood paper, three layers lighter as they come forward. Window light is the single warm colour.",
  palette: [
    ["Night", "#2b1418", "ground", "#f6e8de"],
    ["Far paper", "#4a2228", "back layer", "#f6e8de"],
    ["Mid paper", "#63303a", "middle layer", "#f6e8de"],
    ["Near paper", "#7e4049", "front layer", "#f6e8de"],
    ["Window light", "#ffd89a", "lit, the action", "#2b1418"],
    ["Ink", "#f6e8de", "text", "#2b1418"],
  ],
  type: `<p class="spec" style="font-family:Gloock,serif;color:#f6e8de">Light my window</p><p class="note">Gloock for headlines: high-contrast, like letters cut from paper.</p><p style="font:600 20px/1.3 Manrope,sans-serif;margin:18px 0 4px">37 households coming · 6:30 pm</p><p class="note">Manrope for the interface, rounded and quiet at night.</p>`,
  motion: [
    ["Move the pointer", "Layers shift 8, 18 and 32 px", "quickTo 0.9s power3.out", "Depth that follows you, softly"],
    ["Scroll past", "Back layer drifts slower than the front", "scrubbed", "Parallax holds the street together"],
    ["Light my window", "One window warms from dark to light", "0.6s ease-out, then a 2 s glow fade", "The RSVP is visible in the street"],
    ["Open the page", "Windows light one by one", "18 ms stagger, random order", "The street comes alive, once"],
  ],
  shipSub: "A full restyle plus a street-level count; no names are ever shown.",
  ship: [
    ["Paper street header", "SVG street with three layers and pointer parallax.", "new street-hero.tsx · radar.tsx"],
    ["Household RSVP", "Count households instead of people; optional street name.", "lib/db rsvps table · janazah routes"],
    ["Coming by street", "Aggregate counts per street, minimum 3 to show.", "janazah-detail.tsx · api"],
  ],
  scroll: true,
  css: `
:root{--bg:#2b1418;--ink:#f6e8de;--muted:#d6bfb4;--accent:#ffd89a;--accent-ink:#2b1418;--sel:#ffd89a;--sel-ink:#2b1418;--focus:#ffd89a;--display:Gloock,Georgia,serif;--body:Manrope,system-ui,sans-serif;--stage:#2b1418;--screen:#2b1418;--screen-ink:#f6e8de;--rule:#4a2228;--panel:#3a1b20;--phones-bg:#24100f;--device:#0b0405}
.street{position:absolute;inset:0;overflow:hidden;background:#2b1418}
.pc{position:absolute;left:-4%;width:108%;bottom:0;height:88%}
.back .body rect,.back .body path{fill:#4a2228}.midr .body rect,.midr .body path{fill:#63303a}.front .body rect,.front .body path{fill:#7e4049}.min path,.min circle{fill:#4a2228}
.pc .w{fill:#1d0d10}.pc .w.on{fill:#ffd89a}
.moon{position:absolute;left:56%;top:16%;width:46px;fill:#f6e8de;opacity:.9}
.hud{position:absolute;left:16px;top:16px;right:16px;display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap}.hud p{margin:0;font-size:16px}.hud b{font:400 40px/1 Gloock,serif;margin-right:6px}
.b{min-height:44px;border:0;border-radius:12px;background:#ffd89a;color:#2b1418;font-weight:700;font-size:15px;cursor:pointer;width:100%;display:inline-flex;gap:6px;align-items:center;justify-content:center;transition:transform 160ms var(--ease-out)}.b:active{transform:scale(.97)}.b.sm{width:auto;padding:0 18px}
.b.ghost{background:transparent;color:#f6e8de;border:1px solid #7e4049}
.sband{position:relative;height:220px;overflow:hidden}.sband .street{position:absolute;inset:0}.st{position:absolute;left:16px;top:14px;margin:0;font-size:13px}.st b{font:400 26px/1.1 Gloock,serif;display:block;margin-top:2px}
.list{padding:14px;display:grid;gap:12px}.c{background:#3a1b20;border-radius:18px;padding:14px;display:grid;gap:4px}.c h3{margin:2px 0;font:400 22px/1.1 Gloock,serif}.c .b{margin-top:8px}
.tm{margin:0;font-weight:700;color:#ffd89a;font-size:13.5px}.m{margin:0;font-size:13.5px;color:#d6bfb4}.m b{color:#f6e8de}
.hd{padding:18px 16px 4px}.hd a{color:#f6e8de;text-decoration:none;font-size:14px}
.np{padding:6px 16px 20px;display:grid;gap:6px}.big{font:400 32px/1.05 Gloock,serif;margin:2px 0}.ok{display:flex;gap:6px;align-items:center;margin:0;color:#f2c98a;font-size:14px}
.wg{display:grid;grid-template-columns:repeat(10,1fr);gap:7px;margin:14px 0 6px;padding:14px;background:#4a2228;border-radius:14px}.wg i{aspect-ratio:3/4;border-radius:99px 99px 3px 3px;background:#1d0d10}.wg i.on{background:#ffd89a}
.streets{list-style:none;padding:0;margin:12px 0;display:grid;gap:10px}.streets li{display:grid;grid-template-columns:1fr auto 22px;gap:10px;align-items:center;font-size:14px}.dots{display:flex;gap:3px}.dots i{width:8px;height:11px;border-radius:99px 99px 2px 2px;background:#ffd89a}.streets b{text-align:right}
.tabbar{margin-top:auto;flex:none;position:sticky;bottom:0;display:grid;grid-template-columns:repeat(3,1fr);background:#24100f;border-top:1px solid #4a2228}
.tabbar a{display:grid;justify-items:center;gap:2px;padding:8px 0 12px;font-size:11.5px;color:#d6bfb4;text-decoration:none}.tabbar a.on{color:#ffd89a}
@media (max-width:760px){.stage .moon{display:none}}
`,
  js: `
// Pointer parallax on every street, each layer at its own depth.
$$('.street').forEach(st=>{if(reduce)return;const layers=[['.back',8],['.min',12],['.midr',18],['.front',32],['.moon',4]].map(([c,k])=>{const el=st.querySelector(c);return el&&{k,x:gsap.quickTo(el,'x',{duration:.9,ease:'power3.out'}),y:gsap.quickTo(el,'y',{duration:.9,ease:'power3.out'})}}).filter(Boolean);
 const host=st.closest('.stage,.screen')||st;host.addEventListener('pointermove',e=>{const r=st.getBoundingClientRect(),dx=(e.clientX-r.left)/r.width-.5,dy=(e.clientY-r.top)/r.height-.5;layers.forEach(l=>{l.x(-dx*l.k);l.y(-dy*l.k*.4)})});host.addEventListener('pointerleave',()=>layers.forEach(l=>{l.x(0);l.y(0)}))});
// Scroll parallax for the hero street as the page scrolls away.
if(!reduce&&window.ScrollTrigger){const st=$('#stage .street');[['.back',-8],['.midr',-18],['.front',-30]].forEach(([c,y])=>gsap.to(st.querySelector(c),{yPercent:y*-1,ease:'none',scrollTrigger:{trigger:'#stage',start:'top top',end:'bottom top',scrub:true}}))}
function lightUp(){if(reduce)return;$$('.pc .w.on').forEach(w=>{gsap.fromTo(w,{fill:'#1d0d10'},{fill:'#ffd89a',duration:.6,ease:'power2.out',delay:Math.random()*1.4})});gsap.fromTo('.wg i.on',{backgroundColor:'#1d0d10'},{backgroundColor:'#ffd89a',duration:.5,ease:'power2.out',stagger:{each:.018,from:'random'}})}
lightUp();$('#replay').addEventListener('click',lightUp);
function lightOne(scope){const off=[...scope.querySelectorAll('.front .w:not(.on), .wg i:not(.on)')];const w=off[Math.floor(Math.random()*Math.min(off.length,40))]||off[0];if(!w)return;w.classList.add('on');if(!reduce){if(w.tagName==='rect'){gsap.fromTo(w,{fill:'#1d0d10'},{fill:'#ffd89a',duration:.6,ease:'power2.out'})}else{gsap.fromTo(w,{backgroundColor:'#1d0d10'},{backgroundColor:'#ffd89a',duration:.6,ease:'power2.out'})}}}
$('#light').addEventListener('click',()=>{lightOne($('#stage'));const b=$('#lit');b.textContent=+b.textContent+1});
$$('.screen .b:not(.ghost)').forEach(b=>b.addEventListener('click',()=>{if(b.dataset.done)return;b.dataset.done=1;b.textContent='Your window is lit';lightOne(b.closest('.screen'))}));
`,
});
