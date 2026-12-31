// Edits bij goede zetten. Bij mat en briljante zetten een 3D-film (cinema.js), bij schaak en geweldige zetten een korte versie op het bord.
import{stuk}from'./bord.js?v=6';import{speel,tik,kras,TR}from'./muziek.js?v=2';
export{TR};
let ac,lim,eigen=null,nu=null,mod=null;
const Ac=()=>{if(!ac){ac=new AudioContext();lim=ac.createGain();lim.gain.value=.6;lim.connect(ac.destination)}if(ac.state==='suspended')ac.resume();return ac};
// Laadt de 3D-code alvast, zodat de eerste film meteen begint.
export const laad=()=>mod??=import('./cinema.js?v=2').catch(e=>{mod=null;throw e});
export const filmBezig=()=>!!nu?.film;
/* ---- De beat speelt door tot de ander iets heel goeds doet ---- */
let beat=null,knop=null;
export const beatSpeelt=()=>!!beat;
export function stopBeat(met){if(!beat)return;const b=beat;beat=null;b.mz.weg();if(met&&ac)kras(ac,lim);if(knop)knop.hidden=true;if(met){if(los?.op)klaar('net');if(eigen?.op)klaar('eigen')}}
function start(T,d,eind,t0,x,door){if(!door){stopBeat();return geluid(T,d,eind,t0,x)}stopBeat();const mz=geluid(T,d,eind,t0,{...x,door:true});beat={mz,T};if(!knop){knop=document.createElement('button');knop.type='button';knop.className='beatk';knop.onclick=()=>stopBeat();document.body.append(knop)}knop.hidden=false;knop.textContent=`♫ ${T.naam.slice(0,24)}: stop`;return{weg(){if(beat?.mz===mz)mz.zacht()}}}
// Luisteren zonder film.
export function luister(t){Ac();if(beat)return stopBeat();const T=kiesT(t);start(T,0,9,ac.currentTime+.05,{},true)}
/* ---- Eigen nummer: blijft op dit toestel ---- */
const DB=()=>new Promise((f,r)=>{const q=indexedDB.open('vrijzet-phonk',1);q.onupgradeneeded=()=>q.result.createObjectStore('n');q.onsuccess=()=>f(q.result);q.onerror=()=>r(q.error)});
const db=async(m,...a)=>{const d=await DB();return new Promise((f,r)=>{const q=d.transaction('n','readwrite').objectStore('n')[m](...a);q.onsuccess=()=>f(q.result);q.onerror=()=>r(q.error)})};
// Zoekt de drop: het punt waar het geluid het meest harder wordt.
export function zoekDrop(d,hz){const n=Math.round(hz/10),e=[];for(let i=0;i+n<=d.length;i+=n){let s=0;for(let j=i;j<i+n;j+=8)s+=d[j]*d[j];e.push(Math.sqrt(s/n*8))}if(e.length<50)return 0;const c=[0];e.forEach((v,i)=>c.push(c[i]+v));const gem=(a,z)=>(c[z]-c[a])/(z-a);let b=0,bs=-9;for(let i=10;i<e.length-30;i++){const s=gem(i,i+30)-.8*gem(Math.max(0,i-15),i);if(s>bs){bs=s;b=i}}for(let i=Math.max(1,b-6),m=0,k=b;i<b+7&&i<e.length;i++){if(e[i]-e[i-1]>m){m=e[i]-e[i-1];k=i}if(i===b+6)b=k}return b/10}
// Meerdere eigen mp3's. Alleen het nummer dat aan de beurt is, staat uitgepakt in het geheugen.
export const mp3s=async()=>{try{const k=await db('getAllKeys'),l=[];for(const x of k)l.push({k:x,naam:(await db('get',x)).naam});return l}catch{return[]}};
export async function mp3Erbij(b){Ac();const buf=await ac.decodeAudioData(await b.arrayBuffer()),drop=zoekDrop(buf.getChannelData(0),buf.sampleRate),k='m'+Date.now()+Math.random();await db('put',{b,naam:b.name.replace(/\.[^.]+$/,''),drop},k);eigen={k,buf,drop,naam:b.name.replace(/\.[^.]+$/,'')};return eigen}
export async function mp3Weg(k){await db('delete',k);if(eigen?.k===k)eigen=null}
// Pakt een nummer uit: een bepaald nummer, of een willekeurig ander nummer dan het vorige.
export async function mp3Klaar(k){try{let l=await db('getAllKeys');if(!l.length)return null;if(!k){if(l.length>1)l=l.filter(x=>x!==eigen?.k);k=l[Math.random()*l.length|0]}if(eigen?.k===k)return eigen;const x=await db('get',k);Ac();const buf=await ac.decodeAudioData(await x.b.arrayBuffer());return eigen={k,buf,drop:x.drop??zoekDrop(buf.getChannelData(0),buf.sampleRate),naam:x.naam}}catch{return null}}
/* ---- Meegeleverde phonks (zie phonk/BRONNEN.md) ---- */
export const NET=[
{f:'automotivo',naam:'Automotivo Earrape Drop',door:'Tweenslop Maker',bpm:138,drop:3.478,eind:17.391,kleur:'#21e6c1'},
{f:'stutter',naam:'HUSS Stutter Chaos',door:'Tweenslop Maker',bpm:142,drop:3.38,eind:16.901,kleur:'#ff2e63'},
{f:'industrial2',naam:'Industrial 808 Phonk 002',door:'Fox72z',bpm:140,drop:5,eind:32.429,kleur:'#ff8a00'},
{f:'industrial3',naam:'Industrial 808 Phonk 003',door:'Fox72z',bpm:133,drop:5,eind:33.872,kleur:'#b14bff'},
{f:'industrial4',naam:'Industrial 808 Phonk 004',door:'Fox72z',bpm:140,drop:5,eind:32.429,kleur:'#ff2e63'},
{f:'industrial6',naam:'Industrial 808 Phonk 006',door:'Fox72z',bpm:135,drop:5,eind:33.444,kleur:'#21e6c1'},
{f:'industrial7',naam:'Industrial 808 Phonk 007',door:'Fox72z',bpm:140,drop:5,eind:32.429,kleur:'#ff8a00'},
{f:'wave1',naam:'Phonk Wave 001',door:'Fox72z',bpm:120,drop:5,eind:37,kleur:'#b14bff'},
{f:'wave3',naam:'Phonk Wave 003',door:'Fox72z',bpm:120,drop:5,eind:37,kleur:'#ff2e63'},
{f:'wave5',naam:'Phonk Wave 005',door:'Fox72z',bpm:133,drop:5,eind:33.872,kleur:'#21e6c1'}];
// Keuzes: 'net' (door elkaar), 'eigen' (eigen mp3's door elkaar), 'n:<bestand>', 'm:<eigen mp3>'. Vaste keuzes blijven uitgepakt zolang je ze gebruikt.
let los=null;const vast=new Map(),bezig={};
const bron=t=>t==='net'?los:t==='eigen'?eigen:vast.get(t);
const pakUit=async x=>{const r=await fetch(`phonk/${x.f}.mp3`);if(!r.ok)throw 0;Ac();return{...x,buf:await ac.decodeAudioData(await r.arrayBuffer())}};
// Van een eigen mp3 bewaren we het stuk rond de drop, anders kost het te veel geheugen.
async function stukje(k){const x=await db('get',k);if(!x)return null;Ac();const b=await ac.decodeAudioData(await x.b.arrayBuffer()),hz=b.sampleRate,dr=x.drop??zoekDrop(b.getChannelData(0),hz),i=Math.max(0,Math.floor((dr-5)*hz)),n=Math.min(b.length-i,65*hz),buf=ac.createBuffer(b.numberOfChannels,n,hz);for(let c=0;c<b.numberOfChannels;c++)buf.copyToChannel(b.getChannelData(c).subarray(i,i+n),c);return{naam:x.naam,drop:dr-i/hz,buf}}
export function klaar(t){const b=bron(t);if(b&&(vast.has(t)||!b.op))return Promise.resolve(b);if(!/^(net|eigen)$|^[nm]:/.test(t))return Promise.resolve(null);return bezig[t]??=(async()=>{try{if(t==='eigen')return await mp3Klaar();if(t==='net'){const l=NET.filter(x=>x.f!==los?.f);return los=await pakUit(l[Math.random()*l.length|0])}const x=t[0]==='m'?await stukje(t.slice(2)):await pakUit(NET.find(x=>'n:'+x.f===t));if(x)vast.set(t,x);return x}catch{return null}finally{delete bezig[t]}})()}
// Laadt alles wat je hebt gekozen en ruimt de rest op.
export function klaarAlles(l){for(const k of vast.keys())if(!l.includes(k))vast.delete(k);new Set(l).forEach(klaar)}
function geluid(T,d,eind,t0,x){if(T.eigen){const s=ac.createBufferSource(),g=ac.createGain(),b=T.eigen;b.op=true;s.buffer=b.buf;s.connect(g).connect(lim);g.gain.setValueAtTime(.9,t0);if(x.door){s.loop=true;s.loopStart=b.drop;s.loopEnd=b.eind||b.buf.duration;s.start(t0+Math.max(0,d-b.drop),Math.max(0,b.drop-d))}else{g.gain.setValueAtTime(.9,t0+eind-.5);g.gain.linearRampToValueAtTime(.0001,t0+eind);s.start(t0+Math.max(0,d-b.drop),Math.max(0,b.drop-d),eind+.1)}return{zacht(v=.5){g.gain.setTargetAtTime(.9*v,ac.currentTime,.25)},weg(){g.gain.cancelScheduledValues(0);g.gain.setTargetAtTime(0,ac.currentTime,.04);try{s.stop(ac.currentTime+.3)}catch{}}}}return speel(ac,lim,T,t0,d,eind,x)}
const kiesT=(t,reserve)=>{const b=bron(t)||(!TR[t]&&bron(reserve));return b?{...TR[0],bpm:b.bpm||TR[0].bpm,kleur:b.kleur||TR[0].kleur,naam:b.naam,eigen:b,src:t}:{...(TR[t]||TR[reserve]||TR[Math.random()*TR.length|0]),src:t}};
/* ---- Beeld ---- */
const css=document.createElement('style');css.textContent=`@import url("https://fonts.googleapis.com/css2?family=Anton&display=swap");
#bord>.ed{position:absolute;inset:0;width:100%;height:100%;z-index:7;pointer-events:none;overflow:hidden}.ed *{pointer-events:none}
.ed .lg{position:absolute;inset:0}.ed .st{position:absolute;left:0;top:0;width:12.5%;height:12.5%;z-index:4}.ed .st svg{width:100%;height:100%;display:block}
.ed .gl svg{filter:drop-shadow(-2px 0 0 #ff1744) drop-shadow(2px 0 0 #00e5ff) drop-shadow(0 0 10px var(--ek))}.ed .vig{background:radial-gradient(circle at var(--px) var(--py),#0000 0 14%,#000000c4 46%)}
.ed .rg{position:absolute;width:12.5%;height:12.5%;border:4px solid var(--ek);border-radius:50%;box-shadow:0 0 18px var(--ek)}
.ed .tx,.film b{position:absolute;left:0;right:0;text-align:center;z-index:10;color:#fff;font:400 calc(var(--eb)*.15)/1 Anton,Impact,sans-serif;text-transform:uppercase;text-shadow:-3px 0 0 #ff1744,3px 0 0 #00e5ff,0 0 22px var(--ek)}
.film{position:fixed;inset:0;z-index:99;background:#000;display:grid;place-items:center;cursor:pointer;touch-action:none}.film div{position:relative;overflow:hidden}.film canvas{display:block;width:100%;height:100%}.film b{opacity:0;top:39%;font-size:calc(var(--eb)*.135)}.film b+b{top:62%;font-size:calc(var(--eb)*.092)}.beatk{position:fixed;left:12px;bottom:14px;z-index:60;background:#1b0c18;color:#fff;border:2px solid #ff2e63;box-shadow:0 4px 18px #0006}@media(max-width:680px){.beatk{bottom:74px}}.film button{position:absolute;left:max(12px,env(safe-area-inset-left));bottom:max(12px,env(safe-area-inset-bottom));background:#fff2;color:#fff}`;document.head.append(css);
const NM={p:'De pion',n:'Het paard',b:'De loper',r:'The rooooook',q:'De dame',k:'De koning'},ZWAAR={p:'de pion',n:'het paard',b:'de loper',r:'de toren',q:'de dame'},RANG={mini:1,gew:2,schaak:2,slaan:3,bril:3,mat:4};
export const stopEdit=()=>{if(!nu)return;const x=nu;nu=null;clearTimeout(x.t);x.mz?.weg();x.el?.remove();x.op?.()};
const schud=(e,k)=>e?.animate([0,1,-1,.7,-.6,.3,0].map((v,i)=>({translate:`${v*k}px ${(i%2?-1:1)*v*k*.6}px`})),{duration:380});
// o: {fen: stand na de zet, van, naar, p: stuk, k: kleur, sl: geslagen stuk, slOp, soort, kort, geluid, track}
let laatste='';
// Koos je voor dit moment een eigen phonk, dan wisselt de muziek.
const anders=(o,T)=>o.vast&&o.geluid&&T&&T.src!==o.track;
export function edit(bord,o){const rg=RANG[o.soort];
 // Blijkt een zet waarbij je sloeg ook briljant, dan verandert alleen de tekst in de film.
 if(o.soort==='bril'&&laatste===o.fen){if(nu?.film&&nu.b2)nu.b2.textContent='Briljant!!';if(anders(o,beat?.T||nu?.T)&&(beat||nu?.mz)){nu?.mz?.weg();const z=start(kiesT(o.track,o.reserve),0,3,ac.currentTime+.02,{},o.door);if(nu)nu.mz=z}return}
 if(nu&&nu.rang>=rg)return;stopEdit();const stil=!o.toch&&matchMedia('(prefers-reduced-motion:reduce)').matches,T=beat&&!anders(o,beat.T)?beat.T:kiesT(o.track,o.reserve);if(rg>=3&&!o.kort&&!stil){laatste=o.fen;return film(o,T,()=>klein(bord,{...o,kort:true},T,stil))}klein(bord,o,T,stil)}
