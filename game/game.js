'use strict';
/* Lanternfall — Keeper's Duel. An original card game: light the river, out-glow twelve rival keepers.
   All art is procedural SVG/CSS, all sound is synthesized with WebAudio. No network, no libraries. */

// ---------- seeded random ----------
function mulberry(seed){let a=seed>>>0;return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
let rng=mulberry((Date.now()%2147483647)||7);
const ri=(lo,hi)=>lo+Math.floor(rng()*(hi-lo+1));
const pick=arr=>arr[Math.floor(rng()*arr.length)];
function shuffle(a){for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

// ---------- suits & card pool (48 cards: 6 suits x 8) ----------
const SUITS={
 ember:{name:'Ember',glyph:'◆',color:'#d94f2a',soft:'#ffb59d',sky:['#5a1e10','#a83c1c'],verb:'burns bright and hits hard'},
 tide:{name:'Tide',glyph:'≈',color:'#1b7fa6',soft:'#a8e6f5',sky:['#0a3550','#177a9e'],verb:'flows around every guard'},
 bloom:{name:'Bloom',glyph:'✿',color:'#c94f7e',soft:'#ffc4d8',sky:['#4a1e38','#9e4a72'],verb:'mends lanterns and keepers'},
 gale:{name:'Gale',glyph:'≋',color:'#4a9a3d',soft:'#c8f5b0',sky:['#1e4020','#4a8a42'],verb:'strikes twice on the wind'},
 stone:{name:'Stone',glyph:'⬟',color:'#8a6a35',soft:'#e8d8ae',sky:['#3a2e1a','#7a6238'],verb:'stands where the river bends'},
 star:{name:'Star',glyph:'★',color:'#b8860b',soft:'#ffecae',sky:['#2a2350','#6a5aa8'],verb:'remembers every wish'},
};
// kind: creature | bolt (damage) | mend (heal) | ward (shield) | draw | surge (buff board)
const RAW={
 ember:[['Cinder Imp',1,2,2,'creature',''],['Coal Sprite',2,3,2,'creature',''],['Hearth Hound',3,4,3,'creature',''],
  ['Flare Dart',1,0,0,'bolt','Deal 3 to the rival.'],['Kiln Golem',4,5,5,'creature',''],
  ['Ember Rain',3,0,0,'bolt','Deal 5 to the rival.'],['Phoenix Moth',5,6,4,'creature',''],
  ['First Spark',6,8,6,'creature','']],
 tide:[['Pond Skater',1,1,3,'creature',''],['Reed Otter',2,2,4,'creature',''],['Mist Heron',3,3,4,'creature',''],
  ['Undertow',2,0,0,'draw','Draw 2 cards.'],['River Serpent',4,4,6,'creature',''],
  ['Moon Tide',3,0,0,'draw','Draw 3 cards.'],['Pearl Leviathan',6,6,9,'creature',''],
  ['Deep Current',5,5,7,'creature','']],
 bloom:[['Petal Mouse',1,1,2,'creature',''],['Bud Keeper',2,2,3,'creature',''],['Lotus Nurse',3,2,5,'creature',''],
  ['Warm Broth',1,0,0,'mend','Restore 4 light.'],['Orchard Stag',4,4,5,'creature',''],
  ['Spring Thaw',3,0,0,'mend','Restore 7 light.'],['Elder Willow',5,3,10,'creature',''],
  ['Thousand Petals',6,6,7,'creature','']],
 gale:[['Draft Finch',1,2,1,'creature',''],['Kite Runner',2,3,2,'creature',''],['Storm Dancer',3,4,3,'creature',''],
  ['Tailwind',1,0,0,'surge','Your lanterns +1 ATK.'],['Cloud Shepherd',4,4,5,'creature',''],
  ['Second Gust',2,0,0,'surge','Your lanterns +2 ATK.'],['Tempest Roc',6,7,5,'creature',''],
  ['Zephyr Twins',5,6,4,'creature','']],
 stone:[['Pebble Pup',1,1,4,'creature',''],['Bridge Troll',2,2,5,'creature',''],['Moss Guardian',3,2,7,'creature',''],
  ['Stone Skin',1,0,0,'ward','Gain 4 shield.'],['Cliff Giant',5,5,9,'creature',''],
  ['River Wall',3,0,0,'ward','Gain 8 shield.'],['Mountain Elder',7,7,12,'creature',''],
  ['Standing Stone',4,3,8,'creature','']],
 star:[['Wish Mote',1,1,2,'creature',''],['Comet Cat',2,3,2,'creature',''],['Astral Owl',3,3,4,'creature',''],
  ['Falling Star',2,0,0,'bolt','Deal 4 to the rival.'],['Nebula Whale',5,5,8,'creature',''],
  ['Starlight',2,0,0,'mend','Restore 5 light.'],['Aurora Dragon',7,8,8,'creature',''],
  ['Old Constellation',6,6,9,'creature','']],
};
const SHORT={ember:'Burns bright, hits hard.',tide:'Flows around every guard.',bloom:'Mends light and keepers.',gale:'Strikes twice on wind.',stone:'Stands where rivers bend.',star:'Remembers every wish.'};
const SPELL_AMOUNT={'Flare Dart':3,'Ember Rain':5,'Falling Star':4,'Undertow':2,'Moon Tide':3,
 'Warm Broth':4,'Spring Thaw':7,'Starlight':5,'Tailwind':1,'Second Gust':2,'Stone Skin':4,'River Wall':8};
const CARDS=[];
for(const suit of Object.keys(RAW)){
 RAW[suit].forEach((r,i)=>{
  const [name,cost,pow,hp,kind,text]=r;
  CARDS.push({id:suit+'-'+i,suit,name,cost,pow,hp,kind,
   amount:SPELL_AMOUNT[name]||0,
   text:text||(kind==='creature'?SHORT[suit]:''),
   rarity:cost>=6?'LEGENDARY':cost>=4?'RARE':cost>=3?'UNCOMMON':'COMMON',
   price:18+cost*14+(cost>=6?60:cost>=4?26:0)});
 });
}
const cardById=id=>CARDS.find(c=>c.id===id);

// ---------- rivals (12-keeper ladder) ----------
const RIVALS=[
 ['Pippa','the Paper-Folder','✿',18,'bloom','Gentle hands, gentle deck. A kind first light.'],
 ['Old Bram','the Bridge Watch','⬟',26,'stone','He has guarded this bend for sixty years.'],
 ['Sella','the Reed Singer','≈',27,'tide','Her lanterns hum in harmony with the current.'],
 ['Fenn','the Kite Thief','≋',28,'gale','Steals tailwinds. Returns them, mostly.'],
 ['Mother Coal','the Kiln Saint','◆',30,'ember','Her hearth has never once gone cold.'],
 ['The Twins','of Two Moons','★',31,'star','They finish each other\u2019s wishes.'],
 ['Captain Rook','the Ferry Ghost','≈',33,'tide','His ferry crosses where no river is.'],
 ['Vessa','the Thorn Gardener','✿',34,'bloom','Every rose she grows glows at dusk.'],
 ['Granite','the Sleeping Hill','⬟',36,'stone','Wakes once a year. Tonight is the night.'],
 ['Ashka','the Storm Herald','≋',37,'gale','Thunder arrives a polite minute after her.'],
 ['Pyre','the Last Phoenix','◆',39,'ember','Reborn nightly, brighter every time.'],
 ['The First Keeper','who lit the river','★',42,'star','The light every other lantern remembers.'],
].map((r,i)=>({name:r[0],title:r[1],glyph:r[2],hp:r[3],suit:r[4],bio:r[5],tier:i,
 reward:40+i*18,skill:0.18+i*0.055,
 // Early keepers are a tutorial ramp: capped card costs and glow, opening up the ladder.
 deckCap:[2,3,4,4,5,5,6,6,7,7,7,7][i],glowCap:[5,6,6,7,7,8,8,8,8,8,8,8][i]}));
const EVENTS=[
 ['Calm Water','No modifier. A quiet night.'],
 ['Ember Festival','◆ Ember lanterns +1 power.'],
 ['High Tide','≈ Tide lanterns +1 power.'],
 ['Petal Rain','✿ Bloom lanterns +1 power.'],
 ['Fair Wind','≋ Gale lanterns +1 power.'],
 ['Stone Market','⬟ Stone lanterns +1 power.'],
 ['Star Shower','★ Star lanterns +1 power.'],
];
const EVENT_SUIT=[null,'ember','tide','bloom','gale','stone','star'];
const ACHIEVEMENTS=[
 ['first-light','First Light','Win your first duel'],
 ['river-walker','River Walker','Beat 4 keepers'],
 ['halfway','Halfway Home','Beat 8 keepers'],
 ['keeper','True Keeper','Beat all 12 keepers'],
 ['collector','Collector','Own 30 different cards'],
 ['rich','Lantern Baron','Hold 300 coins'],
 ['endless','Endless Flame','Reach endless round 5'],
];

// ---------- persistent progress ----------
const SAVE_KEY='lanternfall-save-v1';
function starterDeck(){
 const ids=['ember-0','ember-1','ember-2','ember-3','tide-0','tide-1','tide-3','bloom-0','bloom-2','bloom-3',
 'gale-0','gale-1','gale-3','stone-0','stone-1','stone-3','star-0','star-1','star-3','ember-4',
 'tide-2','bloom-1','gale-2','stone-2','star-2','ember-1','tide-1','bloom-2','stone-0','gale-0'];
 return ids;
}
function freshSave(){
 const owned={}; starterDeck().forEach(id=>owned[id]=(owned[id]||0)+1);
 return {coins:120,unlocked:0,beaten:[],owned,deck:starterDeck(),
  charge:{ember:12,tide:20,bloom:8,gale:16,stone:24,star:6},
  day:1,wins:0,losses:0,endlessBest:0,ach:[],sound:true,medals:0};
}
let S=freshSave();
try{const raw=localStorage.getItem(SAVE_KEY);if(raw){const p=JSON.parse(raw);if(p&&p.deck)S=Object.assign(freshSave(),p)}}catch(e){}
function save(){try{localStorage.setItem(SAVE_KEY,JSON.stringify(S))}catch(e){}}
function grantAch(id){
 if(S.ach.includes(id))return; S.ach.push(id);
 const a=ACHIEVEMENTS.find(x=>x[0]===id); toast('Achievement: '+a[1]+' — '+a[2]); chime(880,.25);
}
function checkAch(){
 if(S.wins>=1)grantAch('first-light');
 if(S.beaten.length>=4)grantAch('river-walker');
 if(S.beaten.length>=8)grantAch('halfway');
 if(S.beaten.length>=12)grantAch('keeper');
 if(Object.keys(S.owned).length>=30)grantAch('collector');
 if(S.coins>=300)grantAch('rich');
 if(S.endlessBest>=5)grantAch('endless');
}

// ---------- synthesized audio ----------
let AC=null,musicTimer=null;
function audio(){
 if(!S.sound)return null;
 if(!AC){try{AC=new (window.AudioContext||window.webkitAudioContext)()}catch(e){return null}}
 if(AC.state==='suspended')AC.resume();
 return AC;
}
function tone(freq,dur,type,vol,when){
 const ac=audio();if(!ac)return;
 const t=ac.currentTime+(when||0),o=ac.createOscillator(),g=ac.createGain();
 o.type=type||'sine';o.frequency.value=freq;
 g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(vol||.08,t+.03);
 g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
 o.connect(g).connect(ac.destination);o.start(t);o.stop(t+dur+.05);
}
const chime=(f,d)=>tone(f,d||.3,'sine',.07);
const thump=()=>{tone(90,.22,'triangle',.16);tone(55,.3,'sine',.12)};
const sparkle=()=>{[660,880,1320].forEach((f,i)=>tone(f,.35,'sine',.05,i*.09))};
function startMusic(){
 if(musicTimer||!S.sound)return;
 const scale=[262,294,330,392,440,523,587,659];
 let step=0;
 const play=()=>{ if(!S.sound)return;
  tone(scale[[0,2,4,3,5,4,2,1][step%8]],1.6,'sine',.028);
  if(step%4===0)tone(131,3.2,'triangle',.035);
  if(step%8===6)tone(784,1.2,'sine',.018,.4);
  step++; };
 play(); musicTimer=setInterval(play,1450);
}
document.addEventListener('pointerdown',()=>{audio();startMusic()},{once:false});

// ---------- procedural card art ----------
const SUIT_HUE={ember:16,tide:196,bloom:332,gale:104,stone:38,star:258};
function artSVG(card){
 const su=SUITS[card.suit];
 let seed=2166136261;for(const ch of card.id){seed^=ch.charCodeAt(0);seed=Math.imul(seed,16777619)}
 const r=mulberry(seed>>>0);
 const tier={COMMON:0,UNCOMMON:1,RARE:2,LEGENDARY:3}[card.rarity];
 const hue=(SUIT_HUE[card.suit]+Math.round((r()-0.5)*46)+360)%360;
 const skyTop=`hsl(${hue} 58% ${15+tier*3+Math.round(r()*7)}%)`;
 const skyBot=`hsl(${(hue+24)%360} 62% ${30+tier*4+Math.round(r()*9)}%)`;
 const glow=`hsl(${(hue+44)%360} 96% 72%)`;
 // starfield: count, size and a seeded moon position differ per card
 let dots='';const nDots=9+Math.floor(r()*13)+tier*3;
 for(let i=0;i<nDots;i++)dots+=`<circle cx="${(r()*100).toFixed(1)}" cy="${(r()*56).toFixed(1)}" r="${(0.6+r()*1.9).toFixed(1)}" fill="#fff3c4" opacity="${(0.3+r()*0.65).toFixed(2)}"/>`;
 const moonX=10+r()*80,moonY=7+r()*13,moonR=3.4+r()*3.6;
 const moon=`<circle cx="${moonX.toFixed(1)}" cy="${moonY.toFixed(1)}" r="${moonR.toFixed(1)}" fill="#fff3c4" opacity=".9"/><circle cx="${(moonX+moonR*0.45).toFixed(1)}" cy="${(moonY-moonR*0.3).toFixed(1)}" r="${(moonR*0.82).toFixed(1)}" fill="${skyTop}" opacity=".55"/>`;
 // seeded backdrop pattern: rays / arcs / waves / lattice
 const pat=Math.floor(r()*4);let pattern='';
 if(pat===0){for(let i=0;i<7;i++){const a=(i/7)*Math.PI*2+r();pattern+=`<line x1="50" y1="34" x2="${(50+Math.cos(a)*52).toFixed(1)}" y2="${(34+Math.sin(a)*38).toFixed(1)}" stroke="${glow}" stroke-width="2.4" opacity=".16"/>`}}
 else if(pat===1){for(let i=1;i<=3;i++)pattern+=`<circle cx="50" cy="34" r="${i*11+Math.round(r()*4)}" fill="none" stroke="${glow}" stroke-width="1.6" opacity="${0.3-i*0.06}"/>`}
 else if(pat===2){for(let i=0;i<3;i++){const y=12+i*17+r()*5;pattern+=`<path d="M-4 ${y.toFixed(1)} Q 22 ${(y-7).toFixed(1)} 50 ${y.toFixed(1)} T 104 ${y.toFixed(1)}" fill="none" stroke="${glow}" stroke-width="1.8" opacity=".22"/>`}}
 else{for(let x=8;x<100;x+=13)for(let y=7;y<60;y+=13)pattern+=`<circle cx="${x+((y/13)%2)*6}" cy="${y}" r="1.15" fill="${glow}" opacity=".2"/>`}
 // lantern silhouette: six seeded shapes, growing with rarity
 const shape=Math.floor(r()*6),w=13+tier*2.2+r()*3,h=17+tier*2.4+r()*4;
 const body=[
  `<ellipse cx="50" cy="35" rx="${w}" ry="${h}"/>`,
  `<path d="M50 ${35-h} L${50+w} 35 L50 ${35+h} L${50-w} 35 Z"/>`,
  `<rect x="${50-w*0.82}" y="${35-h}" width="${w*1.64}" height="${h*2}" rx="${w*0.8}"/>`,
  `<path d="M${50-w*0.62} ${35-h} L${50+w*0.62} ${35-h} L${50+w} 35 L${50+w*0.62} ${35+h} L${50-w*0.62} ${35+h} L${50-w} 35 Z"/>`,
  `<path d="M50 ${35-h-3} Q ${50+w+3} ${35-h*0.25} 50 ${35+h} Q ${50-w-3} ${35-h*0.25} 50 ${35-h-3} Z"/>`,
  `<rect x="${50-w*0.9}" y="${35-h*0.88}" width="${w*1.8}" height="${h*1.76}" rx="4"/>`,
 ][shape];
 const ribs=[-0.55,0,0.55].map(f=>`<path d="M${(50+w*f).toFixed(1)} ${(35-h*0.92).toFixed(1)} Q ${(50+w*f*1.25).toFixed(1)} 35 ${(50+w*f).toFixed(1)} ${(35+h*0.92).toFixed(1)}" fill="none" stroke="rgba(90,58,34,.4)" stroke-width="1.1"/>`).join('');
 // halo rings and orbiting sparks scale with rarity tier
 let halo='';for(let i=0;i<tier;i++)halo+=`<ellipse cx="50" cy="35" rx="${w+6+i*5}" ry="${h+5+i*5}" fill="none" stroke="${glow}" stroke-width="1.5" opacity="${0.75-i*0.18}" stroke-dasharray="${i%2?'3 3':'none'}"/>`;
 let sparks='';const nSpark=tier*2+Math.floor(r()*3);
 for(let i=0;i<nSpark;i++){const a=r()*Math.PI*2,d=w+8+r()*13;
  sparks+=`<text x="${(50+Math.cos(a)*d).toFixed(1)}" y="${(35+Math.sin(a)*d*0.78).toFixed(1)}" font-size="${6+r()*5}" text-anchor="middle" fill="${glow}" opacity=".95">✦</text>`}
 // a little face for creatures, seeded eyes and mouth; spells get a big rotated glyph
 const eyeDx=4.6+r()*2.4,eyeY=31+r()*3,eyeR=1.5+r()*0.9;
 const face=card.kind==='creature'
  ?`<circle cx="${50-eyeDx}" cy="${eyeY}" r="${eyeR}" fill="#3a2a14"/><circle cx="${50+eyeDx}" cy="${eyeY}" r="${eyeR}" fill="#3a2a14"/>
    <path d="M${50-3-r()*2} ${eyeY+6} Q 50 ${eyeY+6+2.6+r()*2.4} ${50+3+r()*2} ${eyeY+6}" fill="none" stroke="#3a2a14" stroke-width="1.4" stroke-linecap="round"/>
    <text x="50" y="${Math.max(10,35-h-4)}" font-size="11" text-anchor="middle" fill="${glow}" font-weight="bold">${su.glyph}</text>`
  :`<text x="50" y="45" font-size="${24+tier*3}" text-anchor="middle" fill="#fff3c4" font-weight="bold" transform="rotate(${Math.round((r()-0.5)*24)} 50 35)">${su.glyph}</text>`;
 const hillY=52+r()*6,hillDip=3+r()*6;
 return `<svg viewBox="0 0 100 66" preserveAspectRatio="none"><defs>
  <linearGradient id="g${card.id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffc95e" stop-opacity=".55"/><stop offset="1" stop-color="#ffc95e" stop-opacity="0"/></linearGradient>
  <linearGradient id="s${card.id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${skyTop}"/><stop offset="1" stop-color="${skyBot}"/></linearGradient></defs>
  <rect width="100" height="66" fill="url(#s${card.id})"/>${pattern}${dots}${moon}
  <path d="M0 ${hillY} Q 25 ${hillY-hillDip} 50 ${hillY} T 100 ${hillY} V66 H0 Z" fill="rgba(4,20,29,.55)"/>
  <circle cx="50" cy="35" r="${24+tier*3}" fill="url(#g${card.id})"/>${halo}
  <g fill="${su.soft}" opacity=".94">${body}</g>
  <g transform="translate(50 35) scale(.58) translate(-50 -35)" fill="#fff3c4">${body}</g>
  ${ribs}<path d="M${50-w*0.72} ${35-h-2} Q50 ${35-h-9-r()*3} ${50+w*0.72} ${35-h-2}" stroke="#fff3c4" stroke-width="2" fill="none" opacity=".85"/>
  ${sparks}${face}</svg>`;
}
function cardHTML(card,opts){
 opts=opts||{};const su=SUITS[card.suit];
 const cls=['card','rar-'+card.rarity.toLowerCase(),opts.mini?'mini':'',opts.cls||''].join(' ');
 const stats=card.kind==='creature'
  ?`<span class="pow">ATK ${card.pow}</span><span class="hpv">♥ ${opts.hp!=null?opts.hp:card.hp}</span>`
  :`<span class="pow">${su.glyph} ${card.amount}</span><span class="hpv" style="font-size:11px;letter-spacing:1px">${card.kind.toUpperCase()}</span>`;
 return `<div class="${cls}" data-card="${card.id}" ${opts.attrs||''} title="${esc(card.name)} — ${esc(card.text)}">
  <div class="cost" title="Glow cost">${card.cost}</div>
  <div class="suit-band" style="background:linear-gradient(90deg,${su.color},${su.sky[1]})"><span>${su.glyph}</span>${su.name}</div>
  <div class="art">${artSVG(card)}</div>
  <div class="cname">${esc(card.name)}</div>
  <div class="ctext">${esc(card.text)}</div>
  <div class="rarity" title="${card.rarity}">${{COMMON:'★',UNCOMMON:'★★',RARE:'★★★',LEGENDARY:'★★★★'}[card.rarity]}</div>
  <div class="stats">${stats}</div>${opts.extra||''}</div>`;
}
function mascotSVG(size){
 return `<svg class="mascot" width="${size}" height="${size}" viewBox="0 0 100 100" aria-hidden="true">
  <ellipse cx="50" cy="58" rx="30" ry="34" fill="#7a4f2a"/><ellipse cx="50" cy="64" rx="20" ry="24" fill="#f3dfae"/>
  <circle cx="38" cy="42" r="11" fill="#fdf3d8"/><circle cx="62" cy="42" r="11" fill="#fdf3d8"/>
  <circle cx="38" cy="43" r="5" fill="#2a1a08"/><circle cx="62" cy="43" r="5" fill="#2a1a08"/>
  <circle cx="40" cy="41" r="1.8" fill="#fff"/><circle cx="64" cy="41" r="1.8" fill="#fff"/>
  <path d="M45 52 L55 52 L50 60 Z" fill="#ff9d3c"/>
  <path d="M22 30 L34 16 L40 30 Z" fill="#5a3a22"/><path d="M78 30 L66 16 L60 30 Z" fill="#5a3a22"/>
  <ellipse cx="86" cy="66" rx="10" ry="13" fill="#ffc95e" opacity=".95"/><ellipse cx="86" cy="66" rx="5.5" ry="8" fill="#fff3c4"/>
  <path d="M78 52 Q86 44 94 52" stroke="#f3dfae" stroke-width="2.5" fill="none"/>
  <rect x="6" y="58" width="17" height="24" rx="2.5" fill="#fdf3d8" stroke="#8a6a35" transform="rotate(-14 14 70)"/>
  <text x="14" y="74" font-size="11" text-anchor="middle" fill="#d94f2a" transform="rotate(-14 14 70)">◆</text></svg>`;
}

// ---------- chrome: lanterns, event strip, wallet, toast ----------
(function lanterns(){
 const box=$('#lanterns'),r=mulberry(42);let h='';
 for(let i=0;i<26;i++){const s=14+r()*54;
  h+=`<div class="lantern" style="left:${(r()*97).toFixed(1)}%;top:${(r()*92).toFixed(1)}%;width:${s.toFixed(0)}px;height:${s.toFixed(0)}px;opacity:${(0.25+r()*0.6).toFixed(2)};animation-delay:${(r()*6).toFixed(1)}s"></div>`}
 box.innerHTML=h;
})();
function renderChrome(){
 const today=(S.day-1)%7;
 $('#event-strip').innerHTML=EVENTS.map((e,i)=>
  `<div class="ev ${i===today?'today':''}" title="${esc(e[1])}"><b>${i===today?'Today · ':''}${e[0]}</b>${EVENT_SUIT[i]?SUITS[EVENT_SUIT[i]].glyph+' +1 power':'calm'}</div>`).join('');
 $('#wallet').textContent=`◉ ${S.coins} · ★ ${S.medals} · Day ${S.day}`;
 $('#sound-btn').textContent=S.sound?'♪ On':'♪ Off';
}
let toastTimer=null;
function toast(msg){const t=$('#toast');t.textContent=msg;t.classList.add('show');
 clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove('show'),3400)}
const SHOT_MODE=new URLSearchParams(location.search).has('shot');
function floater(x,y,text,color){
 if(SHOT_MODE)return; // staged screenshots must never carry floating-text residue
 const f=document.createElement('div');f.className='floater';f.textContent=text;
 f.style.left=x+'px';f.style.top=y+'px';f.style.color=color||'#ffe9b0';
 $('#floaters').appendChild(f);setTimeout(()=>f.remove(),1600);
}
let speedMul=1,paused=false;
const wait=async ms=>{await new Promise(r=>setTimeout(r,ms*speedMul));
 while(paused)await new Promise(r=>setTimeout(r,120))};

// ---------- screens ----------
let screen='title';
function show(html){$('#screen').innerHTML=html;renderChrome()}

function heroCards(){
 const ids=['star-6','ember-7','tide-6','bloom-7','gale-6'];
 return ids.map((id,i)=>cardHTML(cardById(id),{attrs:`style="transform:rotate(${(i-2)*5}deg) translateY(${Math.abs(i-2)*10}px)"`})).join('');
}
function titleScreen(){
 screen='title';
 const next=RIVALS[Math.min(S.unlocked,11)];
 show(`<div id="hero-table">
   <div class="hero-row" style="bottom:196px;opacity:.95">${['stone-6','gale-7','star-7'].map(id=>cardHTML(cardById(id),{mini:true})).join('')}</div>
   <div class="hero-row" style="bottom:46px">${heroCards()}</div></div>
  <div id="title-wrap"><div id="title-panel">
   <div style="display:flex;align-items:center;gap:18px;justify-content:center">${mascotSVG(92)}
    <div><h1 class="game-title">LANTERNFALL</h1>
    <div class="tagline">Keeper's Duel — light your lanterns, out-glow the river's twelve keepers.</div></div>
    ${mascotSVG(92)}</div>
   <div class="title-btns">
    <button class="btn" id="btn-continue">▶ Duel ${esc(next.name)}</button>
    <button class="btn secondary" id="btn-map">River Map</button>
    <button class="btn secondary" id="btn-endless">∞ Endless Ladder</button>
    <button class="btn secondary" id="btn-help">How to Play</button>
   </div>
   <div class="title-foot">
    <div class="depth-strip">48 cards · 6 suits · 12 rival keepers · 3 river lanes · endless ladder</div>
    <div class="keys-hint">Mouse or keys 1–7 to pick a card · ← → choose lane · Enter play · E end turn · H help &nbsp;|&nbsp; ${S.wins} wins · ${S.beaten.length}/12 keepers lit · best endless round ${S.endlessBest}</div>
   </div>
  </div></div>`);
 $('#btn-continue').onclick=()=>startMatch(Math.min(S.unlocked,11),false);
 $('#btn-map').onclick=mapScreen;
 $('#btn-endless').onclick=()=>startMatch(ri(0,11),true);
 $('#btn-help').onclick=helpScreen;
}

function mapScreen(){
 screen='map';
 const pos=[[7,72],[16,38],[25,68],[34,34],[43,64],[52,30],[61,60],[69,28],[77,56],[83,30],[89,58],[94,20]];
 const nodes=RIVALS.map((r,i)=>{
  const locked=i>S.unlocked,done=S.beaten.includes(i),next=i===S.unlocked&&!done;
  return `<div class="rival-node ${locked?'locked':''} ${done?'done':''} ${next?'next':''}" style="left:${pos[i][0]}%;top:${pos[i][1]}%">
   <div class="orb">${locked?'<span class="lock">🔒</span>':r.glyph}</div>
   <div class="rname">${esc(r.name)}</div>
   <div class="rmeta">${esc(r.title)} · ♥ ${r.hp} · reward ${r.reward}◉</div>
   ${locked?`<div class="rmeta">Beat the keeper before</div>`
     :`<button class="btn small ${done?'secondary':''}" data-duel="${i}">${done?'Rematch':'Duel'} ▶</button>`}
  </div>`}).join('');
 const ach=ACHIEVEMENTS.map(a=>`<span class="ach ${S.ach.includes(a[0])?'got':''}" title="${esc(a[2])}">${S.ach.includes(a[0])?'★':'☆'} ${a[1]}</span>`).join('');
 show(`<div class="page"><h2>🗺 The River of Twelve Lights</h2>
  <div class="sub">Each keeper you out-glow lights the next stretch of river. Losing costs nothing — your progress, deck and coins are always kept. Today's event: <b>${EVENTS[(S.day-1)%7][0]}</b> — ${EVENTS[(S.day-1)%7][1]}</div>
  <div id="map-path"><svg style="position:absolute;inset:0;width:100%;height:100%" viewBox="0 0 100 100" preserveAspectRatio="none">
   <path d="M${pos.map(p=>p.join(' ')).join(' L')}" fill="none" stroke="rgba(255,201,94,.55)" stroke-width="0.7" stroke-dasharray="2.2 1.6"/></svg>${nodes}</div>
  <div class="map-legend"><span>✦ next keeper</span><span>★ beaten (rematch for coins)</span><span>🔒 still dark</span>
   <button class="btn small secondary" id="map-endless">∞ Endless Ladder (best round ${S.endlessBest})</button>
   <button class="btn small secondary" id="map-title">← Title</button></div>
  <div class="ach-row" style="justify-content:center">${ach}</div></div>`);
 document.querySelectorAll('[data-duel]').forEach(b=>b.onclick=()=>startMatch(+b.dataset.duel,false));
 $('#map-endless').onclick=()=>startMatch(ri(0,11),true);
 $('#map-title').onclick=titleScreen;
}

let inspectId='star-6';
function detailHTML(card,extra){
 const su=SUITS[card.suit];
 return `${cardHTML(card)}<p style="margin-top:16px"><b style="color:#fff3c4">${esc(card.name)}</b>
  <span class="suit-chip" style="background:${su.color}">${su.glyph} ${su.name}</span></p>
  <p>Cost <b>${card.cost} glow</b>${card.kind==='creature'?` · ATK ${card.pow} power · ♥ ${card.hp} health`:` · ${card.kind} for ${card.amount}`}</p>
  <p>${esc(card.text)}</p>
  <p class="flavor">“A ${su.name} lantern ${su.verb}.” — Keeper's ledger, page ${1+CARDS.indexOf(card)}</p>
  <p style="margin-top:8px">Owned: <b>${S.owned[card.id]||0}</b> · In deck: <b>${S.deck.filter(id=>id===card.id).length}</b> · Market price: <b>${priceToday(card)}◉</b></p>${extra||''}`;
}
function priceToday(card){
 const r=mulberry(S.day*997+card.id.length*131+card.cost*17)();
 return Math.max(8,Math.round(card.price*(0.7+r*0.7)));
}
function bestPriceId(stock){
 let best=null,bp=1e9;
 for(const c of (stock||CARDS)){const p=priceToday(c)/c.price;if(p<bp){bp=p;best=c.id}}
 return best;
}
function collectionScreen(){
 screen='collection';
 const ownedCount=Object.keys(S.owned).length;
 const grid=CARDS.map(c=>{
  const n=S.owned[c.id]||0;
  return cardHTML(c,{mini:true,cls:n?'':'not-owned',attrs:`data-inspect="${c.id}"`,
   extra:n?`<div class="owned-count">×${n}</div>`:''});
 }).join('');
 show(`<div class="page"><h2>📖 Keeper's Collection — ${ownedCount} / 48 cards</h2>
  <div class="sub">Click any card to inspect it. Your deck holds ${S.deck.length} cards; wins let you draft new ones, and the market sells the rest. Grey cards are still unlit.</div>
  <div class="split"><div class="grow"><div class="grid-cards">${grid}</div></div>
  <div class="panel side-detail" id="detail">${detailHTML(cardById(inspectId))}</div></div></div>`);
 document.querySelectorAll('[data-inspect]').forEach(el=>el.onclick=()=>{
  inspectId=el.dataset.inspect;chime(520,.18);
  $('#detail').innerHTML=detailHTML(cardById(inspectId));
 });
}

function marketScreen(){
 screen='market';
 const savedRng=rng;rng=mulberry(S.day*331+7); // tonight's stall is fixed for the day
 const stock=shuffle([...CARDS]).slice(0,8);rng=savedRng;
 const best=bestPriceId(stock); // marker must land on a card actually on tonight's stall
 if(!stock.some(c=>c.id===inspectId))inspectId=best; // never inspect a stale, off-shelf card
 const grid=stock.map(c=>{
  const p=priceToday(c);
  return `<div style="text-align:center">${cardHTML(c,{attrs:`data-inspect="${c.id}"`})}
   <div class="price-tag">${p}◉${c.id===best?'<span class="best-price">BEST PRICE TODAY</span>':''}</div>
   <button class="btn small" data-buy="${c.id}" ${S.coins<p?'disabled':''}>Buy &amp; add to deck</button></div>`;
 }).join('');
 show(`<div class="page"><h2>🏮 Lantern Market — Day ${S.day}</h2>
  <div class="sub">Eight lanterns on tonight's stall, prices shift every day. You hold <b>${S.coins}◉</b>. Bought cards join your deck at once; the stall restocks after each duel.</div>
  <div class="split"><div class="grow"><div style="display:flex;flex-wrap:wrap;gap:20px;justify-content:center;padding-top:12px">${grid}</div></div>
  <div class="panel side-detail" id="detail">${detailHTML(cardById(inspectId))}</div></div></div>`);
 document.querySelectorAll('[data-inspect]').forEach(el=>el.onclick=()=>{
  inspectId=el.dataset.inspect;$('#detail').innerHTML=detailHTML(cardById(inspectId))});
 document.querySelectorAll('[data-buy]').forEach(b=>b.onclick=()=>{
  const c=cardById(b.dataset.buy),p=priceToday(c);
  if(S.coins<p)return;
  S.coins-=p;S.owned[c.id]=(S.owned[c.id]||0)+1;S.deck.push(c.id);save();checkAch();sparkle();
  toast(`${c.name} joins your deck for ${p}◉.`);marketScreen();
 });
}

function helpScreen(){
 screen='help';
 show(`<div class="panel" id="help-panel"><h2>🏮 How to Play Lanternfall</h2>
  <p>You are the river's keeper. Twelve rival keepers hold the twelve bends of the river — out-glow each one to light the way home. There is no harsh failure here: losing a duel keeps every coin, card and lit bend you have earned.</p>
  <ul>
   <li><b>Goal:</b> bring the rival keeper's light (♥) to zero before yours fades. Shield (🛡) soaks damage first.</li>
   <li><b>Glow:</b> the golden number on a card is its cost. You start each duel with 3 glow, gain +1 every round (max 8), and it refills on your turn.</li>
   <li><b>Lanes:</b> play creature lanterns into one of three river lanes. At the end of your turn each of your lanterns attacks: it strikes the lantern opposite it, or the rival keeper if that lane is empty. Lanterns trade damage, so a blocker protects its keeper.</li>
   <li><b>Spells</b> resolve at once: ◆/★ bolts burn the keeper, ✿ mends your light, ⬟ raises shield, ≈ draws cards, ≋ surges your board's power.</li>
   <li><b>Suit charge:</b> every card you play charges its suit (right-hand bars). A full 100% charge bursts into +2 glow next turn and resets — it carries between duels.</li>
   <li><b>Daily event:</b> the strip up top shows this week's river events; today's event gives one suit +1 power. Plan your deck around it.</li>
   <li><b>Growing stronger:</b> win to draft 1 of 3 new cards and earn coins for the Lantern Market. Beat all twelve, then climb the endless ladder where keepers grow brighter every round.</li>
   <li><b>Controls:</b> click a card, then a glowing lane. Keys <b>1–7</b> select a hand card, <b>← →</b> move the lane cursor, <b>Enter</b> plays, <b>E</b> ends the turn, <b>H</b> opens this help, <b>Esc</b> pauses a duel (it never quits one by accident).</li>
  </ul>
  <p style="text-align:center;margin-top:16px"><button class="btn" id="help-back">Back to the river</button></p></div>`);
 $('#help-back').onclick=()=>{if(B&&screen==='help'&&B.active)battleRender();else titleScreen()};
}

// ---------- battle ----------
let B=null;
function makeDeckFor(rival){
 const pool=CARDS.filter(c=>c.cost<=rival.deckCap&&(c.suit===rival.suit||c.cost<=2+Math.ceil(rival.tier/2)));
 const weighted=[];pool.forEach(c=>{weighted.push(c);if(c.suit===rival.suit)weighted.push(c,c)});
 const deck=[];for(let i=0;i<30;i++)deck.push(pick(weighted).id);
 return shuffle(deck);
}
function side(hp,deck){return{hp,maxHp:hp,shield:0,glow:3,maxGlow:3,hand:[],deck:[...deck],board:[null,null,null]}}
function draw(sideObj,n){
 for(let i=0;i<n;i++){
  if(!sideObj.deck.length)sideObj.deck=shuffle(starterDeck());
  if(sideObj.hand.length<7)sideObj.hand.push(sideObj.deck.pop());
 }
}
function startMatch(rivalIdx,endless,endlessRound){
 paused=false;
 const rival=RIVALS[rivalIdx];
 const hpBonus=endless?((endlessRound||1)-1)*4:0;
 B={active:true,rival,rivalIdx,endless:!!endless,endlessRound:endlessRound||1,round:1,
  you:side(30,shuffle([...S.deck])),foe:side(rival.hp+hpBonus,makeDeckFor(rival)),
  turn:'you',selected:-1,lane:1,log:[],over:false,rewarded:false,burstPending:false};
 if(rival.tier===0&&!endless){B.foe.glow=2;B.foe.maxGlow=2}
 draw(B.you,5);draw(B.foe,5);
 log(`<b>${esc(rival.name)}</b> ${esc(rival.title)} — “${esc(rival.bio)}”`);
 log(`Today: <b>${EVENTS[(S.day-1)%7][0]}</b>. ${EVENTS[(S.day-1)%7][1]}`);
 screen='battle';battleRender();chime(392,.4);tone(587,.5,'sine',.05,.15);
}
function log(html){if(B){B.log.unshift(html);B.log=B.log.slice(0,7)}}
function eventSuit(){return EVENT_SUIT[(S.day-1)%7]}
function creatureOf(card){
 return {card,hp:card.hp,pow:card.pow+(eventSuit()===card.suit?1:0)};
}
function chargeSuit(suit,who){
 if(who!=='you')return;
 S.charge[suit]=Math.min(100,(S.charge[suit]||0)+18);
 if(S.charge[suit]>=100){S.charge[suit]=0;B.burstPending=true;
  log(`<b>${SUITS[suit].name} charge full!</b> +2 glow next turn.`);sparkle()}
}
function damageKeeper(target,amount,label,x,y){
 let left=amount;
 if(target.shield>0){const soaked=Math.min(target.shield,left);target.shield-=soaked;left-=soaked}
 target.hp-=left;
 floater(x,y,(left>0?'-'+left:'blocked'),left>0?'#ff9d8a':'#a8e6f5');
 if(left>0)thump();
 log(`${label} deals <b>${amount}</b>${target.shield>=0&&amount>left?' (shield soaked '+(amount-left)+')':''}.`);
}
function resolveSpell(card,who){
 const me=who==='you'?B.you:B.foe, foe=who==='you'?B.foe:B.you;
 const foePos=who==='you'?[300,120]:[300,470];
 if(card.kind==='bolt')damageKeeper(foe,card.amount,esc(card.name),foePos[0],foePos[1]);
 else if(card.kind==='mend'){me.hp=Math.min(me.maxHp,me.hp+card.amount);
  floater(who==='you'?300:300,who==='you'?470:120,'+'+card.amount+' ♥','#8fe388');
  log(`${esc(card.name)} restores <b>${card.amount}</b> light.`);chime(660,.35)}
 else if(card.kind==='ward'){me.shield+=card.amount;
  floater(300,who==='you'?470:120,'+'+card.amount+' 🛡','#a8e6f5');
  log(`${esc(card.name)} raises <b>${card.amount}</b> shield.`);chime(494,.3)}
 else if(card.kind==='draw'){draw(me,card.amount);log(`${esc(card.name)} draws <b>${card.amount}</b> cards.`);chime(587,.25)}
 else if(card.kind==='surge'){me.board.forEach(c=>{if(c)c.pow+=card.amount});
  log(`${esc(card.name)}: lanterns gain <b>+${card.amount}</b> power.`);sparkle()}
}
function playFromHand(who,handIdx,lane){
 const me=who==='you'?B.you:B.foe;
 const card=cardById(me.hand[handIdx]);
 if(!card||me.glow<card.cost)return false;
 if(card.kind==='creature'&&(lane<0||lane>2||me.board[lane]))return false;
 me.glow-=card.cost;me.hand.splice(handIdx,1);
 if(card.kind==='creature'){
  me.board[lane]=creatureOf(card);
  log(`${who==='you'?'You light':'Rival lights'} <b>${esc(card.name)}</b> (ATK ${me.board[lane].pow} ♥${card.hp}) in lane ${lane+1}.`);
  chime(440+card.cost*40,.3);
 }else resolveSpell(card,who);
 chargeSuit(card.suit,who);
 return true;
}
function chargeHTML(){
 return `<div class="charge"><h3>SUIT CHARGE — carries between duels</h3>`+
  Object.keys(SUITS).map(k=>{const su=SUITS[k],v=S.charge[k]||0;
   return `<div class="charge-row"><span class="cl" style="color:${su.soft}">${su.glyph} ${su.name}</span>
   <div class="charge-bar"><div class="charge-fill" style="width:${v}%;background:${su.color}"></div></div><span>${v}%</span></div>`}).join('')+'</div>';
}
function keeperHTML(who){
 const me=who==='you'?B.you:B.foe;
 const name=who==='you'?'You, the Keeper':B.rival.name;
 const title=who==='you'?'keeper of the home bend':B.rival.title;
 const glow='✦'.repeat(Math.max(0,me.glow))+'·'.repeat(Math.max(0,me.maxGlow-me.glow));
 return `<div class="panel keeper" id="keeper-${who}">${mascotSVG(54)}
  <div class="kname">${who==='you'?'':B.rival.glyph+' '}${esc(name)}</div>
  <div class="ktitle">${esc(title)}</div>
  <div class="life"><span class="heart">♥</span> ${Math.max(0,me.hp)} / ${me.maxHp}
   ${me.shield?`<span class="shieldv">🛡 ${me.shield}</span>`:''}</div>
  <div class="glow-row" title="Glow">${glow} <span style="letter-spacing:0;font-size:12px;color:var(--ink-dim)">${me.glow}/${me.maxGlow} glow</span></div></div>`;
}
function boardHTML(who){
 const me=who==='you'?B.you:B.foe;
 return me.board.map((c,i)=>{
  if(!c){
   const targetable=who==='you'&&B.turn==='you'&&B.selected>=0&&
    cardById(B.you.hand[B.selected])&&cardById(B.you.hand[B.selected]).kind==='creature';
   return `<div class="slot ${targetable?'targetable':''}" data-lane="${i}">${targetable?'▶ light here':'lane '+(i+1)}${B.lane===i&&who==='you'?' ⌖':''}</div>`;
  }
  const shown=Object.assign({},c.card,{pow:c.pow});
  return `<div class="slot" data-lane="${i}" style="border-style:solid;border-color:transparent;background:transparent">
   ${cardHTML(shown,{hp:c.hp,attrs:`data-inspect="${c.card.id}"`,
    extra:`<div class="hp-badge ${c.hp<=2?'low':''}">♥ ${c.hp}</div>`})}</div>`;
 }).join('');
}
function battleRender(){
 if(!B)return;
 const inspectCard=B.selected>=0&&B.you.hand[B.selected]?cardById(B.you.hand[B.selected]):null;
 const hand=B.you.hand.map((id,i)=>{
  const c=cardById(id),afford=B.you.glow>=c.cost;
  return cardHTML(c,{cls:(afford&&B.turn==='you'?'playable ':'')+(afford?'':'unaffordable ')+(B.selected===i?'selected':''),
   attrs:`data-hand="${i}"`});
 }).join('');
 show(`<div id="battle">
  ${keeperHTML('foe')}${keeperHTML('you')}
  <div id="foe-hand">${B.foe.hand.map(()=>'<div class="card-back"></div>').join('')}</div>
  <div id="turn-banner">${B.over?'The duel is decided':B.turn==='you'
    ?`Round ${B.round} — your turn${B.endless?' · endless round '+B.endlessRound:''} · ${EVENTS[(S.day-1)%7][0]}`
    :`${esc(B.rival.name)} is thinking…`}</div>
  <div id="table"><div class="lane-labels"><span>WEST LANE</span><span>CENTER LANE</span><span>EAST LANE</span></div>
   <div class="board-row" id="board-foe">${boardHTML('foe')}</div>
   <div class="board-row" id="board-you">${boardHTML('you')}</div></div>
  <div class="deck-count"><div class="card-back"></div>deck ${B.you.deck.length}</div>
  <button class="btn" id="end-turn" ${B.turn!=='you'||B.over?'disabled':''}>End Turn ▶<br><span style="font-size:11px;font-weight:normal">lanterns attack</span></button>
  <div class="panel" id="battle-side"><h3>🔍 CARD INSPECTOR</h3><div id="inspect">
   ${inspectCard?cardHTML(inspectCard)+`<p style="font-size:12.5px;margin-top:8px;line-height:1.45">${esc(inspectCard.text)}<br><i style="color:var(--ink-dim)">${inspectCard.kind==='creature'?'Click a glowing lane to light it.':'Click the card again to cast it.'}</i></p>`
    :'<div id="inspect-empty">Hover or click a card in your hand to inspect it here.<br><br>Keys 1–7 select · Enter plays · E ends turn</div>'}
   </div>${chargeHTML()}</div>
  <div class="panel" id="battle-log">${B.log.map(l=>`<div>${l}</div>`).join('')}</div>
  <div id="hand">${hand||'<div style="color:var(--ink-dim);font-style:italic;padding:60px">Your hand is empty — end the turn to draw.</div>'}</div>
 </div>`);
 document.querySelectorAll('[data-hand]').forEach(el=>{
  el.onclick=()=>handClick(+el.dataset.hand);
  el.onmouseenter=()=>{if(B.turn==='you'&&B.selected<0){
   const c=cardById(B.you.hand[+el.dataset.hand]);
   const box=$('#inspect');if(box&&c)box.innerHTML=cardHTML(c)+`<p style="font-size:12.5px;margin-top:8px;line-height:1.45">${esc(c.text)}</p>`}};
 });
 document.querySelectorAll('#board-you .slot').forEach(el=>el.onclick=()=>laneClick(+el.dataset.lane));
 const et=$('#end-turn');if(et)et.onclick=endTurn;
}
function handClick(i){
 if(!B||B.turn!=='you'||B.over)return;
 const card=cardById(B.you.hand[i]);if(!card)return;
 if(B.you.glow<card.cost){toast(`Not enough glow — ${card.name} costs ${card.cost}, you have ${B.you.glow}.`);tone(196,.25,'triangle',.08);return}
 if(card.kind!=='creature'){
  if(B.selected===i){B.selected=-1;playFromHand('you',i,-1);afterPlay()}
  else{B.selected=i;chime(520,.15);battleRender()}
  return;
 }
 B.selected=B.selected===i?-1:i;chime(520,.15);battleRender();
}
function laneClick(lane){
 B.lane=lane;
 if(!B||B.turn!=='you'||B.selected<0){battleRender();return}
 const card=cardById(B.you.hand[B.selected]);
 if(card&&card.kind==='creature'){
  if(B.you.board[lane]){toast('That lane already holds a lantern. Pick an empty lane.');return}
  const idx=B.selected;B.selected=-1;
  if(playFromHand('you',idx,lane))afterPlay();
 }
}
function afterPlay(){
 save();
 if(checkEnd())return;
 battleRender();
}
function checkEnd(){
 if(B.foe.hp<=0){finishMatch(true);return true}
 if(B.you.hp<=0){finishMatch(false);return true}
 return false;
}
async function attackPhase(who){
 const me=who==='you'?B.you:B.foe, foe=who==='you'?B.foe:B.you;
 for(let lane=0;lane<3;lane++){
  const c=me.board[lane];if(!c)continue;
  await wait(300);
  const defender=foe.board[lane];
  const x=470+lane*152,y=who==='you'?250:430;
  if(defender){
   defender.hp-=c.pow;c.hp-=defender.pow;
   floater(x,y,'-'+c.pow+' ♥','#ffd97a');thump();
   log(`<b>${esc(c.card.name)}</b> strikes <b>${esc(defender.card.name)}</b> for ${c.pow}, takes ${defender.pow} back.`);
   if(defender.hp<=0){log(`<b>${esc(defender.card.name)}</b> gutters out.`);foe.board[lane]=null;sparkle()}
   if(c.hp<=0){log(`<b>${esc(c.card.name)}</b> gutters out.`);me.board[lane]=null}
  }else{
   damageKeeper(foe,c.pow,esc(c.card.name),300,who==='you'?120:470);
  }
  battleRender();
  if(checkEnd())return true;
 }
 return false;
}
async function endTurn(){
 if(!B||B.turn!=='you'||B.over)return;
 B.selected=-1;B.turn='busy';battleRender();
 if(await attackPhase('you'))return;
 B.turn='foe';battleRender();await wait(340);
 B.foe.maxGlow=Math.min(B.rival.glowCap,B.foe.maxGlow+(B.round>1?1:0));
 B.foe.glow=B.foe.maxGlow;draw(B.foe,1);battleRender();await wait(300);
 // AI plays with pauses so the player can follow
 let steps=0;
 while(steps++<6){const before=B.foe.hand.length;if(aiTurnStep())return;if(B.foe.hand.length===before)break;battleRender();await wait(300)}
 if(checkEnd())return;
 if(await attackPhase('foe'))return;
 B.round++;
 B.you.maxGlow=Math.min(8,B.you.maxGlow+1);
 B.you.glow=B.you.maxGlow+(B.burstPending?2:0);B.burstPending=false;
 draw(B.you,1);B.turn='you';
 log(`<b>Round ${B.round}</b> — glow refills to ${B.you.glow}.`);
 battleRender();chime(523,.3);
}
function aiTurnStep(){
 // one AI play per call, reusing the same judgement as aiTurn's loop body
 const foe=B.foe;
 const options=foe.hand.map((id,i)=>({c:cardById(id),i})).filter(o=>o.c.cost<=foe.glow);
 if(!options.length)return false;
 const score=o=>{const c=o.c;let s=c.cost*2;
  if(c.kind==='creature'){if(foe.board.every(b=>b))return -99;s+=c.pow*2+c.hp}
  if(c.kind==='bolt')s+=c.amount*2.2;
  if(c.kind==='mend')s+=foe.hp<foe.maxHp*0.55?c.amount*1.8:1;
  if(c.kind==='ward')s+=c.amount*1.1;
  if(c.kind==='draw')s+=foe.hand.length<=3?7:3;
  if(c.kind==='surge')s+=foe.board.filter(Boolean).length*c.amount*2.4;
  return s*(0.7+B.rival.skill*0.6)+rng()*2};
 options.sort((a,b)=>score(b)-score(a));
 const best=options[0];if(score(best)<0)return false;
 let lane=-1;
 if(best.c.kind==='creature'){
  const empty=[0,1,2].filter(i=>!foe.board[i]);if(!empty.length)return false;
  empty.sort((a,b)=>(B.you.board[b]?B.you.board[b].pow:0)-(B.you.board[a]?B.you.board[a].pow:0));
  lane=empty[0];
 }
 playFromHand('foe',best.i,lane);
 return checkEnd();
}

// ---------- result / draft ----------
function finishMatch(won){
 if(B.over)return;
 B.over=true;B.turn='busy';
 let coins=0,medal=0;
 if(!B.rewarded){
  B.rewarded=true;S.day++;
  if(won){
   S.wins++;coins=B.endless?30+B.endlessRound*12:B.rival.reward;
   if(!B.endless&&!S.beaten.includes(B.rivalIdx)){
    S.beaten.push(B.rivalIdx);medal=1;S.medals++;
    S.unlocked=Math.max(S.unlocked,Math.min(11,B.rivalIdx+1));
   }
   if(B.endless)S.endlessBest=Math.max(S.endlessBest,B.endlessRound);
   S.coins+=coins;
  }else S.losses++;
  save();checkAch();save();
 }
 battleRender();
 setTimeout(()=>resultScreen(won,coins,medal),900);
 if(won)sparkle();else tone(262,.8,'triangle',.07);
}
function resultScreen(won,coins,medal){
 screen=won?'win':'lose';B.active=false;
 const draft=won?shuffle([...CARDS]).slice(0,3):[];
 const nextIdx=Math.min(11,B.rivalIdx+1);
 show(`<div id="result-wrap"><div class="panel ${won?'win':'lose'}" id="result-panel">
  <div style="display:flex;justify-content:center">${mascotSVG(84)}</div>
  <h2>${won?'✦ VICTORY ✦':'The light dims…'}</h2>
  <p class="tagline">${won
    ?`You out-glowed <b>${esc(B.rival.name)}</b> ${esc(B.rival.title)}. This bend of the river is lit.`
    :`${esc(B.rival.name)} keeps this bend tonight. Nothing is lost — your deck, coins and lit bends remain. Rest, redraft, return.`}</p>
  <div class="reward-row">
   <span>♥ You ${Math.max(0,B.you.hp)} — Rival ${Math.max(0,B.foe.hp)}</span>
   ${won?`<span>◉ +${coins} coins</span>${medal?'<span>★ +1 keeper medal</span>':''}<span>Day ${S.day} dawns</span>`
        :`<span>Wins ${S.wins} · ${S.beaten.length}/12 keepers lit</span>`}
  </div>
  ${won?`<p style="font-size:16px">Choose <b>1 of 3</b> lanterns to add to your deck:</p>
   <div class="draft-row">${draft.map(c=>cardHTML(c,{attrs:`data-draft="${c.id}"`})).join('')}</div>`
   :`<p style="margin:12px 0">Tip: block the lane facing their strongest lantern, and save a bolt for the final glow.</p>`}
  <div style="display:flex;gap:12px;justify-content:center;flex-wrap:wrap" id="result-btns">
   ${won&&B.endless?`<button class="btn" id="r-next">∞ Endless round ${B.endlessRound+1} ▶</button>`:''}
   ${won&&!B.endless&&B.rivalIdx<11?`<button class="btn" id="r-next">Duel ${esc(RIVALS[nextIdx].name)} ▶</button>`:''}
   ${won&&!B.endless&&B.rivalIdx>=11?`<button class="btn" id="r-next">∞ Begin the endless ladder</button>`:''}
   ${!won?`<button class="btn" id="r-retry">↻ Retry this keeper</button>`:''}
   <button class="btn secondary" id="r-map">River Map</button>
   <button class="btn secondary" id="r-market">Lantern Market</button>
   <button class="btn secondary" id="r-title">Title</button>
  </div></div></div>`);
 document.querySelectorAll('[data-draft]').forEach(el=>el.onclick=()=>{
  const c=cardById(el.dataset.draft);
  S.owned[c.id]=(S.owned[c.id]||0)+1;S.deck.push(c.id);save();checkAch();save();sparkle();
  toast(`${c.name} joins your deck (${S.deck.length} cards).`);
  el.style.outline='4px solid var(--gold)';el.style.transform='translateY(-12px) scale(1.08)';
  document.querySelectorAll('[data-draft]').forEach(o=>{if(o!==el)o.style.opacity='.35';o.onclick=null});
 });
 const nx=$('#r-next');
 if(nx)nx.onclick=()=>{if(B.endless)startMatch(ri(0,11),true,B.endlessRound+1);
  else if(B.rivalIdx>=11)startMatch(ri(0,11),true,1);else startMatch(nextIdx,false)};
 const rt=$('#r-retry');if(rt)rt.onclick=()=>startMatch(B.rivalIdx,B.endless,B.endlessRound);
 $('#r-map').onclick=mapScreen;$('#r-market').onclick=marketScreen;$('#r-title').onclick=titleScreen;
}

function pauseOverlay(){
 if($('#pause-overlay')){$('#pause-overlay').remove();paused=false;return}
 paused=true;
 const ov=document.createElement('div');ov.id='pause-overlay';
 ov.innerHTML=`<div class="panel" id="pause-panel"><h2>⏸ Duel paused</h2>
  <p>Your match against <b>${esc(B.rival.name)}</b> is safe — nothing is lost by pausing.
  Abandoning ends this duel with no reward, but keeps every coin, card and lit bend.</p>
  <div style="display:flex;gap:12px;justify-content:center;flex-wrap:wrap;margin-top:16px">
   <button class="btn" id="pause-resume">▶ Resume duel</button>
   <button class="btn secondary" id="pause-help">How to Play</button>
   <button class="btn secondary" id="pause-abandon">Abandon duel</button>
  </div></div>`;
 $('#screen').appendChild(ov);
 $('#pause-resume').onclick=()=>{ov.remove();paused=false};
 $('#pause-help').onclick=()=>{paused=false;helpScreen()};
 $('#pause-abandon').onclick=()=>{paused=false;B.active=false;B.over=true;titleScreen()};
}

// ---------- global input ----------
document.querySelectorAll('[data-nav]').forEach(b=>b.onclick=()=>{
 const n=b.dataset.nav;chime(466,.15);
 if(n==='map')mapScreen();else if(n==='collection')collectionScreen();
 else if(n==='market')marketScreen();else if(n==='help')helpScreen();
});
$('#sound-btn').onclick=()=>{
 S.sound=!S.sound;save();renderChrome();
 if(S.sound){audio();startMusic();chime(660,.25)}else if(musicTimer){clearInterval(musicTimer);musicTimer=null}
 toast(S.sound?'Sound on — river music and chimes.':'Sound off.');
};
document.addEventListener('keydown',e=>{
 if(e.key==='h'||e.key==='H'){if(!$('#pause-overlay'))helpScreen();return}
 if(e.key==='Escape'){
  if(screen==='battle'&&B&&B.active&&!B.over){pauseOverlay();return} // never void a match by accident
  if(B&&B.active&&screen==='help')battleRender();else titleScreen();return}
 if(paused||screen!=='battle'||!B||B.turn!=='you'||B.over)return;
 if(e.key>='1'&&e.key<='7'){const i=+e.key-1;if(i<B.you.hand.length)handClick(i)}
 else if(e.key==='ArrowLeft'){B.lane=Math.max(0,B.lane-1);battleRender()}
 else if(e.key==='ArrowRight'){B.lane=Math.min(2,B.lane+1);battleRender()}
 else if(e.key==='Enter'){
  if(B.selected>=0){const c=cardById(B.you.hand[B.selected]);
   if(c&&c.kind==='creature')laneClick(B.lane);else handClick(B.selected)}
 }
 else if(e.key==='e'||e.key==='E')endTurn();
});

// ---------- staged scenes for screenshots (?shot=cover|battle|collection|win|lose) ----------
function stageBattle(){
 rng=mulberry(20261218);
 S.coins=264;S.day=2;S.wins=5;S.beaten=[0,1,2,3,4];S.unlocked=5;S.medals=5;
 S.charge={ember:72,tide:90,bloom:36,gale:54,stone:18,star:64};
 startMatch(5,false);
 B.you.hp=22;B.you.shield=4;B.you.glow=5;B.you.maxGlow=6;
 B.foe.hp=18;B.foe.shield=2;B.foe.glow=3;B.foe.maxGlow=6;
 B.round=5;
 B.you.hand=['star-6','ember-4','bloom-5','gale-3','tide-4'];
 B.foe.hand=['x','x','x','x'];
 B.you.board=[creatureOf(cardById('ember-2')),creatureOf(cardById('tide-4')),null];
 B.foe.board=[creatureOf(cardById('stone-2')),null,creatureOf(cardById('gale-2'))];
 B.you.board[0].hp=2;B.foe.board[0].hp=5;
 B.log=['<b>Hearth Hound</b> strikes <b>Moss Guardian</b> for 4, takes 2 back.',
  '<b>The Twins</b> of Two Moons — “They finish each other\u2019s wishes.”',
  'Today: <b>Ember Festival</b>. ◆ Ember lanterns +1 power.'];
 B.selected=0;B.lane=2;
 battleRender();
}
function init(){
 const q=new URLSearchParams(location.search);
 const shot=q.get('shot');
 renderChrome();
 if(shot==='battle'){stageBattle()}
 else if(shot==='collection'){
  rng=mulberry(7);S.coins=264;S.day=2;
  ['star-6','ember-7','tide-6','bloom-7','gale-6','stone-6','ember-5','star-4'].forEach(id=>S.owned[id]=(S.owned[id]||0)+1);
  inspectId='star-6';collectionScreen();
 }
 else if(shot==='win'||shot==='lose'){
  stageBattle();
  if(shot==='win'){B.foe.hp=0;B.you.hp=14}else{B.you.hp=0;B.foe.hp=9}
  B.over=true;B.rewarded=true;
  resultScreen(shot==='win',shot==='win'?130:0,shot==='win'?1:0);
 }
 else if(shot==='map'){S.beaten=[0,1,2,3,4];S.unlocked=5;S.coins=264;mapScreen()}
 else titleScreen();
}
// Letterbox-fit the fixed 1280x800 stage into any viewport (phones included).
function fitStage(){
 const s=Math.min(window.innerWidth/1280,window.innerHeight/800);
 $('#stage').style.transform=`translate(-50%,-50%) scale(${s})`;
}
window.addEventListener('resize',fitStage);
fitStage();
init();
// Small hook so automated playtests can drive real matches and read state.
window.__lanternfall={get B(){return B},get S(){return S},get screen(){return screen},
 startMatch,playFromHand,endTurn,cardById,CARDS,RIVALS,
 setSpeed:v=>{speedMul=v},setSeed:v=>{rng=mulberry(v)}};
