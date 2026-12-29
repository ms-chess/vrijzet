// Maakt steeds nieuwe oefeningen voor Leren. Elke oefening wordt eerst doorgerekend, zodat hij altijd kan.
import{Chess}from'./chess.js';import{loop}from'./lessen.js';
const R=n=>Math.random()*n|0,kies=l=>l[R(l.length)],vk=(x,y)=>'abcdefgh'[x]+(y+1);
// Kortste oplossing: het kleinste aantal zetten om alle sterren te pakken. -1 als het niet kan.
export function kortst(p,st,ster,muur=[]){const vol=(1<<ster.length)-1,gezien=new Set([st+0]);let rij=[[st,0]];
 for(let n=1;rij.length&&n<40;n++){const v=[];for(const[s,m]of rij)for(const t of loop(p,s,ster.filter((_,i)=>!(m>>i&1)),muur)){const i=ster.indexOf(t),k=i<0?m:m|1<<i;if(k===vol)return n;if(gezien.has(t+k))continue;gezien.add(t+k);v.push([t,k])}rij=v}return-1}
// niv 1 is makkelijk. Hoe hoger, hoe meer sterren en hoe meer pionnen in de weg.
export function oefening(p,niv){const d=Math.min(10,niv);let best=null;
 for(let q=0;q<400;q++){const nm=p==='p'?R(1+Math.min(7,d)):d<2?0:R(Math.min(p==='k'?9:12,2+d)),bezet=new Set(),vrij=(y0=0)=>{let s;do s=vk(R(8),y0+R(8-y0));while(bezet.has(s));bezet.add(s);return s};
  const st=p==='p'?vk(R(8),1):vrij();bezet.add(st);const muur=[],ster=[];
  if(p==='p'){// Loop een echt pad omhoog en leg een ster op elke slag.
   let x=st.charCodeAt(0)-97;const pad=[];for(let y=2;y<8;y++){const s=Math.random()<Math.min(.8,.4+d*.05)?kies([-1,1]):0;if(s&&x+s>=0&&x+s<8){x+=s;ster.push(vk(x,y))}pad.push(vk(x,y))}if(ster.length<2||ster.length>1+Math.ceil(d/2)+1)continue;pad.concat(ster).forEach(s=>bezet.add(s));for(let i=0;i<nm;i++)muur.push(vrij(2))}
  else{const ns=Math.min(6,2+(d>>1)+R(2));for(let i=0;i<nm;i++)muur.push(vrij());for(let i=0;i<ns;i++)ster.push(vrij())}
  const n=kortst(p,st,ster,muur);if(n<0||p==='b'&&n>14)continue;
  // Neem de lastigste van een paar pogingen, zodat hoge niveaus ook echt moeilijker zijn.
  const o={st,ster,muur,n};if(!best||n>best.n)best=o;if(best&&q>=d*3)return best}
 return best||{st:'e2',ster:['d3','e4'],muur:[],n:2}}
/* ---- Koning en pion tegen koning, helemaal uitgerekend ---- */
let KP=null;const kd=(a,b)=>Math.max(Math.abs((a&7)-(b&7)),Math.abs((a>>3)-(b>>3)));
const BUUR=Array.from({length:64},(_,s)=>Array.from({length:64},(_,t)=>t).filter(t=>t!==s&&kd(s,t)===1));
const raaktP=(p,t)=>t>>3===(p>>3)+1&&Math.abs((t&7)-(p&7))===1;
// Geeft true als wit wint met perfect spel. w: witte koning, p: pion, z: zwarte koning, aan: wie er aan zet is.
export function kpk(w,p,z,aan){if(!KP){const W=KP=[new Uint8Array(262144),new Uint8Array(262144)],id=(a,b,c)=>a<<12|b<<6|c;let ver=true;
  const goed=(w,p,z)=>w!==p&&w!==z&&p!==z&&kd(w,z)>1;
  while(ver){ver=false;for(let p=55;p>7;p--)for(let w=0;w<64;w++)for(let z=0;z<64;z++){if(!goed(w,p,z))continue;const i=id(w,p,z);
   if(!W[0][i]&&!raaktP(p,z)){let win=false;const t=p+8;
    if(t!==w&&t!==z){if(t>55)win=kd(z,t)>1||kd(w,t)===1;else{win=!!W[1][id(w,t,z)];if(!win&&p<16&&t+8!==w&&t+8!==z)win=!!W[1][id(w,t+8,z)]}}
    if(!win)for(const n of BUUR[w])if(n!==p&&kd(n,z)>1&&W[1][id(n,p,z)]){win=true;break}if(win){W[0][i]=1;ver=true}}
   if(!W[1][i]){let zet=0,al=true;for(const n of BUUR[z]){if(kd(n,w)<2||raaktP(p,n))continue;zet++;if(n===p||!W[0][id(w,p,n)]){al=false;break}}
    if(al&&(zet||raaktP(p,z))){W[1][i]=1;ver=true}}}}}
 return!!KP[aan==='w'?0:1][w<<12|p<<6|z]}
