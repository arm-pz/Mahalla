import { page, DATA, icon, tabbar, esc } from "./common.mjs";

const P = DATA.plan;
const inr = (n) => "₹" + n.toLocaleString("en-IN");
// The trust chain: pledge -> zone trust -> household, each step stamped with who and when.
const chain = [
  ["Pledged", "3 donors · Coimbatore, London, Dubai", inr(3000), "1 Dec"],
  ["Received by zone trust", "Mahalla Care Trust, Ukkadam", inr(3000), "3 Dec"],
  ["Delivered to household", "Plan #CBE-06 · cash, receipt signed", inr(2000), "5 Dec"],
];

const flowSvg = (id) => `<svg class="flow" id="${id}" viewBox="0 0 600 300" role="img" aria-label="Money from five donor cities flows into the Ukkadam zone trust and on to two households">
${[["Coimbatore", 40, 2000], ["London", 95, 1000], ["Dubai", 150, 1000], ["Chennai", 205, 1000], ["Bengaluru", 260, 1000]].map(([c, y, a]) => `<text x="0" y="${y + 4}" class="fl">${c}</text><text x="118" y="${y + 4}" class="fa" text-anchor="end">${inr(a)}</text><path class="lane" d="M126 ${y} C 230 ${y}, 230 150, 300 150" stroke-width="${a / 220}"/>`).join("")}
<rect x="300" y="110" width="12" height="80" class="node"/><text x="306" y="98" class="fl" text-anchor="middle">Zone trust</text>
<path class="lane out" d="M312 150 C 400 150, 420 95, 488 95" stroke-width="13"/><path class="lane out" d="M312 150 C 400 150, 420 210, 488 210" stroke-width="9"/>
<text x="496" y="92" class="fl">#CBE-06</text><text x="496" y="108" class="fa">${inr(3000)}/mo</text><text x="496" y="207" class="fl">#ZONE-UKK</text><text x="496" y="223" class="fa">Fitr ${inr(2000)}</text></svg>`;

const careScreen = `<div class="hd"><p class="brand">Mahalla</p><p class="small">Care &amp; Fitr</p></div>
<div class="plan"><div class="pr"><p class="code">${P.code}</p><p class="tag">Vouched</p></div><h3>${P.title}</h3><p class="story">${P.story}</p>
<p class="fig"><b class="tick" data-to="3000">₹3,000</b><span>of ${inr(P.goal)} a month</span></p>
<div class="meter" aria-hidden="true">${Array.from({ length: 7 }, (_, i) => `<i class="${i < 3 ? "on" : ""}"></i>`).join("")}</div>
<p class="small">7 monthly slots of ₹1,000 · 3 taken · 4 open</p>
<button class="pri" type="button">Take one slot · ₹1,000 a month</button></div>
<div class="rows"><p class="small" style="margin:0 0 6px">Recent commitments</p>${[["Coimbatore", "₹1,000", "2 days ago"], ["London", "₹1,000", "4 days ago"], ["Dubai", "₹1,000", "1 week ago"]].map(([c, a, t]) => `<p class="r"><span>${c}</span><span class="m">${a}</span><span class="small">${t}</span></p>`).join("")}</div>${tabbar(1)}`;

const ledgerScreen = `<div class="hd"><p class="brand">Ledger</p><p class="small">Public · no login</p></div>
<div class="tot"><p class="small">Delivered to households this year</p><p class="huge tick" data-to="5300">₹5,300</p><p class="small">Every rupee below has a receipt and a name of who handed it over.</p></div>
<div class="bars">${DATA.ledger.map(([m, v]) => `<div class="b"><span>${m}</span><div class="t"><i style="--w:${(v / 2000) * 100}%"></i></div><span class="m">${inr(v)}</span></div>`).join("")}</div>
<div class="rows"><p class="small" style="margin:0 0 6px">#ZONE-UKKADAM · goal, pledged, delivered</p><div class="gpd"><p><b>₹9,000</b><span>goal</span></p><p><b>₹6,000</b><span>pledged</span></p><p><b>₹5,300</b><span>delivered</span></p></div></div>${tabbar(2)}`;

