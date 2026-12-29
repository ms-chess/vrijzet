// Maakt zelf nieuwe puzzels. De schaakcomputer speelt snelle partijen met foutjes erin. Na elke fout wordt
// gekeken of er precies één goede straf is. Zo ja, dan is dat een puzzel. Werkt helemaal op je eigen toestel.
import{Chess}from'./chess.js';
const W={p:1,n:3,b:3,r:5,q:9,k:99},ander=k=>k==='w'?'b':'w',uci=z=>z.from+z.to+(z.promotion||'');
const kans=cp=>2/(1+Math.exp(-.00368208*cp))-1;
const speel=(c,u)=>c.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]});
const stukken=c=>c.board().flat().filter(Boolean);
const stand=(c,k)=>stukken(c).reduce((a,s)=>a+(s.type==='k'?0:s.color===k?W[s.type]:-W[s.type]),0);
const licht=c=>stukken(c).filter(s=>!'pk'.includes(s.type)).length;
const vk=s=>[s.charCodeAt(0)-97,+s[1]-1],nm=(x,y)=>String.fromCharCode(97+x)+(y+1);
const lijnen={r:[[1,0],[-1,0],[0,1],[0,-1]],b:[[1,1],[1,-1],[-1,1],[-1,-1]]};lijnen.q=[...lijnen.r,...lijnen.b];
const valt=(c,s,k)=>c.attackers(s,k);
// Welke eigen of vreemde stukken een stuk nu raakt.
const raakt=(c,van,k)=>stukken(c).filter(s=>s.color!==k&&valt(c,s.square,k).includes(van));
const tussen=(a,b)=>{const[x,y]=vk(a),[p,q]=vk(b),dx=Math.sign(p-x),dy=Math.sign(q-y),l=[];if(p-x&&q-y&&Math.abs(p-x)!==Math.abs(q-y))return l;for(let i=x+dx,j=y+dy;(i!==p||j!==q)&&l.length<8;i+=dx,j+=dy)l.push(nm(i,j));return l};
export const KAN=['mateIn1','mateIn2','mateIn3','fork','pin','skewer','discoveredAttack','doubleCheck','hangingPiece','sacrifice','backRankMate','smotheredMate','promotion','endgame','opening'];
// Speelt een puzzel na en geeft de stand na elke zet.
function loopNa(f,z){const c=new Chess(f),l=[];for(const u of z){const m=speel(c,u);l.push({m,c:new Chess(m.after)})}return l}
export function themas(f,z){
 const l=loopNa(f,z),k=l[0].c.turn(),o=ander(k),t=[],eigen=l.filter((_,i)=>i%2),n=eigen.length,eind=eigen[n-1],voor=l[0].c,mat=eind.c.isCheckmate(),m1=eigen[0].m;
 const doe=x=>t.includes(x)||t.push(x);
 if(mat)doe('mateIn'+n);
 const nr=+f.split(' ')[5];if(licht(voor)<=6)doe('endgame');else if(nr<=12)doe('opening');
 // Los stuk
 if(m1.captured&&m1.captured!=='p'&&!valt(voor,m1.to,o).length&&!(l[0].m.captured&&l[0].m.to===m1.to))doe('hangingPiece');
 // Offer: ook na je tweede zet sta je nog minstens 2 punten slechter dan aan het begin
 const s0=stand(voor,k);for(let i=3;i<l.length;i+=2)if(stand(l[i].c,k)-s0<=-2&&!eigen.some(x=>x.m.promotion))doe('sacrifice');
 eigen.forEach(({m,c},i)=>{const vd=i?l[2*i].c:voor;
  if(m.promotion)doe('promotion');
  const kon=stukken(c).find(s=>s.type==='k'&&s.color===o).square,sch=valt(c,kon,k);
  if(sch.length>1)doe('doubleCheck');
  if(sch.length&&!sch.includes(m.to)&&!/[kq]/.test(m.flags))doe('discoveredAttack');
  // Aftrek: je slaat over een vak dat je net zelf hebt vrijgemaakt
  if(i&&m.captured){const v=eigen[i-1].m;if(tussen(m.from,m.to).includes(v.from)&&v.to!==m.from&&v.to!==m.to&&l[2*i].m.to!==m.to)doe('discoveredAttack')}
  // Vork
  if(i<n-1&&m.piece!=='k'){const w=W[m.promotion||m.piece],doel=raakt(c,m.to,k).filter(s=>s.type!=='p'&&(W[s.type]>w||!valt(c,s.square,o).length&&!valt(c,m.to,s.color).includes(s.square)));
   const veilig=!valt(c,m.to,o).length||valt(c,m.to,k).length&&!valt(c,m.to,o).some(s=>W[c.get(s).type]<w);if(doel.length>1&&veilig)doe('fork')}
  // Spies: het dure stuk stapte weg en jij pakt wat erachter stond
  if(i&&m.captured&&'qrb'.includes(m.piece)){const a=l[2*i].m;if(a.to!==m.to&&tussen(m.from,m.to).includes(a.from)&&W[a.piece]>W[m.captured]&&!valt(c,m.to,o).some(s=>W[c.get(s).type]<W[m.piece]))doe('skewer')}
 });
 // Penning: een vijandelijk stuk kan jouw zet niet beantwoorden, omdat het voor zijn koning vast staat
 for(const{m,c}of eigen){const kon=stukken(c).find(s=>s.type==='k'&&s.color===o).square,[x,y]=vk(kon);
  for(const[dx,dy]of lijnen.q){let p=null;for(let i=x+dx,j=y+dy;i>=0&&j>=0&&i<8&&j<8;i+=dx,j+=dy){const q=nm(i,j),s=c.get(q);if(!s)continue;if(!p){if(s.color!==o)break;p={...s,square:q};continue}
   if(s.color===k&&lijnen[s.type]?.some(d=>d[0]===dx&&d[1]===dy)){const r=[q,...tussen(kon,q)];const wil=raakt(c,p.square,o).some(s2=>!r.includes(s2.square)&&(s2.square===m.to||W[s2.type]>W[p.type]));const val=valt(c,p.square,k).some(a=>a!==q&&W[c.get(a).type]<W[p.type]);if(wil||val)doe('pin')}break}}}
 if(mat){const kon=stukken(eind.c).find(s=>s.type==='k'&&s.color===o).square,[x,y]=vk(kon),rij=o==='w'?0:7,op=o==='w'?1:-1,sch=valt(eind.c,kon,k);
  const om=lijnen.q.map(([a,b])=>[x+a,y+b]).filter(([a,b])=>a>=0&&b>=0&&a<8&&b<8).map(([a,b])=>nm(a,b));
  if(sch.length===1&&eind.c.get(sch[0]).type==='n'&&om.every(s=>eind.c.get(s)?.color===o))doe('smotheredMate');
  if(y===rij&&sch.some(s=>+s[1]-1===rij&&'qr'.includes(eind.c.get(s).type))&&om.filter(s=>+s[1]-1===y+op).every(s=>eind.c.get(s)?.color===o&&!valt(eind.c,s,k).length))doe('backRankMate')}
 return t}
