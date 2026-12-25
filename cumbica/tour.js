/* Tour virtual imersivo — Sistema Rudma 360
   Cada fotografia real da vistoria é reconstruída em relevo (malha deslocada por mapa de profundidade em d/<foto>.png),
   com paralaxe, avanço de câmera entre fotos, vídeos reais do percurso (vd/), minimapa e modo automático. */
(()=>{
const VIDS=['adm','bpat','brampa','bs1','bterr','ct','dml','esc1','l26','quadra','rampa2','ref','s15','s21'],VRE=new RegExp('^('+VIDS.join('|')+')-vid');
const KCOL={sala:'#f1dc9a',wc:'#a7d0ea',circ:'#d6d6cf',ext:'#bcdcae',svc:'#f0bf98',stair:'#d6d6cf',void:'#eeeeea'};
const CSS=`
#tv{position:fixed;inset:0;z-index:9;background:#0b0d10;color:#fff;font-family:Montserrat,"Segoe UI",Arial,sans-serif;overflow:hidden;user-select:none;-webkit-user-select:none}
#tv[hidden]{display:none}
#tvc{position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none;cursor:grab}#tvc:active{cursor:grabbing}
#tvv{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;background:#0b0d10;display:none}
#tv.vid #tvv{display:block}
#tv:before,#tv:after{content:"";position:absolute;left:0;right:0;pointer-events:none;z-index:1}
#tv:before{top:0;height:120px;background:linear-gradient(rgba(8,10,13,.78),rgba(8,10,13,0))}
#tv:after{bottom:0;height:250px;background:linear-gradient(rgba(8,10,13,0),rgba(8,10,13,.86))}
.tvtop{position:absolute;left:12px;right:12px;top:10px;z-index:3;display:flex;gap:10px;align-items:center}
.tvbrand{display:flex;align-items:center;gap:8px;background:rgba(255,255,255,.95);color:#1d2430;border-radius:9px;padding:5px 10px;font-weight:700;font-size:12px;line-height:1.2}
.tvbrand img{height:22px;display:block}.tvbrand small{display:block;font-weight:500;font-size:10px;color:#b3261e;letter-spacing:.04em;text-transform:uppercase}
.tvroom{flex:1;min-width:0;text-shadow:0 1px 4px rgba(0,0,0,.7)}
.tvroom b,.tvroom span{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.tvroom b{font-size:17px}.tvroom span{font-size:12px;opacity:.85}
#tv button{font-family:inherit;cursor:pointer}
.tvb{background:rgba(20,24,30,.72);color:#fff;border:1px solid rgba(255,255,255,.28);border-radius:8px;padding:8px 12px;font-size:12.5px;font-weight:600;backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px)}
.tvb:hover{background:rgba(40,46,56,.85)}.tvb[aria-pressed=true]{background:#b3261e;border-color:#b3261e}
#tvmap{position:absolute;right:12px;top:64px;z-index:3;background:rgba(255,255,255,.94);border-radius:10px;box-shadow:0 4px 18px rgba(0,0,0,.4);cursor:pointer}
#tvmap[hidden]{display:none}
#tvtt{position:absolute;left:0;right:0;top:36%;z-index:3;text-align:center;pointer-events:none;opacity:0;transition:opacity .5s;text-shadow:0 2px 12px rgba(0,0,0,.85)}
#tvtt.on{opacity:1}#tvtt b{display:block;font-size:clamp(26px,5vw,46px);font-weight:800;letter-spacing:-.01em}#tvtt span{display:block;font-size:14px;margin-top:6px;letter-spacing:.12em;text-transform:uppercase;opacity:.9}
#tvtt i{display:inline-block;font-style:normal;margin:10px 3px 0;padding:3px 10px;border-radius:99px;font-size:12px;font-weight:700}
.tvbot{position:absolute;left:12px;right:12px;bottom:10px;z-index:3;max-width:980px;margin:0 auto}
.tvcap{display:flex;gap:10px;align-items:center;margin-bottom:8px;text-shadow:0 1px 4px rgba(0,0,0,.8)}
.tvcap .g{flex:none;padding:3px 10px;border-radius:99px;font-size:11.5px;font-weight:700;text-shadow:none}
.tvcap p{flex:1;margin:0;font-size:14px;font-weight:600;line-height:1.3;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.tvctl{display:flex;gap:6px;align-items:center;margin-bottom:8px;flex-wrap:wrap}
.tvctl .tvb{padding:8px 11px}#tvplay{background:#b3261e;border-color:#b3261e;padding:8px 16px}
#tvcnt{margin-left:auto;font-size:12px;opacity:.85;text-shadow:0 1px 3px #000}
#tvth{display:flex;gap:6px;overflow-x:auto;padding-bottom:4px;scrollbar-width:thin}
#tvth button{position:relative;flex:0 0 58px;height:58px;border:2px solid transparent;padding:0;border-radius:7px;overflow:hidden;background:#222;opacity:.72}
#tvth button.on{border-color:#fff;opacity:1}#tvth img{width:100%;height:100%;object-fit:cover;display:block}
#tvth button.v:after{content:"▶";position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:18px;color:#fff;background:rgba(0,0,0,.35)}
.tvprog{height:3px;background:rgba(255,255,255,.22);border-radius:2px;margin-top:6px;overflow:hidden}#tvbar{display:block;height:100%;width:0;background:#e5483f}
.tvnote{display:block;margin-top:6px;font-size:10px;opacity:.7;line-height:1.3}
#tvload{position:absolute;left:0;right:0;top:48%;z-index:2;text-align:center;font-size:13px;opacity:.8;pointer-events:none}
#tv.clean .tvbot,#tv.clean #tvmap,#tv.clean .tvbrand,#tv.clean:after{opacity:0;pointer-events:none}
.tvbot,#tvmap,.tvbrand{transition:opacity .35s}
@media (max-width:640px){.tvbrand span{display:none}.tvroom b{font-size:15px}#tvmap{top:58px}.tvb{padding:7px 9px;font-size:12px}.tvcap p{font-size:13px}#tvth button{flex-basis:50px;height:50px}.tvtop{gap:6px}}
`;
const HTML=`<canvas id="tvc"></canvas><video id="tvv" playsinline webkit-playsinline muted preload="none"></video><div id="tvload"></div>
<div class="tvtop"><div class="tvbrand"><img id="tvlogo" alt="Conclux"><span>Sistema Rudma 360<small>Tour virtual</small></span></div><div class="tvroom"><b id="tvn"></b><span id="tvs"></span></div>
<button class="tvb" id="tvgy" hidden aria-pressed="false" title="Olhar em volta movendo o aparelho">Giroscópio</button><button class="tvb" id="tvmb" aria-pressed="true">Mapa</button><button class="tvb" id="tvx">Sair ✕</button></div>
<canvas id="tvmap"></canvas><div id="tvtt"></div>
<div class="tvbot"><div class="tvcap"><span class="g" id="tvg"></span><p id="tvcap"></p><button class="tvb" id="tvmore">Ver achados</button></div>
<div class="tvctl"><button class="tvb" id="tvpr" title="Ambiente anterior">⏮</button><button class="tvb" id="tvpp" title="Foto anterior">◀</button><button class="tvb" id="tvplay">▶ Tour automático</button><button class="tvb" id="tvpn" title="Próxima foto">▶</button><button class="tvb" id="tvnr" title="Próximo ambiente">⏭</button><button class="tvb" id="tvfull" title="Ampliar a foto original">Foto original</button><span id="tvcnt"></span></div>
<div id="tvth"></div><div class="tvprog"><i id="tvbar"></i></div>
<small class="tvnote">Imersão reconstruída a partir das fotografias e dos vídeos convencionais da vistoria, com profundidade estimada. Não utiliza captura 360°, que adota outra metodologia de levantamento e detalhamento sistêmico.</small></div>`;

let stops=null,built=false,E,rn,cam,slots,cur=0,si=0,playing=false,raf=0,T0=0,slideT=0,tr=null,seq=0;
let yaw=0,pit=0,zoom=1,yM=0,pM=0,lastIn=-1e9,gy=null,gyOn=false,tvBase=.5,mapOn=true,mapHit=[];
const SLIDE=5200,TRANS=1150,el=i=>document.getElementById(i);

function build(){
 stops=[];const seen=new Map();
 V.items.forEach(x=>{if(!x.sheet||!x.room||!(x.fotos||[]).length)return;const k=x.sheet+'|'+x.room;let s=seen.get(k);
  if(!s){s={sheet:x.sheet,room:x.room,slides:[],vid:null,cnt:{}};seen.set(k,s);stops.push(s)}
  s.cnt[x.grav]=(s.cnt[x.grav]||0)+1;
  x.fotos.forEach(f=>{if(s.slides.some(q=>q.f===f))return;s.slides.push({f,cap:x.tit,grav:x.grav});const m=VRE.exec(f);if(m&&!s.vid)s.vid=m[1]})});
 const so=id=>{const i=all.findIndex(s=>s.id===id);return i<0?99:i},ro=(id,n)=>{const s=all.find(s=>s.id===id),i=s?s.rooms.findIndex(r=>r.n===n):-1;return i<0?999:i};
 stops.sort((a,b)=>so(a.sheet)-so(b.sheet)||ro(a.sheet,a.room)-ro(b.sheet,b.room));
 stops.forEach(s=>{if(s.vid)s.slides.unshift({v:s.vid,cap:'Vídeo real do percurso neste ambiente',grav:'info'})});
}
function dom(){
 const st=document.createElement('style');st.textContent=CSS;document.head.append(st);
 E=document.createElement('div');E.id='tv';E.hidden=true;E.innerHTML=HTML;document.body.append(E);
 const lg=document.querySelector('#t3brand img');if(lg)el('tvlogo').src=lg.src;
 el('tvx').onclick=close;el('tvpp').onclick=()=>{stop();go(cur,si-1)};el('tvpn').onclick=()=>{stop();go(cur,si+1)};
 el('tvpr').onclick=()=>{stop();room(cur-1)};el('tvnr').onclick=()=>{stop();room(cur+1)};
 el('tvplay').onclick=()=>playing?stop():play();
 el('tvmore').onclick=()=>{stop();const s=stops[cur];openD(s.sheet,s.room);el('drawer').style.zIndex=12};
 el('tvfull').onclick=()=>{stop();const s=stops[cur],l=s.slides.filter(x=>x.f).map(x=>({f:x.f,cap:s.room+' — '+x.cap})),sl=s.slides[si];lbOpen(l,Math.max(0,l.findIndex(x=>x.f===sl.f)))};
 el('tvmb').onclick=e=>{mapOn=!mapOn;e.target.setAttribute('aria-pressed',mapOn);el('tvmap').hidden=!mapOn};
 el('tvmap').onclick=e=>{const r=e.target.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top,h=mapHit.find(q=>x>=q.x&&x<=q.x+q.w&&y>=q.y&&y<=q.y+q.h);if(h){stop();room(h.i)}};
 const v=el('tvv');v.onended=()=>{if(playing)next();else go(cur,si+1)};v.onclick=()=>v.paused?v.play():v.pause();
 if(window.DeviceOrientationEvent&&matchMedia('(pointer:coarse)').matches){el('tvgy').hidden=false;el('tvgy').onclick=gyro}
 if(innerWidth<700){el('tvgy').textContent='Giro';el('tvx').textContent='✕';mapOn=false;el('tvmb').setAttribute('aria-pressed',false);el('tvmap').hidden=true}
 input();addEventListener('resize',()=>{if(!E.hidden)size()});
 addEventListener('keydown',e=>{if(E.hidden||!el('lb').hidden)return;const k=e.key;
  if(k==='Escape'){if(!el('drawer').hidden)el('drawer').hidden=true;else close()}else if(k==='ArrowRight'){stop();go(cur,si+1)}else if(k==='ArrowLeft'){stop();go(cur,si-1)}
  else if(k==='ArrowDown'||k==='PageDown'){stop();room(cur+1)}else if(k==='ArrowUp'||k==='PageUp'){stop();room(cur-1)}else if(k===' '){e.preventDefault();playing?stop():play()}else if(k==='h'){E.classList.toggle('clean')}});
}
function gl(){
 const c=el('tvc');rn=new THREE.WebGLRenderer({canvas:c,antialias:true,powerPreference:'high-performance'});rn.setPixelRatio(Math.min(devicePixelRatio||1,2));rn.autoClear=false;rn.setClearColor(0x0b0d10,1);
 cam=new THREE.PerspectiveCamera(60,1,.05,200);cam.rotation.order='YXZ';
 const flat=new THREE.DataTexture(new Uint8Array([128,128,128,255]),1,1);flat.needsUpdate=true;
 const mk=()=>{const sc=new THREE.Scene(),u={map:{value:null},dm:{value:flat},tn:{value:new THREE.Vector2(.67,.4)},zn:{value:1.15},zf:{value:9},op:{value:1}};
  const mat=new THREE.ShaderMaterial({uniforms:u,transparent:true,depthWrite:true,
   vertexShader:'uniform sampler2D dm;uniform vec2 tn;uniform float zn,zf;varying vec2 vUv;void main(){vUv=uv;float d=texture2D(dm,uv).r;float Z=1./mix(1./zf,1./zn,d);vec3 p=vec3((uv.x-.5)*2.*tn.x,(uv.y-.5)*2.*tn.y,-1.)*Z;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}',
   fragmentShader:'uniform sampler2D map;uniform float op;varying vec2 vUv;void main(){float e=min(min(vUv.x,1.-vUv.x),min(vUv.y,1.-vUv.y));gl_FragColor=vec4(texture2D(map,vUv).rgb,op*smoothstep(0.,.035,e));}'});
  const mesh=new THREE.Mesh(new THREE.PlaneGeometry(1,1,150,150),mat);mesh.frustumCulled=false;mesh.renderOrder=2;
  const bm=new THREE.MeshBasicMaterial({side:THREE.BackSide,transparent:true,depthWrite:false,color:0x222222}),bg=new THREE.Mesh(new THREE.SphereGeometry(60,32,16),bm);bg.rotation.y=Math.PI/2;bg.renderOrder=1;
  sc.add(bg,mesh);return {sc,u,mesh,bg,bm,tex:null,dtex:null,btex:null,a:1,tx:.67,ty:.4,ok:false}};
 slots=[mk(),mk()];
}
function size(){const w=E.clientWidth,h=E.clientHeight;rn.setSize(w,h,false);cam.aspect=w/h;fit()}
function fit(){const s=slots[0];if(!s.ok)return;const A=cam.aspect;tvBase=Math.max(Math.min(s.ty,s.tx/A),.58*s.ty,.58*s.tx/A);lim()}
function lim(){const s=slots[0],tv=tvBase/zoom,A=cam.aspect;cam.fov=2*Math.atan(tv)*180/Math.PI;cam.updateProjectionMatrix();
 yM=Math.max(0,Math.atan(s.tx)-Math.atan(tv*A));pM=Math.max(0,Math.atan(s.ty)-Math.atan(tv))}
const ease=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2,clamp=(v,a)=>Math.max(-a,Math.min(a,v));
function loadImg(src){return new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>r(null);i.src=src})}
const cache=new Map();
let pack=null;
function depth(f){pack=pack||fetch('d.pack').then(r=>r.ok?r.arrayBuffer():null).then(b=>{if(!b)return null;const n=new DataView(b).getUint32(0,true);return {b,o:4+n,i:JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n)))}}).catch(()=>null);
 return pack.then(p=>{const e=p&&p.i[f];if(!e)return null;const u=URL.createObjectURL(new Blob([new Uint8Array(p.b,p.o+e[0],e[1])],{type:'image/png'}));return loadImg(u).then(i=>(URL.revokeObjectURL(u),i))})}
