import { page, DATA, icon, tabbar, esc } from "./common.mjs";

const N = DATA.notices;
// A string of 33 beads on a gentle curve; positions computed once so SVG and JS agree.
const beadPts = (n = 33, w = 1000, h = 220) => Array.from({ length: n }, (_, i) => { const t = i / (n - 1); return [40 + t * (w - 80), 40 + Math.sin(t * Math.PI) * (h - 90)]; });
const string = (id, n = 33) => { const p = beadPts(n); return `<svg class="string" id="${id}" viewBox="0 0 1000 220" role="group" aria-label="Prayer beads, tap to count"><path class="cord" d="M${p.map((q) => q.join(" ")).join(" L")}"/>${p.map(([x, y], i) => `<circle class="bd" data-i="${i}" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${i % 11 === 10 ? 15 : 12}"/>`).join("")}</svg>`; };

const cards = [
  ["Janazah · verified", N[0].name, "6:30 pm · After Maghrib · Ukkadam Jamia Masjid", "37 attending · 0.8 km", "I will attend"],
  ["Janazah · reported", N[1].name, "9:30 pm · After Isha · Karumbukadai Masjid", "Reported by 1 of 2 · 2.4 km", "I can confirm"],
  ["Care plan " + DATA.plan.code, "Forty days of meals", "For the household of " + N[0].name, `₹${DATA.plan.pledged.toLocaleString("en-IN")} of ₹${DATA.plan.goal.toLocaleString("en-IN")} pledged`, "Pledge a meal"],
  ["Du'a", "Remember them tonight", "Allahummaghfir lahu warhamhu", "Tap a bead for each du'a", "Count with beads"],
];
const story = `<section class="stack" id="stack" aria-label="Tonight in the mahalla">
<div class="shead"><h2>Tonight, one card at a time</h2><p>Each notice settles under the next, so nothing is lost and nothing shouts.</p></div>
${cards.map(([k, h, a, b, cta], i) => `<article class="sc" style="--i:${i}"><p class="k">${k}</p><h3>${esc(h)}</h3><p class="a">${esc(a)}</p><p class="bb">${esc(b)}</p><button class="b" type="button">${cta}</button></article>`).join("")}
</section>`;

const home = `<div class="hd"><p class="sm">Ukkadam · Thursday night</p><h3 class="t">Tonight</h3></div>
<div class="mstack">${N.slice(0, 2).map((j, i) => `<article class="mc" style="--d:${i}"><p class="k">${j.salah} · ${j.time} ${j.ampm}</p><h3>${esc(j.name)}</h3><p class="sm">${esc(j.mosque)}</p><p class="sm">${j.attending} attending · ${j.km} km</p></article>`).join("")}</div>${tabbar(0)}`;
const dua = `<div class="hd"><a href="#" onclick="return false">← Notice</a></div>
<div class="np"><p class="sm">For ${esc(N[0].name)}</p><p class="ar" lang="ar" dir="rtl">اللَّهُمَّ اغْفِرْ لَهُ وَارْحَمْهُ</p><p class="sm">O Allah, forgive him and have mercy on him.</p>
${string("s2")}<p class="cnt"><b class="cv">0</b> of 33</p><p class="sm">Private. Only the total for the mahalla is shown.</p></div>`;
const after = `<div class="hd"><a href="#" onclick="return false">← Tonight</a></div>
<div class="np"><h3 class="t">After the prayer</h3><p class="sm">${esc(N[0].name)} · prayed 6:30 pm</p>
<ul class="ul"><li><b>112</b><span>stood in the saff</span></li><li><b>2,871</b><span>du'a counted by neighbours</span></li><li><b>17 / 40</b><span>days of meals pledged</span></li></ul>
<button class="b" type="button">Pledge a meal</button></div>`;

export default page({
  n: 9,
  title: "Mahalla · Tasbih",
  search: "A design direction for the Mahalla Janazah app built around prayer beads. A string of 33 sandalwood beads moves with the scroll and can be tapped to count du'a for the deceased. Notices stack like cards as you scroll. Deep teal with sandalwood. Shows phone screens and the colour, type and motion system.",
  scheme: "dark",
  fonts: "https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,600&family=Outfit:wght@400;500;600&family=Amiri&display=swap",
  h1: "Tasbih",
  lead: "Most of what neighbours can do for the dead is pray. Here that becomes something you hold: a string of thirty-three beads that counts each du'a, privately.",
  decisions: [
    "Du'a is counted bead by bead; only the mahalla's total is ever shown.",
    "Notices stack as you scroll, each settling gently under the next.",
    "Sandalwood is the only warm colour, on beads and the main action.",
  ],
  stage: `<div class="hbeads">${string("s1")}<p class="cnt"><b class="cv">0</b> of 33 · tap a bead</p></div>`,
  story,
  phonesTitle: "Beads in the hand",
  phonesSub: "The beads appear only where du'a belongs: after a notice, and after the prayer.",
  screens: [
    { name: "Tonight", html: home, cap: "Notices stack, newest on top." },
    { name: "Du'a", html: dua, cap: "Thirty-three beads; the count stays private." },
    { name: "After", html: after, cap: "The mahalla's du'a, totalled." },
  ],
  sysSub: "Deep teal like a mosque at night, sandalwood beads, and soft light ink.",
  palette: [
    ["Night teal", "#0e3b3f", "ground", "#f3ece2"],
    ["Deep teal", "#0a2c2f", "cards behind", "#f3ece2"],
    ["Card", "#154a4f", "top card", "#f3ece2"],
    ["Sandalwood", "#e2c49b", "beads, the action", "#0e3b3f"],
    ["Ink", "#f3ece2", "text", "#0e3b3f"],
    ["Muted", "#b5c7c4", "supporting", "#0e3b3f"],
  ],
  type: `<p class="spec" style="font-family:Fraunces,serif;color:#f3ece2">Remember them tonight</p><p class="note">Fraunces for headlines, soft and old.</p><p style="font:400 30px/1.6 Amiri,serif;margin:12px 0 0" lang="ar" dir="rtl">اللَّهُمَّ اغْفِرْ لَهُ وَارْحَمْهُ</p><p class="note">Amiri for du'a in Arabic.</p><p style="font:500 20px/1.3 Outfit,sans-serif;margin:18px 0 4px">37 attending · 6:30 pm</p><p class="note">Outfit for the interface.</p>`,
  motion: [
    ["Scroll the page", "The bead string sways and slides", "scrubbed parallax", "The beads feel held, not printed"],
    ["Tap a bead", "It slides along the cord and warms", "0.45 s power3.out", "A count you can feel"],
    ["Every eleventh", "A larger bead marks the third", "a slower 0.7 s settle", "Rhythm, like a real tasbih"],
    ["Cards stack", "Earlier cards shrink and dim", "scrubbed, pinned per card", "Nothing disappears, the latest leads"],
  ],
  shipSub: "A private counter with a public total, plus the stacked list.",
  ship: [
    ["Du'a counter", "Local count, sends only increments, no identity.", "dua-beads.tsx · janazah routes"],
    ["Mahalla total", "Aggregate du'a per notice on the after screen.", "lib/db dua_counts · janazah-detail.tsx"],
    ["Stacked notices", "Sticky stack on Today with scale-down.", "radar.tsx"],
  ],
  scroll: true,
  css: `
:root{--bg:#0e3b3f;--ink:#f3ece2;--muted:#b5c7c4;--accent:#e2c49b;--accent-ink:#0e3b3f;--sel:#e2c49b;--sel-ink:#0e3b3f;--focus:#e2c49b;--display:Fraunces,Georgia,serif;--body:Outfit,system-ui,sans-serif;--stage:#0a2c2f;--screen:#0e3b3f;--screen-ink:#f3ece2;--rule:#154a4f;--panel:#0a2c2f;--phones-bg:#0a2c2f;--device:#04191b}
.stage{display:grid;align-content:center;padding:24px}
.string{width:100%;height:auto;display:block;overflow:visible;touch-action:manipulation}
.cord{fill:none;stroke:#7d6a52;stroke-width:2}
.bd{fill:#5d7a74;cursor:pointer;transition:fill .3s}.bd.on{fill:#e2c49b}.bd:focus{outline:none}.bd:focus-visible{stroke:#f3ece2;stroke-width:3}
.cnt{margin:6px 0 0;font-size:16px;color:#b5c7c4}.cnt b{font:600 34px/1 Fraunces,serif;color:#f3ece2;margin-right:4px}
.stack{padding:80px max(20px,6vw) 120px;display:grid;gap:28px;justify-items:center;background:#0e3b3f}
.shead{max-width:720px;justify-self:start}.shead h2{font:600 clamp(32px,4.5vw,56px)/1 Fraunces,serif;margin:0 0 12px;letter-spacing:-.02em}.shead p{margin:0;font-size:18px;color:#b5c7c4;max-width:46ch}
.sc{position:sticky;top:calc(14vh + var(--i) * 22px);width:min(640px,100%);min-height:300px;background:#154a4f;border-radius:28px;padding:32px;display:grid;gap:8px;align-content:start;transform-origin:50% 0}
.sc:nth-of-type(4){background:#e2c49b;color:#0e3b3f}.sc:nth-of-type(4) .a,.sc:nth-of-type(4) .bb{color:#2a4a48}.sc:nth-of-type(4) .b{background:#0e3b3f;color:#e2c49b}
.sc h3{font:600 clamp(28px,3.5vw,40px)/1.05 Fraunces,serif;margin:2px 0 6px}.k{margin:0;font-size:14px;font-weight:600;color:#e2c49b}.sc:nth-of-type(4) .k{color:#0e3b3f}
.a,.bb{margin:0;font-size:17px;color:#b5c7c4}.sc .b{margin-top:16px;justify-self:start;width:auto;padding:0 22px}
.b{min-height:46px;border:0;border-radius:99px;background:#e2c49b;color:#0e3b3f;font:600 15px var(--body);cursor:pointer;width:100%;transition:transform 160ms var(--ease-out)}.b:active{transform:scale(.97)}
.hd{padding:20px 16px 6px}.hd a{color:#f3ece2;text-decoration:none;font-size:14px}.t{font:600 30px/1.05 Fraunces,serif;margin:4px 0}
.sm{margin:0;font-size:13.5px;color:#b5c7c4}
.mstack{padding:10px 14px;display:grid}.mc{background:#154a4f;border-radius:22px;padding:16px;display:grid;gap:4px}.mc+.mc{margin-top:-6px;transform:scale(.95);background:#0a2c2f;transform-origin:50% 100%}.mc h3{font:600 22px/1.1 Fraunces,serif;margin:2px 0}
.np{padding:6px 16px 20px;display:grid;gap:8px}.ar{font:400 28px/1.6 Amiri,serif;margin:4px 0;text-align:right}
.np .string{margin:6px -8px}
.ul{list-style:none;padding:0;margin:8px 0;display:grid;gap:10px}.ul li{display:grid;gap:0;background:#154a4f;border-radius:16px;padding:14px}.ul b{font:600 30px/1 Fraunces,serif;color:#e2c49b}.ul span{font-size:13.5px;color:#b5c7c4}
.tabbar{margin-top:auto;flex:none;display:grid;grid-template-columns:repeat(3,1fr);background:#0a2c2f;border-top:1px solid #154a4f}.tabbar a{display:grid;justify-items:center;gap:2px;padding:8px 0 12px;font-size:11.5px;color:#b5c7c4;text-decoration:none}.tabbar a.on{color:#e2c49b}
@media (max-width:760px){.sc{padding:24px;min-height:260px;top:calc(10vh + var(--i) * 16px)}}
`,
  js: `
// Beads: tap (or Enter/Space) counts the next bead; the bead slides along the cord and warms.
$$('.string').forEach(svg=>{const beads=$$('.bd',svg),box=svg.parentElement,cv=box.querySelector('.cv');let n=0;
 beads.forEach(b=>{b.setAttribute('tabindex','0');b.setAttribute('role','button');b.setAttribute('aria-label','Count one du\\'a')});
 const count=()=>{if(n>=beads.length){n=0;beads.forEach(b=>b.classList.remove('on'));}const b=beads[n++];b.classList.add('on');cv.textContent=n;
  if(!reduce){const big=(n%11===0);gsap.fromTo(b,{x:-14},{x:0,duration:big?.7:.45,ease:'power3.out'});gsap.fromTo(b,{scale:1.25,transformOrigin:'50% 50%',transformBox:'fill-box'},{scale:1,duration:big?.7:.45,ease:'power3.out'})}};
 svg.addEventListener('click',e=>{if(e.target.classList.contains('bd'))count()});
 svg.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.classList.contains('bd')){e.preventDefault();count()}})});
function intro(){if(reduce)return;gsap.fromTo('#s1 .bd',{y:-30,opacity:0},{y:0,opacity:1,duration:.7,ease:'power3.out',stagger:.025})}
intro();$('#replay').addEventListener('click',intro);
if(!reduce&&window.ScrollTrigger){
 // The hero string drifts and sways as the page scrolls away.
 gsap.to('#s1',{yPercent:30,rotation:-3,ease:'none',scrollTrigger:{trigger:'#stage',start:'top top',end:'bottom top',scrub:true}});
 // Stacking cards: each card shrinks and dims as the next one arrives over it.
 const cs=$$('.sc');cs.forEach((c,i)=>{if(i===cs.length-1)return;gsap.to(c,{scale:.9,filter:'brightness(.6)',ease:'none',scrollTrigger:{trigger:cs[i+1],start:'top bottom',end:'top '+(14+(i+1)*3)+'%',scrub:true}})});
}
$$('.sc .b,.screen .b').forEach(b=>b.addEventListener('click',()=>{if(b.textContent==='Count with beads'){window.scrollTo({top:0,behavior:reduce?'auto':'smooth'});return}if(b.dataset.done)return;b.dataset.done=1;b.textContent=b.textContent==='I can confirm'?'Confirmed, thank you':b.textContent==='Pledge a meal'?'Meal pledged':'You are coming'}));
`,
});
