import { page, DATA, icon, tabbar, esc } from "./common.mjs";

const N = DATA.notices;
const panels = [
  [1, "A neighbour has passed.", "The family has a few hours. The notice reaches the mahalla in minutes, verified by their own masjid.", "notice"],
  [40, "Forty will stand.", "The Prophet, peace be upon him, said that when forty believers pray over a Muslim, Allah accepts their intercession for him. Mahalla counts toward forty.", "count"],
  [100, "Then a hundred.", "Another narration speaks of a hundred. Alerts widen from 1 km to 3 km while the saff keeps filling.", "widen"],
  [37, "The family will not be alone.", "After the prayer, a care plan opens: meals for forty days, school fees, rent. Every rupee is public.", "care"],
];
const dots = (n, max = 100) => `<div class="field">${Array.from({ length: max }, (_, i) => `<i class="${i < n ? "on" : ""}"></i>`).join("")}</div>`;

const mini = {
  notice: `<p class="sm">Janazah · verified</p><p class="nm">${esc(N[0].name)}</p><p class="sm">6:30 pm · Ukkadam Jamia Masjid</p><button class="b" type="button">I will attend</button>`,
  count: `<p class="nn">37<small>/40</small></p>${dots(37, 40)}<p class="sm">3 more for forty</p>`,
  widen: `<svg viewBox="0 0 200 200" class="rings" aria-hidden="true"><circle cx="100" cy="100" r="30"/><circle cx="100" cy="100" r="60"/><circle cx="100" cy="100" r="92"/><circle class="me" cx="100" cy="100" r="5"/></svg><p class="sm">Alerting 3 km · 1,240 neighbours</p>`,
  care: `<p class="sm">Care plan ${DATA.plan.code}</p><p class="nn">₹${(DATA.plan.pledged).toLocaleString("en-IN")}<small> of ₹${DATA.plan.goal.toLocaleString("en-IN")}</small></p><div class="bar"><i style="width:${(DATA.plan.pledged / DATA.plan.goal) * 100}%"></i></div><button class="b" type="button">Pledge a meal</button>`,
};

const story = `<section class="forty" id="forty" aria-label="From one to forty">
<div class="num" aria-hidden="true"><span id="big">1</span></div>
<div class="track">${panels.map(([n, h, p, k], i) => `<article class="pn" data-n="${n}"><div class="tx"><p class="pk">${n === 37 ? "After" : n}</p><h2>${h}</h2><p class="lede">${p}</p></div><div class="mini">${mini[k]}</div></article>`).join("")}</div>
</section>`;

const home = `<div class="hd"><p class="sm">Ukkadam · today</p><h3 class="t">2 prayers</h3></div>
<div class="list">${N.slice(0, 2).map((j) => `<article class="c"><div class="cn"><b>${j.attending}</b><span>/40</span></div><div><p class="sm">${j.time} ${j.ampm} · ${j.salah}</p><h3>${esc(j.name)}</h3><p class="sm">${esc(j.mosque)} · ${j.km} km</p></div></article>`).join("")}</div>${tabbar(0)}`;
const detail = `<div class="hd"><a href="#" onclick="return false">← Today</a></div>
<div class="np"><p class="nn big">37<small>/40</small></p>${dots(37, 40)}<p class="sm">${icon.check} Verified by Ukkadam Jamia Masjid</p><h3 class="t">${esc(N[0].name)}</h3><p class="sm">6:30 pm · After Maghrib</p><button class="b" type="button">I will attend</button></div>`;
const care = `<div class="hd"><a href="#" onclick="return false">← Notice</a></div>
<div class="np"><h3 class="t">Forty days of care</h3><p class="sm">Plan ${DATA.plan.code} · for the household</p>
<div class="days">${Array.from({ length: 40 }, (_, i) => `<i class="${i < 17 ? "on" : ""}">${i + 1}</i>`).join("")}</div>
<p class="sm"><b>17</b> of 40 days have a meal pledged</p><button class="b" type="button">Take day 18</button></div>`;

