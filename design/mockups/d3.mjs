import { page, DATA, icon, tabbar, esc } from "./common.mjs";

const N = DATA.notices;
const ISTIRJA = "إِنَّا لِلَّٰهِ وَإِنَّا إِلَيْهِ رَاجِعُونَ";
const TA = { "Abdul Kareem (demo)": "அப்துல் கரீம்", "Fathima Beevi (demo)": "பாத்திமா பீவி", "Haji Mohammed Ismail (demo)": "ஹாஜி முஹம்மது இஸ்மாயில்" };
const TA_SALAH = { "After Maghrib": "மஃரிப் தொழுகைக்குப் பின்", "After Isha": "இஷா தொழுகைக்குப் பின்", "After Fajr": "ஃபஜ்ர் தொழுகைக்குப் பின்" };

const stamp = (txt, cls = "") => `<svg class="stamp ${cls}" viewBox="0 0 120 120" aria-label="${txt}" role="img"><circle cx="60" cy="60" r="54" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="60" cy="60" r="44" fill="none" stroke="currentColor" stroke-width="1.2"/><path id="sp${cls}" d="M60 60m-49 0a49 49 0 1 1 98 0a49 49 0 1 1-98 0" fill="none"/><text font-size="9.5" font-weight="700" letter-spacing="1.5" fill="currentColor"><textPath href="#sp${cls}">MOSQUE VERIFIED · UKKADAM JAMIA ·</textPath></text><path d="M42 62l12 12 26-28" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

const poster = (j, big = false) => `<article class="poster${big ? " big" : ""}${j.past ? " past" : ""}">
<p class="ar" lang="ar" dir="rtl">${ISTIRJA}</p>
<p class="ta" lang="ta">ஜனாஸா தொழுகை</p>
<h3>${esc(j.name)}</h3><p class="ta name" lang="ta">${TA[j.name]}</p>
<div class="when"><b>${j.time}</b><span>${j.ampm}<br>${j.salah}</span></div>
<p class="ta" lang="ta">${TA_SALAH[j.salah]}</p>
<p class="where">${icon.pin} ${esc(j.mosque)}</p>
${j.verified ? stamp("Mosque verified", big ? "b" : "s" + j.time.replace(":", "")) : `<p class="pending">Reported by a neighbour · needs 1 more confirmation</p>`}
<p class="att"><b>${j.attending}</b> going${j.past ? " · prayer completed" : ""}</p>
</article>`;

const board = `<div class="bar"><p class="brand">Mahalla</p><p class="sub2">Notice board · Ukkadam</p></div>
<div class="filters"><button type="button" class="on">Today</button><button type="button">Past 24h</button><button type="button">All</button></div>
<div class="wall">${poster(N[0])}${poster(N[1])}</div>${tabbar(0)}`;

const detail = `<div class="bar"><a href="#" onclick="return false" class="back">← Board</a></div>
<div class="wall single">${poster(N[0], true)}</div>
<div class="acts"><button class="pri" type="button">I will attend</button><button class="sec" type="button">${icon.share} Send poster</button><button class="sec" type="button">${icon.nav} Directions</button></div>
<p class="hint">“Send poster” shares this exact notice as an image to WhatsApp groups, in English, Tamil and Arabic.</p>`;

const verify = `<div class="bar"><a href="#" onclick="return false" class="back">← Zone rep</a></div>
<div class="wall single"><article class="poster big"><p class="ar" lang="ar" dir="rtl">${ISTIRJA}</p><p class="ta" lang="ta">ஜனாஸா தொழுகை</p><h3>${esc(N[1].name)}</h3><p class="ta name" lang="ta">${TA[N[1].name]}</p><div class="when"><b>9:30</b><span>pm<br>After Isha</span></div><p class="where">${icon.pin} Karumbukadai Masjid</p>
<div class="stampslot">${stamp("Mosque verified", "v")}</div></article></div>
<div class="checks"><p>${icon.check} Reported by a neighbour, 7:42 pm</p><p>${icon.check} Confirmed by a second neighbour</p><p class="next">Your stamp makes it official for the whole mahalla.</p></div>
<div class="acts one"><button class="pri" id="stampbtn" type="button">Stamp as mosque verified</button></div>`;

export default page({
  n: 3,
  title: "Mahalla · Notice board",
  search: "A design direction for the Mahalla Janazah app modelled on printed funeral notices pinned on a masjid board, in English, Tamil and Arabic, with a mosque's rubber stamp for verification. Shows phone screens and the colour, type and motion system.",
  scheme: "light",
  fonts: "https://fonts.googleapis.com/css2?family=Anek+Latin:wght@400;500;600;700;800&family=Anek+Tamil:wght@400;600&family=Amiri:wght@400;700&display=swap",
  h1: "Notice board",
  lead: "In Coimbatore, a death is announced on paper: a printed notice on the masjid wall. Mahalla becomes that board, in the three scripts the mahalla actually reads.",
  decisions: [
    "Every notice is a printed poster: Arabic istirja, Tamil and English, set like the real thing.",
    "Verification is a rubber stamp the mosque presses, not a green pill.",
    "“Send poster” shares the notice as an image to WhatsApp groups, where news actually travels.",
  ],
  stage: `<div class="wallstage">${poster(N[0])}${poster(N[1])}${poster(N[2])}</div>`,
  phonesTitle: "Paper you can tap",
  phonesSub: "The poster is both the card and the share asset. Trust is visible as ink: pending notices have no stamp, verified ones carry the mosque's seal.",
  screens: [
    { name: "Board", html: board, cap: "Posters pinned in prayer order; a missing stamp means unverified." },
    { name: "Notice", html: detail, cap: "One tap sends the poster itself to family groups." },
    { name: "Zone rep", html: verify, cap: "Pressing the stamp is the verification moment." },
  ],
  sysSub: "Concrete wall, white paper, black ink. The only colour is the mosque's stamp, so verification is impossible to miss. Tamil lines are drafts for a native reader to check.",
  palette: [
    ["Wall", "#cfccc3", "ground", "#151515"],
    ["Paper", "#fbfaf6", "notices", "#151515"],
    ["Ink", "#151515", "text, frames", "#fbfaf6"],
    ["Stamp", "#0e6b45", "verified, actions", "#fbfaf6"],
    ["Pencil", "#5c5a54", "secondary text", "#fbfaf6"],
  ],
  type: `<p class="spec" style="font-family:'Anek Latin',sans-serif;font-weight:800;font-stretch:80%">JANAZAH PRAYER</p><p style="font:600 26px/1.3 'Anek Tamil',sans-serif;margin:8px 0" lang="ta">ஜனாஸா தொழுகை</p><p style="font:700 26px/1.6 Amiri,serif;margin:0" lang="ar" dir="rtl">${ISTIRJA}</p><p class="note">Anek Latin and Anek Tamil are one family across scripts, so English and Tamil sit at the same weight on one poster. Amiri sets the Arabic.</p>`,
  motion: [
    ["Board loads", "Posters settle onto the wall, slight tilt", "0.55s power3.out, 70ms stagger", "Paper being pinned, once"],
    ["Mosque verifies", "Stamp presses down and lands", "0.28s ease-out, scale 1.25→1", "The trust moment should feel physical"],
    ["Send poster", "Poster lifts and shrinks toward the share sheet", "0.3s ease-out", "Shows what is being sent"],
    ["Tap a button", "Press to 0.97", "160ms ease-out", "Responsive, never bouncy"],
  ],
  shipSub: "The biggest content change of the five, and the strongest local story for judges.",
  ship: [
    ["Poster card", "New notice card with Arabic, Tamil and English lines.", "janazah-bits.tsx · radar.tsx"],
    ["Tamil names", "Optional Tamil name field when posting a notice.", "post-janazah.tsx · lib/db schema"],
    ["Share as image", "Render the poster to PNG for WhatsApp.", "janazah-detail.tsx (canvas export)"],
    ["Stamp verify", "Zone rep verification becomes the stamp interaction.", "janazah-detail.tsx"],
  ],
  css: `
