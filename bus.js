// Berichten tussen spelers via openbare berichtenservers. Zelfde techniek als online spelen in Schaken leren.
// Alles gaat over de gewone webpoort en wordt niet bewaard.
import'./nostr.js';import{AB}from'./account.js?v=1';
const SERVERS=window.BUS||['wss://relay.primal.net','wss://relay.ditto.pub','wss://nostr.data.haus','wss://relay.mostro.network','wss://relay.angor.io','wss://nostr.sathoarder.com','mqtt+wss://broker.emqx.io:8084/mqtt'],KIND=24817;
export const gok=n=>Array.from(crypto.getRandomValues(new Uint32Array(n)),x=>AB[x%AB.length]).join('');
const te8=new TextEncoder(),td8=new TextDecoder();
export function Bus(onmsg,onop){const L=[],subs=new Set();let uit=false;
 const str=t=>{const b=te8.encode(t);return[b.length>>8,b.length&255,...b]};
 const pak=(k,d)=>{const l=[];let n=d.length;do{let x=n&127;n>>=7;l.push(n?x|128:x)}while(n);const u=new Uint8Array(1+l.length+d.length);u[0]=k;u.set(l,1);u.set(d,1+l.length);return u};
 function open(o){if(uit)return;let ws,buf=new Uint8Array(0);try{ws=new WebSocket(o.u,'mqtt')}catch(e){return}
  o.ws=ws;o.ok=false;ws.binaryType='arraybuffer';const tm=setTimeout(()=>{if(!o.ok)ws.close()},9000);
  ws.onopen=()=>ws.send(pak(0x10,[...str('MQTT'),4,2,0,45,...str('msc'+gok(16))]));
  ws.onmessage=e=>{if(!(e.data instanceof ArrayBuffer)||o.ws!==ws)return;const a=new Uint8Array(buf.length+e.data.byteLength);a.set(buf);a.set(new Uint8Array(e.data),buf.length);buf=a;
   for(;;){if(buf.length<2)return;let n=0,m=1,i=1,x;do{if(i>=buf.length)return;x=buf[i++];n+=(x&127)*m;m*=128}while(x&128&&i<5);if(n>60000)return ws.close();if(buf.length<i+n)return;
    const k=buf[0]>>4,d=buf.slice(i,i+n);buf=buf.slice(i+n);
    if(k===2){if(d[1])return ws.close();o.ok=true;o.w=1500;clearTimeout(tm);for(const t of subs)ws.send(pak(0x82,[0,1,...str(t),0]))}
    else if(k===9)onop();
    else if(k===3){const z=d[0]<<8|d[1];try{onmsg(td8.decode(d.slice(2,2+z)),td8.decode(d.slice(2+z)))}catch(e){}}}};
  ws.onclose=()=>{clearTimeout(tm);if(o.ws!==ws)return;o.ok=false;o.ws=null;if(!uit)o.t=setTimeout(()=>open(o),o.w=Math.min(20000,(o.w||1500)*1.6))};ws.onerror=()=>{}}
 // berichtenservers op de gewone webpoort (Nostr); berichten worden niet bewaard
 const teken=window.Nostr?Nostr():null,vraag=o=>{if(o.ok&&subs.size)o.ws.send(JSON.stringify(['REQ','s',{kinds:[KIND],'#x':[...subs],since:Math.floor(Date.now()/1000)-20}]))};
 function open2(o){if(uit||!teken)return;let ws;try{ws=new WebSocket(o.u)}catch(e){return}o.ws=ws;o.ok=false;o.nee=0;const tm=setTimeout(()=>{if(!o.ok)ws.close()},9000);
  ws.onopen=()=>{clearTimeout(tm);o.ok=true;o.w=1500;vraag(o);setTimeout(()=>{if(!uit&&o.ok)onop()},150)};
  ws.onmessage=e=>{if(typeof e.data!=='string'||e.data.length>60000||o.ws!==ws)return;let m;try{m=JSON.parse(e.data)}catch(x){return}
   if(m[0]==='EVENT'&&m[2]&&m[2].kind===KIND&&typeof m[2].content==='string'&&Array.isArray(m[2].tags)){const x=m[2].tags.find(t=>t&&t[0]==='x');if(x&&subs.has(x[1])&&!zag.has(m[2].id)){zag.add(m[2].id);if(zag.size>900)zag.delete(zag.values().next().value);onmsg(x[1],m[2].content)}}
   else if(m[0]==='OK'&&m[2]===false||m[0]==='CLOSED'){if(++o.nee>3){o.w=20000;ws.close()}}else if(m[0]==='OK')o.nee=0};
  ws.onclose=()=>{clearTimeout(tm);if(o.ws!==ws)return;o.ok=false;o.ws=null;if(!uit)o.t=setTimeout(()=>open2(o),o.w=Math.min(30000,(o.w||1500)*1.6))};ws.onerror=()=>{}}
 const zag=new Set(),start=o=>o.n?open2(o):open(o);
 for(const u of SERVERS){const o={u:u.replace('mqtt+',''),n:!u.startsWith('mqtt+'),w:1500};L.push(o);start(o)}
 const M=()=>L.filter(o=>o.ok&&!o.n&&o.ws.readyState===1),NS=()=>L.filter(o=>o.ok&&o.n&&o.ws.readyState===1);
 const tik=setInterval(()=>M().forEach(o=>o.ws.send(pak(0xC0,[]))),20000);
 return{op:()=>L.filter(o=>o.ok).length,sub(t){subs.add(t);M().forEach(o=>o.ws.send(pak(0x82,[0,1,...str(t),0])));NS().forEach(vraag)},
  pub(t,m){const p=pak(0x30,[...str(t),...te8.encode(m)]);M().forEach(o=>o.ws.send(p));if(NS().length)teken(KIND,[['x',t]],m).then(e=>{const x=JSON.stringify(['EVENT',e]);NS().forEach(o=>o.ws.send(x))}).catch(()=>{})},
  wek(){L.forEach(o=>{if(!o.ws){clearTimeout(o.t);o.w=1500;start(o)}})},
  weg(){uit=true;clearInterval(tik);L.forEach(o=>{clearTimeout(o.t);try{o.ws&&o.ws.close()}catch(e){}})}}}
const b64=u=>btoa(String.fromCharCode(...u)),u64=t=>Uint8Array.from(atob(t),c=>c.charCodeAt(0));
// Een kamer: onderwerp en sleutel komen uit de code. Alleen wie de code kent, kan meelezen.
export async function Kamer(code){const h=async x=>new Uint8Array(await crypto.subtle.digest('SHA-256',te8.encode(x+code))),t=await h('vrijzet competitie '),k=await crypto.subtle.importKey('raw',await h('vrijzet sleutel '),'AES-GCM',false,['encrypt','decrypt']);
 return{t:'vrijzet/v1/c/'+[...t.slice(0,14)].map(x=>x.toString(16).padStart(2,'0')).join(''),
  async in(m){const iv=crypto.getRandomValues(new Uint8Array(12));return b64(iv)+'.'+b64(new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},k,te8.encode(JSON.stringify(m)))))},
  async uit(x){const[a,b]=x.split('.');return JSON.parse(td8.decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:u64(a)},k,u64(b))))}}}