// Kenmerken waaruit het niveau wordt geschat.
export function kenmerk(f,z,t,diep){const l=loopNa(f,z),e=l.filter((_,i)=>i%2),v=l[0],k=v.c.turn(),n=e.length,h=x=>+t.includes(x),m=e[0].m,mat=+e[n-1].c.isCheckmate(),later=e.slice(1),stil=x=>+(!x.m.captured&&!x.c.inCheck());
 const afst=Math.max(Math.abs(vk(m.from)[0]-vk(m.to)[0]),Math.abs(vk(m.from)[1]-vk(m.to)[1])),terug=(vk(m.to)[1]-vk(m.from)[1])*(k==='w'?1:-1)<0,geefW=!m.captured||W[m.captured]<W[m.piece],prijs=+(geefW&&valt(e[0].c,m.to,ander(k)).length>0);
 return[1,n,+(n===1),mat,mat*+(n===1),mat*+(n===2),+!!m.captured,m.captured?W[m.captured]:0,+e[0].c.inCheck(),stil(e[0]),later.filter(stil).length,later.filter(x=>x.c.inCheck()).length,+(!!v.m.captured&&v.m.to===m.to),prijs,h('hangingPiece'),h('sacrifice'),h('fork'),h('discoveredAttack')+h('doubleCheck'),h('backRankMate'),h('promotion'),h('endgame'),h('opening'),+terug,afst,Math.min(60,v.c.moves().length),licht(v.c),+(m.piece==='q'),+(m.piece==='n'),+(m.piece==='k'),+(m.piece==='p'),+v.c.inCheck(),diep,+(diep<=1),+(diep>=7),mat*diep,Math.max(-9,Math.min(9,stand(v.c,k)))]}
// Gewichten, berekend uit 2024 Lichess-puzzels waarvan het echte niveau bekend is.
const GEW=[1034.8,147.7,-3.6,-192.0,-3.6,35.6,-7.1,-12.7,-186.7,70.3,189.1,100.1,-26.9,18.5,-53.9,36.3,-152.5,39.1,-335.8,-466.5,-9.9,-61.2,92.0,-23.7,6.9,3.1,62.3,-2.9,58.3,82.6,96.7,38.5,-140.6,-93.8,-44.5,-8.9];
export const niveau=x=>Math.round(Math.max(400,Math.min(2600,x.reduce((a,v,i)=>a+v*(GEW[i]||0),0))));
// Vanaf welke diepte de computer de goede zet ziet en houdt: hoe dieper, hoe lastiger.
export async function hoeDiep(mt,fen,zet){const l=[];const r=await mt.go(fen,{diep:10,ms:1500,info:a=>{if(a[0])l[a[0].d]=a[0].pv[0]}});if(!r)return null;let d=11;for(let i=10;i>0;i--){if(l[i]===undefined)continue;if(l[i]!==zet)break;d=i}return d}
// De beste zet moet er echt uitspringen: de op één na beste mag zelf niet ook winnen.
const goed=(a,b)=>{if(!b||a.mat===1)return true;const v=kans(a.cp)-kans(b.cp);return v>.7||v>.4&&b.cp<140};
// Rekent de oplossing uit. Klaar zodra er meer dan één goede zet is.
export async function losOp(mt,fen,vorig){const c=new Chess(fen),z=[];let mat=false,cap=null;
 for(let i=0;i<5;i++){const r=await mt.go(c.fen(),{diep:14,ms:4000,multi:2});if(!r?.l[0])return null;const[a,b]=r.l;
  if(!i){mat=a.mat>0;if(!b||a.cp<200||mat&&a.mat>4)return null}
  if(a.cp<200||!goed(a,b)){if(mat||!i)return null;break}
  const m=speel(c,a.pv[0]);if(!i)cap=m;z.push(uci(m));if(c.isCheckmate())return z;if(c.isGameOver()||i===4)break;
  const s=await mt.go(c.fen(),{diep:12,ms:3000});if(!s?.l[0])return null;z.push(uci(speel(c,s.l[0].pv[0])))}
 if(mat)return null;if(z.length%2===0)z.pop();
 // Eén zet zonder mat mag alleen als je echt iets groots gratis pakt, en niet gewoon terugslaat.
 if(z.length===1&&(!cap.captured||W[cap.captured]<3||vorig.captured||valt(new Chess(cap.after),cap.to,ander(cap.color)).length))return null;
 return z}