:root{--bg:#cfccc3;--ink:#151515;--muted:#45433e;--accent:#0e6b45;--accent-ink:#fbfaf6;--sel:#151515;--sel-ink:#fbfaf6;--focus:#0e6b45;--display:"Anek Latin",sans-serif;--display-weight:800;--body:"Anek Latin",system-ui,sans-serif;--stage:#bdb9ae;--screen:#cfccc3;--screen-ink:#151515;--rule:#a9a59a;--panel:#fbfaf6;--phones-bg:#fbfaf6;--sys-bg:#cfccc3;--ship-bg:#fbfaf6;--stage-r:6px;--btn-r:6px}
.hero h1{font-stretch:80%;text-transform:none}
.wallstage{position:absolute;inset:0;display:flex;gap:clamp(10px,2vw,22px);align-items:center;justify-content:center;padding:20px;flex-wrap:nowrap;overflow:hidden}
.wallstage .poster{flex:0 0 clamp(150px,30%,230px)}
.wallstage .poster:nth-child(1){transform:rotate(-1.4deg)}.wallstage .poster:nth-child(2){transform:rotate(1deg) translateY(10px)}.wallstage .poster:nth-child(3){transform:rotate(-.6deg)}
.poster{position:relative;background:#fbfaf6;color:#151515;padding:14px 12px 12px;border:3px solid #151515;outline:1px solid #151515;outline-offset:-8px;text-align:center;box-shadow:0 10px 18px -12px rgba(0,0,0,.55)}
.poster.past{opacity:.75}
.poster .ar{font:700 15px/1.6 Amiri,serif;margin:4px 0 0}
.poster .ta{font:600 12.5px/1.4 'Anek Tamil',sans-serif;margin:0;color:#45433e}
.poster h3{font:800 22px/1 'Anek Latin',sans-serif;font-stretch:80%;margin:8px 0 2px;text-transform:uppercase;letter-spacing:.01em}
.poster.big h3{font-size:30px}
.poster .name{font-size:14px;color:#151515}
.when{display:flex;justify-content:center;align-items:center;gap:6px;margin:10px 0 2px;border-block:1.5px solid #151515;padding:6px 0}.when b{font:800 34px/1 'Anek Latin',sans-serif;font-stretch:80%}.when span{font-size:11.5px;text-align:left;line-height:1.2}
.poster.big .when b{font-size:48px}
.where{display:flex;gap:4px;justify-content:center;align-items:center;font-size:12.5px;margin:8px 0 0}
.stamp{color:#0e6b45;width:64px;height:64px;position:absolute;right:-8px;bottom:-10px;transform:rotate(-14deg);mix-blend-mode:multiply}
.poster.big .stamp{width:96px;height:96px;right:-6px;bottom:-14px}
.pending{font-size:11.5px;margin:8px 0 0;padding:4px;border:1.5px dashed #5c5a54;color:#45433e}
.att{font-size:12.5px;margin:8px 0 0}.att b{font-size:16px}
.bar{display:flex;justify-content:space-between;align-items:baseline;padding:18px 16px 8px}.brand{margin:0;font:800 22px 'Anek Latin',sans-serif;font-stretch:80%}.sub2{margin:0;font-size:13px;color:#45433e}
.back{color:#151515;font-weight:600;text-decoration:none}
.filters{display:flex;gap:6px;padding:0 16px 8px}.filters button{min-height:36px;padding:0 12px;border:1.5px solid #151515;background:transparent;font-weight:600;font-size:13px}.filters .on{background:#151515;color:#fbfaf6}
.wall{padding:10px 18px 18px;display:grid;gap:22px}.wall .poster:nth-child(odd){transform:rotate(-.8deg)}.wall .poster:nth-child(even){transform:rotate(.7deg)}
.wall.single .poster{transform:none}
.acts{display:grid;grid-template-columns:1fr 1fr;gap:8px;padding:0 16px}.acts .pri{grid-column:1/-1}.acts.one{grid-template-columns:1fr}
.acts button{min-height:46px;border:2px solid #151515;font-weight:700;font-size:14.5px;display:inline-flex;gap:6px;align-items:center;justify-content:center;cursor:pointer;transition:transform 160ms var(--ease-out)}.acts button:active{transform:scale(.97)}
.acts .pri{background:#0e6b45;border-color:#0e6b45;color:#fbfaf6}.acts .sec{background:#fbfaf6;color:#151515}
.hint{font-size:12.5px;color:#45433e;padding:10px 16px 18px;margin:0}
.stampslot .stamp{opacity:0}
.checks{padding:0 18px 12px}.checks p{display:flex;gap:6px;align-items:center;margin:6px 0;font-size:13.5px}.checks .next{color:#45433e}
.tabbar{margin-top:auto;flex:none;position:sticky;bottom:0;display:grid;grid-template-columns:repeat(3,1fr);background:#fbfaf6;border-top:2px solid #151515}
.tabbar a{display:grid;justify-items:center;gap:2px;padding:8px 0 12px;font-size:11.5px;font-weight:600;color:#5c5a54;text-decoration:none}.tabbar a.on{color:#151515}
`,
  js: `
function pin(){if(reduce)return;$$('.wallstage .poster, .wall .poster').forEach((p,i)=>{gsap.from(p,{y:-28,opacity:0,rotation:'+=4',duration:.55,ease:'power3.out',delay:(i%3)*.07})});$$('.poster .stamp').forEach(s=>{if(s.closest('.stampslot'))return;gsap.from(s,{scale:1.25,opacity:0,duration:.28,ease:'power2.out',delay:.6})})}
pin();$('#replay').addEventListener('click',pin);
const sb=$('#stampbtn'),st=$('.stampslot .stamp');
sb.addEventListener('click',()=>{if(sb.dataset.done)return;sb.dataset.done=1;sb.textContent='Verified · notice is official';st.style.opacity=1;if(!reduce){gsap.fromTo(st,{scale:1.3,opacity:0,rotation:-24},{scale:1,opacity:1,rotation:-14,duration:.28,ease:'power2.out'});gsap.fromTo(st.closest('.poster'),{y:0},{y:2,duration:.08,yoyo:true,repeat:1,delay:.22,ease:'power1.out'})}});
`,
});