function fetchSlide(f){if(!cache.has(f)){cache.set(f,Promise.all([loadImg('v/'+f+'.jpg'),depth(f)]));if(cache.size>10)cache.delete(cache.keys().next().value)}return cache.get(f)}
function setSlot(s,img,dimg){
 [s.tex,s.dtex,s.btex].forEach(t=>t&&t.dispose());
 const t=new THREE.Texture(img);t.generateMipmaps=false;t.minFilter=t.magFilter=THREE.LinearFilter;t.needsUpdate=true;s.tex=t;s.u.map.value=t;
 if(dimg){const d=new THREE.Texture(dimg);d.generateMipmaps=false;d.minFilter=d.magFilter=THREE.LinearFilter;d.needsUpdate=true;s.dtex=d;s.u.dm.value=d}else s.dtex=null;
 const a=img.width/img.height,L=Math.max(a,1/a)>1.9?.84:.675;s.a=a;if(a>=1){s.tx=L;s.ty=L/a}else{s.ty=L;s.tx=L*a}s.u.tn.value.set(s.tx,s.ty);
 const c=document.createElement('canvas'),x=c.getContext('2d');c.width=256;c.height=128;x.filter='blur(14px) brightness(.5) saturate(.8)';x.drawImage(img,-24,-24,304,176);
 s.btex=new THREE.CanvasTexture(c);s.bm.map=s.btex;s.bm.color.set(0xffffff);s.bm.needsUpdate=true;s.ok=true}
