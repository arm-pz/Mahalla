import { page, DATA, icon, tabbar, esc } from "./common.mjs";

const N = DATA.notices;
// Layered Coimbatore skyline under the Western Ghats. Each layer is its own SVG so it can move at its own speed.
const L = {
  far: `<svg class="ly far" viewBox="0 0 1600 400" preserveAspectRatio="none" aria-hidden="true"><path d="M0 230 L120 170 L230 205 L360 120 L470 170 L590 95 L720 160 L850 110 L980 175 L1110 100 L1250 165 L1380 125 L1500 170 L1600 140 V400 H0Z"/></svg>`,
  mid: `<svg class="ly mid" viewBox="0 0 1600 400" preserveAspectRatio="none" aria-hidden="true"><path d="M0 280 C160 230 260 250 380 215 C520 175 640 245 780 220 C930 192 1040 250 1180 225 C1330 198 1450 245 1600 230 V400 H0Z"/></svg>`,
  town: `<svg class="ly town" viewBox="0 0 1600 400" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><path d="M0 330 H170 V300 H230 V318 H300 V290 H360 V315 H470 V296 H520 V250 h8 v-20 l4 -14 l4 14 v20 h8 V296 H600 V320 H660 V282 a46 46 0 0 1 92 0 V320 H790 V300 H860 V318 H930 V292 H990 V314 H1100 V286 H1150 V246 h8 v-18 l4 -12 l4 12 v18 h8 V286 H1240 V310 H1330 V296 H1400 V320 H1600 V400 H0Z"/><g class="palm"><path d="M90 330 q6 -40 2 -78" stroke-width="5" fill="none"/><path d="M92 252 q-30 -2 -44 14 M92 252 q-24 -18 -44 -16 M92 252 q24 -16 44 -10 M92 252 q28 0 40 18 M92 252 q2 -24 14 -32"/></g><g class="palm"><path d="M1480 330 q-6 -44 0 -84" stroke-width="5" fill="none"/><path d="M1480 246 q-30 -2 -44 14 M1480 246 q-24 -18 -44 -16 M1480 246 q24 -16 44 -10 M1480 246 q28 0 40 18 M1480 246 q2 -24 14 -32"/></g></svg>`,
  street: `<svg class="ly street" viewBox="0 0 1600 400" preserveAspectRatio="none" aria-hidden="true"><path d="M0 352 C400 340 1200 340 1600 352 V400 H0Z"/></svg>`,
};

const steps = [
  ["5:40 am", "A neighbour posts the notice", "Name, masjid and prayer time. Thirty seconds, no account needed to read it.", `<p class="k">Post a notice</p><div class="f"><span>Name of the deceased</span><b>Abdul Kareem (demo)</b></div><div class="f"><span>Masjid</span><b>Ukkadam Jamia Masjid</b></div><div class="f"><span>Prayer</span><b>After Maghrib · 6:30 pm</b></div><button class="b" type="button">Post notice</button>`],
  ["6:05 am", "The mosque verifies it", "Two neighbours confirm, then the masjid's own rep marks it verified.", `<p class="k">Abdul Kareem (demo)</p><p class="ok">${icon.check} Confirmed by 2 neighbours</p><p class="ok">${icon.check} Verified by Ukkadam Jamia Masjid</p><p class="m">The notice is now trusted across the mahalla.</p>`],
  ["4:00 pm", "The mahalla is told", "Everyone within 2 km gets one quiet alert. No alerts between Isha and Fajr.", `<div class="push"><p class="m">MAHALLA · now</p><p><b>Janazah 0.8 km away</b></p><p class="m">6:30 pm after Maghrib, Ukkadam Jamia Masjid</p></div><button class="b" type="button">I will attend</button>`],
  ["6:10 pm", "Neighbours walk together", "Leave-by times and who's already on the way, from three streets over.", `<p class="k">Leave by 6:15 pm</p><p class="m">11 min walk · 0.8 km</p><div class="walkers">${Array.from({ length: 9 }, (_, i) => `<i style="left:${6 + i * 10}%"></i>`).join("")}</div><p class="m">23 neighbours on their way</p>`],
  ["6:30 pm", "Forty stand. The family is not alone.", "The saff fills behind the imam; the care plan opens for the household.", `<p class="k">40 standing</p><svg viewBox="0 0 200 30" class="sf" aria-hidden="true">${Array.from({ length: 40 }, (_, i) => `<g transform="translate(${(i % 20) * 10 + 5} ${Math.floor(i / 20) * 14 + 1})"><circle cx="0" cy="2.2" r="2"/><path d="M-3 11.5v-4.2a3 3 0 0 1 6 0v4.2z"/></g>`).join("")}</svg><p class="m">Care plan #CBE-06 is open for the family.</p>`],
];

