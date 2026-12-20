import { page, DATA, icon, tabbar, esc } from "./common.mjs";

const N = DATA.notices;
// Radar: you at centre, rings at 1, 2, 3 km; notices placed by distance and a bearing.
const pts = [
  { j: N[0], a: -40, short: "Ukkadam Jamia" },
  { j: N[1], a: 130, short: "Karumbukadai" },
  { j: N[2], a: 215, short: "Kottaimedu" },
];
const radarSvg = (id, size = 320) => {
  const c = size / 2, k = (c - 14) / 3;
  const rings = [1, 2, 3].map((r) => `<circle cx="${c}" cy="${c}" r="${r * k}" fill="none" stroke="#e8efe9" stroke-opacity=".16"/><text x="${c + 4}" y="${c - r * k - 4}" class="rl">${r} km</text>`).join("");
  const dots = pts.map((p, i) => { const r = p.j.km * k, x = c + r * Math.cos((p.a * Math.PI) / 180), y = c + r * Math.sin((p.a * Math.PI) / 180); return `<g class="pt${p.j.past ? " past" : ""}" data-a="${p.a}" transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><circle r="${p.j.past ? 4 : 6}" class="core"/><circle r="6" class="ping" fill="none"/><text x="10" y="4" class="pl">${p.short} · ${p.j.time}</text></g>`; }).join("");
  return `<svg class="radar" id="${id}" viewBox="0 0 ${size} ${size}" role="img" aria-label="Janazah notices within 3 km"><defs><linearGradient id="sw${id}" x1="0" x2="1"><stop offset="0" stop-color="#ff7a59" stop-opacity="0"/><stop offset="1" stop-color="#ff7a59" stop-opacity=".35"/></linearGradient></defs>${rings}<g class="sweep" style="transform-origin:${c}px ${c}px"><path d="M${c} ${c}L${c + 3 * k} ${c}A${3 * k} ${3 * k} 0 0 0 ${(c + 3 * k * Math.cos(-0.5)).toFixed(1)} ${(c + 3 * k * Math.sin(-0.5)).toFixed(1)}Z" fill="url(#sw${id})"/><line x1="${c}" y1="${c}" x2="${c + 3 * k}" y2="${c}" stroke="#ff7a59" stroke-width="1.5"/></g>${dots}<circle cx="${c}" cy="${c}" r="5" fill="#ff7a59"/><circle cx="${c}" cy="${c}" r="10" fill="none" stroke="#ff7a59" stroke-opacity=".5"/></svg>`;
};

const radarScreen = `<div class="hd"><p class="brand">Mahalla</p><p class="mono">Ukkadam · 11.0°N 76.96°E</p></div>
<div class="rwrap">${radarSvg("r1")}</div>
<div class="list">${N.map((j) => `<article class="it${j.past ? " past" : ""}"><p class="mono km">${j.km.toFixed(1)} km</p><div><h3>${esc(j.name)}</h3><p class="mt">${j.time} ${j.ampm} · ${j.salah} · ${esc(j.mosque)}</p></div><p class="mono n">${j.attending}</p></article>`).join("")}</div>${tabbar(0)}`;

const notice = `<div class="hd"><a href="#" onclick="return false" class="back">← Radar</a><p class="mono">0.8 km · NE</p></div>
<div class="dist"><p class="mono big">11<span>min walk</span></p><svg viewBox="0 0 300 70" class="route" aria-hidden="true"><circle cx="16" cy="54" r="6" fill="#ff7a59"/><path d="M16 54 C 90 54, 140 16, 284 16" fill="none" stroke="#e8efe9" stroke-opacity=".5" stroke-width="2" stroke-dasharray="3 5" class="path"/><circle cx="284" cy="16" r="7" fill="#e8efe9"/></svg><p class="mono legend"><span>You</span><span>Ukkadam Jamia Masjid</span></p></div>
<div class="nbody"><p class="mt">Janazah prayer for</p><h3 class="nm">${esc(N[0].name)}</h3><p class="ver">${icon.check} Verified by Ukkadam Jamia Masjid</p>
<div class="grid"><p><span class="mono">6:30 pm</span>after Maghrib</p><p><span class="mono">in 3h 05m</span>leave by 6:15</p><p><span class="mono">37</span>going</p></div>
<div class="walkers" aria-hidden="true">${Array.from({ length: 14 }, (_, i) => `<i style="left:${4 + i * 6.6}%"></i>`).join("")}</div>
<button class="go" type="button">I will attend</button><button class="sec" type="button">${icon.share} Share</button></div>`;

