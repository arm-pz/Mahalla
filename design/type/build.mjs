// Builds design/type/index.html: four type directions for the Mahalla app, shown on the same screens.
import fs from "node:fs";

const D = [
  {
    id: "a", name: "Instrument", tag: "Matches the story page",
    why: "The app and the front page speak with one voice. Instrument Serif is narrow and tall, so big numbers and names fit a phone without shrinking; Instrument Sans stays for everything you tap. Numbers use the sans with even-width figures, not a code font.",
    fonts: "family=Instrument+Serif&family=Instrument+Sans:wght@400;500;600;700&family=Noto+Naskh+Arabic:wght@400;600&family=Noto+Sans+Tamil:wght@400;600",
    disp: "'Instrument Serif',serif", dispW: 400, dispT: "-0.02em", body: "'Instrument Sans',sans-serif", ar: "'Noto Naskh Arabic',serif", ta: "'Noto Sans Tamil',sans-serif",
    ground: "#f3f5f1", card: "#ffffff", ink: "#10271f", muted: "#4a5c54", accent: "#0e3d2c", accentInk: "#e9f1ec", brass: "#b7862e", seat: "#c8dccf",
    pair: [["Display", "Instrument Serif"], ["Interface and numbers", "Instrument Sans"], ["Arabic", "Noto Naskh Arabic"], ["Tamil", "Noto Sans Tamil"]],
  },
  {
    id: "b", name: "Kufi", tag: "Arabic and Latin from one hand",
    why: "Reem Kufi is a geometric Kufic family drawn for Arabic and Latin together, so the istirja and the deceased's name sit in the same letter. It carries the look of masjid tilework and signage without ornament. Work Sans keeps long text and forms easy to read.",
    fonts: "family=Reem+Kufi:wght@400;500;600;700&family=Work+Sans:wght@400;500;600&family=Noto+Sans+Tamil:wght@400;600",
    disp: "'Reem Kufi',sans-serif", dispW: 500, dispT: "0", body: "'Work Sans',sans-serif", ar: "'Reem Kufi',sans-serif", ta: "'Noto Sans Tamil',sans-serif",
    ground: "#eef3f1", card: "#ffffff", ink: "#0d2b2a", muted: "#4b605e", accent: "#0f5a52", accentInk: "#eaf5f2", brass: "#c09a52", seat: "#cfe0dc",
    pair: [["Display and Arabic", "Reem Kufi"], ["Interface and numbers", "Work Sans"], ["Tamil", "Noto Sans Tamil"]],
  },
  {
    id: "c", name: "Anek", tag: "English and Tamil as equals",
    why: "Most people in a Coimbatore mahalla read Tamil first. Anek is one family with matching Latin and Tamil, set from condensed for headings to normal for text, so a bilingual notice looks like one notice. Numbers are sturdy and clear at a glance.",
    fonts: "family=Anek+Latin:wdth,wght@75..125,400..700&family=Anek+Tamil:wdth,wght@75..125,400..700&family=Noto+Naskh+Arabic:wght@400;600",
    disp: "'Anek Latin',sans-serif", dispW: 700, dispT: "-0.01em", dispS: "font-stretch:80%;", body: "'Anek Latin',sans-serif", ar: "'Noto Naskh Arabic',serif", ta: "'Anek Tamil',sans-serif", taS: "font-stretch:85%;",
    ground: "#f4f2ee", card: "#ffffff", ink: "#1a1a17", muted: "#5a5850", accent: "#1d5b3a", accentInk: "#f2f7f3", brass: "#b5822a", seat: "#dcd8cf",
    pair: [["Display, condensed", "Anek Latin 80% width, bold"], ["Interface and numbers", "Anek Latin"], ["Tamil", "Anek Tamil"], ["Arabic", "Noto Naskh Arabic"]],
  },
  {
    id: "d", name: "Gloock and Hind Madurai", tag: "A printed notice, made local",
    why: "Gloock is a sharp, high-contrast serif with the weight of a printed death notice; it is for names and times only. Hind Madurai, named for the Tamil Nadu city, sets the interface in Latin and Tamil with one rhythm. The contrast between them does the work, so colour can stay quiet.",
    fonts: "family=Gloock&family=Hind+Madurai:wght@400;500;600&family=Noto+Naskh+Arabic:wght@400;600",
    disp: "'Gloock',serif", dispW: 400, dispT: "-0.01em", body: "'Hind Madurai',sans-serif", ar: "'Noto Naskh Arabic',serif", ta: "'Hind Madurai',sans-serif",
    ground: "#f2f2ef", card: "#ffffff", ink: "#17181a", muted: "#56585c", accent: "#183d33", accentInk: "#eef3f0", brass: "#a87a2a", seat: "#d9dbd6",
    pair: [["Names and times", "Gloock"], ["Interface, numbers and Tamil", "Hind Madurai"], ["Arabic", "Noto Naskh Arabic"]],
  },
  {
    id: "e", name: "Readex Pro", tag: "Easiest to read for older eyes",
    why: "Many people who receive a janazah alert are elderly. Readex Pro extends Lexend, a face designed to reduce reading effort, to Arabic, so the istirja and the English share one open, wide letter. Calm and plain; the hierarchy comes from size, not contrast.",
    fonts: "family=Readex+Pro:wght@300..700",
    disp: "'Readex Pro',sans-serif", dispW: 600, dispT: "-0.02em", body: "'Readex Pro',sans-serif", ar: "'Readex Pro',sans-serif", ta: "'Noto Sans Tamil',sans-serif",
    ground: "#f1f4f3", card: "#ffffff", ink: "#132622", muted: "#4d5f5a", accent: "#145a46", accentInk: "#ecf6f2", brass: "#b08a3e", seat: "#cfdfda",
    pair: [["Display, interface and Arabic", "Readex Pro"], ["Tamil", "Noto Sans Tamil"]],
  },
  {
    id: "f", name: "El Messiri and Catamaran", tag: "Warm curves from Arabic script",
    why: "El Messiri takes its Latin from the curves of Arabic Naskh, so English names feel related to the istirja above them. Catamaran is one family for Latin and Tamil with a friendly, even texture for the interface.",
    fonts: "family=El+Messiri:wght@400..700&family=Catamaran:wght@400..700",
    disp: "'El Messiri',sans-serif", dispW: 600, dispT: "0", body: "'Catamaran',sans-serif", ar: "'El Messiri',sans-serif", ta: "'Catamaran',sans-serif",
    ground: "#f5f2ec", card: "#ffffff", ink: "#22190f", muted: "#5e5446", accent: "#2f5b3c", accentInk: "#f1f6f1", brass: "#a87b2f", seat: "#ddd5c6",
    pair: [["Display and Arabic", "El Messiri"], ["Interface, numbers and Tamil", "Catamaran"]],
  },
  {
    id: "g", name: "Amiri and Mukta Malar", tag: "Set like a printed mushaf",
    why: "Amiri is a classical Naskh book face with a matching Latin, in the tradition of printed Qurans. It gives names and du'a the dignity of a book page. Mukta Malar, a Latin and Tamil family, keeps the buttons and counts modern and clear.",
    fonts: "family=Amiri:ital,wght@0,400;0,700;1,400&family=Mukta+Malar:wght@400;500;600;700",
    disp: "'Amiri',serif", dispW: 700, dispT: "0", body: "'Mukta Malar',sans-serif", ar: "'Amiri',serif", ta: "'Mukta Malar',sans-serif",
    ground: "#f6f3ec", card: "#fffdf8", ink: "#1d1a14", muted: "#5d574b", accent: "#25503a", accentInk: "#f3f7f2", brass: "#a77b28", seat: "#e0d9c9",
    pair: [["Names, du'a and Arabic", "Amiri"], ["Interface, numbers and Tamil", "Mukta Malar"]],
  },
  {
    id: "h", name: "Noto system", tag: "Every script from one family",
    why: "Noto was drawn so English, Arabic and Tamil match in weight and height. Noto Serif for names and times, Noto Sans for the interface, each with its Arabic and Tamil partner. Least distinctive, most consistent: nothing ever looks pasted in.",
    fonts: "family=Noto+Serif:wght@400;600;700&family=Noto+Sans:wght@400;500;600&family=Noto+Serif+Tamil:wght@400;600",
    disp: "'Noto Serif',serif", dispW: 600, dispT: "-0.01em", body: "'Noto Sans',sans-serif", ar: "'Noto Naskh Arabic',serif", ta: "'Noto Serif Tamil',serif",
    ground: "#f3f4f2", card: "#ffffff", ink: "#16201c", muted: "#525c57", accent: "#1b5140", accentInk: "#eef5f1", brass: "#a98336", seat: "#d5dcd8",
    pair: [["Names and times", "Noto Serif"], ["Interface", "Noto Sans"], ["Arabic", "Noto Naskh Arabic"], ["Tamil", "Noto Serif Tamil"]],
  },
  {
    id: "i", name: "Marcellus and Figtree", tag: "Carved like a foundation stone",
    why: "Marcellus is drawn from letters cut in stone, like the dedication slab at a masjid's gate. It is kept for names and big numbers only. Figtree is a clean, friendly sans for everything you read and tap.",
    fonts: "family=Marcellus&family=Figtree:wght@400;500;600;700",
    disp: "'Marcellus',serif", dispW: 400, dispT: "0", body: "'Figtree',sans-serif", ar: "'Noto Naskh Arabic',serif", ta: "'Noto Sans Tamil',sans-serif",
    ground: "#f2f1ee", card: "#ffffff", ink: "#1b1d1c", muted: "#585b59", accent: "#204b3e", accentInk: "#eef4f1", brass: "#a58035", seat: "#dadad5",
    pair: [["Names and numbers", "Marcellus"], ["Interface", "Figtree"], ["Arabic", "Noto Naskh Arabic"], ["Tamil", "Noto Sans Tamil"]],
  },
  {
    id: "j", name: "Cairo", tag: "Modern Arabic signage",
    why: "Cairo is a contemporary Arabic and Latin family built for screens and street signs. Bold for headings, regular for text, it feels current and confident, like a well-run community service rather than a memorial.",
    fonts: "family=Cairo:wght@400..800",
    disp: "'Cairo',sans-serif", dispW: 700, dispT: "-0.01em", body: "'Cairo',sans-serif", ar: "'Cairo',sans-serif", ta: "'Noto Sans Tamil',sans-serif",
    ground: "#f0f3f2", card: "#ffffff", ink: "#0f2420", muted: "#4b5c58", accent: "#0f5446", accentInk: "#e9f5f1", brass: "#b48a35", seat: "#cddcd8",
    pair: [["Display, interface and Arabic", "Cairo"], ["Tamil", "Noto Sans Tamil"]],
  },
];

