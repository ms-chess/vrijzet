// Praat met de schaakcomputer (Stockfish in een Web Worker). Een nieuwe opdracht breekt de vorige af.
const maak=()=>{let w=null,cur=null,nxt=null,klaar=false,opt={};
const zeg=x=>w.postMessage(x);
function start(){w=new Worker('stockfish.js');w.onmessage=e=>regel(String(e.data));w.onerror=()=>{motor.stuk=true;cur?.ok(null);nxt?.ok(null);cur=nxt=null};zeg('uci')}
const zetopt=(n,v)=>{if(opt[n]!==v){opt[n]=v;zeg(`setoption name ${n} value ${v}`)}};
function volgende(){if(cur||!nxt||!klaar)return;cur=nxt;nxt=null;cur.l=[];const o=cur.o;zetopt('MultiPV',o.multi||1);zetopt('Skill Level',o.skill??20);zeg('position fen '+cur.fen);zeg('go'+(o.diep?' depth '+o.diep:'')+(o.ms?' movetime '+o.ms:''))}
function regel(t){if(t==='uciok'){klaar=true;return volgende()}
 if(t.startsWith('info')&&cur&&!cur.weg){const m=t.match(/ depth (\d+).*? multipv (\d+) score (cp|mate) (-?\d+)(.*?) pv (.+)/);if(!m||/bound/.test(m[5]))return;cur.l[m[2]-1]={d:+m[1],mat:m[3]==='mate'?+m[4]:null,cp:m[3]==='mate'?(+m[4]>0?1e4-m[4]:-1e4-m[4]):+m[4],pv:m[6].trim().split(' ')};cur.o.info?.(cur.l)}
 if(t.startsWith('bestmove')&&cur){const c=cur;cur=null;c.ok(c.weg?null:{zet:t.split(' ')[1],l:c.l.filter(Boolean)});volgende()}}
const motor={stuk:false,go(fen,o){return new Promise(ok=>{try{if(!w)start()}catch{this.stuk=true;return ok(null)}if(this.stuk)return ok(null);nxt?.ok(null);nxt={fen,o,ok};if(cur){if(!cur.weg){cur.weg=true;zeg('stop')}}else volgende()})},stop(){nxt?.ok(null);nxt=null;if(cur&&!cur.weg){cur.weg=true;zeg('stop')}}};
return motor};
// motor: tegenstander en analyse. kijker: geeft tijdens een partij labels, zonder de tegenstander te storen.
export const motor=maak(),kijker=maak();