const story = `<section class="walk" id="walk" aria-label="A day in the mahalla">
<div class="sky"></div>${L.far}${L.mid}${L.town}${L.street}
<div class="wwrap">
<div class="caps">${steps.map(([t, h, p], i) => `<div class="cap" data-i="${i}"><p class="tm">${t}</p><h3>${h}</h3><p>${p}</p></div>`).join("")}</div>
<div class="mini"><div class="mscreen">${steps.map((s, i) => `<div class="ms" data-i="${i}">${s[3]}</div>`).join("")}</div></div>
</div>
<div class="prog" aria-hidden="true"><i></i></div>
</section>`;

const today = `<div class="band2">${L.far}${L.mid}${L.town}<p class="b2t">Ukkadam<br><b>2 prayers today</b></p></div>
<div class="list">${N.slice(0, 2).map((j) => `<article class="c"><p class="tm2">${j.time} ${j.ampm} · ${j.salah}</p><h3>${esc(j.name)}</h3><p class="m">${esc(j.mosque)} · ${j.km} km</p><p class="m"><b>${j.attending}</b> attending · ${j.verified ? "verified" : "reported 1 of 2"}</p><button class="b" type="button">I will attend</button></article>`).join("")}</div>${tabbar(0)}`;

const post = `<div class="hd2"><a href="#" onclick="return false">Cancel</a><b>Post a notice</b><span></span></div>
<div class="form"><label>Name of the deceased<input value="Abdul Kareem (demo)" readonly></label><label>Masjid<input value="Ukkadam Jamia Masjid" readonly></label><label>Prayer<input value="After Maghrib · 6:30 pm" readonly></label><label>Burial<input value="Ukkadam Kabarstan" readonly></label>
<p class="m">Two neighbours must confirm before it reaches everyone. Post only what you know to be true.</p><button class="b" type="button">Post notice</button></div>`;

const walkScreen = `<div class="hd2"><a href="#" onclick="return false">← Notice</a><b>Walk together</b><span></span></div>
<div class="form"><p class="tm2" style="font-size:40px;margin:0">6:15 pm</p><p class="m">Leave by · 11 min walk to Ukkadam Jamia Masjid</p>
<div class="walkers big">${Array.from({ length: 12 }, (_, i) => `<i style="left:${4 + i * 8}%"></i>`).join("")}</div>
<ul class="ul"><li>23 neighbours on their way</li><li>Wudu area opens at 6:00 pm</li><li>Men's entrance, Big Bazaar Street side</li></ul><button class="b" type="button">I'm leaving now</button></div>`;