const IST = "إِنَّا لِلَّٰهِ وَإِنَّا إِلَيْهِ رَاجِعُونَ";
const TA = "ஜனாஸா தொழுகை, இன்று மாலை 7:45"; // Draft: needs a native Tamil reader.
const seats = (n, of = 40) => Array.from({ length: of }, (_, i) => `<i class="${i < n ? "on" : ""}"></i>`).join("");

const phone = (d) => `
<div class="phone" style="--g:${d.ground};--c:${d.card};--i:${d.ink};--m:${d.muted};--a:${d.accent};--ai:${d.accentInk};--b:${d.brass};--s:${d.seat};--disp:${d.disp};--dw:${d.dispW};--dt:${d.dispT};--body:${d.body};--ar:${d.ar};--ta:${d.ta}">
 <div class="scr">
  <div class="top"><span class="brand">Mahalla</span><span class="sign">Sign in</span></div>
  <div class="hero"><p class="h" style="${d.dispS || ""}">Janazah Radar</p><p class="sub">Funeral prayers near you, soonest first.</p>
   <div class="stats"><p><b>2</b>active</p><p><b>37</b>attending</p><p><b>1</b>verified</p></div></div>
  <div class="card">
   <div class="row"><p class="time" style="${d.dispS || ""}">7:45 pm</p><span class="ok">Mosque verified</span></div>
   <p class="when">Today, in 2 h 56 min</p>
   <p class="ist" lang="ar" dir="rtl">${IST}</p>
   <p class="name" style="${d.dispS || ""}">Abdul Kareem</p>
   <p class="meta">Ukkadam Jamia Masjid, after Isha</p>
   <p class="ta" lang="ta" style="${d.taS || ""}">${TA}</p>
   <div class="seats">${seats(37)}</div>
   <div class="row"><p class="meta"><b>37</b> of 40 standing</p><p class="meta">3 more for forty</p></div>
   <button type="button" class="btn">I will attend</button>
  </div>
  <div class="card plan">
   <div class="row"><p class="code" style="${d.dispS || ""}">#CBE-06</p><span class="part">Partly covered</span></div>
   <p class="meta">Widow and three school-age children</p>
   <div class="bar"><i style="width:43%"></i></div>
   <p class="meta"><b>₹3,000</b> of ₹7,000 a month</p>
  </div>
 </div>
</div>`;