export const pid=f=>{let h=2166136261;for(const x of f.split(' ').slice(0,2).join(' '))h=Math.imul(h^x.charCodeAt(0),16777619);h>>>=0;return'_'+(h%1679616).toString(36).padStart(4,'0')};
// Speelt één partij en meldt elke puzzel die erin zit. Stopt zodra door() nee zegt.
// Begin: een lijst openingszetten, of een stelling (FEN) uit een echte partij.
export async function partij(mt,begin,elo,door,meld){const rnd=Math.random,c=typeof begin==='string'?new Chess(begin):new Chess();if(typeof begin!=='string')try{for(const s of begin.slice(0,2+rnd()*14|0))c.move(s)}catch{}
 // Zwakke spelers kijken maar één of twee zetten vooruit. Daardoor ontstaan vanzelf echte fouten, zoals vorken en gemist mat.
 const zicht=()=>1+(rnd()*(elo<1000?3:elo<1700?4:5)|0),ruis=Math.max(25,120-elo/20)*(.5+rnd());let vor=null,vz=null,vf='',uit=0,een=false,gem=0;
 for(let i=0;i<110&&gem<2&&!c.isGameOver()&&door();i++){const r=await mt.go(c.fen(),{diep:7,ms:400});if(!r?.l[0])return;const cp=r.l[0].cp;
  const test=async(f0,z0,f)=>{const z=await losOp(mt,f,z0);if(!z||!door())return false;const al=[uci(z0),...z],t=themas(f0,al),d=await hoeDiep(mt,f,z[0]);if(d===null)return false;gem++;await meld({id:pid(f),f:f0,z:al,r:niveau(kenmerk(f0,al,t,d)),t});return true};
  const m1=r.l[0].mat===1,win=r.l[0].mat>0&&r.l[0].mat<5;let raak=false;
  if(vor!==null&&vf!==begin&&cp>=200&&(kans(cp)-kans(-vor)>.3&&-vor<300||win)&&!(m1&&(een||rnd()<.5))){een=een||m1;raak=await test(vf,vz,c.fen())}
  // Vraag bij een gelijke stand ook: welke zet lijkt hier goed, maar gaat toch mis?
  if(!raak&&Math.abs(cp)<250&&rnd()<(licht(c)>6?.5:.12)){const f0=c.fen(),l=c.moves({verbose:true}).sort(()=>rnd()-.5).slice(0,24);
   for(const m of l){if(!door())return;const v=await mt.go(m.after,{diep:4,ms:100});if(!(v?.l[0]?.cp>90))continue;const q=await mt.go(m.after,{diep:8,ms:300,multi:2}),x=q?.l[0];if(!x||x.cp<200||!goed(x,q.l[1])||x.mat===1&&rnd()<.8)continue;
    // Gratis stukken pakken is saai, dus die slaan we meestal over.
    const n=new Chess(m.after),p=x.pv[0].slice(2,4);if(!x.mat&&n.get(p)&&!valt(n,p,m.color).length&&rnd()<(elo<900?.8:.95))continue;
    // Een zet die meteen dom oogt, komt er alleen soms door.
    const k=await mt.go(m.after,{diep:1,ms:100});if((k?.l[0]?.cp??0)>cp*-1+250&&rnd()<(elo<900?.5:.85))continue;
    if(await test(f0,m,m.after))break}}
  uit=Math.abs(cp)>1500?uit+1:0;if(uit>8)return;
  const g=await mt.go(c.fen(),{diep:zicht(),ms:200,multi:4});if(!g?.l[0])return;
  const u=g.l.map(x=>[x.cp+(rnd()+rnd()-1)*ruis*2,x.pv[0]]).sort((a,b)=>b[0]-a[0])[0][1];
  vf=c.fen();vor=cp;vz=speel(c,u)}}