function frame(now){raf=requestAnimationFrame(frame);if(E.hidden)return;const t=(now-T0)/1000,s=stops[cur],sl=s.slides[si];
 if(playing&&!tr&&!sl.v){const p=(now-slideT)/SLIDE;el('tvbar').style.width=Math.min(100,p*100)+'%';if(p>=1)next()}
 if(sl.v&&playing){const v=el('tvv');if(v.duration)el('tvbar').style.width=(v.currentTime/v.duration*100)+'%'}
 if(E.classList.contains('vid')&&!tr)return;
 const idle=now-lastIn>3500&&!gyOn;
 if(idle){const ty=yM*.85*Math.sin(t*.22),tp=pM*.8*Math.sin(t*.17+1.3);yaw+=(ty-yaw)*.012;pit+=(tp-pit)*.012}
 if(gyOn&&gy){yaw+=(clamp(gy.y,yM+.05)-yaw)*.2;pit+=(clamp(gy.p,pM+.05)-pit)*.2}
 yaw=clamp(yaw,yM+.02);pit=clamp(pit,pM+.02);
 const push=Math.min(1,(now-slideT)/9000),px=.09*Math.sin(t*.55)-yaw*.5,py=.035*Math.sin(t*.4+.7)+pit*.3,pz=.12-.42*ease(push);
 cam.rotation.set(pit,yaw,0);rn.clear();
 if(tr){const k=Math.min(1,(now-tr.t0)/tr.dur),e=ease(k),o=slots[1],n=slots[0];
  if(o.ok){cam.position.set(tr.px,tr.py,tr.pz-tr.walk*e);cam.rotation.set(tr.pit*(1-e),tr.yaw*(1-e),0);o.u.op.value=1;o.bm.opacity=1;rn.render(o.sc,cam);rn.clearDepth()}
  cam.rotation.set(pit,yaw,0);cam.position.set(px,py,pz+tr.back*(1-e));const a=Math.min(1,Math.max(0,(k-.18)/.7));n.u.op.value=a;n.bm.opacity=a;rn.render(n.sc,cam);
  if(k>=1){tr=null;n.u.op.value=1;n.bm.opacity=1}return}
 cam.position.set(px,py,pz);slots[0].u.op.value=1;slots[0].bm.opacity=1;if(slots[0].ok)rn.render(slots[0].sc,cam)}