const section = (d) => `
<section class="dir" id="${d.id}" aria-labelledby="${d.id}-h">
 <div class="spec" style="--i:${d.ink};--m:${d.muted};--disp:${d.disp};--dw:${d.dispW};--dt:${d.dispT};--body:${d.body};--ar:${d.ar};--ta:${d.ta}">
  <h2 id="${d.id}-h"><span class="letter">${d.id.toUpperCase()}</span> ${d.name}</h2>
  <p class="tag">${d.tag}</p>
  <p class="big" style="${d.dispS || ""}">Forty will stand.</p>
  <p class="nums" style="${d.dispS || ""}">7:45 pm&ensp;37 / 40&ensp;₹3,000</p>
  <p class="sar" lang="ar" dir="rtl">${IST}</p>
  <p class="sta" lang="ta" style="${d.taS || ""}">${TA}</p>
  <p class="why">${d.why}</p>
  <dl>${d.pair.map(([r, f]) => `<div><dt>${r}</dt><dd>${f}</dd></div>`).join("")}</dl>
  <button type="button" class="pick" data-pick="${d.id}" aria-pressed="false">Choose ${d.name}</button>
 </div>
 ${phone(d)}
</section>`;

const fontsHref = "https://fonts.googleapis.com/css2?" + D.map((d) => d.fonts).join("&").replace(/&family=Noto\+Naskh\+Arabic:wght@400;600/g, "").replace(/&family=Noto\+Sans\+Tamil:wght@400;600/g, "") + "&family=Noto+Naskh+Arabic:wght@400;600&family=Noto+Sans+Tamil:wght@400;600&family=Newsreader:opsz,wght@6..72,400;6..72,500&family=IBM+Plex+Mono:wght@500&display=swap";

