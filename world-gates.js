/* CELESTIA WORLD UNION III — seasonal echoes on a real return through the cloud gate. */
'use strict';
(()=>{const script=document.currentScript,kind=script?.dataset.world,root=new URL('./',script.src),$=id=>document.getElementById(id),stage=$('stage');if(!['home','peach','snow'].includes(kind)||!stage)return;
const site=kind==='home'?[-1.65,1.65]:[0,4.55],radius=kind==='home'?1.35:1.30;
const destinations={home:{label:'归心岛',url:root.href},peach:{label:'世外桃源',url:new URL('peach/',root).href},snow:{label:'雪隐境',url:new URL('snow/',root).href}};
const choices=kind==='home'?['peach','snow']:['home'];let scene=null,observer=null,raf=0,stopped=false,ready=false,near=false,reason='loading',last=0,meshList=[],mats=[];
const style=document.createElement('style');style.textContent=`
#worldGate{position:absolute;right:var(--safe-r,12px);bottom:calc(var(--safe-b,10px) + 54px);z-index:4;max-width:calc(100% - 24px);display:flex;flex-direction:column;align-items:flex-end;gap:4px}
#worldGate[hidden]{display:none!important}#worldGate .gateLabel{font-size:11px;color:#405e61;background:#fff9eced;padding:4px 10px;border-radius:11px;pointer-events:none}
#worldGate .gateChoices{display:flex;gap:6px}#worldGate button,#worldGateMenu button{height:44px;min-width:94px;padding:0 12px;border-radius:16px;font-size:13px;font-weight:700;touch-action:manipulation}
#worldGate button[data-to="peach"],#worldGateMenu button[data-to="peach"]{background:#fae3e4;color:#784b63}#worldGate button[data-to="snow"],#worldGateMenu button[data-to="snow"]{background:#e0f0f6;color:#3d6179}
#worldGate button[data-to="home"],#worldGateMenu button[data-to="home"]{background:#e4efd9;color:#456249}#worldGateMenu{display:flex;flex-wrap:wrap;align-items:center;gap:6px;padding:8px 0 10px;border-bottom:1px solid #b5c6b580;margin-bottom:6px}
#worldGateMenu span{flex:1;min-width:70px;font-size:12px}#stage[data-dream="true"] #worldGate,#stage[data-swing="true"] #worldGate{display:none!important}
#worldGateNotice{position:absolute;left:50%;top:24%;transform:translateX(-50%);max-width:86%;z-index:9;background:#fff9ed;color:#405e61;border-radius:12px;padding:9px 14px;font-size:13px;pointer-events:none}#worldGateNotice[hidden]{display:none}
#worldPassage{position:absolute;inset:0;z-index:8;display:grid;place-items:center;pointer-events:none;opacity:0;transition:opacity .18s ease;background:radial-gradient(ellipse at 50% 42%,#fffdf5 0%,#e9f3ed 42%,#cbdde6 100%);color:#48656b;text-align:center}
#worldPassage[data-phase="departing"]{z-index:12;pointer-events:auto;opacity:1}
#worldPassage[data-phase="arriving"]{opacity:1}
#worldPassage[hidden]{display:none!important}
#worldPassage .passageWords{padding:20px;letter-spacing:.08em}#worldPassage strong{display:block;font-size:clamp(23px,4vw,34px);margin:9px 0 7px}#worldPassage small{font-size:12px;letter-spacing:.12em}
@media(prefers-reduced-motion:reduce){#worldPassage{transition:none}}
@media(max-width:480px){#worldGate .gateChoices{flex-wrap:wrap;justify-content:flex-end}#worldGate button{min-width:84px;padding:0 8px}}
`;document.head.append(style);
const panel=document.createElement('section');panel.id='worldGate';panel.hidden=true;panel.setAttribute('aria-label',kind==='home'?'云门 · 选择去处':'归途云门');
const title=document.createElement('span');title.className='gateLabel';title.textContent=kind==='home'?'云门 · 随心往返':'云门 · 归心';panel.append(title);const buttons=document.createElement('div');buttons.className='gateChoices';panel.append(buttons);stage.append(panel);
const notice=document.createElement('div');notice.id='worldGateNotice';notice.hidden=true;notice.setAttribute('role','status');stage.append(notice);let noticeTimer=0;
const handoffKey='celestia:union:travel:v2:'+root.pathname,reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const allowed={quality:['auto','smooth','high'],joystick:['floating','fixed'],sky:['day','dusk','night'],view:['orbit','pan']};
let departing=false,departTimer=0,recoverTimer=0,arrivalTimer=0,received=null,applied=null,travelRecord=null,storageOK=true;
let sceneDisposed=false,lastPrefs=null,geometrySnapshot=[],departureSnapshot=null;
let echoMeshes=[],echoMats=[],echoObserver=null,echoStart=0,echoMeta={kind:null,active:false,created:0,disposed:0,materialsDisposed:0,triangles:0,elapsed:0,reduced:reduce,samples:[]};
const clone=v=>v==null?null:JSON.parse(JSON.stringify(v));
const passage=document.createElement('div');passage.id='worldPassage';passage.hidden=true;passage.setAttribute('role','status');const words=document.createElement('div');words.className='passageWords';const small=document.createElement('small'),heading=document.createElement('strong'),line=document.createElement('small');words.append(small,heading,line);passage.append(words);stage.append(passage);
function validPrefs(p){return !!p&&Object.keys(allowed).every(k=>allowed[k].includes(p[k]))}
function readPrefs(s){return {quality:s.quality,joystick:kind==='home'?s.joystickMode:s.joystick,sky:kind==='home'?s.atmosphere?.sky:s.sky,view:$('panMode')?.getAttribute('aria-pressed')==='true'?'pan':'orbit'}}
function showPassage(phase,to){passage.dataset.phase=phase;small.textContent=phase==='departing'?'云门 · 随风而行':'云门 · 已至';heading.textContent=destinations[to].label;line.textContent=phase==='departing'?'云海相送，山水有约':'不必匆忙，且随心漫游';passage.hidden=false;}
function clearReceipt(){try{sessionStorage.removeItem(handoffKey)}catch{storageOK=false}}
function takeReceipt(){try{const raw=sessionStorage.getItem(handoffKey);if(!raw)return null;sessionStorage.removeItem(handoffKey);const v=JSON.parse(raw);if(v.v!==2||v.to!==kind||v.from===kind||!destinations[v.from]||!Number.isFinite(v.at)||Date.now()-v.at<0||Date.now()-v.at>120000||!validPrefs(v.prefs))return null;return v}catch{storageOK=false;return null}}
received=takeReceipt();if(received)showPassage('arriving',kind);
function restorePrefs(s){if(!received)return;const p=received.prefs;for(const [key,id] of [['quality','quality'],['joystick','joystickMode'],['sky','skyMode'],['view','panMode']]){for(let i=0;i<3&&readPrefs(state()||s)[key]!==p[key];i++){$(id)?.click()}}
applied=readPrefs(state()||s);
}
function hidePassage(){clearTimeout(arrivalTimer);passage.dataset.phase='';if(reduce){passage.hidden=true;return}arrivalTimer=setTimeout(()=>{passage.hidden=true},200)}
function showNotice(message){notice.textContent=message;notice.hidden=false;clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>notice.hidden=true,2600)}
function recover(){departing=false;departureSnapshot=null;clearReceipt();hidePassage();for(const b of document.querySelectorAll('#worldGate button,#worldGateMenu button'))b.disabled=false;showNotice('云路暂歇 · 请稍后再试')}

function state(){if(stopped||sceneDisposed)return null;return kind==='home'?window.celestiaState?.():kind==='peach'?window.peachState?.():window.snowState?.()}
// Root dream is the Star Dream Island object; only the two retreats expose a boolean dream flag.
function quiet(s){return kind==='home'?(s?.atmosphere?.quiet===true||s?.horizon?.quiet===true):s?.dream===true}
function available(s){return !!s&&s.frames>0&&!s.menuOpen&&!s.done&&!quiet(s)&&stage.dataset.swing!=='true'&&!s.life?.dialog&&!document.hidden&&$('loading')?.hidden&&$('rotatePrompt')?.hidden}
function travel(to,viaMenu,event){const s=state();if(!choices.includes(to)||!ready||stopped||departing||!s||(kind!=='home'&&quiet(s))||stage.dataset.swing==='true')return;if(!viaMenu&&(!available(s)||Math.hypot(s.position[0]-site[0],s.position[1]-site[1])>radius+.05))return;
if(navigator.onLine===false){showNotice('云路暂歇 · 联网后再前往');return}
departing=true;const prefs=readPrefs(s);lastPrefs=clone(prefs);travelRecord={v:2,from:kind,to,at:Date.now(),prefs};departureSnapshot={from:kind,to,viaMenu,position:[...s.position],walkable:s.walkable,preferences:clone(prefs),trusted:event?.isTrusted===true,at:performance.now()};try{if(validPrefs(prefs))sessionStorage.setItem(handoffKey,JSON.stringify(travelRecord));else clearReceipt()}catch{storageOK=false}
for(const b of document.querySelectorAll('#worldGate button,#worldGateMenu button'))b.disabled=true;
showPassage('departing',to);const navigate=()=>{if(stopped)return;if(navigator.onLine===false){recover();return}try{location.assign(destinations[to].url);recoverTimer=setTimeout(recover,15000)}catch{recover()}};
if(reduce)navigate();else departTimer=setTimeout(navigate,180);
}
function makeButton(to,viaMenu){const b=document.createElement('button');b.type='button';b.id=(viaMenu?'gateMenu-':'gate-')+to;b.dataset.to=to;b.textContent=(to==='home'?'返回':'前往')+destinations[to].label;b.addEventListener('click',e=>travel(to,viaMenu,e));return b}
for(const to of choices)buttons.append(makeButton(to,false));const menu=document.createElement('div');menu.id='worldGateMenu';const label=document.createElement('span');label.textContent='三境云门';menu.append(label);for(const to of choices)menu.append(makeButton(to,true));$('settingsMenu')?.querySelector('.settingsScroll')?.prepend(menu);
function makeHomeGate(B,s){const V=B.Vector3,C=B.Color3,mat=(name,color,glow)=>{const m=new B.StandardMaterial('UNION_'+name,s);m.diffuseColor=C.FromHexString(color);m.emissiveColor=m.diffuseColor.scale(glow);m.specularColor=new C(.12,.12,.12);mats.push(m);return m},jade=mat('jade','#D5E7D3',.14),gold=mat('rim','#DDBE83',.20),pink=mat('peach','#F0ABC5',.22),ice=mat('snow','#BBDDF4',.25);
const put=(q,x,y,z,m)=>{q.name='UNION_'+q.name;q.position.set(x,y,z);q.material=m;q.isPickable=false;q.receiveShadows=true;meshList.push(q);return q};
const [x,z]=site;put(B.MeshBuilder.CreateTorus('floor-ring',{diameter:1.27,thickness:.045,tessellation:24},s),x,.055,z,gold);
put(B.MeshBuilder.CreateTorus('moon-gate',{diameter:1.22,thickness:.095,tessellation:24},s),x,.94,z,jade).rotation.x=Math.PI/2;
for(const sign of [-1,1]){const p=put(B.MeshBuilder.CreateSphere(sign<0?'peach-light':'snow-light',{diameter:.23,segments:6},s),x+sign*.47,1.42,z,sign<0?pink:ice);p.scaling.y=1.25;put(B.MeshBuilder.CreateSphere('footstone',{diameter:1,segments:5},s),x+sign*.56,.085,z,gold).scaling.set(.23,.16,.25)}
}

/* Small original open-surface meshes: curved peach petal or six pointed ice arms.
   Shared geometry and material palette; no textures, collision, picking or shadows. */
function beginEcho(){
 if(kind!=='home'||!received||!['peach','snow'].includes(received.from)||sceneDisposed||stopped)return;
 const B=window.BABYLON,flower=received.from==='peach',type=flower?'petal':'snow',duration=reduce?4000:12000;
 let positions=[],indices=[];
 if(flower){
  positions=[0,0,.035, -.40,-.25,0, -.51,.15,.012, -.31,.49,0,0,.61,-.025,.31,.49,0,.51,.15,.012,.40,-.25,0,0,-.62,-.025];
  for(let i=1;i<=8;i++)indices.push(0,i,i===8?1:i+1);
 }else{
  for(let i=0;i<6;i++){const a=i*Math.PI/3,c=Math.cos(a),s=Math.sin(a),p=positions.length/3;
   positions.push(0,0,0, c*.48-s*.095,s*.48+c*.095,0,c*.78,s*.78,0,c*.48+s*.095,s*.48-c*.095,0);
   indices.push(p,p+1,p+2,p,p+2,p+3);
  }
 }
 const normals=[];B.VertexData.ComputeNormals(positions,indices,normals);
 const mesh=new B.Mesh('UNION_ECHO_'+type+'_0',scene),data=new B.VertexData();data.positions=positions;data.indices=indices;data.normals=normals;data.applyToMesh(mesh);
 const palette=flower?['#F4AFCB','#FAD9E3']:['#D8F1FF','#F4FBFF'];
 echoMats=palette.map((hex,i)=>{const m=new B.StandardMaterial('UNION_ECHO_'+type+'_mat_'+i,scene);m.diffuseColor=B.Color3.FromHexString(hex);m.emissiveColor=m.diffuseColor.scale(.72);m.disableLighting=true;m.backFaceCulling=false;m.specularColor.set(0,0,0);m.alpha=0;return m});
 echoMeshes=Array.from({length:12},(_,i)=>{const m=i===0?mesh:mesh.clone('UNION_ECHO_'+type+'_'+i);m.material=echoMats[i%2];m.isPickable=false;m.checkCollisions=false;m.receiveShadows=false;m.alwaysSelectAsActiveMesh=false;const size=(flower?.13:.16)+.012*(i%4);m.scaling.setAll(size);return m});
 echoMeta={kind:type,active:true,created:echoMeshes.length,disposed:0,materialsDisposed:0,triangles:echoMeshes.reduce((n,m)=>n+m.getTotalIndices()/3,0),elapsed:0,reduced:reduce,duration:duration/1000,samples:[],geometry:{positions:[...positions],indices:[...indices],normals:[...normals]},baseline:{meshes:scene.meshes.length-echoMeshes.length,materials:scene.materials.length-echoMats.length}};
 echoStart=performance.now();showNotice(flower?'桃源的花瓣，随你回来了。':'雪隐境的雪花，随你回来了。');
 echoObserver=scene.onBeforeRenderObservable.add(updateEcho);updateEcho();
}
function updateEcho(){
 if(stopped||sceneDisposed||!echoMeta.active)return;
 const t=(performance.now()-echoStart)/1000,limit=echoMeta.duration;echoMeta.elapsed=Math.min(t,limit);
 if(t>=limit){finishEcho();return}
 const motion=reduce?0:t;
 const alpha=Math.min(1,t/.65,(limit-t)/1.7)*.94;for(const m of echoMats)m.alpha=Math.max(0,alpha);
 for(const [i,m] of echoMeshes.entries()){
  const a=i*2.399963229728653,r=.62+.18*(i%5),phase=i*.73;
  const fall=reduce?0:motion*.068;
  m.position.set(Math.cos(a)*r+.20*Math.sin(phase+motion*.72),.38+((i*7)%12)*.107+.12*Math.sin(phase+motion*.58)-fall*.35,2.45+Math.sin(a)*r+.12*Math.cos(phase+motion*.55));
  m.rotation.set(.48+.46*Math.sin(phase+motion*.64),a+motion*.48,.3+.48*Math.cos(phase+motion*.56));
 }
 echoMeta.samples=echoMeshes.map(m=>({position:m.position.asArray(),rotation:m.rotation.asArray(),scale:m.scaling.asArray(),triangles:m.getTotalIndices()/3,pickable:m.isPickable,collision:m.checkCollisions}));echoMeta.alpha=alpha;
}
function finishEcho(){
 if(!echoMeta.active)return;echoMeta.active=false;
 if(!sceneDisposed&&scene){if(echoObserver)scene.onBeforeRenderObservable.remove(echoObserver);for(const m of echoMeshes){m.dispose(false,false);if(m.isDisposed())echoMeta.disposed++}for(const m of echoMats){m.dispose();echoMeta.materialsDisposed++}echoMeta.final={meshes:scene.meshes.length,materials:scene.materials.length};}
 echoObserver=null;echoMeshes=[];echoMats=[];echoMeta.alpha=0;echoMeta.samples=[];
}

function tick(){if(stopped||!scene)return;const now=performance.now();if(now-last<120)return;last=now;const s=state();if(!s)return;lastPrefs=readPrefs(s);near=s.walkable&&Math.hypot(s.position[0]-site[0],s.position[1]-site[1])<=radius;const ok=available(s);reason=!ok?(quiet(s)?'quiet':s.menuOpen?'menu':s.done?'done':stage.dataset.swing==='true'?'swing':s.life?.dialog?'dialog':document.hidden?'hidden':'loading-or-rotate'):near?'near':'far';panel.hidden=!ok||!near;}
function start(){if(stopped)return;const s=state(),B=window.BABYLON;if(!s||!s.frames||!B||!B.EngineStore.LastCreatedScene){if($('retry')?.hidden===false){reason='load-failed';hidePassage();return}raf=requestAnimationFrame(start);return}
scene=B.EngineStore.LastCreatedScene;scene.onDisposeObservable.addOnce(()=>{sceneDisposed=true;echoMeta.active=false;echoObserver=null;echoMeshes=[];echoMats=[]});scene.getEngine().onDisposeObservable.addOnce(()=>{sceneDisposed=true});if(kind==='home')makeHomeGate(B,scene);geometrySnapshot=meshList.map(m=>({name:m.name,position:m.position.asArray(),triangles:m.getTotalIndices()/3,finite:m.getVerticesData(BABYLON.VertexBuffer.PositionKind).every(Number.isFinite),pickable:m.isPickable}));restorePrefs(s);lastPrefs=readPrefs(state()||s);if(received)hidePassage();ready=true;beginEcho();observer=scene.onAfterRenderObservable.add(tick);tick();}
// Diagnostics are pure cached data once disposal begins. Never query a destroyed shadow map or mesh.
window.celestiaGateState=()=>{const live=!stopped&&!sceneDisposed;const s=live?state():null;if(s)lastPrefs=readPrefs(s);return {kind,ready,near,reason,visible:live&&!panel.hidden,passage:{departing,phase:passage.dataset.phase||'',visible:live&&!passage.hidden,received:clone(received),applied:clone(applied),travel:clone(travelRecord),storageOK,reduced:reduce},preferences:clone(lastPrefs),departure:clone(departureSnapshot),echo:clone(echoMeta),site:[...site],radius,stopped,sceneDisposed,diagnosticSource:live?'live':'cached',meshes:geometrySnapshot.length,triangles:geometrySnapshot.reduce((n,m)=>n+m.triangles,0),liveTriangles:live?geometrySnapshot.reduce((n,m)=>n+m.triangles,0):0,materials:mats.length,geometry:clone(geometrySnapshot)}};
addEventListener('pagehide',()=>{finishEcho();stopped=true;cancelAnimationFrame(raf);clearTimeout(noticeTimer);clearTimeout(departTimer);clearTimeout(recoverTimer);clearTimeout(arrivalTimer);if(!sceneDisposed&&scene&&observer)scene.onAfterRenderObservable.remove(observer);observer=null;scene=null;panel.hidden=true;},{once:true});
// Original runtimes dispose on pagehide; a BFCache restore must create a new valid document.
addEventListener('pageshow',e=>{if(e.persisted)location.reload()});raf=requestAnimationFrame(start);
})();