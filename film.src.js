import*as T from'three';import{EffectComposer}from'three/examples/jsm/postprocessing/EffectComposer.js';import{RenderPass}from'three/examples/jsm/postprocessing/RenderPass.js';import{UnrealBloomPass}from'three/examples/jsm/postprocessing/UnrealBloomPass.js';import{ShaderPass}from'three/examples/jsm/postprocessing/ShaderPass.js';import{toCreasedNormals}from'three/examples/jsm/utils/BufferGeometryUtils.js';import{BokehPass}from'three/examples/jsm/postprocessing/BokehPass.js';
const V=(x,y,z)=>new T.Vector3(x,y,z),cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mix=(a,b,t)=>a+(b-a)*t,gl=t=>(t=cl(t))*t*(3-2*t);
const vak=s=>V(s.charCodeAt(0)-100.5,0,4.5-s[1]);
const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
// Omtrek van de stukken: [straal, hoogte]
const VOET=[[0,0],[.37,0],[.385,.03],[.385,.09],[.35,.12],[.35,.15],[.31,.19],[.27,.24]];
const PR={p:[[.17,.34],[.125,.5],[.12,.6],[.2,.64],[.2,.68],[.12,.71]],r:[[.21,.36],[.19,.62],[.19,.8],[.27,.86],[.29,.9],[.29,1.12],[.21,1.12],[.21,1.03],[0,1.03]],b:[[.18,.36],[.125,.66],[.115,.84],[.22,.89],[.22,.93],[.13,.97],[.2,1.09],[.215,1.18],[.17,1.31],[.06,1.45],[.03,1.47]],q:[[.2,.38],[.135,.76],[.125,1.02],[.24,1.08],[.24,1.12],[.15,1.17],[.17,1.3],[.28,1.54],[.24,1.55],[.15,1.5],[0,1.5]],k:[[.21,.4],[.15,.8],[.14,1.08],[.26,1.14],[.26,1.18],[.16,1.23],[.18,1.36],[.255,1.6],[.2,1.67],[0,1.7]],n:[[.24,.3],[.24,.36],[0,.36]]};
const HG={p:.95,r:1.12,b:1.55,q:1.68,k:1.98,n:1.35};
function vorm(p){const g=new T.Group(),lat=pts=>{const c=new T.SplineCurve;const l=[...VOET,...pts].map(a=>new T.Vector2(...a));return new T.LatheGeometry(l,40)};g.add(new T.Mesh(lat(PR[p])));const bol=(r,y,x=0,z=0)=>{const m=new T.Mesh(new T.SphereGeometry(r,24,16));m.position.set(x,y,z);g.add(m)};
 if(p==='p')bol(.185,.83);if(p==='b')bol(.055,1.51);if(p==='q'){bol(.075,1.6);for(let i=0;i<9;i++){const a=i/9*Math.PI*2;bol(.045,1.585,Math.cos(a)*.26,Math.sin(a)*.26)}}
 if(p==='r')for(let i=0;i<6;i++){const a=i/6*Math.PI*2,m=new T.Mesh(new T.BoxGeometry(.12,.13,.13));m.position.set(Math.cos(a)*.245,1.17,Math.sin(a)*.245);m.rotation.y=-a;g.add(m)}
 if(p==='k'){const a=new T.Mesh(new T.BoxGeometry(.075,.3,.075)),b=new T.Mesh(new T.BoxGeometry(.23,.075,.075));a.position.y=1.84;b.position.y=1.87;g.add(a,b)}
 if(p==='n'){const s=new T.Shape();s.moveTo(-.24,.0);s.bezierCurveTo(-.3,.3,-.02,.38,-.03,.56);s.bezierCurveTo(-.12,.5,-.2,.46,-.27,.4);s.bezierCurveTo(-.36,.36,-.42,.45,-.37,.54);s.lineTo(-.2,.8);s.bezierCurveTo(-.17,.9,-.1,.95,-.05,.97);s.lineTo(-.03,1.1);s.lineTo(.06,.99);s.bezierCurveTo(.26,.9,.33,.6,.29,.32);s.quadraticCurveTo(.28,.12,.25,0);s.closePath();
  const e=new T.ExtrudeGeometry(s,{depth:.15,bevelEnabled:true,bevelThickness:.075,bevelSize:.045,bevelSegments:8,curveSegments:40});e.translate(0,0,-.075);const m=new T.Mesh(toCreasedNormals(e,.75));m.position.y=.33;m.rotation.y=-Math.PI/2;g.add(m);
  for(let i=0;i<7;i++){const a=i/6,b=new T.Mesh(new T.CapsuleGeometry(.035,.13,4,10));b.position.set(0,1.28-a*.72,.02+Math.sin(a*2.2)*.29);b.rotation.x=-1.0+a*1.0;b.scale.set(1.5,1,1);g.add(b)}
  for(const k of[-1,1]){const o=new T.Mesh(new T.SphereGeometry(.03,12,8));o.position.set(k*.145,1.08,.13*0-.12);o.oog=true;g.add(o)}}
 return g}