const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Mahalla type directions</title>
<meta name="claude:search" content="Ten type directions for the Mahalla Janazah app, each shown on the same phone screen with a notice, the saff count and a care plan, with Arabic and Tamil samples. Compares Instrument, Reem Kufi, Anek, Gloock with Hind Madurai, Readex Pro, El Messiri with Catamaran, Amiri with Mukta Malar, Noto, Marcellus with Figtree and Cairo against the current Newsreader, Instrument Sans and IBM Plex Mono mix.">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="${fontsHref}" rel="stylesheet">
<style>
:root{--page:#f5f5f2;--ink:#18191b;--muted:#55585c;--line:#dcdcd6;--ease:cubic-bezier(.23,1,.32,1)}
*{box-sizing:border-box}body{margin:0;background:var(--page);color:var(--ink);font:400 17px/1.55 'Instrument Sans',system-ui,sans-serif;overflow-x:hidden}
p{margin:0}h1,h2{margin:0;font-weight:400}
:focus-visible{outline:3px solid #b7862e;outline-offset:3px;border-radius:4px}
.wrap{max-width:1240px;margin:0 auto;padding:0 clamp(20px,4vw,48px)}
header{padding:56px 0 24px}
header h1{font:400 clamp(44px,6vw,80px)/.95 'Instrument Serif',serif;letter-spacing:-.02em}
header p{margin-top:18px;max-width:60ch;font-size:18px}
nav.glance{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:10px;margin-top:28px}
nav.glance a{display:grid;gap:2px;padding:14px 16px 16px;border-radius:16px;background:var(--g,#fff);color:var(--i,#18191b);text-decoration:none;transition:transform 160ms var(--ease)}nav.glance a:active{transform:scale(.97)}nav.glance a.today{background:#fff;color:#18191b}
.gl{font:600 13px 'Instrument Sans',sans-serif;opacity:.7}.gn{font:var(--dw) 26px/1.05 var(--disp);letter-spacing:var(--dt);margin-top:4px}.gt{font:var(--dw) 20px/1.2 var(--disp);font-variant-numeric:tabular-nums}.gf{margin-top:6px;font:500 13.5px 'Instrument Sans',sans-serif;opacity:.75}

.now{display:grid;grid-template-columns:minmax(0,1fr) 300px;gap:40px;align-items:start;padding:40px 0;border-top:1px solid var(--line);margin-top:32px}
.now h2{font:400 36px/1 'Instrument Serif',serif}
.now ul{margin:16px 0 0;padding-left:20px}.now li{margin:8px 0;max-width:62ch}
.now .shot{border-radius:28px;background:#18191b;padding:7px}.now .shot img{display:block;width:100%;height:auto;border-radius:22px}
.now .mix{margin-top:20px;display:grid;gap:6px}
.now .mix span{display:block}
.dir{display:grid;grid-template-columns:minmax(0,1fr) 340px;gap:clamp(24px,5vw,72px);align-items:start;padding:56px 0;border-top:1px solid var(--line)}
.spec h2{font:600 15px var(--body);color:var(--m);display:flex;gap:10px;align-items:center}
.letter{display:inline-grid;place-items:center;width:30px;height:30px;border-radius:50%;background:var(--i);color:#fff;font-size:14px}
.tag{margin-top:6px;font:500 19px var(--body);color:var(--i)}
.big{margin-top:22px;font:var(--dw) clamp(52px,7vw,96px)/.95 var(--disp);letter-spacing:var(--dt);color:var(--i)}
.nums{margin-top:14px;font:var(--dw) clamp(28px,3vw,40px)/1.1 var(--disp);color:var(--i);font-variant-numeric:tabular-nums}
.sar{margin-top:14px;font:400 30px/1.8 var(--ar);color:var(--i);text-align:left}
.sta{font:500 22px/1.5 var(--ta);color:var(--i)}
.why{margin-top:18px;font:400 18px/1.6 var(--body);max-width:56ch;color:var(--i)}
dl{margin:20px 0 0;display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:12px}
dl div{background:#fff;border-radius:14px;padding:12px 14px}dt{font:400 14px var(--body);color:var(--m)}dd{margin:2px 0 0;font:600 16px var(--body);color:var(--i)}
.pick{margin-top:24px;min-height:48px;padding:0 22px;border-radius:99px;border:2px solid var(--i);background:transparent;color:var(--i);font:600 16px var(--body);cursor:pointer;transition:transform 160ms var(--ease)}
.pick:active{transform:scale(.97)}.pick[aria-pressed="true"]{background:var(--i);color:#fff}
/* Phone */
.phone{border-radius:40px;background:#18191b;padding:9px;position:sticky;top:24px}
.scr{border-radius:32px;background:var(--g);color:var(--i);font:400 15px/1.45 var(--body);overflow:hidden;padding-bottom:14px}
.top{display:flex;justify-content:space-between;align-items:center;padding:16px 18px 6px}.brand{font:var(--dw) 22px var(--disp);letter-spacing:var(--dt)}.sign{font-weight:600;color:var(--a);font-size:14px}
.hero{padding:6px 18px 14px}.hero .h{font:var(--dw) 38px/1 var(--disp);letter-spacing:var(--dt)}.hero .sub{margin-top:6px;color:var(--m);font-size:14px}
.stats{display:flex;gap:22px;margin-top:12px}.stats p{font-size:12.5px;color:var(--m)}.stats b{display:block;font:600 24px/1.1 var(--body);color:var(--i);font-variant-numeric:tabular-nums}
.card{margin:0 12px 10px;background:var(--c);border-radius:20px;padding:14px 14px 16px;display:grid;gap:4px}
.row{display:flex;justify-content:space-between;align-items:center;gap:8px}
.time{font:var(--dw) 34px/1 var(--disp);letter-spacing:var(--dt);font-variant-numeric:tabular-nums}
.ok,.part{font:600 12px var(--body);padding:4px 9px;border-radius:99px;background:color-mix(in srgb,var(--a) 12%,white);color:var(--a);white-space:nowrap}
.part{background:color-mix(in srgb,var(--b) 18%,white);color:color-mix(in srgb,var(--b) 70%,black)}
.when,.meta{color:var(--m);font-size:13.5px}.meta b{color:var(--i);font-variant-numeric:tabular-nums}
.ist{font:400 21px/1.8 var(--ar);margin-top:6px}
.name{font:var(--dw) 26px/1.05 var(--disp);letter-spacing:var(--dt)}
.ta{font:500 14px/1.5 var(--ta);color:var(--m)}
.seats{display:grid;grid-template-columns:repeat(20,1fr);gap:3px;margin:10px 0 4px}.seats i{aspect-ratio:.7;border-radius:99px 99px 2px 2px;background:var(--s)}.seats i.on{background:var(--a)}
.btn{margin-top:8px;min-height:46px;border:0;border-radius:14px;background:var(--a);color:var(--ai);font:600 15px var(--body);cursor:pointer;transition:transform 160ms var(--ease)}.btn:active{transform:scale(.97)}
.code{font:var(--dw) 26px/1 var(--disp);letter-spacing:var(--dt)}
.bar{height:8px;border-radius:99px;background:var(--s);overflow:hidden;margin:8px 0 4px}.bar i{display:block;height:100%;background:var(--a)}
.choice{position:sticky;bottom:0;background:#18191b;color:#f5f5f2;padding:14px 0;transform:translateY(100%);transition:transform .3s var(--ease)}.choice.show{transform:none}
.choice p{font-weight:500}
footer{padding:40px 0 80px;color:var(--muted);font-size:15px;border-top:1px solid var(--line)}
@media (max-width:860px){.dir,.now{grid-template-columns:minmax(0,1fr)}.phone{position:static;max-width:360px}.now .shot{max-width:300px}}
@media (prefers-reduced-motion:reduce){*{transition:none!important}}
</style>
</head>
<body>
<main>
<header class="wrap">
 <h1>Mahalla type directions</h1>
 <p>Ten ways to set the app, each on the same screen: Janazah Radar, a notice with its Arabic and Tamil lines, the count to forty, and a care plan. Pick one and nothing changes in the app until you approve it.</p>
 <nav class="glance" aria-label="All directions at a glance">${D.map((d) => `<a href="#${d.id}" style="--i:${d.ink};--m:${d.muted};--g:${d.ground};--disp:${d.disp};--dw:${d.dispW};--dt:${d.dispT};--body:${d.body}"><span class="gl">${d.id.toUpperCase()}</span><span class="gn" style="${d.dispS || ""}">Abdul Kareem</span><span class="gt" style="${d.dispS || ""}">7:45 pm&ensp;37/40</span><span class="gf">${d.name}</span></a>`).join("")}<a href="#now" class="today"><span class="gl">Now</span><span class="gn" style="font:500 26px/1.05 Newsreader,serif">Abdul Kareem</span><span class="gt" style="font:500 20px 'IBM Plex Mono',monospace">7:45 pm 37/40</span><span class="gf">What the app uses today</span></a></nav>
</header>

<section class="wrap now" id="now" aria-labelledby="now-h">
 <div>
  <h2 id="now-h">What the app uses today, and why it feels off</h2>
  <ul>
   <li><b>Four typefaces with no single lead.</b> A bookish serif for titles, a grotesque for text, a monospace for every number and a separate Arabic face.</li>
   <li><b>Numbers in a code font.</b> Times, counts and rupees are set in IBM Plex Mono, so "7:45 pm" reads like a terminal next to a newspaper headline.</li>
   <li><b>Small labels everywhere.</b> Many 12–13 px pills and captions compete for attention, so nothing on the card leads.</li>
   <li><b>No Tamil.</b> The people this is for read Tamil first, and nothing in the system is ready for it.</li>
  </ul>
  <div class="mix">
   <span style="font:500 30px 'Newsreader',serif">Abdul Kareem (demo)</span>
   <span style="font:500 26px 'IBM Plex Mono',monospace">7:45 pm Today · in 2h 56m</span>
   <span>Ukkadam Jamia Masjid, Ukkadam, Coimbatore</span>
  </div>
 </div>
 <figure class="shot" style="margin:0"><img src="current.webp" alt="The current notice screen in the live app" width="585" height="1206"></figure>
</section>

<div class="wrap">${D.map(section).join("")}</div>

<footer class="wrap">
 <p>All fonts are free on Google Fonts. The Tamil line reads "Janazah prayer, today evening 7:45" and is a draft that needs a native reader before it ships. Colours shift a little per direction only to suit each face; the app keeps its own palette unless you ask otherwise.</p>
</footer>
</main>
<div class="choice" id="choice" role="status" aria-live="polite"><div class="wrap"><p id="choice-t"></p></div></div>
<script>
{
 const names={${D.map((d) => `${d.id}:${JSON.stringify(d.id.toUpperCase() + " " + d.name)}`).join(",")}};
 const bar=document.getElementById('choice'),t=document.getElementById('choice-t');
 document.querySelectorAll('.pick').forEach(b=>b.addEventListener('click',()=>{
  const on=b.getAttribute('aria-pressed')!=='true';
  document.querySelectorAll('.pick').forEach(x=>{x.setAttribute('aria-pressed','false');x.textContent='Choose '+names[x.dataset.pick].slice(2)});
  if(on){b.setAttribute('aria-pressed','true');b.textContent='Chosen';t.textContent='You chose '+names[b.dataset.pick]+'. Tell Claude in chat to apply it to the app.';bar.classList.add('show')}
  else bar.classList.remove('show');
 }));
}
</script>
</body>
</html>`;
fs.writeFileSync(new URL("./index.html", import.meta.url), html);
console.log("ok", html.length);
