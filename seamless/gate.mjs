// Extracted verbatim geometry/site selection from 3f5c76855b7a77f8af04aa478bd89997c5a50474:world-gates.js; instance probe adapter only.
export function mountGate(kind,realm,activate,canTravel){
const B=BABYLON,scene=realm.scene,stage=realm.scope,meshList=[],mats=[];let site=kind==='home'?[-1.65,1.65]:null,siteProof=null,last=0,pointer=null;
function quayViewProof(B,scene,eye,x,z,y){const from=B.Vector3.FromArray(eye),rows=[.45,1.05,1.4].map(h=>{const d=new B.Vector3(x,y+h,z).subtract(from),len=d.length();if(len<.08)return {h,clear:false,hit:'eye-too-close'};const ray=new B.Ray(from,d.scale(1/len),len-.05),hit=scene.pickWithRay(ray,m=>m.name.startsWith('JIANGNAN_ART_')&&/lime-plaster|ink-tile|tile-eave|courtyard|old-cedar|dark-timber|stone-plinth|warm-plaster|lacquer-red|indigo-cloth|bamboo/.test(m.material?.name||''),false);return {h,clear:!hit?.hit,hit:hit?.pickedMesh?.name||null,distance:hit?.hit?hit.distance:null}});return {eye:[...eye],rows,clear:rows.every(q=>q.clear)}}
// Reuse the previously verified Jiangnan quay coordinate, but revalidate against live geometry.
let selectionTiming=null,selectionInput=null,quayCache=null;
function chooseReturnSite(B,s,st,fast=true){
 const probe=kind==='jiangnan'?realm.api.jiangnanProbe:realm.api.realmProbe;if(typeof probe!=='function')return null;
 const began=performance.now(),counts={candidates:0,probes:0,rays:0},start=st.position,compact=kind==='jiangnan',dirs=compact?[[-1,0],[-1,-.2],[-.8,.3],[0,-1]]:[[0,-1],[-1,0],[1,0],[0,1]];
 const sectors=compact?64:16,candidates=[...dirs,...Array.from({length:sectors},(_,i)=>[Math.cos(i*2*Math.PI/sectors),Math.sin(i*2*Math.PI/sectors)])];
 const distances=compact?[1.05,1.4,1.75,2.15,2.5,3,3.5,4]:[1.75,2.15,2.5,1.4];
 const checked=(x,z)=>{counts.probes++;return probe(x,z)};
 function check(x,z,scale){counts.candidates++;const p=checked(x,z),footprintRadius=(compact?.76:.74)*scale;
  if(!p.walkable||compact&&x>start[0]+.1)return null;
  const rim=Array.from({length:16},(_,i)=>checked(x+footprintRadius*Math.cos(i*Math.PI/8),z+footprintRadius*Math.sin(i*Math.PI/8)));
  if(!rim.every(q=>q.walkable&&Math.abs(q.surface-p.surface)<.22))return null;
  const line=Array.from({length:19},(_,i)=>checked(start[0]+(x-start[0])*i/18,start[1]+(z-start[1])*i/18));
  if(!line.every(q=>q.walkable))return null;
  let view=null;if(compact&&st.camera?.position){counts.rays+=3;view=quayViewProof(B,s,[st.camera.position[0]+x-start[0],st.camera.position[1]+p.surface-st.surface,st.camera.position[2]+z-start[1]],x,z,p.surface)}
  if(compact&&!view?.clear)return null;
  return {site:[x,z],modelScale:scale,proof:{start:[...start],line,rim,y:p.surface,modelScale:scale,footprintRadius,...(compact?{view}:{})}};
 }
 const finish=(result,method)=>({result,method,ms:performance.now()-began,...counts});
 let attempted=false;
 if(fast&&compact&&Math.hypot(start[0]-7,start[1]-4.675264540980383)<1e-7){attempted=true;const known=check(start[0]-1.05,start[1],.8);if(known)return finish(known,'verified-site')}
 for(const scale of compact?[1,.8,.65,.55]:[1])for(const distance of distances)for(const [dx,dz] of candidates){
  const n=Math.hypot(dx,dz),x=start[0]+dx/n*distance,z=start[1]+dz/n*distance;
  if(attempted&&scale===.8&&Math.abs(x-(start[0]-1.05))<1e-9&&Math.abs(z-start[1])<1e-9)continue;
  const result=check(x,z,scale);if(result)return finish(result,'search');
 }
 return finish(null,'none');
}
function cachedQuayView(B,s,st){const p=st.camera.position,key=JSON.stringify([p,st.position,st.surface]);if(quayCache?.key===key)return quayCache.value;const value=quayViewProof(B,s,p,st.position[0],st.position[1],st.surface);quayCache={key,value};return value}
function makeReturnGate(B,s,st){selectionInput=kind==='jiangnan'?{position:[...st.position],surface:st.surface,camera:{position:[...st.camera.position]}}:null;
 const selected=chooseReturnSite(B,s,st,true);if(!selected?.result)return;
 const {result,...timing}=selected;selectionTiming=timing;site=result.site;siteProof=result.proof;const modelScale=result.modelScale;
const jade=new B.StandardMaterial('UNION_RETURN_JADE',s),gold=new B.StandardMaterial('UNION_RETURN_GOLD',s);jade.diffuseColor=B.Color3.FromHexString('#d6e7d3');jade.emissiveColor=jade.diffuseColor.scale(.24);gold.diffuseColor=B.Color3.FromHexString('#dfbf85');gold.emissiveColor=gold.diffuseColor.scale(.24);mats.push(jade,gold);
const [x,z]=site,y=siteProof.y,put=(name,m,h,mat)=>{m.name='UNION_RETURN_'+name;m.position.set(x,y+h*modelScale,z);m.scaling.setAll(modelScale);m.material=mat;m.isPickable=false;m.checkCollisions=false;meshList.push(m);return m};
put('floor',B.MeshBuilder.CreateTorus('floor',{diameter:1.22,thickness:.035,tessellation:24},s),.035,gold);
put('arch',B.MeshBuilder.CreateTorus('arch',{diameter:1.4,thickness:.075,tessellation:24},s),.91,jade).rotation.x=Math.PI/2;
for(const sign of [-1,1]){const m=put('foot-'+sign,B.MeshBuilder.CreateSphere('foot',{diameter:.20,segments:5},s),.10,gold);m.position.x+=sign*.66*modelScale}
}

const style=document.createElement('style');style.textContent=`
#worldGate{position:absolute;right:var(--safe-r,12px);bottom:calc(var(--safe-b,10px) + 54px);z-index:4;max-width:calc(100% - 24px);display:flex;flex-direction:column;align-items:flex-end;gap:4px}
#worldGate[hidden]{display:none!important}#worldGate .gateLabel{font-size:11px;color:#405e61;background:#fff9eced;padding:4px 10px;border-radius:11px;pointer-events:none}
#worldGate .gateChoices{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;max-width:min(330px,82vw)}#worldGate .gateChoices:has(>button:only-child){grid-template-columns:1fr}#worldGate button[data-to="jiangnan"],#worldGateMenu button[data-to="jiangnan"]{background:#dceee7;color:#426b60}#worldGate button[data-to="autumn"],#worldGateMenu button[data-to="autumn"]{background:#f6e6cd;color:#835c35}#worldGate button[data-to="moonsea"],#worldGateMenu button[data-to="moonsea"]{background:#e0e6f6;color:#4b608a}#worldGate button,#worldGateMenu button{height:44px;min-width:94px;padding:0 12px;border-radius:16px;font-size:13px;font-weight:700;touch-action:manipulation}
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
@media(max-width:480px){#worldGate .gateChoices{flex-wrap:wrap;justify-content:flex-end}#worldGate .gateChoices{grid-template-columns:repeat(2,minmax(0,1fr))}#worldGate button{min-width:84px;padding:0 8px}}
`;stage.append(style);
function makeHomeGate(B,s){const V=B.Vector3,C=B.Color3,mat=(name,color,glow)=>{const m=new B.StandardMaterial('UNION_'+name,s);m.diffuseColor=C.FromHexString(color);m.emissiveColor=m.diffuseColor.scale(glow);m.specularColor=new C(.12,.12,.12);mats.push(m);return m},jade=mat('jade','#D5E7D3',.14),gold=mat('rim','#DDBE83',.20),pink=mat('peach','#F0ABC5',.22),ice=mat('snow','#BBDDF4',.25);
const put=(q,x,y,z,m)=>{q.name='UNION_'+q.name;q.position.set(x,y,z);q.material=m;q.isPickable=false;q.receiveShadows=true;meshList.push(q);return q};
const [x,z]=site;put(B.MeshBuilder.CreateTorus('floor-ring',{diameter:1.27,thickness:.045,tessellation:24},s),x,.055,z,gold);
put(B.MeshBuilder.CreateTorus('moon-gate',{diameter:1.22,thickness:.095,tessellation:24},s),x,.94,z,jade).rotation.x=Math.PI/2;
for(const sign of [-1,1]){const p=put(B.MeshBuilder.CreateSphere(sign<0?'peach-light':'snow-light',{diameter:.23,segments:6},s),x+sign*.47,1.42,z,sign<0?pink:ice);p.scaling.y=1.25;put(B.MeshBuilder.CreateSphere('footstone',{diameter:1,segments:5},s),x+sign*.56,.085,z,gold).scaling.set(.23,.16,.25)}
}

const panel=document.createElement('section');panel.id='worldGate';panel.hidden=true;panel.setAttribute('aria-label','实验云门');const label=document.createElement('span');label.className='gateLabel';label.textContent='云门 · 随心往返';const buttons=document.createElement('div');buttons.className='gateChoices';const choices=kind==='home'?['peach','snow','jiangnan','autumn','moonsea']:['home'],labels={home:'归心岛',peach:'世外桃源',snow:'雪隐境',jiangnan:'烟雨江南',autumn:'秋山如画',moonsea:'海上生明月'};const controls=[];function makeButton(target,menu=false){const b=document.createElement('button');b.type='button';b.id=(menu?'gateMenu-':'gate-')+target;b.dataset.to=target;b.textContent=(target==='home'?'返回':'前往')+labels[target];b.addEventListener('pointerdown',e=>{if(e.isTrusted){pointer=e.timeStamp;const s=realm.quickState();if(canTravel(target)&&((menu&&s.menuOpen&&!s.dream&&!s.done&&!s.seated)||(!menu&&near(s)&&available(s))))activate('intentPrepare',target)}});b.addEventListener('click',e=>{const handler=performance.now(),s=realm.quickState();if(!e.isTrusted||!canTravel(target)||(!menu&&(!near(s)||!available(s)))||(menu&&(!s.menuOpen||s.dream||s.done||s.seated)))return;const event={click:performance.timeOrigin+e.timeStamp,pointer:performance.timeOrigin+(pointer??e.timeStamp),handler:performance.timeOrigin+handler,trusted:true,position:s.position,viaMenu:menu};pointer=null;activate('travel',target,event)});controls.push(b);return b}for(const t of choices)buttons.append(makeButton(t));panel.append(label,buttons);stage.append(panel);const menu=document.createElement('div');menu.id='worldGateMenu';const mt=document.createElement('span');mt.textContent='六境云门';menu.append(mt);for(const t of choices)menu.append(makeButton(t,true));stage.querySelector('#settingsMenu .settingsScroll')?.prepend(menu);if(kind==='home')makeHomeGate(B,scene);else makeReturnGate(B,scene,realm.state());if(!site||kind!=='home'&&!siteProof)throw Error('no safe gate '+kind);const geometry=meshList.map(m=>({name:m.name,position:m.position.asArray(),triangles:m.getTotalIndices()/3,finite:m.getVerticesData(B.VertexBuffer.PositionKind).every(Number.isFinite),valid:m.getIndices().every(i=>i>=0&&i<m.getTotalVertices()),pickable:m.isPickable,collision:m.checkCollisions}));
const radius=kind==='home'?1.35:.85,near=s=>s.walkable&&Math.hypot(s.position[0]-site[0],s.position[1]-site[1])<=radius,available=s=>realm.active&&!s.dream&&!s.menuOpen&&!s.seated&&!s.done&&!document.hidden&&stage.querySelector('#loading').hidden&&stage.querySelector('#rotatePrompt').hidden;
function tick(){const now=performance.now();if(now-last<120)return;last=now;const s=realm.quickState();panel.hidden=!(near(s)&&available(s));for(const b of controls)b.disabled=!canTravel(b.dataset.to);if(realm.active&&available(s)&&Math.hypot(s.position[0]-site[0],s.position[1]-site[1])<3.6)activate('prepare',kind==='home'?'jiangnan':'home')}
const obs=scene.onAfterRenderObservable.add(tick);scene.onDisposeObservable.addOnce(()=>scene.onAfterRenderObservable.remove(obs));return {inspect(){const s=realm.quickState();return {site,siteProof,selectionTiming,geometry,radius,near:near(s),visible:!panel.hidden,enabled:controls.every(b=>!b.disabled),triangles:geometry.reduce((n,m)=>n+m.triangles,0)}},refresh:tick};
}

