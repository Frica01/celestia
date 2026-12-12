/* WORLD SOUL II isolated six-realm spatial gate experiment. Not included in live HTML. */
'use strict';
(()=>{const kinds=['home','peach','snow','jiangnan','autumn','moonsea'],labels=['归心岛','世外桃源','雪隐境','烟雨江南','秋山如画','海上生明月'],root=new URL('../',document.currentScript.src),kind=kinds.find(k=>location.pathname===new URL(k==='home'?'./':k+'/',root).pathname);if(!kind)return;
const key='celestia:world-soul-space:v1:'+root.pathname,$=id=>document.getElementById(id),allowed={quality:['auto','smooth','high'],joystick:['floating','fixed'],view:['orbit','pan']};
const state=()=>kind==='home'?window.celestiaState?.():kind==='peach'?window.peachState?.():kind==='snow'?window.snowState?.():kind==='jiangnan'?window.jiangnanState?.():window.realmState?.();
const read=()=>{const s=state();return s?{quality:s.quality||window.CELESTIA_PLATFORM?.quality,joystick:s.joystickMode||s.joystick,view:$('panMode')?.getAttribute('aria-pressed')==='true'?'pan':'orbit'}:null};
const valid=p=>p&&Object.keys(allowed).every(k=>allowed[k].includes(p[k]));let receipt=null,applied=null,ready=false,departing=false,raf=0,site=null,scene=null,observer=null,geometry=[],panel=null,near=false,opened=false,arrival=null,receiptStatus='none';const radius=.85,meshes=[],mats=[];
function boot(){if(!state()?.frames||!$('loading')?.hidden){raf=requestAnimationFrame(boot);return}try{const raw=sessionStorage.getItem(key);sessionStorage.removeItem(key);const r=JSON.parse(raw||'null');if(r?.v===1&&r.to===kind&&kinds.includes(r.from)&&r.from!==kind&&Date.now()-r.at>=0&&Date.now()-r.at<60000&&valid(r.prefs)){receipt=r;for(const [k,id] of [['quality','quality'],['joystick','joystickMode'],['view','panMode']])for(let i=0;i<3&&read()[k]!==r.prefs[k];i++)$(id)?.click();applied=read()}}catch{}
// Existing three cloud-gate locations and art are reused; choose safe deterministic sites on the other three paths.
const st=state(),B=window.BABYLON;scene=B.EngineStore.LastCreatedScene;const start=st.position;
if(kind==='home')site={x:-1.65,z:1.65,y:0,existing:true};
else if(kind==='peach'||kind==='snow')site={x:0,z:4.55,y:st.surface||0,existing:true};
else{
 const probe=kind==='jiangnan'?window.jiangnanProbe:window.realmProbe;
 const directions=kind==='jiangnan'?[[-1,0],[-1,-.20],[-.8,.30],[0,-1]]:[[0,-1],[-1,0],[1,0],[0,1]];
 for(const [dx,dz] of directions){const l=Math.hypot(dx,dz),x=start[0]+dx/l*1.75,z=start[1]+dz/l*1.75,p=probe(x,z);
 const line=Array.from({length:19},(_,i)=>probe(start[0]+(x-start[0])*i/18,start[1]+(z-start[1])*i/18));
 const rim=Array.from({length:12},(_,i)=>probe(x+.25*Math.cos(i*Math.PI/6),z+.25*Math.sin(i*Math.PI/6)));
 if(line.every(q=>q.walkable)&&rim.every(q=>q.walkable)){site={x,z,y:p.surface,existing:false,line,rim};break}}
 if(!site){receiptStatus='no-safe-site';return}
 const jade=new B.StandardMaterial('SOUL_LAB_JADE',scene),gold=new B.StandardMaterial('SOUL_LAB_GOLD',scene);jade.diffuseColor=B.Color3.FromHexString('#d6e7d3');jade.emissiveColor=jade.diffuseColor.scale(.24);gold.diffuseColor=B.Color3.FromHexString('#dfbf85');gold.emissiveColor=gold.diffuseColor.scale(.24);mats.push(jade,gold);
 const put=(name,mesh,y,m)=>{mesh.name='SOUL_LAB_'+name;mesh.position.set(site.x,site.y+y,site.z);mesh.material=m;mesh.isPickable=false;mesh.checkCollisions=false;meshes.push(mesh);return mesh};
 put('floor',B.MeshBuilder.CreateTorus('floor',{diameter:1.22,thickness:.035,tessellation:24},scene),.035,gold);
 put('arch',B.MeshBuilder.CreateTorus('arch',{diameter:1.40,thickness:.075,tessellation:24},scene),.91,jade).rotation.x=Math.PI/2;
 for(const sign of [-1,1]){const q=put('foot-'+sign,B.MeshBuilder.CreateSphere('foot',{diameter:.20,segments:5},scene),.10,gold);q.position.x+=sign*.66}
 geometry=meshes.map(m=>({name:m.name,triangles:m.getTotalIndices()/3,finite:m.getVerticesData(B.VertexBuffer.PositionKind).every(Number.isFinite),valid:m.getIndices().every(i=>i>=0&&i<m.getTotalVertices())}));
}
panel=document.createElement('section');panel.id='soulSpatialGate';panel.hidden=true;panel.style.cssText='position:absolute;left:50%;bottom:calc(var(--safe-b,10px) + 58px);transform:translateX(-50%);z-index:7;max-width:82%;text-align:center';const open=document.createElement('button');open.id='soulGateOpen';open.textContent='云门 · 山水相逢';open.style.cssText='padding:0 14px;min-height:44px';panel.append(open);
const choices=document.createElement('div');choices.id='soulGateChoices';choices.hidden=true;choices.style.cssText='padding:6px;background:#fff9ed;border-radius:14px;display:flex;flex-wrap:wrap;gap:4px;justify-content:center';choices.style.display='none';panel.append(choices);$('stage').append(panel);
const isQuiet=s=>kind==='home'?s.atmosphere?.quiet===true||s.horizon?.quiet===true:s.dream===true;
function available(){const s=state();return s&&s.walkable&&!isQuiet(s)&&!s.done&&!s.menuOpen&&$('settingsMenu')?.hidden&&$('loading')?.hidden&&$('rotatePrompt')?.hidden&&$('stage').dataset.swing!=='true'&&!s.life?.dialog&&!document.hidden&&!departing&&Math.hypot(s.position[0]-site.x,s.position[1]-site.z)<=radius}
function fold(){opened=false;choices.hidden=true;choices.style.display='none'}
open.addEventListener('click',e=>{if(!e.isTrusted||!available())return;opened=!opened;choices.hidden=!opened;choices.style.display=opened?'flex':'none'});
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
for(let i=0;i<kinds.length;i++){const to=kinds[i];if(to===kind)continue;const b=document.createElement('button');b.type='button';b.textContent=labels[i];b.dataset.soulTo=to;b.style.cssText='min-height:44px;padding:0 8px';b.addEventListener('click',e=>{if(!e.isTrusted||!opened||!available()||navigator.onLine===false)return;const p=read();if(!valid(p))return;try{sessionStorage.setItem(key,JSON.stringify({v:1,from:kind,to,at:Date.now(),prefs:p}))}catch{return}departing=true;fold();panel.hidden=true;const veil=document.createElement('div');veil.id='soulGatePassage';veil.textContent='山水有约 · 随风而行';veil.style.cssText='position:absolute;inset:0;z-index:20;display:grid;place-items:center;background:#edf2e8;color:#48656b;font-size:22px';$('stage').append(veil);setTimeout(()=>location.assign(new URL(to==='home'?'./':to+'/',root).href),reduced?0:180)});choices.append(b)}
function tick(){near=!!available();panel.hidden=!near;if(!near)fold()}observer=scene.onAfterRenderObservable.add(tick);tick();ready=true;}
window.soulLabState=()=>({kind,ready,receipt,applied,prefs:read(),departing,frame:state()?.frames||0,site,near,opened,geometry,receiptStatus,position:state()?.position});addEventListener('pagehide',()=>{cancelAnimationFrame(raf);if(scene&&!scene.isDisposed){if(observer)scene.onAfterRenderObservable.remove(observer);for(const m of meshes)m.dispose();for(const m of mats)m.dispose()}},{once:true});boot();
})();