// Zet de videokaart alvast klaar met een film die je niet ziet.
let warmp=null;export const warm=o=>warmp??=(async()=>{try{const{Film}=await laad(),mob=matchMedia('(pointer:coarse)').matches,F=Film(document.createElement('canvas'),320,180,{fen:'4k3/8/8/8/8/8/8/R3K3',van:'a1',naar:'a7',p:'r',k:'w',sl:'p',soort:'slaan',bpm:130,kleur:'#21e6c1'},!mob);for(const t of[F.drop-.2,F.drop+.1]){F.render(t);await new Promise(f=>setTimeout(f,30))}F.weg()}catch{}})();
function klein(bord,o,T,stil){const el=bord?.el;if(!el||!el.clientWidth)return o.fout?.(stil);const rg=RANG[o.soort],x0=o.naar.charCodeAt(0)-97,y0=8-o.naar[1],[z,w]=bord.om?[7-x0,7-y0]:[x0,y0],kort=rg>1,duur=kort?1500:480,d=document.createElement('div');d.className='ed';d.setAttribute('aria-hidden','true');d.style.cssText=`--ek:${T.kleur};--px:${z*12.5+6.25}%;--py:${w*12.5+6.25}%;--eb:${el.clientWidth}px`;
 d.innerHTML=(kort?'<div class="lg vig"></div>':'')+`<div class="rg" style="left:${z*12.5}%;top:${w*12.5}%"></div><div class="st${kort?' gl':''}">${stuk(o.p,o.k)}</div>${kort?`<div class="tx" style="${w<4?'bottom':'top'}:14%">${{slaan:'Geslagen!',schaak:'Schaak!',mat:'Schaakmat',bril:'Briljant!!',gew:'Geweldig!'}[o.soort]}</div>`:''}`;el.append(d);const X=nu={el:d,rang:rg},q=s=>d.querySelector(s),an=(e,k,t)=>e.animate(k,{fill:'both',easing:'ease-out',duration:t});
 if(o.geluid){Ac();if(kort){if(!beat||beat.T!==T&&(o.door||o.soort==='mat'))X.mz=start(T,0,1.5,ac.currentTime+.02,{},o.door)}else tik(ac,lim,700)}
 an(q('.rg'),[{transform:'scale(.6)',opacity:1},{transform:`scale(${kort?5:2.4})`,opacity:0}],kort?700:480);const b=`translate(${z*100}%,${w*100}%)`;an(q('.st'),stil?[{transform:b},{transform:b}]:[{transform:b+' scale(1)'},{transform:b+` scale(${kort?1.9:1.3})`,offset:.22},{transform:b+` scale(${kort?1.6:1.1})`,offset:.7},{transform:b+' scale(1)'}],duur);
 if(kort){an(q('.vig'),[{opacity:0},{opacity:.85,offset:.12},{opacity:.8,offset:.75},{opacity:0}],duur);an(q('.tx'),[{opacity:0,transform:stil?'none':'scale(2.2) skewX(-7deg)'},{opacity:1,transform:'skewX(-7deg)',offset:.15},{opacity:1,transform:'scale(1.05) skewX(-7deg)',offset:.8},{opacity:0,transform:'scale(1.1) skewX(-7deg)'}],duur);if(!stil)schud(q('.st').firstChild,3)}
 X.t=setTimeout(()=>nu===X&&stopEdit(),duur+30)}