const alerts = `<div class="lock"><p class="mono">6:12</p><p class="date">Thursday</p>
<div class="push"><p class="app">MAHALLA · now</p><p class="pt1">Janazah 0.8 km away</p><p class="pt2">Abdul Kareem (demo), 6:30 pm after Maghrib at Ukkadam Jamia Masjid. 37 going.</p><div class="pa"><button type="button">I will attend</button><button type="button">Directions</button></div></div></div>
<div class="settings"><h3>Alert me within</h3><div class="seg" role="radiogroup" aria-label="Alert radius">${["1 km", "2 km", "3 km", "Whole city"].map((v, i) => `<button type="button" role="radio" aria-checked="${i === 1}">${v}</button>`).join("")}</div>
<label class="tg"><span>Quiet between Isha and Fajr</span><input type="checkbox" checked><i></i></label>
<label class="tg"><span>Only mosque-verified notices</span><input type="checkbox"><i></i></label>
<p class="mt">Alerts never say who posted the notice.</p></div>`;

export default page({
  n: 4,
  title: "Mahalla · Radar night",
  search: "A design direction for the Mahalla Janazah app built around a live proximity radar: you at the centre, funeral prayers within 1, 2 and 3 km, a sweep that pings each notice, walking time and push alerts. Dark green-black with a coral accent. Shows phone screens and the colour, type and motion system.",
  scheme: "dark",
  fonts: "https://fonts.googleapis.com/css2?family=Albert+Sans:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;700&display=swap",
  h1: "Radar night",
  lead: "The product is already called the Janazah Radar. This direction takes it literally: you at the centre, every prayer within walking distance, and how long it takes to get there.",
  decisions: [
    "Distance first: 0.8 km and 11 minutes matter more than a list sorted by time.",
    "One sweep when the radar opens pings each notice; no endless spinning.",
    "Push alerts by radius, with quiet hours between Isha and Fajr.",
  ],
  stage: `<div class="bigr">${radarSvg("r0", 420)}<div class="legend2"><p><span class="dotc"></span>You</p><p><span class="dotw"></span>Upcoming prayer</p><p><span class="dotg"></span>Completed today</p></div></div>`,
  phonesTitle: "Where, then when",
  phonesSub: "The radar answers the question a neighbour actually has: can I make it? Monospace is used only for measured things: distance, time, counts.",
  screens: [
    { name: "Radar", html: radarScreen, cap: "One sweep on open; the list below is sorted by distance." },
    { name: "Notice", html: notice, cap: "Walking time and a leave-by time, with neighbours already on their way." },
    { name: "Alerts", html: alerts, cap: "A push someone can act on from the lock screen." },
  ],
  sysSub: "A night instrument: green-black ground, soft white ink, and coral for exactly two things, you and the action.",
  palette: [
    ["Night", "#0c1614", "ground", "#e8efe9"],
    ["Panel", "#14211e", "surfaces", "#e8efe9"],
    ["Ink", "#e8efe9", "text", "#0c1614"],
    ["Coral", "#ff7a59", "you, primary action", "#0c1614"],
    ["Ring", "#3a4a46", "distance rings, rules", "#e8efe9"],
  ],
  type: `<p class="spec" style="font-family:'Albert Sans',sans-serif;font-weight:600">Janazah 0.8 km away</p><p class="note">Albert Sans for names and copy: calm, open, readable at night.</p><p style="font:500 26px/1.2 'JetBrains Mono',monospace;margin:18px 0 4px">0.8 km · 11 min · 6:30 pm</p><p class="note">JetBrains Mono only for measurements, so numbers line up and read as data.</p>`,
  motion: [
    ["Open the radar", "One 360° sweep, linear; each notice pings as it passes", "2.4s linear, once", "Shows it just looked; then rests"],
    ["Notice pinged", "Ring expands and fades from the point", "0.7s ease-out", "Draws the eye to each prayer"],
    ["Open a notice", "Walking route draws from you to the masjid", "0.8s power2.out", "Explains distance at a glance"],
    ["I will attend", "Your dot joins the walkers heading in", "0.45s power3.out", "Turns an RSVP into movement"],
  ],
  shipSub: "Needs location, so it is the most product work, and the most demo-able.",
  ship: [
    ["Radar view", "SVG radar on Radar page from mosque coordinates.", "radar.tsx · new radar-map.tsx"],
    ["Distance and walk time", "Mosque lat/long plus browser geolocation, opt-in.", "lib/db schema · api-server janazah routes"],
    ["Radius alerts", "Web push with radius and quiet hours.", "new alerts page · service worker"],
  ],
  css: `
:root{--bg:#0c1614;--ink:#e8efe9;--muted:#a9b8b2;--accent:#ff7a59;--accent-ink:#0c1614;--sel:#ff7a59;--sel-ink:#0c1614;--focus:#ff7a59;--display:"Albert Sans",sans-serif;--display-weight:600;--body:"Albert Sans",system-ui,sans-serif;--stage:#0c1614;--screen:#0c1614;--screen-ink:#e8efe9;--rule:#2a3936;--panel:#14211e;--phones-bg:#101c19;--device:#000}
.mono{font-family:'JetBrains Mono',monospace}
.bigr{position:absolute;inset:0;display:grid;place-items:center;padding:12px}.bigr .radar{width:min(100%,460px);height:auto}
.legend2{position:absolute;left:16px;bottom:14px;display:flex;flex-wrap:wrap;gap:14px;font-size:13px}.legend2 p{margin:0;display:flex;gap:6px;align-items:center}.legend2 span{width:10px;height:10px;border-radius:50%}.dotc{background:#ff7a59}.dotw{background:#e8efe9}.dotg{background:#5d6d68}
.radar .rl{font:10px 'JetBrains Mono',monospace;fill:#e8efe9;fill-opacity:.45}
.radar .core{fill:#e8efe9}.radar .past .core{fill:#5d6d68}
.radar .ping{stroke:#e8efe9;stroke-width:1.5;opacity:0}
.radar .pl{font:600 11px 'Albert Sans',sans-serif;fill:#e8efe9}.radar .past .pl{fill:#a9b8b2}
.hd{display:flex;justify-content:space-between;align-items:baseline;padding:18px 18px 0}.hd .mono{font-size:11px;color:#a9b8b2;margin:0}.brand{margin:0;font-weight:700;font-size:18px}.back{color:#e8efe9;text-decoration:none;font-weight:600}
.rwrap{padding:6px 14px 0}.rwrap .radar{width:100%;height:auto}
.list{padding:6px 14px 14px}.it{display:grid;grid-template-columns:56px minmax(0,1fr) auto;gap:10px;align-items:center;padding:12px 0;border-top:1px solid #2a3936}.it.past{opacity:.55}
.km{margin:0;color:#ff7a59;font-size:13px}.it h3{margin:0;font-size:15.5px;font-weight:600}.mt{margin:2px 0 0;font-size:12.5px;color:#a9b8b2}.n{margin:0;font-size:15px}
.dist{padding:12px 18px 0}.big{margin:0;font-size:56px;line-height:1;font-weight:500}.big span{font:500 14px 'Albert Sans',sans-serif;color:#a9b8b2;margin-left:8px}
.route{width:100%;height:auto;margin-top:10px}.legend{display:flex;justify-content:space-between;font-size:10.5px;color:#a9b8b2;margin:2px 0 0}
.nbody{padding:16px 18px 20px}.nm{font-size:26px;line-height:1.1;margin:2px 0 6px;font-weight:600}.ver{display:flex;gap:6px;align-items:center;color:#9be0b8;font-size:13.5px;margin:0 0 12px}
.grid{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:14px}.grid p{margin:0;background:#14211e;border-radius:12px;padding:10px;font-size:12px;color:#a9b8b2}.grid span{display:block;color:#e8efe9;font-size:14px;margin-bottom:2px}
.walkers{position:relative;height:16px;margin:0 0 14px;border-bottom:1px dashed #3a4a46}.walkers i{position:absolute;bottom:3px;width:7px;height:7px;border-radius:50%;background:#e8efe9;opacity:.8}.walkers i.me{background:#ff7a59;opacity:1}
.go,.sec{width:100%;min-height:46px;border-radius:14px;border:0;font-weight:600;font-size:15px;cursor:pointer;display:inline-flex;gap:6px;align-items:center;justify-content:center;transition:transform 160ms var(--ease-out)}.go:active,.sec:active{transform:scale(.97)}
.go{background:#ff7a59;color:#0c1614}.sec{background:#14211e;color:#e8efe9;margin-top:8px}
.lock{padding:34px 16px 18px;text-align:center;background:#0f1d1a}.lock>.mono{font-size:58px;margin:0;font-weight:400}.date{margin:0 0 20px;color:#a9b8b2}
.push{text-align:left;background:#1b2b27;border-radius:20px;padding:12px 14px}.app{margin:0;font:11px 'JetBrains Mono',monospace;color:#a9b8b2}.pt1{margin:4px 0 2px;font-weight:700}.pt2{margin:0;font-size:13.5px;color:#cfdad5}
.pa{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:10px}.pa button{min-height:40px;border:0;border-radius:10px;background:#243733;color:#e8efe9;font-weight:600}.pa button:first-child{background:#ff7a59;color:#0c1614}
.settings{padding:18px}.settings h3{margin:0 0 10px;font-size:17px}
.seg{display:flex;gap:4px;background:#14211e;border-radius:12px;padding:4px}.seg button{flex:1;min-height:40px;border:0;border-radius:9px;background:transparent;color:#a9b8b2;font-weight:600;font-size:13px}.seg button[aria-checked=true]{background:#e8efe9;color:#0c1614}
.tg{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:14px 0;border-bottom:1px solid #2a3936;font-size:14.5px;cursor:pointer}.tg input{position:absolute;opacity:0}.tg i{width:44px;height:26px;border-radius:99px;background:#3a4a46;position:relative;flex:none;transition:background 200ms ease}.tg i::after{content:'';position:absolute;left:3px;top:3px;width:20px;height:20px;border-radius:50%;background:#e8efe9;transition:transform 200ms var(--ease-out)}.tg input:checked+i{background:#ff7a59}.tg input:checked+i::after{transform:translateX(18px)}.tg input:focus-visible+i{outline:2px solid #ff7a59;outline-offset:2px}
.tabbar{margin-top:auto;flex:none;position:sticky;bottom:0;display:grid;grid-template-columns:repeat(3,1fr);background:#0c1614;border-top:1px solid #2a3936}
.tabbar a{display:grid;justify-items:center;gap:2px;padding:8px 0 12px;font-size:11.5px;color:#a9b8b2;text-decoration:none}.tabbar a.on{color:#ff7a59}
`,
  js: `
function sweep(svg){const sw=svg.querySelector('.sweep');const pts=[...svg.querySelectorAll('.pt')];if(reduce){gsap.set(sw,{opacity:0});return}
 gsap.set(sw,{opacity:1,rotation:0,svgOrigin:undefined});const o={a:0};pts.forEach(p=>p.dataset.hit='');
 gsap.to(o,{a:360,duration:2.4,ease:'none',onUpdate(){sw.style.transform='rotate('+o.a+'deg)';pts.forEach(p=>{let a=((+p.dataset.a)%360+360)%360;if(!p.dataset.hit&&o.a>=a){p.dataset.hit=1;const r=p.querySelector('.ping');gsap.fromTo(r,{attr:{r:6},opacity:.9},{attr:{r:22},opacity:0,duration:.7,ease:'power2.out'});gsap.fromTo(p.querySelector('.core'),{scale:1.6,transformOrigin:'center'},{scale:1,duration:.4,ease:'power2.out'})}})},onComplete(){gsap.to(sw,{opacity:0,duration:.4})}})}
function route(){const p=$('.route .path');if(!p)return;const L=p.getTotalLength();p.style.strokeDasharray=L;if(reduce){p.style.strokeDasharray='3 5';return}gsap.fromTo(p,{strokeDashoffset:L},{strokeDashoffset:0,duration:.8,ease:'power2.out',onComplete(){p.style.strokeDasharray='3 5'}})}
function play(){$$('.radar').forEach(sweep);route()}
play();$('#replay').addEventListener('click',play);
$$('.go,.pa button:first-child').forEach(b=>b.addEventListener('click',()=>{if(b.dataset.done)return;b.dataset.done=1;b.textContent='Going';const w=$('.walkers');const me=document.createElement('i');me.className='me';me.style.left='0%';w.appendChild(me);if(!reduce)gsap.fromTo(me,{left:'0%',opacity:0},{left:'96%',opacity:1,duration:2.2,ease:'power2.inOut'});else me.style.left='96%'}));
$$('.seg button').forEach(b=>b.addEventListener('click',()=>$$('.seg button').forEach(x=>x.setAttribute('aria-checked',x===b))));
`,
});