export const DUUR=(o)=>{const b=60/o.bpm;return{beat:b,drop:b*6,eind:b*6+b*(o.soort==='mat'?12:8)}};
export function Film(canvas,W,H,o,hoog=true){const{beat,drop,eind}=DUUR(o),mat=o.soort==='mat',rn=rng(7+o.naar.charCodeAt(0)*9+ +o.naar[1]);
 const R=new T.WebGLRenderer({canvas,antialias:!hoog,powerPreference:'high-performance',preserveDrawingBuffer:!!o.opname});R.setPixelRatio(1);R.setSize(W,H,false);R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.05;
 const S=new T.Scene();S.background=new T.Color('#050308');S.fog=new T.FogExp2('#07040b',.085);const cam=new T.PerspectiveCamera(35,W/H,.05,60);
 // Omgeving voor de glans: een paar lichtpanelen in een donkere studio
 {const E=new T.Scene();E.background=new T.Color('#020203');const pn=(c,i,w,h,x,y,z)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(i),side:T.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);E.add(m)};pn('#ffd9b0',9,3,7,-7,5,-5);pn('#9fc2ff',5,2,8,8,4,3);pn('#ffffff',3,8,1,0,9,0);pn(o.kleur,4,1,6,3,2,-9);const G=new T.PMREMGenerator(R);S.environment=G.fromScene(E,.03).texture;S.environmentIntensity=.55}
 const M={w:new T.MeshPhysicalMaterial({color:'#e9d8bd',roughness:.3,clearcoat:.7,clearcoatRoughness:.2}),b:new T.MeshPhysicalMaterial({color:'#15101a',roughness:.26,clearcoat:1,clearcoatRoughness:.12}),held:null,oog:new T.MeshBasicMaterial({color:o.kleur})};
 M.held=(o.k==='w'?M.w:M.b).clone();M.held.emissive=new T.Color(o.kleur);M.held.emissiveIntensity=0;
 const maak=(p,mt)=>{const g=vorm(p);g.traverse(m=>{if(m.isMesh){m.material=m.oog?(mt===M.held?M.oog:mt):mt;m.castShadow=m.receiveShadow=true}});S.add(g);return g};
 // Bord
 const vlak=new T.BoxGeometry(.985,.16,.985),bw=new T.InstancedMesh(vlak,new T.MeshPhysicalMaterial({color:'#a98f74',roughness:.32,clearcoat:.5}),32),bz=new T.InstancedMesh(vlak,new T.MeshPhysicalMaterial({color:'#2a1620',roughness:.25,clearcoat:.8}),32);{let a=0,b=0;const m=new T.Matrix4;for(let i=0;i<64;i++){m.makeTranslation(i%8-3.5,-.08,(i>>3)-3.5);((i+(i>>3))%2?bz.setMatrixAt(b++,m):bw.setMatrixAt(a++,m))}bw.receiveShadow=bz.receiveShadow=true;S.add(bw,bz)}
 {const r=new T.Mesh(new T.BoxGeometry(9,.3,9),new T.MeshPhysicalMaterial({color:'#160b12',roughness:.35,clearcoat:.6}));r.position.y=-.17;r.receiveShadow=true;S.add(r);const v=new T.Mesh(new T.PlaneGeometry(80,80),new T.MeshStandardMaterial({color:'#0b070d',roughness:.55}));v.rotation.x=-Math.PI/2;v.position.y=-.33;S.add(v)}
 // Stukken
 const A=vak(o.van),B=vak(o.naar),st=[];let koning=null;{let y=8;for(const r of o.fen.split(' ')[0].split('/')){let x=0;for(const c of r){if(c>0){x+=+c;continue}const s='abcdefgh'[x++]+y;if(s===o.naar)continue;const k=c<'a'?'w':'b',g=maak(c.toLowerCase(),M[k]);g.position.copy(vak(s));if(c.toLowerCase()==='n')g.rotation.y=k==='w'?0:Math.PI;if(c.toLowerCase()==='k'&&k!==o.k)koning=g;else st.push(g)}y--}}
 const held=maak(o.p,M.held),h0=HG[o.p],dir=B.clone().sub(A);dir.normalize();const zij=V(-dir.z,0,dir.x),kPos=koning.position.clone(),slP=o.sl?vak(o.slOp||o.naar):null,slG=o.sl?maak(o.sl,M[o.k==='w'?'b':'w']):null;if(slG)slG.position.copy(slP);const heldR=o.p==='n'?Math.atan2(-dir.x,-dir.z):0;
 // Licht
 const key=new T.SpotLight('#ffd2a0',170,26,.5,.7,2);key.position.set(-5.5,8.5,-5);key.castShadow=true;key.shadow.mapSize.setScalar(hoog?2048:1024);key.shadow.bias=-.0004;key.shadow.normalBias=.02;key.shadow.radius=5;S.add(key,key.target);
 const rim=new T.PointLight('#7fa6ff',22,14,2),neon=new T.PointLight(o.kleur,0,12,2),neon2=new T.PointLight(o.kleur,0,12,2);S.add(rim,neon,neon2,new T.HemisphereLight('#3a3550','#0a0508',.5));
 const straal=new T.Mesh(new T.ConeGeometry(2.6,11,48,1,true),new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{c:{value:new T.Color('#ffcf9c')},a:{value:.1}},vertexShader:'varying vec2 u;varying vec3 n,v;void main(){u=uv;n=normalize(normalMatrix*normal);vec4 p=modelViewMatrix*vec4(position,1.);v=normalize(-p.xyz);gl_Position=projectionMatrix*p;}',fragmentShader:'uniform vec3 c;uniform float a;varying vec2 u;varying vec3 n,v;void main(){float f=pow(abs(dot(n,v)),1.6);gl_FragColor=vec4(c,a*f*u.y*u.y);}'}));S.add(straal);
 // Stof, vonken en scherven
 const pt=(n,sz,op)=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),q=x.createRadialGradient(32,32,0,32,32,32);q.addColorStop(0,'#fff');q.addColorStop(.3,'#ffffffaa');q.addColorStop(1,'#fff0');x.fillStyle=q;x.fillRect(0,0,64,64);const g=new T.BufferGeometry;g.setAttribute('position',new T.BufferAttribute(new Float32Array(n*3),3));const m=new T.Points(g,new T.PointsMaterial({size:sz,map:new T.CanvasTexture(c),transparent:true,opacity:op,depthWrite:false,blending:T.AdditiveBlending}));m.frustumCulled=false;S.add(m);return m};
 const stof=pt(500,.035,.5),sd=Array.from({length:500},()=>[rn()*12-6,rn()*5,rn()*12-6,rn()*6.3]);stof.material.color.set('#ffd9b5');
 const vonk=pt(260,.06,1),vd=Array.from({length:260},()=>{const a=rn()*6.283,v=1.5+rn()*6;return[Math.cos(a)*v,1+rn()*5,Math.sin(a)*v]});vonk.material.color.set(o.kleur).lerp(new T.Color('#fff'),.45);
 const NS=o.sl?110:46,sm=new T.InstancedMesh(new T.TetrahedronGeometry(1,0),o.sl?M[o.k==='w'?'b':'w']:bz.material,NS);sm.castShadow=true;sm.frustumCulled=false;S.add(sm);const shd=Array.from({length:NS},()=>{const a=rn()*6.283,r=rn()*.22,v=.8+rn()*3;return{p:V(Math.cos(a)*r,.05+rn()*(o.sl?HG[o.sl]*.85:.08),Math.sin(a)*r),v:V(Math.cos(a)*v+dir.x*1.6,1+rn()*4,Math.sin(a)*v+dir.z*1.6),s:.03+rn()*rn()*.12,w:V(rn()*14-7,rn()*14-7,rn()*14-7)}});
 const ring=new T.Mesh(new T.RingGeometry(.86,1,96),new T.MeshBasicMaterial({color:o.kleur,transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide}));ring.rotation.x=-Math.PI/2;S.add(ring);
 // Nabewerking
 const C=new EffectComposer(R);C.setPixelRatio(1);C.setSize(W,H);C.addPass(new RenderPass(S,cam));let bok=null;if(hoog){bok=new BokehPass(S,cam,{focus:3,aperture:.004,maxblur:.009});C.addPass(bok)}const bl=new UnrealBloomPass(new T.Vector2(W/2,H/2),.5,.5,1.0);C.addPass(bl);
 const eind_=new ShaderPass({uniforms:{tDiffuse:{value:null},t:{value:0},ab:{value:0},fl:{value:0},ne:{value:0},gr:{value:0},k:{value:new T.Color(o.kleur)},bk:{value:.12},dk:{value:0},rad:{value:0},as:{value:W/H}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`uniform sampler2D tDiffuse;uniform float t,ab,fl,ne,gr,bk,dk,rad,as;uniform vec3 k;varying vec2 u;
 float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
 vec3 s(vec2 p){vec2 d=(p-.5);vec3 c=vec3(texture2D(tDiffuse,p+d*ab).r,texture2D(tDiffuse,p).g,texture2D(tDiffuse,p-d*ab).b);return c;}
 void main(){vec3 c=s(u);if(rad>.001){for(int i=1;i<8;i++){c+=s(u-(u-.5)*rad*float(i)/7.);}c/=8.;}
 c*=1.15;c=clamp((c*(2.51*c+.03))/(c*(2.43*c+.59)+.14),0.,1.);c=pow(c,vec3(1./2.2));float l=dot(c,vec3(.3,.59,.11));
 vec3 koel=mix(vec3(.02,.07,.11),vec3(1.06,.98,.86),smoothstep(0.,.9,l));c=mix(c,c*koel*1.12+koel*.02,.6*(1.-ne));c=mix(c,vec3(l),gr);
 vec3 hard=smoothstep(vec3(.04),vec3(.86),c);c=mix(c,mix(hard,hard*mix(k*1.5,vec3(1.),smoothstep(.15,.8,l)),.45),ne);
 vec2 q=(u-.5)*vec2(1.,.9);c*=1.-smoothstep(.25,.85,length(q))*.85;c+=(h(u*vec2(917.,653.)+fract(t*7.13))-.5)*.055;c=mix(c,vec3(1.),fl);c*=1.-dk;
 float b=step(bk,u.y)*step(bk,1.-u.y);gl_FragColor=vec4(c*b,1.);}`});C.addPass(eind_);const U=eind_.uniforms;
 // Kijkt welke kant vrij is, zodat er geen stukken voor de camera staan.
 const P0=V(),P1=V(),mid=t=>{// plaats van het stuk
  const s3=drop*.66;if(t<s3){const k=gl(t/s3);return{p:A.clone(),r:0,k}}let v=cl((t-s3)/(drop-s3));if(o.p==='n'){const u=cl(.5+4*(v-.5)**3);const p=A.clone().lerp(B,u);p.y=Math.sin(Math.PI*u)*2.5;return{p,r:0,rx:Math.cos(Math.PI*u)*.55,v}}
  if(o.p==='q'){const u=v**3,p=A.clone().lerp(B,u);p.y=Math.sin(Math.PI*Math.min(1,v**.8))*1.1;return{p,ry:v*6.28,rx:-.1,v}}
  if(o.p==='p'||o.p==='k'){const u=v**2,p=A.clone().lerp(B,u);p.y=Math.abs(Math.sin(v*Math.PI*3))*.22*(1-v*.3);return{p,rx:0,v}}
  return{p:A.clone().lerp(B,v**3.2),rx:v<.98?.16*v:0,v}};
 const weg_=kPos.clone().sub(B).setY(0).normalize();
 const traag=t=>t<.14?t:t<1.05?.14+(t-.14)*.16:.14+.91*.16+(t-1.05)*.9;
 const sch=(t,k)=>V(Math.sin(t*71)+Math.sin(t*113),Math.sin(t*89+1)+Math.sin(t*131),Math.sin(t*97+2)).multiplyScalar(k*.5);
 // Zoekt een camerahoek waarbij geen ander stuk in beeld staat.
 const hoekC={},hoek=(id,c,az,r,w=.5,extra=[])=>{if(id in hoekC)return az+hoekC[id];const an=[...st.map(g=>g.position),kPos,...extra].filter(p=>Math.hypot(p.x-c.x,p.z-c.z)>.3);let best=0,bs=-1;for(const d of[0,.25,-.25,.5,-.5,.8,-.8,1.15,-1.15,1.6,-1.6,2.1,-2.1,2.7,-2.7]){const x=Math.sin(az+d)*r,z=Math.cos(az+d)*r;let m=9;for(const p of an){const px=p.x-c.x,pz=p.z-c.z,k=cl((px*x+pz*z)/(r*r),0,1.15);m=Math.min(m,Math.hypot(px-x*k,pz-z*k))}const sc=Math.min(m,w+.12)-Math.abs(d)*.045;if(sc>bs){bs=sc;best=d}}hoekC[id]=best;return az+best};
 const orb=(c,az,r,h)=>V(c.x+Math.sin(az)*r,c.y+h,c.z+Math.cos(az)*r);
 const a0=Math.atan2(zij.x,zij.z)+(rn()>.5?0:Math.PI),naarK=Math.atan2(kPos.x-B.x,kPos.z-B.z)+Math.PI;
 function shot(t){const s1=drop*.36,s2=drop*.66,hd=B.clone();
  if(t<s1){const k=t/s1,az=hoek('a',A,Math.atan2(dir.x,dir.z)+.62,3.3)-k*.22;return{p:orb(A,az,3.5-k*.7,.5),l:A.clone().setY(h0*.56),f:30,z:'a'}}
  if(t<s2){const k=(t-s1)/(s2-s1),doel=slP&&!mat?slP:kPos,az=hoek('b',doel,Math.atan2(A.x-doel.x,A.z-doel.z)+.45,3,.5,[A])-k*.2;return{p:orb(doel,az,3.2-k*.6,.6),l:doel.clone().setY((slP&&!mat?HG[o.sl]:HG.k)*.58),f:33,r:-.05+k*.03,z:'b'}}
  if(t<drop){const m=mid(t),k=m.v;if(o.p==='n')return{p:orb(m.p,a0+.5-k*1.7,3,-.25*Math.sin(Math.PI*k)-m.p.y*.35+.5),l:m.p.clone().add(V(0,.65,0)),f:40,r:.1-k*.2,z:'c'};
   const az=Math.atan2(dir.x,dir.z)+2.45;return{p:orb(m.p,az,2.6-k*.7,.42).add(sch(t,.02*k)),l:m.p.clone().add(V(dir.x*.7,.55,dir.z*.7)),f:42+k*14,r:-.07,z:'c'}}
  const u=t-drop,n=Math.floor(u/beat),f=u/beat-n;let s;const G=[()=>({p:orb(hd,hoek('d0',hd,a0+.25,2.9)+u*.22,2.9,.5),l:hd.clone().setY(.62),f:42}),null,()=>({p:orb(hd,a0+2.2+u*.25,1.4,5.2),l:hd,f:44}),()=>({p:orb(hd,hoek('d3',hd,naarK+2.6,2)+u*.12,1.95,.22),l:hd.clone().setY(h0*.72),f:46}),()=>({p:orb(kPos,hoek('d4',kPos,naarK+2.6,3,.5,[B])-u*.05,2.9,1),l:kPos.clone().setY(1.2),f:36})];G[1]=G[0];
  if(n<5)s=G[n]();else if(mat){const v=u/beat-5;s={p:orb(kPos.clone().addScaledVector(weg_,.8),hoek('d5',kPos.clone().addScaledVector(weg_,.8),naarK+1.45,3.7,.75,[B,kPos.clone().addScaledVector(weg_,1.6)])+v*.045,3.8-v*.1,.62),l:kPos.clone().addScaledVector(weg_,gl((v-1)/3)*.95).setY(.95-gl((v-1)/3)*.65),f:38}}else{const v=u/beat-5;s={p:orb(hd,hoek('d5',hd,a0-.9,2.9)+v*.14,3-v*.12,.4+v*.1),l:hd.clone().setY(h0*.6),f:36}}
  s.r=(n%2?1:-1)*.055*(n>=5&&mat?.3:1);const st=n>=6&&mat?.35:1;s.f*=1-.13*Math.exp(-f*7)*st;s.p.add(sch(t,(n?.05:.17)*Math.exp(-f*(n?7:4))*st));s.z='d'+Math.min(n,5);return s}
 const O=new T.Object3D,q=V();
 function render(t){const m=t<drop?mid(t):{p:B.clone(),rx:0,v:1},u=t-drop,na=u>=0,n=Math.floor(u/beat),f=na?u/beat-n:0,pls=na?Math.exp(-f*5):0,s=shot(t),tau=na?traag(u):0,val=beat*6.2;
  held.position.copy(m.p);held.rotation.set(0,heldR+(m.ry||0),0);if(m.rx)held.rotateOnWorldAxis(V(dir.z,0,-dir.x),m.rx);if(o.p==='n'&&t<drop*.36)held.position.y=.03*Math.sin(t*3);if(na)held.scale.setScalar(1+.07*pls);
  M.held.emissiveIntensity=na?.015+.07*pls:0;M.oog.color.set(o.kleur).multiplyScalar(t<.35?0:1.6+3*pls);
  if(slG)slG.visible=!na;sm.visible=na;if(na)for(let i=0;i<NS;i++){const d=shd[i],x=tau*1.5;O.position.copy(slP||B).add(d.p).addScaledVector(d.v,x);O.position.y=Math.max(d.s*.4,O.position.y-4.9*x*x);O.rotation.set(d.w.x*x,d.w.y*x,d.w.z*x);O.scale.setScalar(d.s);O.updateMatrix();sm.setMatrixAt(i,O.matrix)}sm.instanceMatrix.needsUpdate=true;
  {const p=stof.geometry.attributes.position;sd.forEach((d,i)=>p.setXYZ(i,d[0]+Math.sin(t*.3+d[3])*.3,(d[1]+t*.06)%5,d[2]+Math.cos(t*.25+d[3])*.3));p.needsUpdate=true}
  {const p=vonk.geometry.attributes.position,glij=!na&&'rbqpk'.includes(o.p)&&m.v>.35;vonk.visible=na||glij;vd.forEach((d,i)=>{if(na){const x=tau*1.3;p.setXYZ(i,B.x+d[0]*x,Math.max(.02,.1+d[1]*x-4.9*x*x),B.z+d[2]*x)}else{const l=(i%40)/40,k=Math.max(0,m.v-l*.22)**3.2;p.setXYZ(i,mix(A.x,B.x,k)+d[0]*l*.09,Math.max(.02,d[1]*l*.1-l*l*.3),mix(A.z,B.z,k)+d[2]*l*.09)}});p.needsUpdate=true;vonk.material.opacity=na?cl(1.5-u*.7):.9}
  ring.visible=na&&u<1.2;if(ring.visible){const k=1-Math.exp(-u*4);ring.position.set(B.x,.03,B.z);ring.scale.setScalar(.3+k*4.2);ring.material.opacity=(1-u/1.2)*.9}
  // De koning trilt, en valt bij mat om
  koning.position.copy(kPos);koning.rotation.set(0,0,0);if(mat){const x=u-beat*5.2,as=V(weg_.z,0,-weg_.x);if(x<0)koning.rotation.z=(na?.02:.006)*Math.sin(t*46);else{let k;const d=beat*3.6,y=cl(x/d);k=y<.35?Math.sin(y/.35*Math.PI)*-.05:((y-.35)/.65)**2.6;const eindh=Math.PI/2+.08;let hoek=k*eindh;if(y>=1)hoek=eindh-Math.abs(Math.sin((x-d)*11))*.12*Math.exp(-(x-d)*5);koning.position.addScaledVector(weg_,.3*(1-Math.cos(hoek)));koning.rotation.set(0,0,0);koning.rotateOnWorldAxis(as,hoek);koning.position.y=Math.sin(cl(hoek,0,1.57))*.375}}
  // Licht: eerst warm en donker, na de drop neon op de beat
  const f0=t<drop*.36?A:t<drop*.66?(slP&&!mat?slP:kPos):m.p,foc=na&&(n===4||n>=5&&mat)?kPos:f0;key.target.position.copy(foc);key.position.set(foc.x-3.2,7.5,foc.z-3.6);key.intensity=(na?75+35*pls:175)*gl(t/.5);straal.position.set(foc.x-1.6,4.2,foc.z-1.8);straal.lookAt(foc.x-3.2,9,foc.z-3.6);straal.rotateX(Math.PI/2);straal.material.uniforms.a.value=(na?.1:.17)*gl(t/.6);
  rim.position.copy(foc).add(V(2.2,1.6,-2.2));rim.intensity=na?(foc===kPos?34:8):26;neon.position.copy(foc).add(V(-1.8,.9,1.9));neon2.position.copy(foc).add(V(2.1,.6,-1.2));neon.intensity=na?3+9*pls:0;neon2.intensity=na?6+12*pls:0;
  cam.position.copy(s.p);if(cam.position.y<.16)cam.position.y=.16;cam.up.set(0,1,0);cam.aspect=W/H;cam.fov=Math.min(80,s.f*Math.pow(Math.max(1,1.6/cam.aspect),.6));cam.updateProjectionMatrix();cam.lookAt(s.l);cam.rotateZ(s.r||0);
  const vrij=(g)=>{P0.copy(g.position).sub(cam.position);P1.copy(s.l).sub(cam.position);P0.y=P1.y=0;const L=P1.length()||1,a=P0.dot(P1)/L;if(a<-.5||a>L-.35)return true;return P0.addScaledVector(P1,-a/L).length()>.62-(a<0?.1:0)};if(s.z!=='d2')st.forEach(g=>g.visible=vrij(g));else st.forEach(g=>g.visible=true);
  const af=cam.position.distanceTo(s.l);if(bok){bok.uniforms.focus.value=af;bok.uniforms.aperture.value=s.z==='d2'?.0008:.0035/Math.max(1,af*.4)}
  bl.strength=na?.22+.16*pls:.3;U.t.value=t;U.ab.value=na?.004+.03*pls:.0025;U.fl.value=na?cl(.85*Math.exp(-u*16)):0;U.ne.value=na?cl(1-(mat?gl((u-beat*6)/1.5)*.55:0)):0;U.gr.value=na?0:.32;U.rad.value=na?.09*pls*(n===0?2:1):(m.v>.5&&t<drop?.12*(m.v-.5):0);U.dk.value=Math.max(1-gl(t/.45),gl((t-eind+.5)/.45),na?0:cl((t-drop+.09)/.05)*0);U.bk.value=.12*gl(t/.4);
  C.render()}
 return{beat,drop,eind,render,maat(w,h){W=w;H=h;R.setSize(w,h,false);C.setSize(w,h);U.as.value=w/h},weg(){S.traverse(m=>{m.geometry?.dispose();});key.shadow.map?.dispose();S.environment?.dispose();C.dispose();R.dispose();R.forceContextLoss?.()}}}