export default page({
  n: 6,
  title: "Mahalla · The walk",
  search: "A scroll-driven design direction for the Mahalla Janazah app: a parallax Coimbatore skyline under the Western Ghats moves from dawn to dusk while a phone walks through one day, from a notice being posted to forty people standing in prayer. Shows phone screens and the colour, type and motion system.",
  scheme: "light",
  scroll: true,
  fonts: "https://fonts.googleapis.com/css2?family=Young+Serif&family=Inter+Tight:wght@400;500;600;700&display=swap",
  h1: "The walk",
  lead: "One day in the mahalla, told by scrolling. The city under the Ghats moves from dawn to dusk while the phone walks from the first notice to the last row of the saff.",
  decisions: [
    "Five parallax layers: Ghats, hills, minarets and palms, the street.",
    "The sky is the clock: scroll moves it from Fajr haze to Maghrib dusk.",
    "Each step shows the real screen that does the job at that hour.",
  ],
  stage: `<div class="hstage"><div class="sky"></div>${L.far}${L.mid}${L.town}${L.street}<p class="hcap">Scroll down to walk through the day</p></div>`,
  story,
  phonesTitle: "The screens along the way",
  phonesSub: "Outside the story, the app keeps the skyline as a quiet header band and puts the leave-by time first.",
  screens: [
    { name: "Today", html: today, cap: "The skyline header shifts with the hour." },
    { name: "Post", html: post, cap: "Four facts; trust is earned before it spreads." },
    { name: "Walk together", html: walkScreen, cap: "Leave-by time first, then who's on the way." },
  ],
  sysSub: "Monsoon greens from the Ghats, paler with distance, and a sky that is the only thing allowed to change colour.",
  palette: [
    ["Haze", "#e8ddd0", "dawn sky, ground", "#1f2a26"],
    ["Far Ghats", "#a9bbb5", "far layer", "#1f2a26"],
    ["Hills", "#6f8f86", "mid layer", "#f4efe7"],
    ["Town", "#2d423b", "skyline, ink", "#f4efe7"],
    ["Dusk", "#3b2f3f", "Maghrib sky", "#f4efe7"],
    ["Emerald", "#0f5132", "the action", "#f4efe7"],
  ],
  type: `<p class="spec" style="font-family:'Young Serif',serif">Forty stand.</p><p class="note">Young Serif for the story's headlines: sturdy, warm, made for large sizes.</p><p style="font:600 22px/1.2 'Inter Tight',sans-serif;margin:18px 0 4px">Leave by 6:15 pm · 11 min walk</p><p class="note">Inter Tight for the interface, tight enough for times and counts on a phone.</p>`,
  motion: [
    ["Scroll the story", "Layers move at 0.15×, 0.35×, 0.6×, 1×", "scrubbed, 1 s smoothing", "Depth without a 3D engine"],
    ["Hour passes", "Sky colour from haze to dusk", "scrubbed with the scroll", "The clock is the landscape"],
    ["Step changes", "Caption and screen crossfade, 12 px rise", "0.3 of a step, ease-out", "One thing changes at a time"],
    ["Reduced motion", "Story becomes a plain list of five steps", "none", "Nothing hidden behind scroll"],
  ],
  shipSub: "A landing-and-onboarding story for judges and first-time visitors; the app screens change little.",
  ship: [
    ["Story page", "Scroll story as the public landing page at /about.", "new pages/story.tsx · gsap ScrollTrigger"],
    ["Skyline header", "Small skyline band on the Radar, tinted by hour.", "radar-hero.tsx"],
    ["Walk together", "Leave-by time and walkers count on the notice.", "janazah-detail.tsx · api rsvp timestamps"],
  ],
  css: `
:root{--bg:#f4efe7;--ink:#1f2a26;--muted:#4c5751;--accent:#0f5132;--accent-ink:#f4efe7;--sel:#2d423b;--sel-ink:#fff;--focus:#0f5132;--display:"Young Serif",Georgia,serif;--body:"Inter Tight",system-ui,sans-serif;--stage:#e8ddd0;--screen:#f4efe7;--screen-ink:#1f2a26;--rule:#d8cfc2;--panel:#ebe3d7;--phones-bg:#e8ddd0}
.ly{position:absolute;left:-5%;width:110%;bottom:0;height:70%}
.far path{fill:#a9bbb5}.mid path{fill:#6f8f86}.town path,.town .palm path{fill:#2d423b;stroke:#2d423b}.town .palm path{stroke-width:4;fill:none;stroke-linecap:round}.street path{fill:#1c2a25}
.hstage{position:absolute;inset:0}.hstage .sky,.walk .sky{position:absolute;inset:0;background:#e8ddd0}
.hcap{position:absolute;left:20px;top:16px;margin:0;font-size:14px;color:#2d423b}
.walk{position:relative;background:#e8ddd0;overflow:hidden}
.walk .ly{height:60%}
.wwrap{position:relative;max-width:1240px;margin:0 auto;padding:48px max(5vw,16px) 220px;display:grid;grid-template-columns:minmax(0,1fr) 300px;gap:40px;align-items:start}
.caps{display:grid;gap:28px}
.cap h3{font:400 clamp(28px,3.4vw,44px)/1.05 'Young Serif',serif;margin:4px 0 8px;color:#1f2a26}.cap p{margin:0;max-width:40ch;color:#2d423b}.cap .tm{font:600 15px 'Inter Tight',sans-serif;color:#0f5132}
.mini{border-radius:36px;background:#0d0f0e;padding:8px;box-shadow:0 30px 50px -30px rgba(0,0,0,.6)}
.mscreen{position:relative;border-radius:29px;background:#f4efe7;min-height:340px;padding:22px 18px;overflow:hidden;display:grid}
.ms{grid-area:1/1;display:flex;flex-direction:column;gap:10px}
.walk:not(.live) .ms:not(:first-child){display:none}
.walk.live{height:100vh;min-height:620px}
.walk.live .wwrap{height:100%;padding-block:clamp(24px,6vh,64px) 0;align-items:center}
.walk.live .caps{display:grid}.walk.live .cap{grid-area:1/1}
.walk.live .cap,.walk.live .ms{opacity:0}
.walk.live .caps{align-self:start;margin-top:clamp(16px,8vh,96px)}.walk.live .mini{align-self:start;margin-top:clamp(16px,8vh,96px)}.walk .mscreen{min-height:0}
.prog{position:absolute;left:0;right:0;bottom:0;height:4px;background:rgba(255,255,255,.2)}.prog i{display:block;height:100%;width:100%;background:#f4efe7;transform-origin:left;transform:scaleX(0)}
.walk:not(.live) .prog{display:none}
@media(max-width:760px){.wwrap{grid-template-columns:minmax(0,1fr)}.mini{max-width:300px}.walk.live .wwrap{align-content:start;gap:18px}.walk.live .mscreen{min-height:300px}}
.k{margin:0;font:400 24px/1.1 'Young Serif',serif}.m{margin:0;font-size:13.5px;color:#4c5751}.m b{color:#1f2a26}
.f{display:grid;background:#fff;border-radius:12px;padding:8px 12px}.f span{font-size:11.5px;color:#4c5751}.f b{font-weight:600;font-size:14.5px}
.ok{display:flex;gap:6px;align-items:center;margin:0;color:#14532d;font-weight:600;font-size:14px}
.push{background:#fff;border-radius:16px;padding:12px}.push p{margin:2px 0}
.b{min-height:44px;border:0;border-radius:12px;background:#0f5132;color:#f4efe7;font-weight:600;font-size:15px;cursor:pointer;transition:transform 160ms var(--ease-out);width:100%}.b:active{transform:scale(.97)}
.walkers{position:relative;height:18px;border-bottom:1.5px dashed #6f8f86}.walkers i{position:absolute;bottom:4px;width:8px;height:8px;border-radius:50%;background:#2d423b}.walkers.big{height:26px;margin:18px 0 8px}
.sf{width:100%}.sf g{fill:#0f5132}
.band2{position:relative;height:190px;background:#e8ddd0;overflow:hidden}.band2 .ly{height:80%}.b2t{position:absolute;left:18px;top:16px;margin:0;font-size:13px;color:#2d423b}.b2t b{display:block;font:400 26px/1.1 'Young Serif',serif;color:#1f2a26;margin-top:4px}
.list{padding:14px;display:grid;gap:12px}.c{background:#fff;border-radius:18px;padding:14px;display:grid;gap:4px}.c h3{margin:2px 0;font:400 21px/1.15 'Young Serif',serif}.tm2{margin:0;font-weight:600;color:#0f5132;font-size:13.5px}.c .b{margin-top:8px}
.hd2{display:grid;grid-template-columns:70px 1fr 70px;align-items:center;padding:18px 16px 6px;text-align:center}.hd2 a{color:#0f5132;text-decoration:none;text-align:left;font-size:14px}
.form{padding:10px 16px 20px;display:grid;gap:12px}.form label{display:grid;gap:4px;font-size:12.5px;color:#4c5751}.form input{min-height:46px;border-radius:12px;border:1px solid #d8cfc2;background:#fff;padding:0 12px;font:500 16px 'Inter Tight',sans-serif;color:#1f2a26}
.ul{margin:0;padding-left:18px;display:grid;gap:6px;font-size:14px}
.tabbar{margin-top:auto;flex:none;position:sticky;bottom:0;display:grid;grid-template-columns:repeat(3,1fr);background:#fff;border-top:1px solid #e3dccf}
.tabbar a{display:grid;justify-items:center;gap:2px;padding:8px 0 12px;font-size:11.5px;font-weight:600;color:#4c5751;text-decoration:none}.tabbar a.on{color:#0f5132}
`,
  js: `
const skies=['#e8ddd0','#f1e2cf','#d9e3dd','#e9c9a6','#3b2f3f'];
// Hero: gentle pointer parallax on the layers.
const hs=$('.hstage');if(!reduce&&hs){const ls=['.far','.mid','.town','.street'].map((c,i)=>({el:hs.querySelector(c),k:[6,12,20,30][i]}));const qs=ls.map(l=>gsap.quickTo(l.el,'x',{duration:.8,ease:'power3.out'}));hs.parentElement.addEventListener('pointermove',e=>{const r=hs.getBoundingClientRect(),dx=(e.clientX-r.left)/r.width-.5;ls.forEach((l,i)=>qs[i](-dx*l.k))})}
const walk=$('#walk');
function build(){
 if(reduce||!window.ScrollTrigger)return null;
 walk.classList.add('live');
 const caps=$$('.cap',walk),ms=$$('.ms',walk),n=caps.length;
 const tl=gsap.timeline({defaults:{ease:'none'},scrollTrigger:{trigger:walk,pin:true,start:'top top',end:'+='+(n*90)+'%',scrub:1}});
 tl.fromTo(walk.querySelector('.far'),{yPercent:6},{yPercent:0,duration:n},0).fromTo(walk.querySelector('.mid'),{yPercent:14},{yPercent:0,duration:n},0).fromTo(walk.querySelector('.town'),{yPercent:24,xPercent:0},{yPercent:0,xPercent:-3,duration:n},0).fromTo(walk.querySelector('.street'),{yPercent:34},{yPercent:0,duration:n},0).to(walk.querySelector('.prog i'),{scaleX:1,duration:n},0);
 skies.forEach((c,i)=>i&&tl.to(walk.querySelector('.sky'),{backgroundColor:c,duration:1},i-1));
 tl.to(walk.querySelectorAll('.cap h3,.cap p:not(.tm)'),{color:'#1f2a26',duration:.01},0).to(walk.querySelectorAll('.cap .tm'),{color:'#0f5132',duration:.01},0);
 tl.to(walk.querySelectorAll('.cap h3,.cap p:not(.tm)'),{color:'#f4efe7',duration:.3},n-1.2).to(walk.querySelectorAll('.cap .tm'),{color:'#e9c9a6',duration:.3},n-1.2);
 caps.forEach((c,i)=>{const s=ms[i];tl.fromTo([c,s],{opacity:0,y:12},{opacity:1,y:0,duration:.3,ease:'power2.out'},i===0?0:i-.15);if(i<n-1)tl.to([c,s],{opacity:0,y:-12,duration:.3,ease:'power2.in'},i+.7)});
 return tl;
}
const tl=build();
function play(){if(reduce)return;gsap.fromTo('.hstage .ly',{yPercent:8},{yPercent:0,duration:1.2,ease:'power3.out',stagger:.08})}
play();$('#replay').addEventListener('click',()=>{play();walk.scrollIntoView({behavior:reduce?'auto':'smooth'})});
`,
});