function input(){const c=el('tvc'),ps=new Map();let pd=0,mv=false,st=null;
 c.addEventListener('pointerdown',e=>{c.setPointerCapture(e.pointerId);ps.set(e.pointerId,e);mv=false;st=[e.clientX,e.clientY];pd=0});
 c.addEventListener('pointermove',e=>{if(!ps.has(e.pointerId))return;const o=ps.get(e.pointerId);ps.set(e.pointerId,e);lastIn=performance.now();
  if(Math.hypot(e.clientX-st[0],e.clientY-st[1])>6)mv=true;
  if(ps.size===1){const k=cam.fov*Math.PI/180/E.clientHeight;yaw=clamp(yaw+(e.clientX-o.clientX)*k,yM+.02);pit=clamp(pit+(e.clientY-o.clientY)*k,pM+.02)}
  else if(ps.size===2){const a=[...ps.values()],d=Math.hypot(a[0].clientX-a[1].clientX,a[0].clientY-a[1].clientY);if(pd){zoom=Math.max(.7,Math.min(3.2,zoom*d/pd));lim()}pd=d;mv=true}});
 const up=e=>{const was=ps.size;ps.delete(e.pointerId);pd=0;if(was===1&&!mv&&e.type==='pointerup')E.classList.toggle('clean')};c.addEventListener('pointerup',up);c.addEventListener('pointercancel',up);
 c.addEventListener('wheel',e=>{e.preventDefault();lastIn=performance.now();zoom=Math.max(.7,Math.min(3.2,zoom*Math.exp(-e.deltaY*.0012)));lim()},{passive:false})}
