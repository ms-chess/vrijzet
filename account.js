// Inloggen zonder eigen server. Je naam en wachtwoord worden op je eigen toestel omgerekend tot een geheime sleutel.
// Je voortgang wordt daarmee versleuteld en op gratis openbare servers gezet. Het wachtwoord verlaat je toestel nooit.
import'./nostr.js';
const SERVERS=window.OPS||['wss://relay.primal.net','wss://relay.damus.io','wss://nos.lol','wss://relay.nostr.net','wss://relay.ditto.pub','wss://nostr.data.haus','wss://nostr.sathoarder.com','wss://relay.snort.social'];
export const AB='ABCDEFGHJKMNPQRSTUVWXYZ23456789',ONLINE=location.hostname==='ms-chess.github.io'||!!window.OPS;
const SOORT=30078,DOOS='vrijzet-voortgang',ANDER='ms-chess-voortgang',en=new TextEncoder(),de=new TextDecoder();
const b64=u=>{let s='';for(const x of u)s+=String.fromCharCode(x);return btoa(s)},u64=t=>Uint8Array.from(atob(t),c=>c.charCodeAt(0));
export const netNaam=n=>n.normalize('NFKC').trim().replace(/\s+/g,' ');
// Zelfde berekening als bij Schaken leren, zodat je daar en hier met dezelfde naam kunt inloggen.
export async function code(n,w){const k=await crypto.subtle.importKey('raw',en.encode(w.normalize('NFKC')),'PBKDF2',false,['deriveBits']);
 const b=new Uint32Array(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:en.encode('ms-chess schaken v1 '+n.toLowerCase()),iterations:800000},k,512));return Array.from(b,x=>AB[x%AB.length]).join('')}
async function sleutel(c){const h=async x=>new Uint8Array(await crypto.subtle.digest('SHA-256',en.encode(x+c)));return{teken:Nostr(await h('ms-chess account teken ')),k:await crypto.subtle.importKey('raw',await h('ms-chess account sleutel '),'AES-GCM',false,['encrypt','decrypt'])}}
// Haalt op wat er staat. Geeft ook een functie om iets nieuws te bewaren.
export async function haal(c){const K=await sleutel(c),L=[],vond=[];let ander=false;
 await Promise.all(SERVERS.map(u=>new Promise(f=>{let ws;const klr=()=>{clearTimeout(tm);f()},tm=setTimeout(klr,7000);try{ws=new WebSocket(u)}catch{return klr()}
  const o={ws,ok:false,lees:false,wacht:null};L.push(o);ws.onopen=()=>{o.ok=true;ws.send(JSON.stringify(['REQ','a',{kinds:[SOORT],authors:[K.teken.pk],'#d':[DOOS,ANDER],limit:4}]))};
  ws.onmessage=e=>{let m;try{m=JSON.parse(e.data)}catch{return}if(!Array.isArray(m))return;
   if(m[0]==='EVENT'&&m[2]?.pubkey===K.teken.pk&&typeof m[2].content==='string'&&m[2].content.length<90000&&Array.isArray(m[2].tags)){const d=m[2].tags.find(t=>t?.[0]==='d')?.[1];if(d===DOOS)vond.push(m[2]);else if(d===ANDER)ander=true}
   else if(m[0]==='EOSE'){o.lees=true;klr()}else if(m[0]==='CLOSED'||m[0]==='AUTH')klr();else if(m[0]==='OK')o.wacht?.(m[2]===true)};
  ws.onclose=()=>{o.ok=false;klr();o.wacht?.(false)};ws.onerror=()=>{}})));
 let tijd=0;const al=[];for(const e of vond)try{const[a,b]=e.content.split('.');al.push(JSON.parse(de.decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:u64(a)},K.k,u64(b)))));tijd=Math.max(tijd,e.created_at|0)}catch{}
 return{al,ander,gelezen:L.filter(o=>o.lees).length,async bewaar(tekst){const iv=crypto.getRandomValues(new Uint8Array(12)),x=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},K.k,en.encode(tekst))),ev=await K.teken(SOORT,[['d',DOOS]],b64(iv)+'.'+b64(x),Math.max(Math.floor(Date.now()/1000),tijd+1));
   return(await Promise.all(L.filter(o=>o.ok).map(o=>new Promise(f=>{const tm=setTimeout(()=>f(false),6000);o.wacht=v=>{clearTimeout(tm);f(v)};try{o.ws.send(JSON.stringify(['EVENT',ev]))}catch{f(false)}})))).filter(Boolean).length},
  dicht(){L.forEach(o=>{try{o.ws.close()}catch{}})}}}
