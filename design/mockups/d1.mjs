import { page, DATA, fig, icon, tabbar, esc } from "./common.mjs";

const N = DATA.notices;
const saffSvg = (count, rows, cls) => {
  const order = [];
  for (let r = 0; r < rows; r++) { const m = 9.5; [...Array(20).keys()].sort((a, b) => Math.abs(a - m) - Math.abs(b - m) || a - b).forEach((c) => order.push(r * 20 + c)); }
  const rank = []; order.forEach((s, i) => (rank[s] = i));
  let g = "";
  for (let s = 0; s < rows * 20; s++) { const r = Math.floor(s / 20), c = s % 20; g += fig(c * 10 + 5, r * 14 + (r >= 2 && rows > 2 ? 6 : 0) + 1, rank[s] < count ? "on" : "off").replace('class="fig', `data-rank="${rank[s]}" class="fig`); }
  const line = rows > 2 ? `<line x1="0" x2="200" y1="31" y2="31" stroke="#A88332" stroke-width=".6" stroke-dasharray="2 2"/>` : "";
  return `<svg class="saff ${cls}" viewBox="0 0 200 ${rows * 14 + (rows > 2 ? 8 : 2)}" role="img" aria-label="${count} people in the rows">${line}${g}</svg>`;
};

const card = (j) => `<article class="card${j.plan ? " plan" : ""}">
<div class="row"><p class="t"><b>${j.time}</b> ${j.ampm} <span>${j.when}</span></p><span class="pill ${j.verified ? "ok" : "warn"}">${j.verified ? icon.check : ""}${esc(j.status)}</span></div>
<h3>${esc(j.name)}</h3>
<p class="meta">${icon.pin} ${esc(j.mosque)} · ${icon.clock} ${j.salah}</p>
<div class="q"><span><b>${j.attending}</b> attending</span><span>${j.attending >= 40 ? "40 reached" : `${40 - j.attending} more for 40`}</span></div>
${saffSvg(Math.min(j.attending, 40), 2, "mini")}
<div class="acts">${j.past ? `<p class="done">Prayer completed · make du'a</p>` : `<button class="btn pri" type="button">I will attend</button>`}<button class="btn sec" type="button">Details</button></div>
</article>`;

const radar = `<div class="sky" data-p="asr"><div class="ground"></div>
<svg class="arch" viewBox="0 0 200 220" aria-hidden="true"><defs><pattern id="j1" width="14" height="12" patternUnits="userSpaceOnUse"><path d="M7 1.5l1.6 3.2 3.4.5-2.5 2.4.6 3.4L7 9.4 3.9 11l.6-3.4L2 5.2l3.4-.5z" fill="#c9a96b"/></pattern></defs><path d="M38 216V96a62 62 0 0 1 124 0v120z" fill="#f0e2c4"/><path d="M58 216V98a42 42 0 0 1 84 0v118z" fill="url(#j1)"/><rect x="28" y="208" width="144" height="12" fill="#f0e2c4"/></svg>
<div class="skytext"><p class="brand">Mahalla</p><h4>Janazah Radar</h4><p class="nums"><span><b>2</b>active</span><span><b>37</b>attending</span><span><b>1</b>verified</span></p><button class="btn pri sm" type="button">${icon.plus} Post a notice</button></div></div>
<div class="list">${N.slice(0, 2).map(card).join("")}</div>${tabbar(0)}`;

const detail = `<div class="dhead"><a href="#" onclick="return false">← Radar</a></div>
<div class="list"><article class="card"><p class="kick">Janazah prayer for</p><h3 class="big">${esc(N[0].name)}</h3>
<p class="prov">${icon.check} Verified by Ukkadam Jamia Masjid</p>
<p class="clock"><b>6:30</b> pm <span>· in 3h 05m</span></p><p class="meta">${icon.clock} After Maghrib · ${icon.pin} Ukkadam Jamia Masjid</p>
<div class="acts"><button class="btn sec" type="button">${icon.nav} Directions</button><button class="btn sec" type="button">${icon.share} WhatsApp</button></div>
<div class="q" style="margin-top:16px"><span><b>37</b> attending</span><span>3 more for the first 40</span></div>
${saffSvg(37, 5, "full")}
<button class="btn pri wide" type="button">I will attend</button></article>
<article class="card"><p class="kick">How to pray Janazah</p><p style="margin:0">Four takbirs, standing, facing the qibla. Al-Fatihah after the first, salawat after the second, du'a for the deceased after the third, then salaam.</p></article></div>`;