export default page({
  n: 8,
  title: "Mahalla · Forty",
  search: "A design direction for the Mahalla Janazah app built around one number: forty. A pinned horizontal scroll story moves through four panels while a giant numeral counts from one to forty to one hundred. White and ink with one leaf-green field. Shows phone screens and the colour, type and motion system.",
  scheme: "light",
  fonts: "https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,400;12..96,700;12..96,800&family=Instrument+Sans:wght@400;500;600&display=swap",
  h1: "Forty",
  lead: "One number carries the whole app. Forty believers praying over a Muslim is the hope behind every notice, so the interface counts toward it, out loud.",
  decisions: [
    "Every count is out of forty, never a bare number of people.",
    "A sideways scroll story, pinned, tells the four moments in order.",
    "One leaf-green field marks the moment forty is reached; the rest is white and ink.",
  ],
  stage: `<div class="hero40"><span id="h40">0</span><p>neighbours standing</p></div>${dots(0, 40).replace('class="field"', 'class="field hf" id="hf"')}`,
  story,
  phonesTitle: "Counting toward forty",
  phonesSub: "Every screen answers one question first: how close is this prayer to forty?",
  screens: [
    { name: "Today", html: home, cap: "The count leads each notice, out of forty." },
    { name: "Notice", html: detail, cap: "Forty seats, filling as people commit." },
    { name: "Care plan", html: care, cap: "Forty days, one meal at a time." },
  ],
  sysSub: "White, ink and a single green field. Scale is the lever: the numeral is twenty times body size.",
  palette: [
    ["Paper", "#fbfaf7", "ground", "#16181a"],
    ["Ink", "#16181a", "text, counts", "#fbfaf7"],
    ["Stone", "#e9e6df", "empty seats", "#16181a"],
    ["Leaf", "#1f7a4d", "forty reached, the action", "#ffffff"],
    ["Leaf field", "#d8ecdf", "the green section", "#16181a"],
    ["Muted", "#5b5f63", "supporting text", "#fbfaf7"],
  ],
  type: `<p class="spec" style="font:800 120px/0.9 'Bricolage Grotesque',sans-serif;letter-spacing:-.04em">40</p><p class="note">Bricolage Grotesque at 800 for numerals; it carries the page.</p><p style="font:500 20px/1.3 'Instrument Sans',sans-serif;margin:18px 0 4px">37 of 40 standing · 6:30 pm</p><p class="note">Instrument Sans for everything else.</p>`,
  motion: [
    ["Scroll the story", "Panels slide sideways while pinned", "scrubbed, 1 s smoothing", "One idea per screen, in order"],
    ["The numeral", "Counts 1 → 40 → 100 with the scroll", "snapped to whole numbers", "The number is the narrative"],
    ["Reaching forty", "The ground turns leaf green", "0.5 s ease-out, once", "The one moment worth colour"],
    ["I will attend", "Your seat fills, count ticks up", "0.4 s, press at .97", "Commitment you can see"],
  ],
  shipSub: "Mostly a reframing: counts already exist; this shows them out of forty.",
  ship: [
    ["Out-of-forty counts", "Show attending as n/40 everywhere, with seats.", "janazah-card.tsx · janazah-detail.tsx"],
    ["Widening alerts", "Expand alert radius until forty commit.", "api notify job · lib/domain radius.ts"],
    ["Forty days of care", "Meal pledges by day on the care plan.", "care-plan.tsx · plans routes"],
  ],
  scroll: true,
  css: `
:root{--bg:#fbfaf7;--ink:#16181a;--muted:#5b5f63;--accent:#1f7a4d;--accent-ink:#fff;--sel:#1f7a4d;--sel-ink:#fff;--focus:#1f7a4d;--display:'Bricolage Grotesque',system-ui,sans-serif;--body:'Instrument Sans',system-ui,sans-serif;--stage:#fbfaf7;--screen:#fbfaf7;--screen-ink:#16181a;--rule:#e9e6df;--panel:#f1efe9;--phones-bg:#f1efe9;--device:#16181a}
h1{font-weight:800;letter-spacing:-.04em}
.stage{display:grid;align-content:center;padding:24px;transition:background-color .5s var(--ease-out)}.stage.full{background:#d8ecdf}
.hero40{display:flex;align-items:baseline;gap:14px;flex-wrap:wrap}.hero40 span{font:800 clamp(120px,22vw,260px)/.85 'Bricolage Grotesque',sans-serif;letter-spacing:-.05em}.hero40 p{margin:0;font-size:18px;color:#5b5f63}
.field{display:grid;grid-template-columns:repeat(20,1fr);gap:5px;margin:14px 0}.field i{aspect-ratio:1;border-radius:50%;background:#e9e6df}.field i.on{background:#16181a}.stage.full .field i.on{background:#1f7a4d}
.hf{max-width:560px}
.forty{position:relative;overflow:hidden;background:#fbfaf7;border-top:1px solid #e9e6df}
.num{position:absolute;right:3vw;bottom:-4vw;font:800 38vw/.8 'Bricolage Grotesque',sans-serif;letter-spacing:-.06em;color:#e9e6df;pointer-events:none;user-select:none}
.track{display:grid;gap:0}
.pn{position:relative;display:grid;grid-template-columns:minmax(0,1.2fr) minmax(0,.8fr);gap:40px;align-items:center;padding:80px max(24px,6vw);min-height:80vh}
.pn:nth-child(2){background:#d8ecdf}
.pk{font:800 22px/1 'Bricolage Grotesque',sans-serif;color:#1f7a4d;margin:0 0 12px}.pn h2{font:800 clamp(40px,6vw,84px)/.95 'Bricolage Grotesque',sans-serif;letter-spacing:-.035em;margin:0 0 18px;max-width:12ch}.lede{font-size:19px;line-height:1.5;max-width:44ch;margin:0;color:#2c2f32}
.mini{background:#fff;border-radius:28px;padding:24px;box-shadow:0 0 0 8px #16181a;max-width:300px;justify-self:center;width:100%;display:grid;gap:10px}
.sm{margin:0;font-size:14px;color:#5b5f63;display:flex;gap:6px;align-items:center;flex-wrap:wrap}.sm b{color:#16181a}.nm{font:700 24px/1.1 'Bricolage Grotesque',sans-serif;margin:0}
.nn{font:800 64px/.9 'Bricolage Grotesque',sans-serif;letter-spacing:-.04em;margin:0}.nn small{font-size:.38em;color:#5b5f63;letter-spacing:0}.nn.big{font-size:96px}
.mini .field{grid-template-columns:repeat(10,1fr)}
.rings circle{fill:none;stroke:#1f7a4d;stroke-width:2}.rings circle:nth-child(2){opacity:.6}.rings circle:nth-child(3){opacity:.3}.rings .me{fill:#16181a;stroke:none}.rings{width:100%;max-width:200px;justify-self:center}
.bar{height:10px;border-radius:99px;background:#e9e6df;overflow:hidden}.bar i{display:block;height:100%;background:#1f7a4d}
.b{min-height:46px;border:0;border-radius:99px;background:#1f7a4d;color:#fff;font:600 15px var(--body);cursor:pointer;width:100%;transition:transform 160ms var(--ease-out)}.b:active{transform:scale(.97)}
/* live: pin and slide sideways */
.forty.live{height:100vh}.forty.live .track{display:flex;height:100%;width:max-content}.forty.live .pn{width:100vw;height:100vh;min-height:0;flex:none}
.hd{padding:20px 16px 6px}.hd a{color:#16181a;text-decoration:none;font-size:14px}.t{font:800 28px/1.05 'Bricolage Grotesque',sans-serif;margin:4px 0;letter-spacing:-.02em}
.list{padding:8px 14px;display:grid;gap:10px}.c{display:grid;grid-template-columns:auto 1fr;gap:14px;align-items:center;background:#fff;border-radius:18px;padding:14px}.c h3{margin:2px 0;font:700 19px/1.15 'Bricolage Grotesque',sans-serif}
.cn{display:grid;justify-items:center;min-width:60px}.cn b{font:800 34px/1 'Bricolage Grotesque',sans-serif}.cn span{font-size:12px;color:#5b5f63}
.np{padding:6px 16px 20px;display:grid;gap:8px}.np .field{grid-template-columns:repeat(10,1fr)}
.days{display:grid;grid-template-columns:repeat(8,1fr);gap:5px;margin:8px 0}.days i{font-style:normal;font-size:11px;text-align:center;padding:7px 0;border-radius:8px;background:#e9e6df;color:#5b5f63}.days i.on{background:#1f7a4d;color:#fff}
.tabbar{margin-top:auto;flex:none;display:grid;grid-template-columns:repeat(3,1fr);background:#fff;border-top:1px solid #e9e6df}.tabbar a{display:grid;justify-items:center;gap:2px;padding:8px 0 12px;font-size:11.5px;color:#5b5f63;text-decoration:none}.tabbar a.on{color:#1f7a4d}
@media (max-width:760px){.pn{grid-template-columns:1fr;gap:28px;padding:56px 20px}.forty.live .pn{padding:72px 20px 32px;align-content:center}.forty.live .mini{max-width:240px;padding:16px}.forty.live .pn h2{font-size:40px}.forty.live .lede{font-size:16px}.num{font-size:60vw}}
@media (max-width:760px) and (max-height:760px){.forty.live .mini{display:none}}
`,
  js: `
// Hero: count 0 → 40 and fill seats; at forty the ground turns green.
function hero(){const el=$('#h40'),seats=$$('#hf i'),st=$('#stage');st.classList.remove('full');seats.forEach(s=>s.classList.remove('on'));
 if(reduce){el.textContent=40;seats.forEach(s=>s.classList.add('on'));st.classList.add('full');return}
 const o={v:0};gsap.to(o,{v:40,duration:2.4,ease:'power2.out',onUpdate(){const v=Math.round(o.v);el.textContent=v;seats.forEach((s,i)=>s.classList.toggle('on',i<v))},onComplete(){st.classList.add('full')}})}
hero();$('#replay').addEventListener('click',hero);
// Story: pin and scroll sideways, numeral scrubbed through each panel's number.
const sec=$('#forty');
if(!reduce&&window.ScrollTrigger){sec.classList.add('live');const track=$('.track',sec),pns=$$('.pn',sec),big=$('#big'),o={v:1};
 const dist=()=>track.scrollWidth-window.innerWidth;
 const tl=gsap.timeline({scrollTrigger:{trigger:sec,pin:true,scrub:1,end:()=>'+='+dist(),invalidateOnRefresh:true}});
 tl.to(track,{x:()=>-dist(),ease:'none',duration:3},0);
 tl.to(o,{v:40,duration:1,ease:'none',onUpdate(){big.textContent=Math.round(o.v)}},0).to(o,{v:100,duration:1,ease:'none',onUpdate(){big.textContent=Math.round(o.v)}},1).to(o,{v:40,duration:1,ease:'none',onUpdate(){big.textContent=Math.round(o.v)}},2);
}else{$('#big').textContent='40'}
$$('.screen .b,.mini .b').forEach(b=>b.addEventListener('click',()=>{if(b.dataset.done)return;b.dataset.done=1;const t=b.textContent;b.textContent=t.startsWith('Take')?'Day 18 is yours':t.startsWith('Pledge')?'Meal pledged':'You are coming';const s=b.parentElement.querySelector('.field i:not(.on),.days i:not(.on)');if(s){s.classList.add('on');if(!reduce)gsap.from(s,{scale:.6,duration:.4,ease:'power3.out'})}const n=b.parentElement.querySelector('.nn');if(n&&n.firstChild.nodeType===3&&/^\\d+$/.test(n.firstChild.textContent))n.firstChild.textContent=+n.firstChild.textContent+1}));
`,
});
