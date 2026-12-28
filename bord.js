// Het bord: tekent stukken, regelt slepen, klikken, pre-zetten en pijlen. Kent zelf geen schaakregels.
const V={
p:'<circle cx="20" cy="12.500" r="6"/><path d="M15.500 18h9l3.500 14H12z"/><rect x="9" y="31" width="22" height="5" rx="2.500"/>',
n:'<path d="M12 31c0-7 5-9 6-14l-5 3.500-4-3.500 7-9 1.500-4 4 3.500C28 8 31 14 31 22l-1 9z"/><circle class="o" cx="18.500" cy="12.500" r="1.400"/><rect x="9" y="31" width="22" height="5" rx="2.500"/>',
b:'<circle cx="20" cy="5.500" r="2.500"/><path d="M20 8c7 5 8.500 12 4 17l2 6H14l2-6c-4.500-5-3-12 4-17z"/><path class="d" d="M22.500 12l-4 6"/><rect x="9" y="31" width="22" height="5" rx="2.500"/>',
r:'<path d="M10 6h5v3.500h2.500V6h5v3.500H25V6h5v9l-3 2.500V31H13V17.500L10 15z"/><path class="d" d="M13 18h14"/><rect x="8" y="31" width="24" height="5" rx="2.500"/>',
q:'<path d="M7 11l6 7 1.500-11L20 16l5.500-9L27 18l6-7-3.500 20h-19z"/><circle cx="7" cy="9.500" r="2"/><circle cx="14.500" cy="5.500" r="2"/><circle cx="25.500" cy="5.500" r="2"/><circle cx="33" cy="9.500" r="2"/><path class="d" d="M11 26h18"/><rect x="8" y="31" width="24" height="5" rx="2.500"/>',
k:'<path d="M18.500 2.500h3v3h3v3h-3V13h-3V8.500h-3v-3h3z"/><path d="M20 15c4-5 13-2.500 12 4-.600 5-4 7-4.500 12h-15C12 26 8.600 24 8 19c-1-6.500 8-9 12-4z"/><path class="d" d="M20 15v11"/><rect x="8" y="31" width="24" height="5" rx="2.500"/>'};
export const stuk=(p,k,x='')=>{const w=k==='w',f=w?'#fffdfb':'#3a1033',s=w?'#3a1033':'#f4c9d4';return`<svg viewBox="0 0 40 40" ${x} fill="${f}" stroke="${s}" stroke-width="${w?1.6:1.1}" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${V[p].replace('class="o"',`fill="${s}"`).replace('class="d"','fill="none"')}</svg>`};
const ster='<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 5l4.600 10 11 1.200-8.200 7.300 2.400 10.800L20 28.800l-9.800 5.500 2.400-10.800-8.200-7.300 11-1.200z" fill="#ffc53d" stroke="#3a1033" stroke-width="1.500" stroke-linejoin="round"/></svg>';
export const leesFen=f=>{const o={};f.split(' ')[0].split('/').forEach((r,y)=>{let x=0;for(const c of r)if(c>0)x+=+c;else o['abcdefgh'[x++]+(8-y)]=c});return o};
export const mini=(fen,om)=>{const o=leesFen(fen);let h='';for(let i=0;i<64;i++)h+=`<rect x="${i%8*40}" y="${(i>>3)*40}" width="40" height="40" fill="var(--${(i%8+(i>>3))%2?'da':'li'})"/>`;for(const s in o){let x=s.charCodeAt(0)-97,y=8-s[1];if(om){x=7-x;y=7-y}h+=stuk(o[s].toLowerCase(),o[s]<'a'?'w':'b',`x="${x*40}" y="${y*40}" width="40" height="40"`)}return`<svg viewBox="0 0 320 320" aria-hidden="true">${h}</svg>`};
export class Bord{
 constructor(el){this.el=el;this.om=false;this.p={};this.els={};this.last=[];this.arr=[];this.eigen=[];this.hi=[];this.sel='';this.pre=null;this.check='';this.coord=true;this.c={kleur:()=>'',doel:()=>[],zet(){}};
  el.innerHTML=`<svg id="vl" viewBox="0 0 8 8" shape-rendering="crispEdges" aria-hidden="true"><path d="${Array.from({length:64},(_,i)=>(i+(i>>3))%2?`M${i%8} ${i>>3}h1v1h-1z`:'').join('')}"/></svg>`+'<svg id="pijl" viewBox="0 0 8 8"></svg><div id="promo" hidden></div>';this.sv=el.querySelector('#pijl');this.pr=el.lastChild;
  el.addEventListener('contextmenu',e=>e.preventDefault());el.addEventListener('pointerdown',e=>this.neer(e));
  addEventListener('pointermove',e=>this.sleep(e));addEventListener('pointerup',e=>this.los(e));addEventListener('pointercancel',()=>{this.d=null;this.teken()})}
 xy(s){const x=s.charCodeAt(0)-97,y=8-s[1];return this.om?[7-x,7-y]:[x,y]}
 vak(e){const r=this.el.getBoundingClientRect();let x=Math.floor((e.clientX-r.left)/r.width*8),y=Math.floor((e.clientY-r.top)/r.height*8);if(x<0||y<0||x>7||y>7)return'';if(this.om){x=7-x;y=7-y}return'abcdefgh'[x]+(8-y)}
 zet(fen,w={}){this.p=typeof fen==='string'?leesFen(fen):fen;this.last=w.last||[];this.check=w.check||'';this.arr=w.arr||[];this.hi=w.hi||[];this.eigen=[];if(!w.houd)this.sel='';this.teken()}
 teken(){const oud=this.els,nw={},vrij=[];for(const s in oud)if(this.p[s]===oud[s].t)nw[s]=oud[s];else vrij.push([s,oud[s]]);
  for(const s in this.p)if(!nw[s]){const t=this.p[s];let i=vrij.findIndex(([q,o])=>o.t===t&&(this.last[0]===q||this.last[1]===q));if(i<0)i=vrij.findIndex(x=>x[1].t===t);
   if(i>=0)nw[s]=vrij.splice(i,1)[0][1];else{const e=document.createElement('div');e.className='pc';e.t=t;e.innerHTML=t==='*'?ster:stuk(t.toLowerCase(),t<'a'?'w':'b');this.el.append(e);nw[s]=e}}
  vrij.forEach(x=>x[1].remove());this.els=nw;for(const s in nw){const[x,y]=this.xy(s);nw[s].className='pc';nw[s].style.transform=`translate(${x*100}%,${y*100}%)`}
  this.el.querySelectorAll('.q,small').forEach(e=>e.remove());const doel=this.sel?this.c.doel(this.sel):[];let h='';const q=(s,c)=>{const[x,y]=this.xy(s);h+=`<div class="q ${c}" style="transform:translate(${x*100}%,${y*100}%)"></div>`};
  this.last.forEach(s=>q(s,'l'));if(this.check)q(this.check,'ch');if(this.sel)q(this.sel,'s');this.pre?.forEach(s=>q(s,'pr'));this.hi.forEach(s=>q(s,'hi'));doel.forEach(s=>q(s,'m'+(this.p[s]?' x':'')));
  if(this.coord)for(let i=0;i<8;i++){const f=this.om?7-i:i,k=i%2;h+=`<small class="q" style="right:auto;left:${i*12.5+10.4}%;bottom:.6%;color:var(--${k?'da':'li'})">${'abcdefgh'[f]}</small><small style="left:.6%;top:${i*12.5+.7}%;color:var(--${k?'li':'da'})">${this.om?i+1:8-i}</small>`}
  this.el.querySelector('#vl').insertAdjacentHTML('afterend',h);this.pijlen();
  this.el.setAttribute('role','img');this.el.setAttribute('aria-label','Schaakbord. '+Object.entries(this.p).map(([s,t])=>t==='*'?'ster '+s:(t<'a'?'wit ':'zwart ')+{p:'pion',n:'paard',b:'loper',r:'toren',q:'dame',k:'koning'}[t.toLowerCase()]+' '+s).join(', '))}
 pijlen(){this.sv.innerHTML=[...this.arr,...this.eigen].map(([a,b,c='#19714a'])=>{const[x,y]=this.xy(a).map(v=>v+.5),[z,w]=this.xy(b).map(v=>v+.5);if(a===b)return`<circle cx="${x}" cy="${y}" r=".44" fill="none" stroke="${c}" stroke-width=".08"/>`;const l=Math.hypot(z-x,w-y),e=(z-x)/l,f=(w-y)/l,k=z-e*.4,m=w-f*.4;return`<path d="M${x} ${y}L${k} ${m}" stroke="${c}" stroke-width=".15" opacity=".8"/><path d="M${z} ${w}L${k-f*.22} ${m+e*.22}L${k+f*.22} ${m-e*.22}z" fill="${c}" opacity=".8"/>`}).join('')}
 van(s){const p=this.p[s],k=this.c.kleur();return p&&p!=='*'&&(k==='*'||k===(p<'a'?'w':'b'))}
 neer(e){if(e.target.closest('#promo'))return;const s=this.vak(e);if(!s)return;e.preventDefault();if(e.button===2){this.rl=s;return}if(this.eigen.length){this.eigen=[];this.pijlen()}if(this.c.tik)return this.c.tik(s);
  if(this.sel&&this.sel!==s&&this.c.doel(this.sel).includes(s))return this.doe(this.sel,s);
  if(this.van(s)){const was=this.sel===s;this.sel=s;this.teken();this.d={s,was,id:e.pointerId,x:e.clientX,y:e.clientY}}else{this.sel='';this.pre=null;this.teken()}}
 sleep(e){const d=this.d;if(!d||d.id!==e.pointerId||!this.els[d.s])return;if(!d.m&&Math.hypot(e.clientX-d.x,e.clientY-d.y)<5)return;d.m=true;const r=this.el.getBoundingClientRect(),w=r.width/8,o=this.els[d.s];o.className='pc sleep';o.style.transform=`translate(${e.clientX-r.left-w/2}px,${e.clientY-r.top-w/2}px)`}
 los(e){if(this.rl){const b=this.vak(e),a=this.rl;this.rl='';if(!b)return;const i=this.eigen.findIndex(x=>x[0]===a&&x[1]===b);i<0?this.eigen.push([a,b,'#e07b00']):this.eigen.splice(i,1);return this.pijlen()}
  const d=this.d;if(!d||d.id!==e.pointerId)return;this.d=null;if(d.m){const t=this.vak(e);if(t&&t!==d.s&&this.c.doel(d.s).includes(t))return this.doe(d.s,t);this.teken()}else if(d.was){this.sel='';this.teken()}}
 doe(a,b){const p=this.p[a];this.sel='';if(this.c.isPre?.()){this.pre=[a,b];return this.teken()}
  if(p&&p.toLowerCase()==='p'&&(b[1]==='8'||b[1]==='1')&&!this.c.geenPromo){const k=p<'a'?'w':'b';this.teken();this.pr.hidden=false;this.pr.innerHTML=['q','n','r','b'].map((x,i)=>`<button data-p="${x}" aria-label="${['dame','paard','toren','loper'][i]}">${stuk(x,k)}</button>`).join('');this.pr.onclick=e=>{const x=e.target.closest('button')?.dataset.p;this.pr.hidden=true;if(x)this.c.zet(a,b,x);else this.teken()};return}
  this.c.zet(a,b,'q')}
}
