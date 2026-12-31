// Eigen phonk-beats, zelf opgebouwd uit golven en ruis. Werkt live en ook vooraf uitgerekend.
const _=null;
export const TR=[
{naam:'Nachtrit',kleur:'#ff2e63',bpm:138,g:43.65,k:'x..x..x.x..x..x.',c:'....x.......x..x',h:'x.x.xxx.x.x.xxxx',b:[0,_,_,0,_,_,3,_,1,_,_,1,_,_,-2,_],m:[12,_,12,15,_,12,_,13,12,_,8,_,7,_,8,10]},
{naam:'Montagem Paard',kleur:'#21e6c1',bpm:130,g:49,k:'x..x..x...x..xx.',c:'...x..x....x..x.',h:'x.xxx.xxx.xxx.xx',b:[0,_,_,0,_,_,0,_,_,_,5,_,3,_,1,_],m:[12,12,_,12,_,_,15,_,12,_,17,_,15,_,13,12]},
{naam:'Zwarte Dame',kleur:'#b14bff',bpm:126,g:41.2,k:'x.....x.x..x....',c:'....x.......x...',h:'x.x.x.x.x.x.xxxx',b:[0,_,_,_,_,_,1,_,0,_,_,-2,_,_,_,_],m:[19,_,_,18,_,_,15,_,12,_,_,13,_,_,12,_]},
{naam:'Torenval',kleur:'#ff8a00',bpm:150,g:46.25,k:'x..xx...x..xx.x.',c:'....x.......x...',h:'xxxxxxxxxxxxxxxx',b:[0,_,0,_,_,3,_,_,0,_,0,_,_,6,5,_],m:[24,_,19,_,24,_,_,25,24,_,19,_,18,_,19,15]}];
const hash=i=>{const x=Math.sin(i*127.1)*43758.5453;return x-Math.floor(x)};
// Ruis en galm worden één keer gemaakt.
const V=new WeakMap,vast=ac=>{if(!V.has(ac)){const N=ac.sampleRate,rb=ac.createBuffer(1,N*2,N),rd=rb.getChannelData(0);for(let i=0;i<rd.length;i++)rd[i]=hash(i)*2-1;const ir=ac.createBuffer(2,N*1.8,N);for(let c=0;c<2;c++){const d=ir.getChannelData(c);for(let i=0;i<d.length;i++)d[i]=(hash(i+c*9e5)*2-1)*Math.exp(-i/N*3.6)}V.set(ac,{rb,ir})}return V.get(ac)};
// Eén koebel, voor een gewone goede zet.
export function tik(ac,uit,f=700){const t=ac.currentTime+.01,g=ac.createGain(),b=ac.createBiquadFilter();b.type='bandpass';b.frequency.value=f*1.7;g.gain.setValueAtTime(.3,t);g.gain.exponentialRampToValueAtTime(.001,t+.22);b.connect(g).connect(uit);for(const r of[1,1.504]){const s=ac.createOscillator();s.type='square';s.frequency.value=f*r;s.connect(b);s.start(t);s.stop(t+.25)}}
export function speel(ac,uit,T,t0,drop,eind,o={}){const st=60/T.bpm/4,D=t0+drop,E=t0+eind,N=ac.sampleRate,{rb,ir}=vast(ac);
 const G=(v,naar)=>{const g=ac.createGain();g.gain.value=v;g.connect(naar);return g},F=(type,f,q,naar)=>{const b=ac.createBiquadFilter();b.type=type;b.frequency.value=f;b.Q.value=q;b.connect(naar);return b},WS=(k,naar)=>{const w=ac.createWaveShaper(),c=new Float32Array(2049);for(let i=0;i<2049;i++){const x=i/1024-1;c[i]=Math.tanh(x*k)}w.curve=c;w.oversample='2x';w.connect(naar);return w};
 const lim=ac.createDynamicsCompressor();lim.threshold.value=-9;lim.ratio.value=12;lim.attack.value=.002;lim.release.value=.09;lim.connect(uit);const M=G(.9,lim);
 const cv=ac.createConvolver();cv.buffer=ir;cv.connect(M);const galm=G(.22,cv);
 const pomp=G(1,M),bas=WS(3.4,G(.62,pomp)),bel=WS(2.2,G(.42,pomp)),belG=G(.5,galm);bel.connect(belG);const dl=ac.createDelay(1);dl.delayTime.value=st*3;const fb=G(.33,dl);dl.connect(fb);dl.connect(G(.35,pomp));bel.connect(dl);
 const env=(g,t,a,p,d)=>{g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(p,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+d)},osc=(type,f,t,d,naar)=>{const s=ac.createOscillator();s.type=type;s.frequency.setValueAtTime(f,t);s.connect(naar);s.start(t);s.stop(t+d);return s},rs=(t,d,naar,v=1)=>{const s=ac.createBufferSource();s.buffer=rb;s.loop=true;s.playbackRate.value=v;s.connect(naar);s.start(t,hash(t*7)*1.5);s.stop(t+d);return s};
 const kick=(t,v=1)=>{const g=G(0,WS(2,G(.85,M)));env(g,t,.001,v,.3);osc('sine',190,t,.35,g).frequency.exponentialRampToValueAtTime(44,t+.09);const k=G(0,F('highpass',2500,.7,M));env(k,t,.0005,.35,.012);rs(t,.03,k);pomp.gain.setValueAtTime(.25,t);pomp.gain.linearRampToValueAtTime(1,t+.15)},
 b808=(t,f,d,van)=>{const g=G(0,F('lowpass',900,.7,bas));env(g,t,.004,1,d);const s=osc('sine',van||f*1.5,t,d+.1,g);s.frequency.exponentialRampToValueAtTime(f,t+(van?.09:.04))},
 koe=(t,f,v=1,d=.24,w=bel)=>{const b=F('bandpass',f*1.7,1.1,w),g=G(0,b);env(g,t,.001,v,d);[1,1.504].forEach((r,i)=>{osc('square',f*r,t,d+.05,g).detune.value=i?7:-5});const k=G(0,b);env(k,t,.0005,v*.9,.03);osc('square',f*2.7,t,.05,k)},
 klap=t=>{const g=G(0,F('bandpass',1600,.8,M));g.connect(galm);[0,.011,.022].forEach((x,i)=>{g.gain.setValueAtTime(i<2?.5:.85,t+x);g.gain.exponentialRampToValueAtTime(i<2?.08:.001,t+x+(i<2?.01:.17))});g.gain.setValueAtTime(0,t+.22);rs(t,.24,g)},
 hat=(t,v)=>{const g=G(0,F('highpass',8500,.8,M));env(g,t,.0005,v,.04);rs(t,.06,g,1.3)},
 boem=(t,v=1)=>{const g=G(0,WS(1.8,G(.8,M)));env(g,t,.002,v,1.5);osc('sine',105,t,1.7,g).frequency.exponentialRampToValueAtTime(27,t+.8);const n=G(0,F('lowpass',1300,.6,M));n.connect(galm);env(n,t,.001,.8*v,.5);rs(t,.7,n)},
 glas=t=>{for(let i=0;i<26;i++){const x=t+hash(i+3)*.55*hash(i+40),g=G(0,galm);g.connect(M);env(g,x,.0005,.05+.07*hash(i),.08+.25*hash(i+9));osc('sine',2300+hash(i+77)*6500,x,.4,g)}const n=G(0,F('highpass',4200,.8,M));env(n,t,.001,.4,.22);rs(t,.3,n)},
 woes=(t,d,v=.5)=>{const g=ac.createGain(),b=F('bandpass',400,1.4,g);g.connect(M);g.connect(galm);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+d*.85);g.gain.linearRampToValueAtTime(.0001,t+d);b.frequency.setValueAtTime(260,t);b.frequency.exponentialRampToValueAtTime(5200,t+d);rs(t,d+.02,b)};
 if(drop>0){
 // Aanloop: lage toon, hartslag, verre koebel en dan alles stil vlak voor de drop
 const lage=G(0,F('lowpass',240,1,M));lage.gain.setValueAtTime(.0001,t0);lage.gain.linearRampToValueAtTime(.3,D-.4);lage.gain.linearRampToValueAtTime(0,D-.07);[1,1.006,1.5].forEach(r=>osc('sawtooth',T.g*r,t0,drop,lage));const ver=F('lowpass',1100,.7,G(.5,galm));ver.connect(G(.35,M));
 const be=st*4;[0,1,2,3,4].forEach(i=>{const t=t0+i*be;if(t>D-be*.6)return;[0,.17].forEach((x,j)=>{const g=G(0,M);env(g,t+x,.004,(j?.4:.62)*(.6+i*.12),.17);osc('sine',62,t+x,.3,g).frequency.exponentialRampToValueAtTime(38,t+x+.12)})});
 for(let i=0;i<20&&t0+i*st<D-be*.9;i++){const n=T.m[i%16];if(n!==_)koe(t0+i*st,T.g*4*2**(n/12),.5+.02*i,.2,ver)}woes(D-be*1.7,be*1.62,.55);for(let i=0;i<8;i++)hat(D-be+i*st/2,.08+i*.02)}
 // Drop
 boem(D,1);if(o.glas)glas(D);const n=Math.round((eind-drop)/st),stil=o.val?Math.round((o.val-drop)/st):1e9;
 // Eén zestiende van de maat. Elke vierde maat krijgt een roffel, zodat het niet verveelt.
 const stap=i=>{const s=i%16,mt=i>>4,t=D+i*st;if(i>=stil){if(s%8===0&&T.k[s]==='x')kick(t);return}const rof=mt%4===3&&s>11,leeg=mt%8===7&&s<8;if(T.k[s]==='x'&&!leeg)kick(t);if(T.c[s]==='x'||rof)klap(t);if(T.h[s]==='x')hat(t,s%4===2?.3:.17);if(rof)hat(t+st/2,.2);if(T.b[s]!==_){const v=[...T.b.slice(0,s)].reverse().find(x=>x!==_);b808(t,T.g*2**(T.b[s]/12),st*3.2,v!=null&&v!==T.b[s]?T.g*2**(v/12):0)}if(T.m[s]!==_)koe(t,T.g*4*2**(T.m[s]/12),1);if(T.m[s]!==_&&mt%2===1)koe(t,T.g*8*2**(T.m[s]/12),.4)};
 // o.door: speel door tot weg() wordt aangeroepen. Er staat steeds ruim een seconde klaar.
 let kl=0,i0=0;if(o.door){const vul=()=>{const nu=ac.currentTime;if(D+i0*st<nu-.05)i0=Math.ceil((nu-D)/st);while(D+i0*st<nu+1.4)stap(i0++)};vul();kl=setInterval(vul,250)}else for(let i=0;i<n&&D+i*st<=E-.25;i++)stap(i);
 (o.cuts||[]).forEach(c=>woes(t0+c-.16,.17,.3));if(o.klap)boem(t0+o.klap,.85);if(o.val)woes(t0+o.val,o.klap-o.val,.25);
 if(!o.door){M.gain.setValueAtTime(.9,E-.45);M.gain.linearRampToValueAtTime(.0001,E);if(ac.state)setTimeout(()=>lim.disconnect(),(eind+3)*1000)}
 return{zacht(v=.5){M.gain.setTargetAtTime(.9*v,ac.currentTime,.25)},weg(){clearInterval(kl);try{M.gain.cancelScheduledValues(0);M.gain.setTargetAtTime(0,ac.currentTime,.04);setTimeout(()=>lim.disconnect(),300)}catch{}}}}
// De plaat wordt stilgezet: een kras en een lage val.
export function kras(ac,uit){const t=ac.currentTime+.01,g=ac.createGain(),b=ac.createBiquadFilter(),s=ac.createBufferSource();s.buffer=vast(ac).rb;b.type='bandpass';b.Q.value=3;b.frequency.setValueAtTime(3200,t);b.frequency.exponentialRampToValueAtTime(700,t+.09);b.frequency.exponentialRampToValueAtTime(2600,t+.16);b.frequency.exponentialRampToValueAtTime(180,t+.45);g.gain.setValueAtTime(.7,t);g.gain.linearRampToValueAtTime(.0001,t+.48);s.connect(b).connect(g).connect(uit);s.start(t);s.stop(t+.5);const o=ac.createOscillator(),h=ac.createGain();o.frequency.setValueAtTime(240,t);o.frequency.exponentialRampToValueAtTime(30,t+.5);h.gain.setValueAtTime(.4,t);h.gain.linearRampToValueAtTime(.0001,t+.5);o.connect(h).connect(uit);o.start(t);o.stop(t+.52)}
