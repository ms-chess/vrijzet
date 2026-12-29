// Competitie: iedereen speelt één keer tegen iedereen. Lege plekken worden bots.
// Eén speler is de leider. Zijn toestel houdt de stand bij en stuurt die rond. Valt hij weg, dan neemt een ander het over.
import{Bus,Kamer,gok}from'./bus.js?v=1';
// Namen komen uit een vaste lijst. Er gaan alleen nummers over het net, dus niemand kan iets vervelends of zijn echte naam sturen.
const BIJV=['Snelle','Slimme','Dappere','Stille','Vrolijke','Sterke','Handige','Rustige','Wilde','Gouden','Zilveren','Blauwe','Rode','Groene','Paarse','Grote','Kleine','Koele','Slaperige','Beroemde'];
const DIER=['Uil','Vos','Panda','Tijger','Dolfijn','Egel','Otter','Leeuw','Havik','Haai','Wolf','Beer','Kat','Kikker','Pinguïn','Lama','Das','Eekhoorn','Raaf','Zebra','Draak','Octopus','Koala','Schildpad'];
export const gokNaam=()=>[Math.random()*BIJV.length|0,Math.random()*DIER.length|0],naamOk=n=>Array.isArray(n)&&n.length===2&&Number.isInteger(n[0])&&Number.isInteger(n[1])&&!!BIJV[n[0]]&&!!DIER[n[1]],naam=n=>BIJV[n[0]]+' '+DIER[n[1]];
export const TEMPO=[[3,2],[5,0],[10,0]],LOBBY='vrijzet/v1/lobby',CODE=/^[A-HJKMNP-Z2-9]{6}$/;
const KEY=/^[A-HJKMNP-Z2-9]{16}$/,ZET=/^[a-h][1-8][a-h][1-8][qrbn]?$/,heel=(x,a,b)=>Number.isInteger(x)&&x>=a&&x<=b;
// Rooster volgens de cirkelmethode: n-1 rondes, elke ronde n/2 partijen [wit, zwart].
export function rooster(n){const l=[...Array(n).keys()],R=[];for(let r=0;r<n-1;r++){const p=[];for(let i=0;i<n/2;i++){const a=l[i],b=l[n-1-i];p.push((i?i%2:r%2)?[b,a]:[a,b])}R.push(p);l.splice(1,0,l.pop())}return R}
export function stand(T){const s=T.pl.map((p,i)=>({i,p,pt:0,w:0,g:0,v:0}));T.uit.forEach((R,r)=>R.forEach((u,g)=>{if(!u)return;const[a,b]=T.sch[r][g],x=s[a],y=s[b];if(u==='='){x.pt+=.5;y.pt+=.5;x.g++;y.g++}else{const[w,v]=u==='w'?[x,y]:[y,x];w.pt++;w.w++;v.v++}}));
 s.sort((a,b)=>b.pt-a.pt||b.w-a.w);s.forEach((x,i)=>x.nr=i&&s[i-1].pt===x.pt&&s[i-1].w===x.w?s[i-1].nr:i+1);return s}
// Controleert een stand die van iemand anders komt.
export function keur(T,code){try{if(!T||T.code!==code||![4,6,8].includes(T.n)||!TEMPO[T.tc]||!heel(T.gen,0,1e4)||!heel(T.v,0,1e7)||!KEY.test(T.h)||!['wacht','bezig','klaar'].includes(T.fase)||!Array.isArray(T.pl)||T.pl.length>T.n||!T.pl.every(p=>KEY.test(p.k)&&naamOk(p.nm)&&heel(p.niv,0,7)))return null;
  const o={code,open:!!T.open,n:T.n,tc:T.tc,gen:T.gen,v:T.v,h:T.h,fase:T.fase,pl:T.pl.map(p=>({k:p.k,nm:[...p.nm],niv:p.niv,bot:!!p.bot,weg:!!p.weg})),r:0,sch:[],uit:[],srt:[],over:heel(T.over,0,600)?T.over:null};if(new Set(o.pl.map(p=>p.k)).size!==o.pl.length)return null;
  if(T.fase!=='wacht'){if(o.pl.length!==o.n||!heel(T.r,0,o.n-2))return null;o.r=T.r;o.sch=rooster(o.n);if(!Array.isArray(T.uit)||T.uit.length!==o.n-1||!T.uit.every(R=>Array.isArray(R)&&R.length===o.n/2&&R.every(u=>['','w','b','='].includes(u)))||!Array.isArray(T.srt)||T.srt.length!==o.n/2||!T.srt.every(x=>'nhx'.includes(x)&&x.length===1))return null;o.uit=T.uit.map(R=>[...R]);o.srt=[...T.srt]}
  return o}catch{return null}}