const care = `<div class="dhead"><a href="#" onclick="return false">Care &amp; Fitr</a></div>
<div class="list"><article class="card plan"><div class="row"><p class="kick">${DATA.plan.title}</p><span class="code">${DATA.plan.code}</span></div>
<p style="margin:6px 0 10px">${DATA.plan.story}</p><p class="meta">${DATA.plan.vouch}</p>
<div class="bar"><i style="width:43%"></i></div><p class="meta"><b style="color:var(--s-ink)">₹3,000</b> of ₹7,000 a month committed</p>
<ul class="slots">${DATA.plan.slots.map(([c, a]) => `<li><span>${c}</span><b>₹${a.toLocaleString("en-IN")}</b></li>`).join("")}<li class="open"><span>4 slots open</span><b>₹1,000 each</b></li></ul>
<button class="btn pri wide" type="button">Claim a monthly slot</button></article>
<article class="card"><p class="kick">Zakat-ul-Fitr</p><p class="clock" style="margin:4px 0"><b>₹${(5 * 180).toLocaleString("en-IN")}</b></p><p class="meta">5 people × ₹180 (local rate, demo)</p></article></div>${tabbar(1)}`;

export default page({
  n: 1,
  title: "Mahalla · Jali light",
  search: "A design direction for the Mahalla Janazah app: a 3D stone arch with a star-pierced jali screen whose light changes with the five daily prayers. Shows phone screens for the prayer radar, a notice and a care plan, with the colour, type and motion system.",
  scheme: "light",
  fonts: "https://fonts.googleapis.com/css2?family=Marcellus&family=Figtree:wght@400;500;600;700&display=swap",
  h1: "Jali light",
  lead: "The app opens onto a mosque arch. The light falling through its carved screen tells you which prayer comes next, before you read a word.",
  decisions: [
    "A real 3D arch, lit by the hour: dawn at Fajr, gold at Asr, ember at Maghrib, moonlight at Isha.",
    "Attendance shown as prayer rows that fill from behind the imam outward.",
    "Stone, emerald and brass from the masjid itself; type cut like an inscription.",
  ],
  stage: `<canvas id="arch3d" style="position:absolute;inset:0;width:100%;height:100%" aria-label="3D mosque arch with a jali screen" role="img"></canvas>
<div class="phase" role="radiogroup" aria-label="Prayer light">${["Fajr", "Dhuhr", "Asr", "Maghrib", "Isha"].map((p, i) => `<button type="button" role="radio" aria-checked="${i === 2}" data-p="${p.toLowerCase()}">${p}</button>`).join("")}</div>`,
  phonesTitle: "Three screens, one arch",
  phonesSub: "The sky band at the top of the Radar is the same light as the 3D scene, flattened. Cards stay calm and white so the names lead.",
  screens: [
    { name: "Radar", html: radar, cap: "Asr light; each card's saff fills from the middle on load." },
    { name: "Notice", html: detail, cap: "Mosque provenance replaces the neighbour check once verified." },
    { name: "Care plan", html: care, cap: "Brass marks money; emerald marks prayer." },
  ],
  sysSub: "Five sky fields carry the hour. Everything below the sky is stone, ink and one emerald action.",
  palette: [
    ["Stone", "#efe8da", "ground", "#1b211d"],
    ["Ink", "#141c18", "text", "#efe8da"],
    ["Emerald", "#0f5132", "the one action", "#efe8da"],
    ["Brass", "#a88332", "money, care plans", "#141c18"],
    ["Asr sky", "#dcc08a", "hour field", "#1d180e"],
    ["Isha sky", "#0f1f19", "hour field", "#e9efe9"],
  ],
  type: `<p class="spec" style="font-family:Marcellus,serif">Janazah Radar</p><p class="note">Marcellus for names and headings: flared capitals like carved masjid lettering.</p><p style="font:600 22px/1.2 Figtree,sans-serif;margin:18px 0 4px">6:30 pm · in 3h 05m</p><p class="note">Figtree for everything you read or tap, with tabular numbers for prayer times.</p>`,
  motion: [
    ["Open the app", "Camera settles in toward the arch", "2.4s power3.out", "Once per visit; sets the place"],
    ["Hour changes", "Light angle, colour and stone tone", "1.6s sine.inOut", "Slow like real light; never on a tap"],
    ["Card appears", "Saff figures, middle of the front row first", "0.5s, 25ms stagger", "How a real saff forms"],
    ["Tap “I will attend”", "Button presses in, your figure joins the row", "160ms ease-out", "Proof the tap counted"],
  ],
  shipSub: "This is the direction already merged into main, with two refinements.",
  ship: [
    ["Live now", "3D arch, sky by hour, saff rows and count-ups are in the app.", "radar-hero.tsx · arch-scene.ts"],
    ["Prayer light picker", "Let people preview the five lights, as in this mockup.", "radar-hero.tsx"],
    ["Inscription type", "Swap Newsreader for Marcellus on names and headings.", "index.css"],
  ],
  three: true,
  css: `
:root{--bg:#efe8da;--ink:#141c18;--muted:#4d5650;--accent:#0f5132;--accent-ink:#f4efe4;--sel:#0f5132;--sel-ink:#fff;--focus:#0f5132;--display:"Marcellus",Georgia,serif;--body:"Figtree",system-ui,sans-serif;--stage:#dcc08a;--screen:#f6f2e9;--screen-ink:#141c18;--s-ink:#141c18;--rule:#d6cdb9;--panel:#f7f3ea;--phones-bg:#e5dccb;--sys-bg:#efe8da;--ship-bg:#e5dccb}
.phase{position:absolute;left:16px;right:16px;bottom:16px;display:flex;flex-wrap:wrap;gap:6px}
.phase button{min-height:40px;padding:0 14px;border-radius:999px;border:0;background:rgba(255,255,255,.55);color:#141c18;font-weight:600;cursor:pointer;transition:background 200ms ease}
.phase button[aria-checked=true]{background:#141c18;color:#f4efe4}
.screen{font-family:var(--body)}
.sky{position:relative;height:300px;background:#dcc08a;color:#1d180e;overflow:hidden}
.sky .ground{position:absolute;inset:auto 0 0;height:22%;background:#c9a96b}
.sky .arch{position:absolute;right:-18px;bottom:6px;height:66%}
.skytext{position:relative;padding:18px 18px 0}
.brand{margin:0;font:15px Marcellus,serif}
.sky h4{font:400 34px/1 Marcellus,serif;margin:28px 0 10px;max-width:7ch}
.nums{display:flex;gap:16px;margin:0 0 14px;font-size:12px;color:#4b3f25}.nums b{display:block;font-size:22px;color:#1d180e;line-height:1}
.list{padding:14px;display:grid;gap:12px}
.card{background:#fff;border-radius:18px;padding:14px;box-shadow:0 1px 0 rgba(20,28,24,.06),0 8px 20px -14px rgba(20,28,24,.25)}
.card.plan{box-shadow:inset 0 0 0 1.5px #a88332}
.row{display:flex;justify-content:space-between;gap:8px;align-items:flex-start}
.t{margin:0;font-size:13px;color:#56615b}.t b{font-size:22px;color:#141c18}.t span{display:block}
.pill{display:inline-flex;gap:4px;align-items:center;font-size:11.5px;font-weight:600;padding:3px 8px;border-radius:999px;white-space:nowrap}
.pill.ok{background:#dcefe2;color:#14532d}.pill.warn{background:#f8ecc9;color:#78350f}
.card h3{font:400 22px/1.15 Marcellus,serif;margin:8px 0 4px}
.card h3.big{font-size:30px}
.meta{display:flex;flex-wrap:wrap;align-items:center;gap:4px;margin:0;font-size:13px;color:#56615b}
.q{display:flex;justify-content:space-between;font-size:12.5px;margin:12px 0 6px;color:#56615b}.q b{color:#141c18}
.saff{display:block;width:100%}.saff .on{fill:#0f5132}.saff .off{fill:#e3ddd0}
.acts{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:12px}
.btn{min-height:44px;border-radius:12px;border:0;font-weight:600;font-size:14.5px;display:inline-flex;align-items:center;justify-content:center;gap:6px;cursor:pointer;transition:transform 160ms var(--ease-out)}
.btn:active{transform:scale(.97)}
.btn.pri{background:#0f5132;color:#f4efe4}.btn.sec{background:#f3efe6;color:#141c18}
.btn.sm{min-height:40px;padding:0 14px}.btn.wide{width:100%;margin-top:14px}
.done{margin:0;display:flex;align-items:center;justify-content:center;font-size:13px;color:#56615b;background:#f3efe6;border-radius:12px}
.dhead{padding:16px 18px 0;font-weight:600}.dhead a{text-decoration:none;color:#0f5132}
.kick{margin:0;font-size:13px;color:#56615b}
.prov{display:flex;gap:6px;align-items:center;color:#14532d;font-weight:600;font-size:14px;margin:6px 0 12px}
.clock{margin:0;font-size:15px;color:#56615b}.clock b{font-size:34px;color:#141c18;font-weight:600}
.code{font-size:12px;font-weight:700;color:#7a5b16}
.bar{height:8px;border-radius:99px;background:#efe8da;margin:14px 0 6px;overflow:hidden}.bar i{display:block;height:100%;background:#a88332;border-radius:99px}
.slots{list-style:none;padding:0;margin:12px 0 0;display:grid;gap:6px;font-size:14px}.slots li{display:flex;justify-content:space-between;padding:8px 10px;background:#f7f3ea;border-radius:10px}.slots .open{background:#fff;box-shadow:inset 0 0 0 1px #d6cdb9;color:#56615b}
.tabbar{margin-top:auto;flex:none;position:sticky;bottom:0;display:grid;grid-template-columns:repeat(3,1fr);background:#fff;border-top:1px solid #e6e0d2}
.tabbar a{display:grid;justify-items:center;gap:2px;padding:8px 0 12px;font-size:11.5px;font-weight:600;color:#56615b;text-decoration:none}.tabbar a.on{color:#0f5132}
`,
  js: `
const skies={fajr:{sky:'#22342e',ground:'#18261f',stone:'#d8cfc0',light:'#f3d6b0',el:.28,az:-.9,i:2.2,sh:.55},dhuhr:{sky:'#ece8dc',ground:'#ddd6c4',stone:'#f2ede2',light:'#fffaf0',el:1.15,az:.1,i:3.2,sh:.3},asr:{sky:'#dcc08a',ground:'#c9a96b',stone:'#f0e2c4',light:'#ffd9a0',el:.55,az:.7,i:3,sh:.38},maghrib:{sky:'#4b2f22',ground:'#37221a',stone:'#e8c9a8',light:'#f3a463',el:.16,az:1,i:2.6,sh:.6},isha:{sky:'#0f1f19',ground:'#0a1611',stone:'#b9c4bc',light:'#cfe1ee',el:.95,az:-.25,i:1.4,sh:.5}};
const stage=$('#stage'),cv=$('#arch3d');
let scene3=null;
function build(){
 if(!window.THREE)return null;let r;try{r=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:true})}catch(e){return null}
 r.setPixelRatio(Math.min(devicePixelRatio||1,2));r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFSoftShadowMap;r.outputColorSpace=THREE.SRGBColorSpace;r.toneMapping=THREE.ACESFilmicToneMapping;
 const sc=new THREE.Scene(),cam=new THREE.PerspectiveCamera(30,1,.1,100);
 const RI=1,RO=1.32,SP=2.1;
 const arch=(p,r,rev)=>{if(!rev){p.moveTo(-r,0);p.lineTo(r,0);p.lineTo(r,SP);p.absarc(0,SP,r,0,Math.PI,false);p.lineTo(-r,0)}else{p.moveTo(-r,0);p.lineTo(-r,SP);p.absarc(0,SP,r,Math.PI,0,true);p.lineTo(r,0);p.lineTo(-r,0)}};
 const inside=(x,y,m)=>y>=m&&(y<=SP?Math.abs(x)<=RI-m:Math.hypot(x,y-SP)<=RI-m);
 const star=(cx,cy,rr)=>{const p=new THREE.Path();for(let i=0;i<16;i++){const a=i/16*Math.PI*2+Math.PI/8,q=i%2?rr*.62:rr;i?p.lineTo(cx+Math.cos(a)*q,cy+Math.sin(a)*q):p.moveTo(cx+Math.cos(a)*q,cy+Math.sin(a)*q)}p.closePath();return p};
 const fs=new THREE.Shape();arch(fs,RO);const op=new THREE.Path();arch(op,RI,true);fs.holes.push(op);
 const fg=new THREE.ExtrudeGeometry(fs,{depth:.42,bevelEnabled:true,bevelThickness:.03,bevelSize:.03,bevelSegments:2,curveSegments:48});fg.translate(0,0,-.21);
 const js=new THREE.Shape();arch(js,RI);const st=.25;for(let row=0,y=st*.7;y<SP+RI;row++,y+=st*.866){const o=row%2?st/2:0;for(let x=-RI+o;x<=RI;x+=st)if(inside(x,y,.14))js.holes.push(star(x,y,.1))}
 const jg=new THREE.ExtrudeGeometry(js,{depth:.06,bevelEnabled:false,curveSegments:48});jg.translate(0,0,-.03);
 const stone=new THREE.MeshStandardMaterial({color:'#f0e2c4',roughness:.82});
 const g=new THREE.Group();[new THREE.Mesh(fg,stone),new THREE.Mesh(jg,stone)].forEach(m=>{m.castShadow=m.receiveShadow=true;m.position.y=.14;g.add(m)});
 const pl=new THREE.Mesh(new THREE.BoxGeometry(RO*2+.5,.14,.8),stone);pl.position.y=.07;pl.castShadow=pl.receiveShadow=true;g.add(pl);sc.add(g);
 const fm=new THREE.ShadowMaterial({opacity:.4});const fl=new THREE.Mesh(new THREE.PlaneGeometry(40,40),fm);fl.rotation.x=-Math.PI/2;fl.receiveShadow=true;sc.add(fl);
 sc.add(new THREE.HemisphereLight(0xffffff,0x8a8577,1.6));const fill=new THREE.DirectionalLight(0xffffff,1.3);fill.position.set(-3,4,9);sc.add(fill);
 const sun=new THREE.DirectionalLight('#ffd9a0',3);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-6,right:6,top:6,bottom:-6,near:.5,far:30});sun.shadow.bias=-.0006;sc.add(sun);sc.add(sun.target);
 const L={el:.55,az:.7},V={yaw:-.32,d:0,l:0};
 const place=()=>{const d=12;sun.position.set(Math.sin(L.az)*d,Math.sin(L.el)*d+.5,-Math.cos(L.az)*Math.cos(L.el)*d);sun.target.position.set(0,0,1.2);const a=cam.aspect,dist=(a<1.2?10.5:a<1.8?9.6:10.2)+V.d;cam.position.set(Math.sin(V.yaw)*dist,2.4+V.l,Math.cos(V.yaw)*dist);cam.lookAt(0,1.55,.6)};
 const size=()=>{const w=cv.clientWidth,h=cv.clientHeight;if(!w||!h)return;r.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();place();r.render(sc,cam)};
 const ro=new ResizeObserver(size);ro.observe(cv);size();
 gsap.ticker.add(()=>{place();r.render(sc,cam)});
 if(!reduce)gsap.to(V,{yaw:.32,duration:22,ease:'sine.inOut',repeat:-1,yoyo:true});
 return{L,V,sun,stone,fm,
  set(p,anim){const s=skies[p],t=anim&&!reduce?1.6:0,c=new THREE.Color(s.light),k=new THREE.Color(s.stone);
   gsap.to(L,{el:s.el,az:s.az,duration:t,ease:'sine.inOut'});gsap.to(sun,{intensity:s.i,duration:t});gsap.to(fm,{opacity:s.sh,duration:t});gsap.to(sun.color,{r:c.r,g:c.g,b:c.b,duration:t});gsap.to(stone.color,{r:k.r,g:k.g,b:k.b,duration:t});
   gsap.to(stage,{backgroundColor:s.sky,duration:t,ease:'sine.inOut'});},
  arrive(){if(reduce)return;V.d=2.2;V.l=.6;gsap.to(V,{d:0,l:0,duration:2.4,ease:'power3.out'})}}
}
function setPhase(p,anim){$$('.phase button').forEach(b=>b.setAttribute('aria-checked',b.dataset.p===p));scene3&&scene3.set(p,anim);if(!scene3)stage.style.background=skies[p].sky}
$$('.phase button').forEach(b=>b.addEventListener('click',()=>setPhase(b.dataset.p,true)));
function saffIn(){$$('.saff').forEach(svg=>{const on=[...svg.querySelectorAll('.fig.on')].sort((a,b)=>a.dataset.rank-b.dataset.rank);if(reduce||!on.length)return;gsap.fromTo(on,{opacity:0,y:3},{opacity:1,y:0,duration:.5,ease:'power2.out',stagger:Math.min(.025,1.1/on.length),clearProps:'opacity,transform'})})}
function nums(){$$('.nums b').forEach(b=>{const v=+b.textContent;if(reduce)return;const o={v:0};gsap.to(o,{v,duration:1.4,ease:'power2.out',onUpdate:()=>b.textContent=Math.round(o.v)})})}
function play(){scene3&&scene3.arrive();saffIn();nums()}
scene3=build();setPhase(new Date().getHours()>=18?'maghrib':'asr',false);play();
$('#replay').addEventListener('click',play);
$$('.btn.pri').forEach(b=>b.addEventListener('click',()=>{const svg=b.closest('.card')?.querySelector('.saff');const next=svg&&[...svg.querySelectorAll('.fig.off')].sort((a,c)=>a.dataset.rank-c.dataset.rank)[0];if(!next||b.dataset.done)return;b.dataset.done=1;b.textContent='Attending';next.classList.replace('off','on');next.style.fill='#a88332';if(!reduce)gsap.fromTo(next,{opacity:0,y:4},{opacity:1,y:0,duration:.35,ease:'power3.out'})}));
`,
});