async function gyro(){const b=el('tvgy');if(gyOn){gyOn=false;b.setAttribute('aria-pressed',false);return}
 try{if(DeviceOrientationEvent.requestPermission&&await DeviceOrientationEvent.requestPermission()!=='granted')return}catch(e){return}
 let a0=null,b0=null;gy={y:0,p:0};gyOn=true;b.setAttribute('aria-pressed',true);
 if(!gyro.on){gyro.on=true;addEventListener('deviceorientation',e=>{if(!gyOn||e.alpha==null)return;const land=Math.abs(screen.orientation?screen.orientation.angle:0)===90;
  const a=e.alpha,bt=land?e.gamma*(screen.orientation.angle===90?-1:1):e.beta;if(gyro.reset||a0===null){a0=a;b0=bt;gyro.reset=false}
  let dy=a-a0;dy=((dy+180)%360+360)%360-180;gy.y=dy*Math.PI/180*.9;gy.p=(bt-b0)*Math.PI/180*.9})}
 gyro.reset=true}
function ui(){const s=stops[cur],sl=s.slides[si];el('tvn').textContent=s.room;el('tvs').textContent=sheetName(s.sheet)+' · ambiente '+(cur+1)+' de '+stops.length;
 el('tvcap').textContent=sl.cap;const g=el('tvg');g.textContent=sl.v?'Vídeo':GL[sl.grav];g.style.background=GC[sl.grav]||'#607080';
 el('tvcnt').textContent=(sl.v?'Vídeo':'Foto')+' '+(si+1)+' de '+s.slides.length;el('tvfull').hidden=!!sl.v;
 [...el('tvth').children].forEach((b,i)=>b.classList.toggle('on',i===si));const on=el('tvth').children[si];if(on)on.scrollIntoView({block:'nearest',inline:'center',behavior:'smooth'})}