const ELO=[400,600,800,1000,1300,1600,1900,2300],WEG=75e3,LEIDER=32e3;
// cb: {teken, begin(partij), einde(uitslag), zet(bericht), bewaar(D), melding(tekst)}
export function Competitie(cb,online){
 let D=null,bus=null,K=null,hoor={},laatst=0,laatStand=0,klaarOp=0,volg=0,deadline=0,autoOp=0,lobby={},gezien=new Set(),kijkt=false,meedoen=0,aankond=0,wissel=0;
 const ik=()=>D?.T.pl.findIndex(p=>p.k===D.k)??-1,leider=()=>D&&D.T.h===D.k,mens=p=>!p.bot&&!p.weg,solo=()=>D?.solo;
 const partij=()=>{const T=D?.T,i=ik();if(!T||T.fase!=='bezig'||i<0)return null;const g=T.sch[T.r].findIndex(x=>x.includes(i)),x=T.sch[T.r][g];return{r:T.r,g,kl:x[0]===i?'w':'b',tegen:T.pl[x[0]===i?x[1]:x[0]],soort:T.srt[g],uit:T.uit[T.r][g]}};
 const start=()=>{if(!bus&&online)bus=Bus(post,()=>{if(D&&!solo())D.T.pl.some(p=>p.k===D.k)?stuur({t:'ping'}):stuur({t:'hi',nm:D.nm});if(kijkt)bus?.pub(LOBBY,JSON.stringify({t:'wie'}));cb.teken()})};
 let rij=Promise.resolve();
 function stuur(m){if(!bus||!K||!D||solo())return;const k=K,b=bus,o={...m,k:D.k,i:gok(8)};rij=rij.then(async()=>b.pub(k.t,await k.in(o))).catch(()=>{})}
 const rond=()=>{laatStand=Date.now();stuur({t:'stand',T:{...D.T,over:autoOp?Math.max(0,Math.ceil((autoOp-Date.now())/1000)):null}})};
 // Alleen de leider verandert de stand.
 function anders(){D.T.v++;cb.bewaar(D);rond();verwerk()}
 let lees=Promise.resolve();
 function post(t,x){if(t===LOBBY)return lob(x);const k=K;if(!k||t!==k.t)return;lees=lees.then(async()=>{const m=await k.uit(x);if(k!==K||!D||!m||typeof m!=='object'||!KEY.test(m.k)||m.k===D.k||typeof m.i!=='string'||gezien.has(m.i))return;gezien.add(m.i);if(gezien.size>800)gezien.delete(gezien.values().next().value);bericht(m)}).catch(()=>{})}
 function lob(x){let m;try{m=JSON.parse(x)}catch{return}if(!m)return;
  if(m.t==='wie'){if(D&&leider()&&D.T.open&&D.T.fase==='wacht'&&Date.now()-aankond>800)roep();return}
  if(m.t==='open'&&CODE.test(m.c)&&naamOk(m.nm)&&[4,6,8].includes(m.n)&&TEMPO[m.tc]&&heel(m.a,0,8)){if(m.a>=m.n||m.a<1)delete lobby[m.c];else if(lobby[m.c]||Object.keys(lobby).length<30)lobby[m.c]={c:m.c,nm:m.nm,n:m.n,tc:m.tc,a:m.a,op:Date.now()};if(kijkt)cb.teken()}}
 const roep=dicht=>{aankond=Date.now();const T=D.T;bus?.pub(LOBBY,JSON.stringify({t:'open',c:T.code,nm:D.nm,n:T.n,tc:T.tc,a:dicht?0:T.pl.length}))};
 let bericht=function(m){const T=D.T,p=T.pl.find(x=>x.k===m.k),nu=Date.now();if(p&&!p.bot)hoor[m.k]=nu;
  if(m.t==='stand'){const N=keur(m.T,T.code);if(!N||N.h!==m.k)return;if(D.wacht||N.gen>T.gen||N.gen===T.gen&&N.v>T.v&&(N.h===T.h||N.h<T.h)||N.gen===T.gen&&N.h!==T.h&&N.h<T.h){const oud=T.fase;for(const q of N.pl)if(!q.bot&&!hoor[q.k])hoor[q.k]=nu;D.T=N;hoor[m.k]=nu;autoOp=N.over!=null&&N.fase==='wacht'?nu+N.over*1000:0;
    if(N.pl.some(q=>q.k===D.k)){D.wacht=false;D.erin=true}else if(N.fase!=='wacht'||N.pl.length>=N.n){const s=D.erin?'De competitie gaat zonder jou verder, want je was te lang weg.':'Deze competitie is al begonnen of zit vol.';weg(true);return cb.melding(s)}else if(D.erin&&N.fase==='wacht')stuur({t:'hi',nm:D.nm});
    if(oud==='wacht'&&N.fase==='bezig')cb.melding('');cb.bewaar(D);verwerk()}else if(N.h===T.h){hoor[m.k]=nu;autoOp=N.over!=null&&T.fase==='wacht'?nu+N.over*1000:0}else if(leider()&&(T.gen>N.gen||T.h<N.h))rond();return}
  if(leider()){
   if(m.t==='hi'&&naamOk(m.nm)){if(p){if(p.weg){p.weg=false;return anders()}return rond()}
     if(T.fase!=='wacht'||T.pl.length>=T.n)return rond();let nm=m.nm;while(T.pl.some(q=>q.nm+''===nm+''))nm=gokNaam();T.pl.push({k:m.k,nm,niv:D.niv,bot:false,weg:false});hoor[m.k]=nu;if(T.open&&!autoOp)autoOp=nu+9e4;anders();if(T.open)roep();if(T.open&&T.pl.length===T.n)begin();return}
   if(m.t==='ping'&&p){if(p.weg){p.weg=false;return anders()}if(!heel(m.v,0,1e7)||m.v!==T.v||m.gen!==T.gen)if(nu-laatStand>1500)rond()}
   if(m.t==='weg'&&p){if(T.fase==='wacht'){T.pl=T.pl.filter(q=>q!==p);return anders()}if(T.fase==='bezig'&&!p.weg){vertrek(p);return anders()}}
   if(m.t==='uit'&&p&&T.fase==='bezig'&&m.r===T.r&&heel(m.g,0,T.n/2-1)&&['w','b','='].includes(m.u)&&!T.uit[T.r][m.g]&&T.sch[T.r][m.g].includes(T.pl.indexOf(p))){T.uit[T.r][m.g]=m.u;return anders()}}
  const q=partij();if(q&&q.soort==='n'&&m.k===q.tegen.k&&m.r===q.r&&['zet','partij','vraag','geef','rem','remja','remnee','tik'].includes(m.t)){
   if(m.t==='zet'&&!ZET.test(m.m)||m.t==='partij'&&!(Array.isArray(m.u)&&m.u.length<700&&m.u.every(z=>typeof z==='string'&&ZET.test(z))))return;if(m.kl!==undefined&&!(Array.isArray(m.kl)&&m.kl.length===2&&m.kl.every(v=>Number.isFinite(v)&&v>=0&&v<72e5)))return;if(m.n!==undefined&&!heel(m.n,0,700))return;cb.zet(m)}}
 // Een speler is weg: zijn partij is verloren en een bot speelt de rest voor hem.
 function vertrek(p){const T=D.T,i=T.pl.indexOf(p);p.weg=true;const g=T.sch[T.r].findIndex(x=>x.includes(i));if(!T.uit[T.r][g]&&T.srt[g]!=='x')T.uit[T.r][g]=T.sch[T.r][g][0]===i?'b':'w'}
 function ronde(r){const T=D.T;T.r=r;volg=0;T.srt=T.sch[r].map(([a,b])=>{const n=mens(T.pl[a])+mens(T.pl[b]);return n===2?'n':n?'h':'x'});const[m,s]=TEMPO[T.tc];deadline=Date.now()+m*12e4+s*16e4+9e4}
 function begin(){const T=D.T;if(!leider()||T.fase!=='wacht')return;if(T.open)roep(true);autoOp=0;while(T.pl.length<T.n){let nm;do nm=gokNaam();while(T.pl.some(q=>q.nm+''===nm+''));T.pl.push({k:gok(16),nm,niv:Math.max(0,Math.min(7,D.niv+(Math.random()*3|0)-1)),bot:true,weg:false})}
  for(let i=T.n-1;i>0;i--){const j=Math.random()*(i+1)|0;[T.pl[i],T.pl[j]]=[T.pl[j],T.pl[i]]}T.sch=rooster(T.n);T.uit=T.sch.map(R=>R.map(()=>''));T.fase='bezig';ronde(0);cb.melding('');anders()}
 // Kijkt na elke verandering wat dit toestel moet doen.
 function verwerk(){const T=D.T;if(T.fase==='bezig'){const p=partij();if(p){if(p.uit){if(D.mijn?.r===p.r)D.mijn=null;cb.einde(p,p.uit)}else if(D.mijn?.r===p.r)meld();else if(p.soort!=='x')cb.begin(p,T)}}
  if(T.fase==='klaar'&&!klaarOp){klaarOp=Date.now();cb.einde(null,'');if(!D.geteld){D.geteld=true;const s=stand(T).find(x=>x.p.k===D.k);cb.eind(s?.nr)}cb.bewaar(D)}cb.teken()}
 function meld(){if(!D?.mijn)return;const T=D.T,{r,g,u}=D.mijn;if(leider()){if(T.fase==='bezig'&&r===T.r&&!T.uit[r][g]){T.uit[r][g]=u;anders()}}else stuur({t:'uit',r,g,u})}
 const nieuwD=(T,o)=>{D={k:gok(16),nm:o.nm,niv:o.niv,T,wacht:false,erin:true,...o};hoor={};klaarOp=volg=autoOp=wissel=0;gezien=new Set()};
 const leeg=(code,o,k)=>({code,open:!!o.open,n:o.n,tc:o.tc,gen:0,v:0,h:k,fase:'wacht',pl:[{k,nm:o.nm,niv:o.niv,bot:false,weg:false}],r:0,sch:[],uit:[],srt:[],over:null});
 async function open(){start();const c=D.T.code,k=await Kamer(c);if(D?.T.code!==c)return;K=k;bus?.sub(k.t);laatst=0}
 function weg(stil){if(!D)return;if(!stil&&!solo()){const T=D.T;if(leider()&&T.fase!=='klaar'){if(T.open&&T.fase==='wacht')roep(true);const o=T.pl.find(p=>mens(p)&&p.k!==D.k&&Date.now()-(hoor[p.k]||0)<3e4);if(o){const i=T.pl.find(p=>p.k===D.k);if(T.fase==='wacht')T.pl=T.pl.filter(p=>p!==i);else vertrek(i);T.v++;stuur({t:'over',naar:o.k});stuur({t:'stand',T})}}stuur({t:'weg'})}
  const B=bus,r=rij;D=null;K=null;hoor={};bus=null;if(B)r.then(()=>setTimeout(B.weg,700));cb.bewaar(null);cb.teken();if(kijkt)start(),bus?.sub(LOBBY)}
 const tik=setInterval(()=>{const nu=Date.now();for(const c in lobby)if(nu-lobby[c].op>13e3){delete lobby[c];if(kijkt)cb.teken()}if(!D)return;const T=D.T;
  if(D.wacht){if(nu-laatst>2500){laatst=nu;stuur({t:'hi',nm:D.nm})}if(nu-meedoen>15e3&&bus?.op()){weg(true);cb.melding('Ik kan deze competitie niet vinden. Klopt de code, en heeft de maker de pagina open?')}return}
  if(T.fase==='klaar'){if(leider()&&nu-laatStand>5000&&nu-klaarOp<9e4)rond();if(bus&&nu-klaarOp>12e4&&!kijkt){bus.weg();bus=null}return}
  if(leider()){
   if(!solo()){if(nu-laatStand>6000)rond();if(bus?.op()&&nu-laatst>2000){laatst=nu;let v=false;for(const p of[...T.pl]){if(p.k===D.k||p.bot||p.weg)continue;hoor[p.k]??=nu;const s=nu-hoor[p.k];if(T.fase==='wacht'&&s>25e3){T.pl=T.pl.filter(q=>q!==p);v=true}else if(T.fase==='bezig'&&s>WEG){vertrek(p);v=true}}if(v)return anders()}
    if(T.fase==='wacht'&&T.open){if(T.pl.length<2)autoOp=0;if(nu-aankond>4000)roep();if(autoOp&&nu>autoOp)return begin();cb.klok()}}
   if(T.fase==='bezig'){const U=T.uit[T.r];if(U.every(Boolean)){if(!volg)volg=nu+7000;if(nu<volg)return cb.klok();if(T.r===T.n-2)T.fase='klaar';else ronde(T.r+1);return anders()}
    // Partijen tussen twee bots worden geloot op hun niveau.
    const mensKlaar=U.every((u,g)=>u||T.srt[g]==='x');let v=false;U.forEach((u,g)=>{if(u||T.srt[g]!=='x'||!mensKlaar&&Math.random()>.03)return;const[a,b]=T.sch[T.r][g].map(i=>ELO[T.pl[i].niv]),e=1/(1+10**((b-a)/400));U[g]=Math.random()<.12?'=':Math.random()<e?'w':'b';v=true});
    if(!solo()&&nu>deadline)U.forEach((u,g)=>{if(!u){const[a,b]=T.sch[T.r][g].map(i=>mens(T.pl[i]));U[g]=T.srt[g]==='h'?a?'b':'w':'=';v=true}});if(v)anders()}}
  else{if(nu-laatst>6000){laatst=nu;stuur({t:'ping',v:T.v,gen:T.gen});meld()}
   if(bus?.op()){wissel||=nu;if(nu-(hoor[T.h]||0)>LEIDER&&nu-wissel>LEIDER){const k=T.pl.find(p=>mens(p)&&p.k!==T.h&&(p.k===D.k||nu-(hoor[p.k]||0)<2e4));if(k?.k===D.k)overname()}}else wissel=0;if(T.fase==='wacht')cb.klok()}},500);
 function overname(){const T=D.T;T.gen++;T.h=D.k;volg=0;const[m,s]=TEMPO[T.tc];deadline=Date.now()+m*12e4+s*16e4+9e4;for(const p of T.pl)if(p.k!==D.k&&!p.bot)hoor[p.k]??=Date.now();if(D.mijn)meld();if(leider())anders()}
 const oudB=bericht;bericht=m=>{if(m.t==='over'&&D&&m.k===D.T.h){D.over=m.naar===D.k;return}oudB(m);if(D?.over&&!leider()&&D.T.fase!=='klaar'){D.over=false;overname()}};
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)bus?.wek()});addEventListener('online',()=>bus?.wek());
 return{get D(){return D},ik,leider,partij,begin,weg,stuur,get over(){return autoOp?Math.max(0,Math.ceil((autoOp-Date.now())/1000)):null},get op(){return bus?bus.op():0},
  lobby:()=>Object.values(lobby).filter(x=>x.c!==D?.T.code),
  kijk(aan){if(!online||kijkt===aan)return;kijkt=aan;if(aan){start();bus.sub(LOBBY);bus.pub(LOBBY,JSON.stringify({t:'wie'}))}else if((!D||D.solo)&&bus){bus.weg();bus=null;lobby={}}},
  maak(o){const k=gok(16),c=gok(6);nieuwD(leeg(c,o,k),{...o,k,solo:!!o.solo});cb.bewaar(D);if(o.solo)return begin();open().then(()=>{if(o.open){bus?.sub(LOBBY);roep()}});cb.teken()},
  mee(code,o){const k=gok(16),T=leeg(code,{...o,n:4,tc:0},k);T.pl=[];T.h=k;nieuwD(T,{...o,k,wacht:true,erin:false,solo:false});meedoen=Date.now();open();cb.teken()},
  maakOpen(){if(!leider()||D.T.fase!=='wacht')return;D.T.open=true;bus?.sub(LOBBY);if(D.T.pl.length>1)autoOp=Date.now()+9e4;anders();roep()},
  uitslag(r,g,u){if(!D)return;D.mijn={r,g,u};cb.bewaar(D);meld()},
  herstel(d){if(!d||!KEY.test(d.k)||!naamOk(d.nm)||d.wacht)return;const T=keur(d.T,d.T?.code);if(!T)return;D={...d,T,over:false};hoor={};for(const p of T.pl)hoor[p.k]=Date.now();if(T.fase==='klaar'){klaarOp=Date.now()-2e5;return}const[m,s]=TEMPO[T.tc];deadline=Date.now()+m*12e4+s*16e4+9e4;if(!D.solo){if(!online){D=null;return cb.bewaar(null)}open()}verwerk()}}}