const chainScreen = `<div class="hd"><a href="#" onclick="return false" class="back">← ${P.code}</a><p class="small">Trail of one month</p></div>
<ol class="chain">${chain.map(([t, w, a, d], i) => `<li><svg class="ck" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10.5"/><path d="M7 12.5l3.2 3.2L17 9"/></svg><div><p class="ct">${t}<span class="m">${a}</span></p><p class="small">${w}</p><p class="small">${d}</p></div></li>`).join("")}<li class="pend"><svg class="ck" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10.5"/></svg><div><p class="ct">Remaining ₹1,000<span class="m">due 12 Dec</span></p><p class="small">Zone rep logs it with a receipt photo</p></div></li></ol>
<div class="rows"><p class="small" style="margin:0 0 6px">Why you can trust this</p><p class="r2">Households are never named publicly; only the plan code is.</p><p class="r2">Each step is logged by a different person.</p><p class="r2">Anyone can read the ledger without an account.</p></div>`;

export default page({
  n: 5,
  title: "Mahalla · Open ledger",
  search: "A design direction for the Mahalla community app focused on transparent giving: care plans for bereaved families, Zakat-ul-Fitr, and a public ledger that traces every rupee from donor city to zone trust to household. White and concrete with one brass accent. Shows phone screens and the colour, type and motion system.",
  scheme: "light",
  fonts: "https://fonts.googleapis.com/css2?family=Hanken+Grotesk:wght@400;500;600;700;800&family=Martian+Mono:wght@400;500;600&display=swap",
  h1: "Open ledger",
  lead: "After the Janazah, the family still has rent to pay. This direction leads with the money: who gave, who carried it, who received it, all public.",
  decisions: [
    "Every rupee drawn as a line from donor city to zone trust to household.",
    "Each step names who handed it over and when, without naming the family.",
    "Brass, the colour of coins, is the only colour; everything else is concrete and ink.",
  ],
  stage: flowSvg("f0"),
  phonesTitle: "Money that shows its working",
  phonesSub: "Care plans, the ledger and the trail of a single month. Big numbers are set large and exact; the motion only ever traces where money went.",
  screens: [
    { name: "Care plan", html: careScreen, cap: "Monthly slots instead of a vague donate button." },
    { name: "Ledger", html: ledgerScreen, cap: "Public totals by month and by zone." },
    { name: "Trail", html: chainScreen, cap: "One month's money, step by step, each step signed." },
  ],
  sysSub: "An architect's monograph: white, concrete planes and ink, with brass marking money and nothing else.",
  palette: [
    ["Paper", "#ffffff", "ground", "#111111"],
    ["Concrete", "#e3e1dc", "planes, tracks", "#111111"],
    ["Ink", "#111111", "text", "#ffffff"],
    ["Brass", "#b8892b", "money only", "#111111"],
    ["Verified", "#1f6b4a", "completed steps", "#ffffff"],
  ],
  type: `<p class="spec" style="font-family:'Hanken Grotesk',sans-serif;font-weight:800">₹5,300 delivered</p><p class="note">Hanken Grotesk at heavy weights for the figures people should remember.</p><p style="font:500 18px/1.4 'Martian Mono',monospace;margin:18px 0 4px">#CBE-06 · ₹1,000 · 5 Dec</p><p class="note">Martian Mono only for codes, amounts and dates, so the ledger reads like a ledger.</p>`,
  motion: [
    ["Ledger opens", "Money lines draw from each city into the trust", "0.9s power2.out, 80ms stagger", "Shows where money came from"],
    ["Totals appear", "Figures count up once", "1.2s power2.out", "Draws the eye to the real number"],
    ["Trail step done", "Check draws its stroke", "0.4s ease-out, 120ms stagger", "Each signature lands in order"],
    ["Take a slot", "Next meter segment fills in brass", "0.35s power3.out", "Your rupees visibly join"],
  ],
  shipSub: "Builds on the existing care plans, commitments and distribution logs.",
  ship: [
    ["Flow diagram", "Ledger hero showing city → trust → household.", "ledger.tsx"],
    ["Trail of a month", "Per-plan timeline from commitments and distribution logs.", "new plan-trail.tsx · api-server ledger route"],
    ["Slot meter", "Care plan progress as slots, not a percentage bar.", "care.tsx"],
  ],
  css: `
:root{--bg:#ffffff;--ink:#111111;--muted:#4f4f4b;--accent:#111111;--accent-ink:#ffffff;--sel:#b8892b;--sel-ink:#111;--focus:#b8892b;--display:"Hanken Grotesk",sans-serif;--display-weight:800;--body:"Hanken Grotesk",system-ui,sans-serif;--stage:#e3e1dc;--screen:#ffffff;--screen-ink:#111111;--rule:#d5d2cb;--panel:#f1efeb;--phones-bg:#e3e1dc;--stage-r:4px;--btn-r:4px}
.m,.code,.fa{font-family:'Martian Mono',monospace}
.flow{position:absolute;inset:0;width:100%;height:100%;padding:24px}
.flow .fl{font:600 13px 'Hanken Grotesk',sans-serif;fill:#111}.flow .fa{font-size:11px;fill:#4f4f4b}
.flow .lane{fill:none;stroke:#b8892b;stroke-opacity:.75;stroke-linecap:butt}.flow .out{stroke:#111;stroke-opacity:.85}.flow .node{fill:#111}
.hd{display:flex;justify-content:space-between;align-items:baseline;padding:18px 18px 4px}.brand{margin:0;font-weight:800;font-size:20px}.small{font-size:12.5px;color:#4f4f4b;margin:0}.back{color:#111;font-weight:600;text-decoration:none}
.plan{margin:8px 14px;padding:16px;background:#f1efeb}.pr{display:flex;justify-content:space-between}.code{margin:0;font-size:12px}.tag{margin:0;font-size:12px;font-weight:700;color:#1f6b4a}
.plan h3{margin:8px 0 4px;font-size:21px;font-weight:800;line-height:1.1}.story{margin:0 0 12px;font-size:14px}
.fig{margin:0;display:flex;align-items:baseline;gap:8px}.fig b{font-size:40px;font-weight:800}.fig span{font-size:13px;color:#4f4f4b}
.meter{display:grid;grid-template-columns:repeat(7,1fr);gap:4px;margin:10px 0 6px}.meter i{height:14px;background:#e3e1dc}.meter i.on{background:#b8892b}
.pri{width:100%;margin-top:14px;min-height:48px;border:0;background:#111;color:#fff;font-weight:700;font-size:15px;cursor:pointer;transition:transform 160ms var(--ease-out)}.pri:active{transform:scale(.97)}
.rows{padding:12px 18px 18px}.r{display:grid;grid-template-columns:1fr auto 80px;gap:8px;padding:9px 0;border-top:1px solid #d5d2cb;margin:0;font-size:14px;align-items:center}.r .small{text-align:right}
.r2{margin:0;padding:9px 0;border-top:1px solid #d5d2cb;font-size:14px}
.tot{padding:6px 18px 8px}.huge{font-size:56px;font-weight:800;line-height:1;margin:6px 0 8px;letter-spacing:-.02em}
.bars{padding:8px 18px;display:grid;gap:8px}.b{display:grid;grid-template-columns:34px 1fr 64px;gap:8px;align-items:center;font-size:13px}.t{height:16px;background:#e3e1dc}.t i{display:block;height:100%;width:var(--w);background:#b8892b}.b .m{text-align:right;font-size:12px}
.gpd{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}.gpd p{margin:0;background:#f1efeb;padding:10px}.gpd b{display:block;font-size:18px;font-weight:800}.gpd span{font-size:12px;color:#4f4f4b}
.chain{list-style:none;margin:10px 0 0;padding:0 18px}.chain li{display:grid;grid-template-columns:28px minmax(0,1fr);gap:10px;padding:0 0 18px;position:relative}.chain li:not(:last-child)::before{content:'';position:absolute;left:11px;top:26px;bottom:2px;width:2px;background:#d5d2cb}
.ck{width:24px;height:24px}.ck circle{fill:#fff;stroke:#1f6b4a;stroke-width:2}.ck path{fill:none;stroke:#1f6b4a;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round}.pend .ck circle{stroke:#b8892b;stroke-dasharray:3 3}
.ct{margin:2px 0 2px;font-weight:700;font-size:15px;display:flex;justify-content:space-between;gap:8px}.ct .m{font-weight:500;font-size:12.5px}
.tabbar{margin-top:auto;flex:none;position:sticky;bottom:0;display:grid;grid-template-columns:repeat(3,1fr);background:#fff;border-top:1px solid #d5d2cb}
.tabbar a{display:grid;justify-items:center;gap:2px;padding:8px 0 12px;font-size:11.5px;font-weight:600;color:#6b6b66;text-decoration:none}.tabbar a.on{color:#111}
`,
  js: `
function lanes(){$$('.flow .lane').forEach((p,i)=>{const L=p.getTotalLength();if(reduce)return;gsap.fromTo(p,{strokeDasharray:L,strokeDashoffset:L},{strokeDashoffset:0,duration:.9,ease:'power2.out',delay:(p.classList.contains('out')?.6:0)+i*.08,onComplete(){p.style.strokeDasharray='none'}})})}
function ticks(){$$('.tick').forEach(el=>{const to=+el.dataset.to;if(reduce)return;const o={v:0};gsap.to(o,{v:to,duration:1.2,ease:'power2.out',onUpdate:()=>el.textContent='₹'+Math.round(o.v).toLocaleString('en-IN')})})}
function bars(){if(reduce)return;gsap.fromTo('.t i',{width:0},{width:(i,el)=>el.style.getPropertyValue('--w'),duration:.8,ease:'power2.out',stagger:.08})}
function checks(){$$('.chain .ck path').forEach((p,i)=>{const L=p.getTotalLength();if(reduce)return;gsap.fromTo(p,{strokeDasharray:L,strokeDashoffset:L},{strokeDashoffset:0,duration:.4,ease:'power2.out',delay:.2+i*.12})})}
function play(){lanes();ticks();bars();checks()}
play();$('#replay').addEventListener('click',play);
const pb=$('.plan .pri');pb.addEventListener('click',()=>{if(pb.dataset.done)return;pb.dataset.done=1;pb.textContent='Slot taken · ₹1,000 a month';const seg=$$('.meter i:not(.on)')[0];seg.classList.add('on');if(!reduce)gsap.fromTo(seg,{scaleX:0,transformOrigin:'left'},{scaleX:1,duration:.35,ease:'power3.out'});const b=$('.fig b');const o={v:3000};gsap.to(o,{v:4000,duration:reduce?0:.5,ease:'power2.out',onUpdate:()=>b.textContent='₹'+Math.round(o.v).toLocaleString('en-IN')})});
`,
});