function thumbs(){const s=stops[cur],th=el('tvth');th.innerHTML='';s.slides.forEach((sl,i)=>{const b=document.createElement('button'),im=new Image();im.loading='lazy';im.alt=sl.cap;im.src=sl.v?'vd/'+sl.v+'.jpg':'v/'+sl.f+'-t.jpg';if(sl.v)b.className='v';b.title=sl.cap;b.append(im);b.onclick=()=>{stop();go(cur,i)};th.append(b)})}
function title(){const s=stops[cur],tt=el('tvtt');let h='<b></b><span></span>';['grave','media','leve','bom'].forEach(k=>{if(s.cnt[k])h+=`<i style="background:${GC[k]}">${s.cnt[k]} ${GL[k].toLowerCase()}${s.cnt[k]>1&&k!=='bom'?'s':''}</i>`});
 tt.innerHTML=h;tt.querySelector('b').textContent=s.room;tt.querySelector('span').textContent=sheetName(s.sheet);tt.classList.add('on');clearTimeout(title.t);title.t=setTimeout(()=>tt.classList.remove('on'),2300)}
function map(){const c=el('tvmap'),s=stops[cur],sh=all.find(x=>x.id===s.sheet);mapHit=[];if(!sh){c.style.display='none';return}c.style.display='';
 const P=8,HD=20,mw=innerWidth<700?150:210,k=Math.min(mw/sh.W,(innerWidth<700?150:190)/sh.H),W=Math.round(sh.W*k+2*P),H=Math.round(sh.H*k+2*P+HD),r=Math.min(2,devicePixelRatio||1);
 c.width=W*r;c.height=H*r;c.style.width=W+'px';c.style.height=H+'px';const x=c.getContext('2d');x.scale(r,r);x.font='700 10.5px Montserrat,Arial';x.fillStyle='#1d2430';x.fillText(sheetName(s.sheet),P,13);
 x.translate(P,P+HD-4);
 if(sh.out){x.beginPath();sh.out.forEach(([a,b],i)=>i?x.lineTo(a*k,b*k):x.moveTo(a*k,b*k));x.closePath();x.fillStyle='#f4f4f1';x.fill()}
 sh.rooms.forEach(o=>{if(!o.n&&o.k!=='circ')return;const i=stops.findIndex(q=>q.sheet===s.sheet&&q.room===o.n),on=o.n===s.room;
  x.fillStyle=on?'#e5483f':i>=0?(KCOL[o.k]||'#ddd'):'#e9e9e5';x.fillRect(o.x*k,o.y*k,o.w*k,o.h*k);x.strokeStyle=on?'#7d130d':'#8a8f98';x.lineWidth=on?1.6:.6;x.strokeRect(o.x*k,o.y*k,o.w*k,o.h*k);
  if(i>=0)mapHit.push({x:o.x*k+P,y:o.y*k+P+HD-4,w:o.w*k,h:o.h*k,i})});
 if(sh.out){x.beginPath();sh.out.forEach(([a,b],i)=>i?x.lineTo(a*k,b*k):x.moveTo(a*k,b*k));x.closePath();x.strokeStyle='#1d2430';x.lineWidth=1.4;x.stroke()}
 const o=sh.rooms.find(q=>q.n===s.room);if(o){x.beginPath();x.arc((o.x+o.w/2)*k,(o.y+o.h/2)*k,3.2,0,7);x.fillStyle='#fff';x.fill()}}