const fen=(o,aan)=>{let f='';for(let y=7;y>=0;y--){let n=0;for(let x=0;x<8;x++){const s=o[vk(x,y)];if(s){f+=(n||'')+s;n=0}else n++}f+=(n||'')+(y?'/':'')}return f+` ${aan} - - 0 1`};
const naam=s=>vk(s&7,s>>3);
// Nieuwe stand voor eindspel i (zelfde volgorde als EIND in lessen.js).
export function eindspel(i){for(let q=0;q<5000;q++){const o={},sp=Math.random()<.5,zet=(x,y,s)=>{o[vk(sp?7-x:x,y)]=s};let aan='w',goed=true;
  if(i<4){const w=R(64),z=R(64),st=[['Q'],['R'],['R','R'],['B','B']][i];if(kd(w,z)<2)continue;o[naam(w)]='K';o[naam(z)]='k';const pl=[];for(const s of st){let t;do t=R(64);while(o[naam(t)]);if(kd(t,z)<2)goed=false;o[naam(t)]=s;pl.push(t)}
   if(i===3&&((pl[0]&7)+(pl[0]>>3)+(pl[1]&7)+(pl[1]>>3))%2===0)goed=false;
   // De koning van de ander begint niet al in een hoek of aan de rand.
   if([0,7].includes(z&7)||[0,7].includes(z>>3))goed=false}
  else if(i<6){const w=R(64),z=R(64),p=8+R(i===4?32:40);if(w===p||z===p||kd(w,z)<2||w===z)continue;aan=i===4?'w':'b';const win=kpk(w,p,z,aan);
   if(i===4){// Wit moet winnen, maar niet door de pion gewoon te laten lopen
    if(!win||kd(z,p)>4||kpk(w,p,z,'b')&&Math.random()<.7)continue}
   else if(win||kd(z,p)<2||raaktP(p,z)||kd(z,p)>4||kd(w,p)>2)continue;
   o[naam(w)]='K';o[naam(p)]='P';o[naam(z)]='k'}
  else if(i===6){const f=1+R(5),r=R(2),t=1+R(5);if(t===r)continue;zet(f,7,'K');zet(f,6,'P');zet(f+2,7-R(2),'k');zet(f+1,r,'R');zet(f-1,t,'r')}
  else{aan='b';const f=2+R(4),k=kies([-1,1]),y=3+R(2),a=kies([0,1,6,7]),b=kies([0,1,6,7]);if(a===b||Math.abs(a-f)<2||Math.abs(b-f)<3)continue;zet(f,7,'k');zet(f,y,'P');zet(f+k,4,'K');zet(a,6,'R');zet(b,5,'r')}
  if(!goed)continue;const F=fen(o,aan);let c,an;try{c=new Chess(F);an=new Chess(F.replace(` ${aan} `,` ${aan==='w'?'b':'w'} `))}catch{continue}if(c.isGameOver()||c.inCheck()&&i!==5&&i!==7||an.inCheck())continue;return F}return null}