export function mountWoodGate(kind,realm,activate,canTravel){
 const stage=realm.scope,other=kind==='peach'?'snow':'peach',choices=['home',other],get=()=>realm.api[kind+'PortalState'](),allowed=s=>realm.active&&s.walkable&&!s.dream&&!s.seated&&!s.dialog&&!s.menuOpen&&!document.hidden&&stage.querySelector('#loading').hidden&&stage.querySelector('#rotatePrompt').hidden;
 let pointer=null;
 const style=document.createElement('style');style.textContent=`
#worldGate{position:absolute;right:var(--safe-r,12px);bottom:calc(var(--safe-b,10px) + 54px);z-index:4;max-width:calc(100% - 24px);display:flex;flex-direction:column;align-items:flex-end;gap:4px}
#worldGate[hidden]{display:none!important}#worldGate .gateLabel{font-size:11px;color:#405e61;background:#fff9eced;padding:4px 10px;border-radius:11px;pointer-events:none}
#worldGate .gateChoices{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;max-width:min(330px,82vw)}#worldGate .gateChoices:has(>button:only-child){grid-template-columns:1fr}#worldGate button[data-to="jiangnan"],#worldGateMenu button[data-to="jiangnan"]{background:#dceee7;color:#426b60}#worldGate button[data-to="autumn"],#worldGateMenu button[data-to="autumn"]{background:#f6e6cd;color:#835c35}#worldGate button[data-to="moonsea"],#worldGateMenu button[data-to="moonsea"]{background:#e0e6f6;color:#4b608a}#worldGate button,#worldGateMenu button{height:44px;min-width:94px;padding:0 12px;border-radius:16px;font-size:13px;font-weight:700;touch-action:manipulation}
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
@media(max-width:480px){#worldGate .gateChoices{flex-wrap:wrap;justify-content:flex-end}#worldGate .gateChoices{grid-template-columns:repeat(2,minmax(0,1fr))}#worldGate button{min-width:84px;padding:0 8px}}
`;stage.append(style);

 const panel=document.createElement('section');panel.id='worldGate';panel.hidden=true;panel.setAttribute('aria-label','归途云门');const caption=document.createElement('span');caption.className='gateLabel';caption.textContent='云门 · 随心往返';const buttons=document.createElement('div');buttons.className='gateChoices';const back=document.createElement('button');back.type='button';back.id='gate-home';back.dataset.to='home';back.textContent='返回归心岛';back.addEventListener('pointerdown',e=>{if(e.isTrusted)pointer=e.timeStamp});back.addEventListener('click',e=>{const s=realm.quickState();if(!e.isTrusted||!canTravel('home')||!allowed(s)||s.portalOpen||Math.hypot(s.position[0],s.position[1]-4.55)>1.30)return;activate('travel','home',{click:performance.timeOrigin+e.timeStamp,pointer:performance.timeOrigin+(pointer??e.timeStamp),handler:performance.timeOrigin+performance.now(),trusted:true,position:s.position,viaMenu:false});pointer=null});buttons.append(back);panel.append(caption,buttons);stage.append(panel);
 const menu=document.createElement('div');menu.id='worldGateMenu';const label=document.createElement('span');label.textContent='六境云门';menu.append(label);
 const original=stage.querySelector('#settingsMenu .settingsScroll');
 for(const to of ['home']){const b=document.createElement('button');b.id='gateMenu-'+to;b.type='button';b.textContent='返回归心岛';b.dataset.to=to;b.addEventListener('pointerdown',e=>{if(e.isTrusted)pointer=e.timeStamp});b.addEventListener('click',e=>{const s=realm.quickState();if(!e.isTrusted||!canTravel(to)||!realm.active||!s.menuOpen||s.dream||s.seated||s.dialog||s.portalOpen||!s.walkable||document.hidden)return;activate('travel',to,{click:performance.timeOrigin+e.timeStamp,pointer:performance.timeOrigin+(pointer??e.timeStamp),handler:performance.timeOrigin+performance.now(),trusted:true,position:s.position,viaMenu:true});pointer=null});menu.append(b)}
 stage.querySelector('#freedomDestinations')?.remove();original?.prepend(menu);
 for(const to of choices){const b=stage.querySelector('#'+kind+'Door-'+to);b.addEventListener('pointerdown',e=>{if(e.isTrusted)pointer=e.timeStamp});b.addEventListener('click',e=>{const p=get(),s=realm.quickState();if(!e.isTrusted||!canTravel(to)||!allowed(s)||!p.open||!p.near||p.progress<.999||b.disabled)return;activate('travel',to,{click:performance.timeOrigin+e.timeStamp,pointer:performance.timeOrigin+(pointer??e.timeStamp),handler:performance.timeOrigin+performance.now(),trusted:true,position:s.position,viaPortal:true,portal:{...p}});pointer=null})}
 let last=0;function tick(){const now=performance.now();if(now-last<120)return;last=now;const p=get(),s=realm.quickState();panel.hidden=!(allowed(s)&&!s.portalOpen&&Math.hypot(s.position[0],s.position[1]-4.55)<=1.30);back.disabled=!canTravel('home');if(allowed(s)&&!p.open&&(p.near||Math.hypot(s.position[0],s.position[1]-4.55)<3.6))activate('prepare','home')}
 const obs=realm.scene.onAfterRenderObservable.add(tick);realm.scene.onDisposeObservable.addOnce(()=>realm.scene.onAfterRenderObservable.remove(obs));
 return {inspect(){const p=get(),s=realm.quickState();return {wood:true,site:[p.front[0],(p.front[1]+p.front[2])/2],portal:p,near:p.near,visible:!stage.querySelector('#'+kind+'DoorOpen').hidden,enabled:allowed(s)&&canTravel('home'),spawnGate:{site:[0,4.55],radius:1.30,visible:!panel.hidden},geometry:[],triangles:p.triangles}},refresh:tick};
}