function room(i,k=0){const n=stops.length;cur=((i%n)+n)%n;const s=stops[cur];if(k<0)k=s.slides.length-1;thumbs();map();title();go(cur,k,true)}
async function go(c,i,walk){const s=stops[c];
 if(i>=s.slides.length)return room(c+1);if(i<0)return room(c-1,-1);
 cur=c;si=i;const sl=s.slides[i],my=++seq,v=el('tvv');ui();el('tvbar').style.width='0';
 if(sl.v){E.classList.add('vid');v.src='vd/'+sl.v+'.mp4';v.currentTime=0;v.play().catch(()=>{});slideT=performance.now();pre();return}
 E.classList.remove('vid');v.pause();
 const ld=el('tvload');const lt=setTimeout(()=>{if(my===seq)ld.textContent='Carregando a imagem…'},350);
 const [img,dimg]=await fetchSlide(sl.f);clearTimeout(lt);ld.textContent='';if(my!==seq)return;if(!img){if(playing)next();return}
 const now=performance.now(),o=slots[0];slots=[slots[1],slots[0]];
 tr={t0:now,dur:walk?TRANS*1.35:TRANS,walk:walk?1.5:.85,back:walk?.9:.55,px:cam.position.x,py:cam.position.y,pz:cam.position.z,yaw,pit};
 setSlot(slots[0],img,dimg);zoom=1;yaw*=.3;pit*=.3;fit();slideT=now;pre()}
function pre(){const s=stops[cur],n=s.slides[si+1]||(stops[(cur+1)%stops.length].slides.find(x=>x.f));if(n&&n.f)fetchSlide(n.f)}
function next(){const s=stops[cur];if(si+1<s.slides.length)go(cur,si+1);else room(cur+1)}
function play(){playing=true;el('tvplay').textContent='⏸ Pausar';slideT=performance.now();const sl=stops[cur].slides[si];if(sl.v)el('tvv').play().catch(()=>{})}
function stop(){if(!playing)return;playing=false;el('tvplay').textContent='▶ Tour automático';el('tvbar').style.width='0'}
function close(){stop();cancelAnimationFrame(raf);raf=0;el('tvv').pause();E.hidden=true;document.body.classList.remove('tvon');el('drawer').style.zIndex=''}
function open(sheet,room_,auto,foto){if(!stops)build();if(!stops.length)return;
 load3(()=>{if(!built){dom();gl();built=true}E.hidden=false;E.classList.remove('clean');document.body.classList.add('tvon');size();T0=performance.now();lastIn=-1e9;
  let i=sheet?stops.findIndex(s=>s.sheet===sheet&&s.room===room_):0;if(i<0)i=0;slots.forEach(s=>s.ok=false);tr=null;if(!raf)raf=requestAnimationFrame(frame);room(i,foto?Math.max(0,stops[i].slides.findIndex(x=>x.f===foto)):0);if(auto)play()})}
window.TourV={open,has:(sh,r)=>{if(!stops)build();return stops.some(s=>s.sheet===sh&&s.room===r)},start:()=>open(null,null,true),close};
})();