async function film(o,T,terug){const X=nu={film:true,rang:RANG[o.soort],T};let F=null;try{const{Film,doek}=await laad();if(warmp)await warmp;if(nu!==X)return;const d=document.createElement('div');d.className='film';d.setAttribute('role','dialog');d.setAttribute('aria-label',NM[o.p]+(o.soort==='mat'?', schaakmat':o.soort==='slaan'?' slaat':', briljante zet'));d.style.setProperty('--ek',T.kleur);d.innerHTML=`<div><canvas></canvas><b>${NM[o.p]}</b><b>${o.soort==='mat'?'Schaakmat':o.soort==='slaan'?'slaat '+ZWAAR[o.sl]:'Briljant!!'}</b></div><button type="button">Overslaan</button>`;d.style.visibility='hidden';if(doek())d.querySelector('canvas').replaceWith(doek());document.body.append(d);X.el=d;
  const D=d.firstChild,[b1,b2]=D.querySelectorAll('b');X.b2=b2;const mob=matchMedia('(pointer:coarse)').matches,vol=()=>{const W=innerWidth,H=innerHeight,as=Math.max(1,Math.min(1.78,W/H)),w=Math.min(W,H*as);D.style.width=w+'px';D.style.height=w/as+'px';d.style.setProperty('--eb',w+'px');return[w,w/as]};let[w,h]=vol(),sc=Math.min(1,(mob?860:1280)/w)*Math.min(mob?1.6:1,devicePixelRatio||1),pas=()=>[Math.round(w*sc),Math.round(h*sc)];
  F=Film(D.firstChild,...pas(),{...o,bpm:T.bpm,kleur:T.kleur},!mob);const dicht=e=>{e.preventDefault();e.stopPropagation();if(nu===X)stopEdit()},mt=()=>{[w,h]=vol();F.maat(...pas())},tk=e=>{if(/^(Escape|Enter| )$/.test(e.key))dicht(e)};let af=false;X.op=()=>{af=true;removeEventListener('resize',mt);removeEventListener('keydown',tk,true);F.weg()};d.addEventListener('pointerdown',e=>e.preventDefault());d.addEventListener('click',dicht);addEventListener('resize',mt);addEventListener('keydown',tk,true);
  // Alles één keer tekenen vóór het begin, anders hapert de drop.
  const bg=F.begin;for(const t of[bg+.3,F.drop+.1]){F.render(t);await new Promise(f=>setTimeout(f,0));if(nu!==X)return}
  const b=F.beat,mat=o.soort==='mat';let nul=0;if(o.geluid){Ac();nul=ac.currentTime+.06;X.mz=start(T,F.drop-bg,F.eind-bg,nul,{glas:!!o.sl,cuts:[2,3,4,5].map(n=>F.drop-bg+n*b),...(mat?{val:F.drop+b*6,klap:F.drop+b*8.8}:{})},o.door&&!mat)}const p0=performance.now()+60,klok=()=>o.geluid&&ac.state==='running'?ac.currentTime-nul:(performance.now()-p0)/1000;d.style.visibility='';
  let n=0,som=0,vr=0;const slam=(e,v,du,u)=>{const aan=v>=0&&v<du;e.style.opacity=aan?1:0;if(aan){const k=Math.max(0,1-v*9)*10+Math.exp(-(u/b%1)*6)*4;e.style.transform=`scale(${1+1.6*Math.exp(-v*16)+v*.05}) skewX(-7deg)`;e.style.textShadow=`${-k-2}px 0 #ff1744,${k+2}px 0 #00e5ff,0 0 24px var(--ek)`}};
  const lus=nw=>{if(af||nu!==X)return;const t=bg+Math.max(0,klok());if(t>=F.eind)return stopEdit();F.render(t);const u=t-F.drop;if(o.soort==='slaan'){slam(b1,u-b,b*3.3,u);slam(b2,u-b*2,b*2.3,u)}else{slam(b1,u-b*2,b*2,u);slam(b2,u-b*(mat?9:5),b*2.6,u)}if(vr){som+=nw-vr;if(++n===14){if(som/n>40&&sc*w>330){sc*=.62;F.maat(...pas())}n=som=0}}vr=nw;requestAnimationFrame(lus)};requestAnimationFrame(lus)}
 catch(e){console.warn('Film lukt niet op dit toestel',e);const was=nu===X;if(was)stopEdit();if(was)terug()}}
