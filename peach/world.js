/* Original Peach Blossom art micro lab; deterministic, no third-party new assets. */

/* Original articulated fox and fixed petal pool. All interaction is local, no rewards or network. */
function createPeachLife(B,scene,engine,camera,player,stage,walkable,reduced,sound){
 const V=(x,y,z)=>new B.Vector3(x,y,z),$=id=>document.getElementById(id),meshes=[],materials=[],root=new B.TransformNode('TAOTAO_ROOT',scene),body=new B.TransformNode('TAOTAO_BODY',scene),head=new B.TransformNode('TAOTAO_HEAD',scene),tail=new B.TransformNode('TAOTAO_TAIL',scene);
 root.position.set(-3.15,0,-2.10);body.parent=root;head.parent=root;tail.parent=root;tail.position.set(0,.32,-.42);
 function mat(n,h){const m=new B.StandardMaterial('TAOTAO_'+n,scene);m.diffuseColor=B.Color3.FromHexString(h);m.specularColor=new B.Color3(.025,.025,.025);m.emissiveColor=m.diffuseColor.scale(.035);materials.push(m);return m}
 const fur=mat('apricot','#da8950'),light=mat('cream','#fff0d5'),dark=mat('paw','#754c42'),ink=mat('eye','#44302e'),inner=mat('ear','#d09a92'),pink=mat('petal','#f4b2c6');
 function add(q,p,m){q.parent=p;q.material=m;q.isPickable=false;q.receiveShadows=true;meshes.push(q);return q}
 function ell(n,p,x,y,z,sx,sy,sz,m){const q=add(B.MeshBuilder.CreateSphere('TAOTAO_'+n,{diameter:1,segments:4},scene),p,m);q.position.set(x,y,z);q.scaling.set(2*sx,2*sy,2*sz);return q}
 ell('body',body,0,.37,-.08,.25,.27,.43,fur);ell('chest',body,0,.38,.19,.205,.235,.22,light);
 const paws=[];for(const s of [-1,1])for(const z of [-.29,.22])paws.push(ell('paw',root,s*.155,.085,z,.083,.075,.12,dark));
 ell('head',head,0,0,0,.29,.255,.27,fur);ell('muzzle',head,0,-.09,.23,.21,.13,.14,light);ell('nose',head,0,-.035,.355,.059,.045,.04,ink);
 const foxBlinkEnabled=new URLSearchParams(window.location.search).get('foxBlink')!=='0';let foxBlinkAmount=0;const foxWelcomeEnabled=new URLSearchParams(window.location.search).get('foxWelcome')!=='0';let welcomeBlend=0,welcomeTarget=0;
 const eyes=[];for(const s of [-1,1]){eyes.push(ell('eye',head,s*.143,.032,.224,.036,.057,.033,ink));const ear=add(B.MeshBuilder.CreateCylinder('TAOTAO_ear',{height:.30,diameterTop:.012,diameterBottom:.235,tessellation:5},scene),head,fur);ear.position.set(s*.20,.247,-.025);ear.rotation.z=-s*.23;const e=add(B.MeshBuilder.CreateCylinder('TAOTAO_inner_ear',{height:.19,diameterTop:.006,diameterBottom:.125,tessellation:4},scene),head,inner);e.position.set(s*.20,.251,.045);e.rotation.z=-s*.23}
 const tailPath=[V(0,0,0),V(.09,.015,-.23),V(.23,.12,-.43),V(.38,.30,-.57),V(.43,.44,-.59)];
 add(B.MeshBuilder.CreateTube('TAOTAO_tail',{path:tailPath.slice(0,4),radiusFunction:i=>[.095,.17,.18,.14][i],tessellation:8,cap:B.Mesh.CAP_ALL},scene),tail,fur);
 add(B.MeshBuilder.CreateTube('TAOTAO_tail_tip',{path:tailPath.slice(3),radiusFunction:i=>[.141,.012][i],tessellation:8,cap:B.Mesh.CAP_ALL},scene),tail,light);
 const petalCount=24,verts=new Float32Array(petalCount*12),indices=[],normals=new Float32Array(verts.length);for(let i=0;i<petalCount;i++){const k=i*4;indices.push(k,k+1,k+2,k,k+2,k+3);for(let j=0;j<4;j++)normals[(k+j)*3+1]=1}
 const petal=new B.Mesh('TAOTAO_petal_pool',scene);petal.material=pink;pink.backFaceCulling=false;pink.emissiveColor=pink.diffuseColor.scale(.11);petal.isPickable=false;petal.alwaysSelectAsActiveMesh=true;
 const vd=new B.VertexData();vd.positions=verts;vd.indices=indices;vd.normals=normals;vd.applyToMesh(petal,true);meshes.push(petal);
 // Original 24-petal pool: bounded local wake, no new particles.
 const petalWakeEnabled=new URLSearchParams(window.location.search).get('petalWake')!=='0',wake=new Float32Array(petalCount*2),petalBase=new Float32Array(petalCount*3);
 let wakeMax=0,wakeCount=0;
 const phase=Array.from({length:petalCount},(_,i)=>({a:(i*2.399963)%6.283,q:(i*.618034)%1,r:.7+((i*17)%23)/23*1.7,s:.027+((i*7)%11)*.003}));
 const ui={hint:$('peachHint'),bubble:$('heroThought'),button:$('foxTalk'),dialog:$('foxDialog'),line:$('foxLine'),yes:$('foxYes'),no:$('foxNo'),close:$('foxClose'),toggle:$('thoughtMode')};
 let time=0,lastThought=-24,thoughtUntil=0,hintUntil=0,dialog=false,togetherUntil=0,goodbyeUntil=0,near=false,enabled=true,activeThought='',state='rest',distance=Infinity,paused=false,visibleThought=false,blocked=false,wasMenu=false,entered=false,lastOcclusion=-1,seen=new Set(),events=[],foxTurn=0,visit=0;
 try{enabled=sessionStorage.getItem('celestia-peach-thought')!=='off';entered=sessionStorage.getItem('celestia-peach-entered')==='yes'}catch{}
 function log(kind,extra={}){events.push({kind,at:time,...extra});if(events.length>150)events.shift();sound.onLife(kind,extra)}
 function hideThought(reason){if(activeThought)log('thought-end',{id:activeThought,reason});activeThought='';thoughtUntil=0;ui.bubble.hidden=true;visibleThought=false}
 function closeDialog(reason){if(dialog)log('dialog-close',{reason});dialog=false;ui.dialog.hidden=true}
 function hint(text){hideThought('system');closeDialog('system');ui.hint.textContent=text;ui.hint.hidden=false;hintUntil=time+2.7;log('hint',{text})}
 function clear(reason){hideThought(reason);closeDialog(reason);hintUntil=0;ui.hint.hidden=true;ui.button.hidden=true;togetherUntil=goodbyeUntil=0}
 function toggle(){enabled=!enabled;ui.toggle.textContent=enabled?'开启':'关闭';ui.toggle.setAttribute('aria-pressed',String(enabled));if(!enabled)hideThought('disabled');try{sessionStorage.setItem('celestia-peach-thought',enabled?'on':'off')}catch{}log('thought-toggle',{enabled})}
 ui.toggle.textContent=enabled?'开启':'关闭';ui.toggle.setAttribute('aria-pressed',String(enabled));ui.toggle.onclick=toggle;
 function open(){if(paused||!near||dialog||!ui.hint.hidden)return;hideThought('npc');dialog=true;ui.line.textContent='嘿嘿！桃花落下来，像不像一场甜甜的小雪？';ui.yes.textContent='一起看花';ui.no.textContent='下次再来';ui.yes.hidden=ui.no.hidden=false;ui.dialog.hidden=false;ui.button.hidden=true;log('dialog-open')}
 ui.button.onclick=open;ui.close.onclick=()=>closeDialog('close');
 ui.yes.onclick=()=>{if(!dialog||!near||paused)return;togetherUntil=time+7;ui.line.textContent='那我们就安安静静地，把春天看一会儿吧。';ui.yes.hidden=ui.no.hidden=true;log('choice',{id:'together'})};
 ui.no.onclick=()=>{if(!dialog||paused)return;goodbyeUntil=time+2.6;log('choice',{id:'goodbye'});closeDialog('goodbye')};
 // DOM control events do not enter canvas pointer handlers.
 for(const el of [ui.button,ui.dialog])for(const name of ['pointerdown','pointermove','pointerup','pointercancel','wheel'])el.addEventListener(name,e=>e.stopPropagation(),{passive:true});
 const lines={entry:'哇！这里的云是桃子味的吗？',bridge:'小溪在偷偷唱歌呢！',tree:'桃花落到头上啦……我是不是也开花了？',fox:'嘘——它是不是在看我呀？',night:'月亮是不是也迷路到这里啦？',quiet:'今天的风，怎么软绵绵的。'};
 function thought(id){if(!enabled||paused||dialog||!ui.hint.hidden||activeThought||time-lastThought<24||seen.has(id))return;seen.add(id);if(id==='entry'){entered=true;try{sessionStorage.setItem('celestia-peach-entered','yes')}catch{}}lastThought=time;thoughtUntil=time+3.3;activeThought=id;ui.bubble.textContent=lines[id];lastOcclusion=-1;log('thought',{id,text:lines[id]})}
 let idle=0;function update(dt,clock,pos,moving,menu,sky,bridge){paused=menu||document.hidden;distance=Math.hypot(pos[0]-root.position.x,pos[1]-root.position.z);near=distance<=1.95;
 if(paused){if(!wasMenu)clear('pause');wasMenu=true}else{wasMenu=false;time+=dt;if(hintUntil&&time>=hintUntil){ui.hint.hidden=true;hintUntil=0}
 if(dialog&&!near){closeDialog('leave');togetherUntil=0}if(togetherUntil&&time>=togetherUntil){togetherUntil=0;closeDialog('together-end')}if(goodbyeUntil&&time>=goodbyeUntil)goodbyeUntil=0;
 ui.button.hidden=!near||dialog||!ui.hint.hidden;
 if(activeThought&&time>=thoughtUntil)hideThought('expiry');idle=moving?0:idle+dt;
 if(!entered&&time>3.0&&time<12)thought('entry');else if(bridge)thought('bridge');else if(near)thought('fox');else if(Math.hypot(pos[0]+1.1,pos[1]+2.1)<2.5&&idle>.9)thought('tree');else if(sky==='night')thought('night');else if(idle>8)thought('quiet')}
 // Ambient life keeps running even while the UI is paused.
 const t=reduced?0:clock,cycle=(t%12+12)%12,sit=cycle>=7.8||togetherUntil>time,sniff=cycle>=3.2&&cycle<6.0&&!near&&!sit;state=goodbyeUntil>time?'goodbye':togetherUntil>time?'together':near?'gaze':sit?'sit':sniff?'sniff':'rest';
 const heading=near?Math.atan2(pos[0]-root.position.x,pos[1]-root.position.z):.4+.25*Math.sin(t*.35);
 foxTurn+=Math.atan2(Math.sin(heading-foxTurn),Math.cos(heading-foxTurn))*(1-Math.exp(-6*dt));root.rotation.y=foxTurn;
 const targetY=sit?-.075:0;body.position.y+=(targetY-body.position.y)*(1-Math.exp(-5*dt));body.scaling.y=1+.025*Math.sin(t*2.3);
 head.position.set(0,.56+body.position.y+(sniff?-.10:.0)+.012*Math.sin(t*2.3),.19+(sniff?.05:0));head.rotation.x=sniff?.26+.06*Math.sin(t*5):-.05;head.rotation.z=.04*Math.sin(t*.7);head.rotation.y=.10*Math.sin(t*.9);
 const blink=(t%4.7)>4.53;const p=((t+.085)%4.7+4.7)%4.7,d=Math.min(p,4.7-p),u=Math.max(0,1-d/.17);foxBlinkAmount=foxBlinkEnabled?(reduced?0:u*u*(3-2*u)):(blink?1:0);for(const e of eyes)e.scaling.y=.114-.101*foxBlinkAmount;
 welcomeTarget=foxWelcomeEnabled&&!reduced&&near&&!paused&&!dialog&&!moving&&goodbyeUntil<=time&&togetherUntil<=time?1:0;welcomeBlend=reduced?0:welcomeBlend+(welcomeTarget-welcomeBlend)*(1-Math.exp(-3.4*dt));const welcomeNod=.16*welcomeBlend*Math.pow(Math.max(0,Math.sin(t*2.8)),2);head.rotation.x+=welcomeNod;
 tail.rotation.y=(goodbyeUntil>time?.57:.20+.30*welcomeBlend)*Math.sin(t*(goodbyeUntil>time?8:2.4));tail.rotation.x=.09*Math.sin(t*1.5);
 wakeMax=0;wakeCount=0;const wakeBlend=1-Math.exp(-5*dt);
 for(let i=0;i<petalCount;i++){const p=phase[i],q=(p.q+t*.075)%1,y=.13+(1-q)*4.35,bx=-1.1+p.r*Math.cos(p.a)+.31*Math.sin(q*5+p.a),bz=-2.1+p.r*Math.sin(p.a)+q*.58,theta=t*1.4+p.a,c=Math.cos(theta)*p.s,s=Math.sin(theta)*p.s,k=i*12,j=i*2;
  petalBase[i*3]=bx;petalBase[i*3+1]=y;petalBase[i*3+2]=bz;
  const dx=bx-pos[0],dz=bz-pos[1],d=Math.hypot(dx,dz),u=Math.max(0,1-d/1.55),low=Math.max(0,Math.min(1,(2.35-y)/.95)),weight=petalWakeEnabled&&!reduced&&!paused&&moving&&d>.0001?.34*u*u*(3-2*u)*low:0;
  if(!petalWakeEnabled||reduced||y>2.7){wake[j]=wake[j+1]=0}else{wake[j]+=(weight*dx/Math.max(d,.0001)-wake[j])*wakeBlend;wake[j+1]+=(weight*dz/Math.max(d,.0001)-wake[j+1])*wakeBlend;}
  const mag=Math.hypot(wake[j],wake[j+1]);wakeMax=Math.max(wakeMax,mag);if(mag>.01)wakeCount++;const x=bx+wake[j],z=bz+wake[j+1];
  verts.set([x-c,y,z-s,x+s*.7,y+.021,z-c*.7,x+c,y+.012,z+s,x-s*.7,y-.013,z+c*.7],k)
 }
 petal.updateVerticesData(B.VertexBuffer.PositionKind,verts,false,false)
 }
 function place(){if(!activeThought||paused||dialog||!ui.hint.hidden){ui.bubble.hidden=true;visibleThought=false;return}
 const h=player.position.add(V(0,1.2,0)),w=stage.clientWidth,sh=stage.clientHeight,viewport=camera.viewport.toGlobal(engine.getRenderWidth(),engine.getRenderHeight()),q=B.Vector3.Project(h,B.Matrix.Identity(),scene.getTransformMatrix(),viewport),x=q.x*w/engine.getRenderWidth(),y=q.y*sh/engine.getRenderHeight();
 if(time-lastOcclusion>.25||lastOcclusion<0){lastOcclusion=time;const dir=camera.getForwardRay().direction.normalize(),ray=new B.Ray(h.subtract(dir.scale(40)),dir,39.98);blocked=!!scene.pickWithRay(ray,m=>m.name.startsWith('PEACH_ART_'),false)?.hit}
 if(blocked||q.z<0||q.z>1||x<8||x>w-8||y<77||y>sh-65){ui.bubble.hidden=true;visibleThought=false;return}
 ui.bubble.hidden=false;const bw=ui.bubble.offsetWidth,bh=ui.bubble.offsetHeight;ui.bubble.style.left=Math.max(bw/2+12,Math.min(w-bw/2-12,x))+'px';ui.bubble.style.top=Math.max(75,Math.min(sh-78-bh,y-bh-8))+'px';visibleThought=true
 }
 function reset(){clear('return');welcomeBlend=welcomeTarget=0;wake.fill(0);wakeMax=wakeCount=0;visit++;idle=0;seen.clear();lastThought=time;hint('已回到云门 · 慢慢游览');log('reset',{visit})}
 function inspect(){return {time,state,near,distance,dialog,together:togetherUntil>time,goodbye:goodbyeUntil>time,thought:activeThought,visibleThought,hint:!ui.hint.hidden,paused,enabled,seen:[...seen],lastThought,visit,events:events.map(e=>({...e})),foxPosition:root.position.asArray(),foxYaw:root.rotation.y,welcome:{enabled:foxWelcomeEnabled,blend:welcomeBlend,target:welcomeTarget,headRotation:head.rotation.asArray()},head:head.position.asArray(),blink:{enabled:foxBlinkEnabled,amount:foxBlinkAmount,eyes:eyes.map(e=>e.scaling.y)},tail:tail.rotation.asArray(),pawY:paws.map(p=>{p.computeWorldMatrix(true);return p.getBoundingInfo().boundingBox.minimumWorld.y}),meshes:meshes.length,triangles:meshes.reduce((n,m)=>n+m.getTotalIndices()/3,0),petals:petalCount,petalWake:{enabled:petalWakeEnabled,reduced,max:wakeMax,count:wakeCount},petalSample:Array.from(verts.slice(0,12)),finite:verts.every(Number.isFinite)}}
 hint('已抵达 · 世外桃源');return {update,place,reset,clear,inspect,meshes,materials,wakeEvidence:()=>({base:Array.from(petalBase),offset:Array.from(wake),max:wakeMax,count:wakeCount,enabled:petalWakeEnabled,reduced})};
}

(async()=>{'use strict';
const B=BABYLON,$=id=>document.getElementById(id),canvas=$('view'),platform=window.CELESTIA_PLATFORM,V=(x,y,z)=>new B.Vector3(x,y,z),C=h=>B.Color3.FromHexString(h);let engine,scene,raf=0,disposed=false,swimmers=null,swing=null;
try{
engine=new B.Engine(canvas,true,{alpha:true,antialias:true,preserveDrawingBuffer:true,stencil:true,premultipliedAlpha:false},false);if(engine.webGLVersion!==2)throw Error('WebGL2 required');
scene=new B.Scene(engine);scene.useRightHandedSystem=true;scene.clearColor=new B.Color4(0,0,0,0);scene.ambientColor=C('#777a76').scale(.16);const camera=new B.FreeCamera('Peach original orbit',V(7,11,14),scene);camera.mode=B.Camera.ORTHOGRAPHIC_CAMERA;camera.minZ=.1;camera.maxZ=100;scene.activeCamera=camera;
const hemi=new B.HemisphericLight('Warm sky',V(0,1,0),scene),sun=new B.DirectionalLight('Peach sunlight',V(-.55,-.85,-.4),scene);sun.position=V(9,17,7);sun.shadowMinZ=.1;sun.shadowMaxZ=46;sun.shadowOrthoScale=.12;
const shadow=new B.ShadowGenerator(1024,sun);shadow.usePercentageCloserFiltering=true;shadow.filteringQuality=B.ShadowGenerator.QUALITY_LOW;shadow.bias=.0008;shadow.normalBias=.018;
const mat=(name,hex,shine=.04,em=0)=>{const m=new B.StandardMaterial('PEACH_'+name,scene);m.diffuseColor=C(hex);m.specularColor=new B.Color3(shine,shine,shine);m.specularPower=28;m.emissiveColor=C(hex).scale(em);return m};
const mats={grass:mat('meadow','#adc78e'),grass2:mat('meadow-dapple','#bed49a'),rock:mat('cliff','#93a49f'),rock2:mat('cliff-lower','#718f91'),sand:mat('path','#ead4ae'),bank:mat('riverbank','#c2b69a'),water:mat('jade-water','#72bec0',.25,.055),glint:mat('water-glint','#d9f6ec',0,.20),bark:mat('warm-wood','#91705a'),barkLight:mat('wood-highlight','#ad8970'),plank:mat('bridge-plank','#c99e70'),trim:mat('dark-timber','#86664f'),wall:mat('cottage-plaster','#fff1d6'),roof:mat('roof-jade','#688c81'),roofTrim:mat('roof-edge','#537b70'),gold:mat('lantern','#f9d08b',.1,.18),leaf:mat('leaf','#7caa7b'),leaf2:mat('leaf-light','#a3c78c'),pink:mat('petal-rose','#e9a6b9',.005),pink2:mat('petal-blush','#f4c3cc',.005),pink3:mat('petal-cream','#ffe5dd',.005),pink4:mat('petal-shadow','#cd889f',.005),cloud:mat('cloud','#f6f5e8',0,.17),stone:mat('river-stone','#a1b3ae')};
let seed=719031;const rand=()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296};const groups=new Map(),dynamic=[],staticMeshes=[];
function group(m,material,cast=false){m.material=material;m.isPickable=false;const key=material.name+'|'+cast;if(!groups.has(key))groups.set(key,{material,cast,meshes:[]});groups.get(key).meshes.push(m);return m}
function box(name,x,y,z,w,h,d,m,cast=false,rot=0){const q=B.MeshBuilder.CreateBox(name,{width:w,height:h,depth:d},scene);q.position.set(x,y,z);q.rotation.y=rot;return group(q,m,cast)}
function orb(name,x,y,z,sx,sy,sz,m,cast=false,seg=6){const q=B.MeshBuilder.CreateSphere(name,{diameter:1,segments:seg},scene);q.scaling.set(sx*2,sy*2,sz*2);q.position.set(x,y,z);q.rotation.y=rand()*Math.PI*2;return group(q,m,cast)}
function custom(name,p,idx,material,cast=false,up=false){const n=[];B.VertexData.ComputeNormals(p,idx,n);if(up){let total=0;for(let i=1;i<n.length;i+=3)total+=n[i];if(total<0){for(let i=0;i<idx.length;i+=3)[idx[i+1],idx[i+2]]=[idx[i+2],idx[i+1]];B.VertexData.ComputeNormals(p,idx,n)}}const q=new B.Mesh(name,scene),v=new B.VertexData();v.positions=p;v.indices=idx;v.normals=n;v.applyToMesh(q);return group(q,material,cast)}
function grid(name,rows,material,cast=false,up=true){const p=rows.flat(2),idx=[],w=rows[0].length;for(let j=0;j<rows.length-1;j++)for(let i=0;i<w-1;i++){const a=j*w+i,b=a+1,c=a+w,d=c+1;idx.push(a,c,b,b,c,d)}return custom(name,p,idx,material,cast,up)}
const rx=8.2,rz=6.3,bridgeX=4.8,bridgeHalf=.925;
function extent(x){return rz*Math.sqrt(Math.max(0,1-(x/rx)**2))}
function river(x){const e=extent(x),k=Math.min(1,e/2);return {c:.38*Math.sin(x*.46)*k,half:Math.min(.73,e*.68),bank:Math.min(.28,e*.15)}}
function bridgeAt(x,z){const r=river(x);return Math.abs(Math.abs(x)-bridgeX)<=bridgeHalf&&Math.abs(z-r.c)<=r.half+r.bank+.38}
function height(x,z){const r=river(x);if(bridgeAt(x,z)){const q=Math.max(0,Math.abs(z-r.c)-(r.half+r.bank));return .08*Math.max(0,1-q/.38)}return 0}
function walkable(x,z){if(!Number.isFinite(x+z)||(x/(rx-.38))**2+(z/(rz-.38))**2>1)return false;const r=river(x);if(Math.abs(z-r.c)<r.half+r.bank+.20){if(Math.abs(Math.abs(x)-bridgeX)>bridgeHalf-.28)return false}
if(Math.hypot(x+1.1,z+2.1)<1.0)return false;
if(Math.abs(x-3.0)<1.42&&Math.abs(z+2.45)<1.30)return false;
if(Math.abs(z-4.55)<.36&&Math.abs(Math.abs(x)-1.05)<.27)return false;
if(swing?.blocked(x,z))return false;
return true}
const columns=Array.from({length:97},(_,i)=>-rx*.999+(2*rx*.999)*i/96);
for(const side of [-1,1]){
 grid('bank-meadow-'+side,columns.map(x=>{const r=river(x),e=extent(x);return Array.from({length:7},(_,i)=>[x,0,r.c+side*(r.half+r.bank+(e-side*r.c-r.half-r.bank)*i/6)])}),mats.grass);
 grid('sloping-bank-'+side,columns.map(x=>{const r=river(x);return [[x,-.13,r.c+side*r.half],[x,0,r.c+side*(r.half+r.bank)]]}),mats.bank);
}
// A shallow actual riverbed and submerged sides under the existing water surface.
const creekBed=mat('creek-bed','#90B4A7',.015,.045);
mats.water.alpha=.38;mats.water.disableDepthWrite=true;mats.water.backFaceCulling=false;
grid('creek-bed',columns.map(x=>{const r=river(x);return [[x,-.34,r.c-r.half],[x,-.34,r.c+r.half]]}),creekBed);
for(const side of [-1,1])grid('creek-depth-side-'+side,columns.map(x=>{const r=river(x);return [[x,-.34,r.c+side*r.half],[x,-.13,r.c+side*r.half]]}),mats.bank,false,false);
grid('creek-water',columns.map(x=>{const r=river(x);return [[x,-.105,r.c-r.half],[x,-.105,r.c+r.half]]}),mats.water);
// Continuous radial island side; open upper seam covered by the two banks. Bottom pole cap.
{const n=72,p=[],idx=[];for(let j=0;j<4;j++)for(let i=0;i<n;i++){const a=i*Math.PI*2/n,k=[1,.94,.72,.34][j],jitter=j===0?1:1+.06*Math.sin(i*2.9+j);p.push(Math.cos(a)*rx*k*jitter,[0,-.72,-1.72,-2.65][j]+(j?Math.sin(i*1.43)*.13:0),Math.sin(a)*rz*k*jitter)}for(let j=0;j<3;j++)for(let i=0;i<n;i++){const a=j*n+i,b=j*n+(i+1)%n,c=a+n,d=b+n;idx.push(a,b,c,b,d,c)}const pole=p.length/3;p.push(0,-3.1,0);for(let i=0;i<n;i++)idx.push(3*n+i,3*n+(i+1)%n,pole);const q=custom('island-cliff-shell',p,idx,mats.rock);q.material.backFaceCulling=false}
function pathRibbon(){const p=[],idx=[],n=120;for(let i=0;i<=n;i++){const a=i*2*Math.PI/n;for(const k of [-.38,.38])p.push((4.8+k)*Math.cos(a),.009,(3.8+k)*Math.sin(a))}for(let i=0;i<n;i++){const x=4.8*Math.cos((i+.5)*2*Math.PI/n),z=3.8*Math.sin((i+.5)*2*Math.PI/n),r=river(x);if(Math.abs(z-r.c)<r.half+r.bank+.22)continue;const a=i*2;idx.push(a,a+2,a+1,a+1,a+2,a+3)}custom('warm-walking-loop',p,idx,mats.sand,false,true)}
pathRibbon();
for(const side of [-1,1]){
 const x=side*bridgeX,r=river(x),length=2*(r.half+r.bank+.38),n=14;
 for(let i=0;i<n;i++){const z=r.c-length/2+(i+.5)*length/n,deck=height(x,z);box('bridge-board',x,deck-.045,z,bridgeHalf*2,.09,length/n+.003,i%4===0?mats.barkLight:mats.plank,true)}
 for(const s of [-1,1]){const xx=x+s*(bridgeHalf-.035);for(const j of [-1,0,1]){const z=r.c+j*(length/2-.13);box('bridge-post',xx,height(x,z)+.27,z,.10,.55,.10,mats.trim,true)}box('bridge-rail',xx,.52,r.c,.085,.085,length-.12,mats.bark,true)}
}
// Sculpted directional branch tubes (individual closed caps, overlapping joints).
function limb(name,points,radii,m=mats.bark){const q=B.MeshBuilder.CreateTube(name,{path:points.map(p=>V(...p)),radiusFunction:i=>radii[i],tessellation:10,cap:B.Mesh.CAP_ALL},scene);return group(q,m,true)}
const tx=-1.1,tz=-2.1;
const tr=(p,s=1,x=tx,z=tz)=>[x+p[0]*s,p[1]*s,z+p[2]*s];
const trunk=[[0,.00,0],[-.18,.65,.08],[.10,1.45,.06],[-.18,2.25,-.03],[.13,3.12,-.14]];
limb('hero-trunk',trunk.map(p=>tr(p)),[.53,.45,.36,.27,.13]);
const branches=[
 [[-.05,1.15,.03],[-.72,1.90,.18],[-1.42,2.55,.45],[-2.06,2.80,.75]],
 [[.0,1.65,.0],[.77,2.23,.30],[1.48,2.89,.53],[2.03,3.22,.35]],
 [[-.12,2.12,-.05],[-.58,2.79,-.76],[-1.27,3.32,-1.20],[-1.62,3.60,-1.28]],
 [[.02,2.24,-.12],[.7,2.88,-.66],[1.19,3.51,-1.12],[1.58,3.88,-1.23]],
 [[.0,2.70,-.13],[.06,3.42,-.02],[-.32,4.09,.18],[-.54,4.35,.33]],
 [[.0,1.90,.10],[.29,2.38,.95],[.08,2.93,1.57],[-.29,3.16,1.82]]
];
for(const [i,b] of branches.entries()){limb('hero-branch-'+i,b.map(p=>tr(p)),[.235,.17,.10,.035]);const end=b.at(-1),mid=b[2];for(const side of [-1,1]){const tip=[end[0]+side*.48,end[1]+.36,end[2]+side*.45];limb('hero-twig', [mid,[mid[0]+side*.33,mid[1]+.36,mid[2]+side*.19],tip].map(p=>tr(p)),[.078,.045,.016],mats.barkLight)}
 const centers=[end,[end[0]-.48,end[1]+.30,end[2]+.21],[end[0]+.48,end[1]+.19,end[2]-.32],[mid[0],mid[1]+.38,mid[2]-.1],[end[0]+.06,end[1]+.60,end[2]+.12]];
 for(const [j,c] of centers.entries()){const v=tr(c),s=.68+rand()*.32;orb('hero-bloom-'+i+'-'+j,...v,s*(1.05+.09*Math.sin(i+j)),.40+rand()*.19,s*(.75+.12*Math.cos(i-j)),[mats.pink,mats.pink2,mats.pink3,mats.pink4][(i+j)%4],true,6);if(j===0||j===4)orb('hero-light-bloom',v[0]+.23,v[1]+.26,v[2]+.20,s*.56,s*.29,s*.53,mats.pink3,true,5)}
}
for(let i=0;i<7;i++){const a=i*2*Math.PI/7;limb('hero-root',[[tx+Math.cos(a)*.78,.015,tz+Math.sin(a)*.78],[tx+Math.cos(a)*.43,.17,tz+Math.sin(a)*.43],[tx,.52,tz]],[.06,.16,.23])}
// Small grove: asymmetrical sparse groups set away from the traversable loop.
for(const [x,z,s] of [[-6.1,-1.7,.72],[-5.85,2.6,.62],[5.95,2.65,.62],[.85,-5.15,.58],[6.0,-1.9,.62]]){
 limb('grove-trunk',[[x,0,z],[x-.13*s,.65*s,z],[x+.18*s,1.7*s,z+.12]],[.18*s,.13*s,.05*s]);
 for(let i=0;i<4;i++){const a=i*1.9,xx=x+Math.cos(a)*.63*s,zz=z+Math.sin(a)*.55*s,y=(1.85+(i%2)*.38)*s;limb('grove-branch',[[x,.65*s,z],[x+.2*Math.cos(a),1.27*s,z],[xx,y,zz]],[.08*s,.06*s,.02*s]);orb('grove-bloom',xx,y+.19*s,zz, .68*s,.36*s,.58*s,i%2?mats.pink2:mats.pink,true,5)}
}
// Cottage: solid foundation, readable timber frame, curved pitched roof assembled from real surface rows.
const hx=3,hz=-2.45;
box('cottage-base',hx,.065,hz,2.34,.13,1.92,mats.stone,true);
const portalEnabled=new URLSearchParams(window.location.search).get('portal')!=='0',doorGlowEnabled=new URLSearchParams(window.location.search).get('doorGlow')!=='0';const doorGlowMat=portalEnabled&&doorGlowEnabled?mats.gold.clone('PEACH_DOOR_WARMTH'):mats.gold;
const cottageWall=box('cottage-walls',hx,.77,hz,2.05,1.38,1.62,mats.wall,true);
// Replace only the front face with four surrounding quads. Keep the other five box faces.
if(portalEnabled){const p=Array.from(cottageWall.getVerticesData(B.VertexBuffer.PositionKind)),n=Array.from(cottageWall.getVerticesData(B.VertexBuffer.NormalKind)),uv=Array.from(cottageWall.getVerticesData(B.VertexBuffer.UVKind)),idx=Array.from(cottageWall.getIndices()),kept=[];let sign=0;
 for(let i=0;i<idx.length;i+=3){const [a,b,c]=idx.slice(i,i+3);if([a,b,c].every(v=>n[3*v+2]>.9)){const ax=p[b*3]-p[a*3],ay=p[b*3+1]-p[a*3+1],bx=p[c*3]-p[a*3],by=p[c*3+1]-p[a*3+1];sign=Math.sign(ax*by-ay*bx)}else kept.push(a,b,c)}
 if(!sign||kept.length!==30)throw Error('cottage wall front');
 const quad=(x0,y0,x1,y1)=>{const i=p.length/3;p.push(x0,y0,.81,x1,y0,.81,x1,y1,.81,x0,y1,.81);n.push(0,0,1,0,0,1,0,0,1,0,0,1);uv.push(0,0,1,0,1,1,0,1);kept.push(...(sign>0?[i,i+1,i+2,i,i+2,i+3]:[i,i+2,i+1,i,i+3,i+2]))};
 quad(-1.025,-.69,-.545,.69);quad(-.115,-.69,1.025,.69);quad(-.545,-.69,-.115,-.59);quad(-.545,.13,-.115,.69);const vd=new B.VertexData();vd.positions=p;vd.normals=n;vd.uvs=uv;vd.indices=kept;vd.applyToMesh(cottageWall);
 const light=B.MeshBuilder.CreatePlane('cottage-portal-light',{width:.43,height:.72},scene);light.position.set(hx-.33,.54,hz+.795);light.rotation.y=Math.PI;group(light,doorGlowMat,false);
}
for(const x of [-1,1])for(const z of [-1,1])box('cottage-post',hx+x*.99,.79,hz+z*.77,.13,1.45,.13,mats.trim,true);
// Original dark backing becomes a four-strip frame, with the same outer dimensions.
if(portalEnabled){const p=[],idx=[];const q=(x0,y0,x1,y1)=>{const i=p.length/3,z=hz+.837;p.push(hx+x0,y0,z,hx+x1,y0,z,hx+x1,y1,z,hx+x0,y1,z);idx.push(i,i+2,i+1,i,i+3,i+2)};q(-.605,.09,-.545,.95);q(-.115,.09,-.055,.95);q(-.545,.09,-.115,.18);q(-.545,.90,-.115,.95);const frame=custom('cottage-door-frame',p,idx,mats.trim,true);frame.setVerticesData(B.VertexBuffer.UVKind,Array.from({length:p.length/3*2},(_,i)=>[0,0,1,0,1,1,0,1][i%8]))}else box('cottage-door',hx-.33,.52,hz+.817,.55,.86,.04,mats.trim,true);
const cottageDoor=B.MeshBuilder.CreateBox('door-panel',{width:.43,height:.72,depth:.035},scene);cottageDoor.position.set(hx-.33,.54,hz+.845);cottageDoor.material=mats.plank;cottageDoor.isPickable=false;cottageDoor.receiveShadows=true;shadow.addShadowCaster(cottageDoor);staticMeshes.push(cottageDoor);
const hingeX=hx-.545,hingeZ=hz+.845;let portalOpen=false,doorProgress=0;
box('window',hx+.52,.90,hz+.819,.51,.46,.045,mats.trim,true);box('window-glow',hx+.52,.90,hz+.847,.40,.35,.035,mats.gold,true);box('window-cross',hx+.52,.90,hz+.875,.045,.37,.025,mats.trim,true);box('window-cross',hx+.52,.90,hz+.875,.42,.045,.025,mats.trim,true);
for(const s of [-1,1]){const rows=Array.from({length:17},(_,i)=>{const x=hx-1.32+2.64*i/16;return Array.from({length:9},(_,j)=>{const t=j/8,z=hz+s*1.12*t,y=2.17-.76*t+.19*t*t+.12*Math.pow(Math.abs((x-hx)/1.32),4)*t;return [x,y,z]})});const q=grid('cottage-roof-'+s,rows,mats.roof,true);q.material.backFaceCulling=false;limb('roof-eave',rows.map(a=>a.at(-1)),Array(17).fill(.043),mats.roofTrim);for(let j=0;j<7;j++){const x=hx-1.17+j*.39;const ps=Array.from({length:9},(_,i)=>{const t=i/8;return [x,2.19-.76*t+.19*t*t+.12*Math.pow(Math.abs((x-hx)/1.32),4)*t,hz+s*1.12*t]});limb('roof-rib',ps,Array(9).fill(.023),mats.roofTrim)}}
limb('roof-ridge',[[hx-1.4,2.22,hz],[hx,2.20,hz],[hx+1.4,2.22,hz]],[.07,.07,.07],mats.roofTrim);
box('cottage-step',hx-.33,.055,hz+1.00,.78,.11,.37,mats.stone);
for(const s of [-1,1]){const x=s*1.05;box('gate-stone',x,.10,4.55,.52,.2,.50,mats.stone,true);box('gate-pillar',x,.91,4.55,.19,1.60,.20,mats.trim,true);orb('gate-lantern',x+s*.25,1.28,4.55,.12,.22,.12,mats.gold,true,5)}
box('gate-crossbar',0,1.79,4.55,2.55,.16,.25,mats.bark,true);limb('gate-cap',[[-1.45,2.08,4.55],[-1.03,1.98,4.55],[0,1.94,4.55],[1.03,1.98,4.55],[1.45,2.08,4.55]],[.06,.08,.08,.08,.06],mats.roofTrim);
// A quiet seat is outside the path; no decorative collision on the loop.
box('bench-seat',-2.45,.40,-3.04,1.20,.13,.38,mats.plank,true);
for(const x of [-2.86,-2.04])box('bench-leg',x,.20,-3.04,.14,.40,.29,mats.trim,true);
for(let i=0;i<44;i++){const x=(rand()*2-1)*7,z=(rand()*2-1)*5.6,r=river(x);if((x/7.6)**2+(z/5.8)**2>.97||Math.abs(z-r.c)<1.25||!walkable(x,z)||Math.abs(Math.hypot(x/4.8,z/3.8)-1)<.20||Math.hypot(x,z-4.55)<1.5)continue;const s=.11+rand()*.12;orb('low-meadow-tuft',x,.07,z,s,.10+rand()*.08,s*.8,i%3?mats.leaf:mats.leaf2,false,4);if(i%4===0)orb('ground-blossom',x+.07,.12,z,s*.45,.055,s*.45,mats.pink3,false,4)}
for(const x of [-6.4,-3.7,-1.9,1.1,3.4,6.4]){const r=river(x);for(const side of [-1,1])orb('river-pebble',x,.03,r.c+side*(r.half+r.bank+.12),.17,.11,.13,mats.stone,false,5)}
for(const [key,g] of groups){const q=B.Mesh.MergeMeshes(g.meshes,true,true,undefined,false,true);if(!q)throw Error('merge '+key);q.name='PEACH_ART_'+key;q.material=g.material;q.isPickable=false;q.receiveShadows=true;if(g.cast)shadow.addShadowCaster(q);staticMeshes.push(q)}
// Distant opaque clouds below the deck and sparse actual moving stream glints; fixed allocations.
for(const [i,p] of [[0,[-6.8,-2.10,4.4]],[1,[6.9,-2.45,3.0]],[2,[1.7,-3.05,-6.5]],[3,[-6.3,-2.7,-5.0]]]){const list=[];for(let j=0;j<5;j++){const q=B.MeshBuilder.CreateSphere('cloud-lobe',{diameter:1,segments:6},scene);q.position.set((j-2)*.62,.15*Math.sin(j*1.7),.13*Math.cos(j));q.scaling.set(1.6,.67+rand()*.18,1.15);list.push(q)}const q=B.Mesh.MergeMeshes(list,true,true);q.name='PEACH_CLOUD_'+i;q.material=mats.cloud;q.isPickable=false;q.position.set(...p);dynamic.push({q,base:p,kind:'cloud',phase:i})}
const creekWelcomeEnabled=new URLSearchParams(window.location.search).get('creekWelcome')!=='0';let creekWelcome=0,creekWelcomeTarget=0;
const streamGlintEnabled=new URLSearchParams(window.location.search).get('streamGlint')!=='0';
for(let i=0;i<12;i++){const q=B.MeshBuilder.CreateSphere('PEACH_STREAM_GLINT_'+i,{diameter:1,segments:4},scene);q.scaling.set(.22+rand()*.22,.006,.025);q.material=mats.glint;q.isPickable=false;dynamic.push({q,kind:'water',phase:i/12,baseWidth:q.scaling.x})}
// Two pooled non-colliding rings on the original creek; never allocate per frame.
const rippleEnabled=new URLSearchParams(window.location.search).get('creekRipple')!=='0',ripples=[];let rippleWeight=0,rippleClock=0,rippleX=0;
if(rippleEnabled)for(let i=0;i<2;i++){const p=[],idx=[],n=24;for(let j=0;j<n;j++){const a=j*2*Math.PI/n;for(const r of [.84,1])p.push(Math.cos(a)*r,0,Math.sin(a)*r)}for(let j=0;j<n;j++){const a=j*2,b=((j+1)%n)*2;idx.push(a,b,a+1,b,b+1,a+1)}const normals=[];B.VertexData.ComputeNormals(p,idx,normals);const mesh=new B.Mesh('PEACH_CREEK_RIPPLE_'+i,scene),vd=new B.VertexData();vd.positions=p;vd.indices=idx;vd.normals=normals;vd.applyToMesh(mesh);const m=new B.StandardMaterial('PEACH_CREEK_RIPPLE_MAT_'+i,scene);m.disableLighting=true;m.emissiveColor=B.Color3.FromHexString('#c9fff3');m.diffuseColor.set(0,0,0);m.specularColor.set(0,0,0);m.alpha=0;m.backFaceCulling=false;m.disableDepthWrite=true;mesh.material=m;mesh.alphaIndex=12+i;mesh.isPickable=false;mesh.setEnabled(false);staticMeshes.push(mesh);ripples.push({mesh,m,phase:i*.5});}
function updateRipples(dt,pos,blocked,reduced){if(!rippleEnabled)return;const r=river(pos[0]),near=!blocked&&Math.abs(pos[0])<3.1&&Math.abs(pos[1]-r.c)<2.05,goal=near?1:0;if(near&&rippleWeight<.02){rippleX=pos[0];rippleClock=0;}rippleWeight=reduced?goal:rippleWeight+(goal-rippleWeight)*(1-Math.exp(-4*dt));if(!reduced&&rippleWeight>.002)rippleClock+=dt;for(const o of ripples){const u=reduced?o.phase+.25:(rippleClock/2.6+o.phase)%1,rad=.12+.43*u,alpha=rippleWeight*(reduced?.42:.78*Math.sin(Math.PI*u));o.mesh.position.set(rippleX,-.086,river(rippleX).c);o.mesh.scaling.set(rad,1,rad);o.m.alpha=alpha;o.mesh.setEnabled(alpha>.005);}}
window.peachRippleState=()=>({enabled:rippleEnabled,weight:rippleWeight,time:rippleClock,x:rippleX,rings:ripples.map(o=>({phase:o.phase,position:o.mesh.position.asArray(),scale:o.mesh.scaling.asArray(),alpha:o.m.alpha,visible:o.mesh.isEnabled(),triangles:o.mesh.getTotalIndices()/3}))});
// Exact existing GLB player subset and original rig; no original world survives scene construction.
const raw=platform.raw,dv=new DataView(raw.buffer),d=JSON.parse(new TextDecoder().decode(raw.subarray(20,20+dv.getUint32(12,true))));
const result=await B.SceneLoader.ImportMeshAsync('','',raw,scene,undefined,'.glb'),nodes=new Map();for(const n of d.nodes){if(!nodes.has(n.name))nodes.set(n.name,[]);nodes.get(n.name).push(n)}
const loaded=result.meshes.filter(m=>m.getTotalVertices()>0),player=new B.TransformNode('Player runtime pivot',scene),parts=[];for(const m of loaded){const n=nodes.get(m.name)?.shift();if(!n)throw Error('missing original node '+m.name);if(n.extras.group==='PLAYER'){m.parent=player;m.position.set(0,0,0);m.receiveShadows=true;m.isPickable=false;parts.push({name:n.name,mesh:m,group:'PLAYER'});shadow.addShadowCaster(m)}else m.dispose(false,false)}
for(const m of result.meshes.filter(m=>!m.getTotalVertices()&&!m.isDisposed()))m.dispose(false,false);
if(!parts.length)throw Error('original player missing');const rig=createMiniRig(scene,parts,player);
let pos=[0,4.55],vel=[0,0],yaw=Math.PI,angle=.52,targetAngle=.52,pitch=Math.atan2(10.85,14),targetPitch=pitch,zoom=1,targetZoom=1,pan=[0,0,0],targetPan=[0,0,0],clock=0,prev=0,frames=0,rafSamples=[],requestedScale=1,cw0=0,ch0=0,lastMS=0,sky='day',menuOpen=false,joystick='floating',viewMode='orbit',stick=[0,0],stickId=null,stickOwner=null,stickOrigin=null,gesture=false,pinch=0;const pointers=new Map(),keys=new Set(),reduced=matchMedia('(prefers-reduced-motion: reduce)').matches,clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),smooth=(k,dt)=>1-Math.exp(-k*dt);
const pad=$('pad'),knob=$('knob'),stage=$('stage');stage.dataset.joystick=joystick;
const sound=createPeachSound();const life=createPeachLife(B,scene,engine,camera,player,stage,walkable,reduced,sound);window.peachSoundState=sound.inspect;window.peachPetalEvidence=life.wakeEvidence;swimmers=createPeachFish(B,scene,river);window.peachFishState=swimmers.inspect;swing=createPeachSwing(B,scene,player,parts,rig,reduced);window.peachSwingState=swing.inspect;for(const m of staticMeshes)if(m.material===mats.water)m.alphaIndex=10;
function setSky(v){sky=v;stage.dataset.sky=v;hemi.intensity=v==='night'?.62:v==='dusk'?.53:.58;hemi.diffuse=C(v==='night'?'#bdccf8':v==='dusk'?'#ffe0ce':'#fff9ed');hemi.groundColor=C('#809b92');sun.intensity=v==='night'?.42:v==='dusk'?.57:.65;sun.diffuse=C(v==='night'?'#b8c8ff':v==='dusk'?'#ffd8be':'#fff7ed');mats.gold.emissiveColor=C('#f9d08b').scale(v==='night'?.75:.18);$('skyMode').textContent={day:'晴昼',dusk:'黄昏',night:'星夜'}[v]}
setSky('day');
function clearStick(){const id=stickId,owner=stickOwner;stickId=null;stickOwner=null;stickOrigin=null;stick=[0,0];knob.style.transform='';pad.classList.remove('engaged');pad.style.left='';pad.style.top='';pad.style.bottom='';if(id!==null&&owner?.hasPointerCapture(id))owner.releasePointerCapture(id)}
function release(){clearStick();const ids=[...pointers.keys()];pointers.clear();gesture=false;pinch=0;keys.clear();vel=[0,0];for(const id of ids)if(canvas.hasPointerCapture(id))canvas.releasePointerCapture(id)}
function moveStick(e){const p=platform.point(e.clientX,e.clientY),r=pad.clientWidth*.5-23,dx=(p[0]-stickOrigin[0])/r,dz=(p[1]-stickOrigin[1])/r,len=Math.hypot(dx,dz),m=Math.min(1,len),nx=len?dx/len:0,nz=len?dz/len:0,power=m<.12?0:(m-.12)/.88;knob.style.transform='translate('+nx*m*r+'px,'+nz*m*r+'px)';stick=[nx*power,nz*power]}
function inFloatingZone(p){const w=canvas.clientWidth,h=canvas.clientHeight;return p[0]>=0&&p[0]<Math.min(w*.32,220)&&p[1]>=Math.max(58,h-Math.min(h*.48,200))&&p[1]<=h}
function startStick(e,owner,p){if(stickId!==null||menuOpen||dream||swing.active||portalOpen)return false;e.preventDefault();stickId=e.pointerId;stickOwner=owner;stickOrigin=p;if(joystick==='floating'){pad.style.left=(p[0]-pad.offsetWidth/2)+'px';pad.style.top=(p[1]-pad.offsetHeight/2)+'px';pad.style.bottom='auto';pad.classList.add('engaged')}owner.setPointerCapture(stickId);moveStick(e);return true}
pad.addEventListener('pointerdown',e=>{if(joystick!=='fixed'||e.button!==0)return;const r=pad.getBoundingClientRect();startStick(e,pad,platform.point(r.left+r.width/2,r.top+r.height/2))});
pad.addEventListener('pointermove',e=>{if(e.pointerId===stickId)moveStick(e)});for(const ev of ['pointerup','pointercancel','lostpointercapture'])pad.addEventListener(ev,e=>{if(e.pointerId===stickId)clearStick()});
const dist=()=>{const [a,b]=pointers.values();return a&&b?Math.hypot(a[0]-b[0],a[1]-b[1]):0},center=()=>{const [a,b]=pointers.values();return a&&b?[(a[0]+b[0])/2,(a[1]+b[1])/2]:null};
function panView(dx,dy){const s=(camera.orthoTop-camera.orthoBottom)/Math.max(1,canvas.clientHeight),ca=Math.cos(angle),sa=Math.sin(angle),sp=Math.sin(pitch),cp=Math.cos(pitch);targetPan[0]+=s*(-dx*ca-dy*sa*sp);targetPan[1]+=s*dy*cp;targetPan[2]+=s*(dx*sa-dy*ca*sp);const n=Math.hypot(...targetPan);if(n>8)targetPan=targetPan.map(v=>v*8/n)}
canvas.addEventListener('pointerdown',e=>{if(menuOpen||dream||portalOpen||pointers.size>=2||e.button!==0&&e.button!==2)return;e.preventDefault();const p=platform.point(e.clientX,e.clientY);if(joystick==='floating'&&e.button===0&&inFloatingZone(p)&&!pointers.size&&stickId===null&&startStick(e,canvas,p))return;if(!pointers.size)gesture=false;pointers.set(e.pointerId,p);canvas.setPointerCapture(e.pointerId);pinch=dist();if(pointers.size===2)gesture=true});
canvas.addEventListener('pointermove',e=>{if(e.pointerId===stickId){moveStick(e);return}const last=pointers.get(e.pointerId);if(!last)return;const p=platform.point(e.clientX,e.clientY),before=center();pointers.set(e.pointerId,p);if(pointers.size===2){const d=dist(),after=center();if(pinch>8&&d>8)targetZoom=clamp(targetZoom*d/pinch,.75,2.4);pinch=d;if(before&&after)panView(after[0]-before[0],after[1]-before[1]);return}if(gesture)return;if(viewMode==='pan'||e.buttons===2)panView(p[0]-last[0],p[1]-last[1]);else{targetAngle+=(last[0]-p[0])*.008;targetPitch=clamp(targetPitch+(p[1]-last[1])*.006,-18*Math.PI/180,78*Math.PI/180)}});
for(const ev of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(ev,e=>{if(e.pointerId===stickId)clearStick();pointers.delete(e.pointerId);if(!pointers.size){gesture=false;pinch=0}if(canvas.hasPointerCapture(e.pointerId))canvas.releasePointerCapture(e.pointerId)});
canvas.addEventListener('contextmenu',e=>e.preventDefault());canvas.addEventListener('wheel',e=>{e.preventDefault();if(dream||portalOpen)return;const d=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?canvas.clientHeight:1);targetZoom=clamp(targetZoom*Math.exp(-clamp(d,-600,600)*.0015),.75,2.4)},{passive:false});
const km={ArrowUp:'up',w:'up',W:'up',ArrowDown:'down',s:'down',S:'down',ArrowLeft:'left',a:'left',A:'left',ArrowRight:'right',d:'right',D:'right'};addEventListener('keydown',e=>{if(km[e.key]&&!menuOpen&&!dream&&!swing.active&&!portalOpen){e.preventDefault();keys.add(km[e.key])}});addEventListener('keyup',e=>{if(km[e.key])keys.delete(km[e.key])});
addEventListener('blur',release);addEventListener('celestia-layout-change',release);document.addEventListener('visibilitychange',()=>{if(document.hidden){release();life.clear('background');prev=0}});
function showMenu(v){if(v){closePortal();release();life.clear('menu')}menuOpen=v;sound.pauseMenu(v);$('settingsMenu').hidden=!v;$('menuOpen').setAttribute('aria-expanded',String(v))}
function resetView(){targetAngle=angle+Math.atan2(Math.sin(.52-angle),Math.cos(.52-angle));targetPitch=Math.atan2(10.85,14);targetZoom=1;targetPan=[0,0,0];viewMode='orbit';$('panMode').textContent='旋转'}
$('viewReset').onclick=resetView;$('menuOpen').onclick=()=>showMenu(true);$('menuClose').onclick=()=>showMenu(false);$('skyMode').onclick=()=>setSky(sky==='day'?'dusk':sky==='dusk'?'night':'day');$('panMode').onclick=()=>{viewMode=viewMode==='orbit'?'pan':'orbit';$('panMode').textContent=viewMode==='orbit'?'旋转':'平移';$('panMode').setAttribute('aria-pressed',String(viewMode==='pan'))};$('joystickMode').onclick=()=>{release();joystick=joystick==='floating'?'fixed':'floating';stage.dataset.joystick=joystick;$('joystickMode').textContent=joystick==='fixed'?'固定':'跟手'};$('full').onclick=()=>{showMenu(false);void platform.fullscreen()};$('reset').onclick=()=>{release();swing.cancel();pos=[0,4.55];yaw=Math.PI;rig.reset();resetView();showMenu(false);life.reset();swimmers.reset();creekWelcome=creekWelcomeTarget=0};
function zone(){const [x,z]=pos,r=river(x);if(swing.active||swing.near(pos))return '桃溪 · 花间秋千';if(bridgeAt(x,z))return '溪桥 · 听水';if(Math.hypot(x+1.1,z+2.1)<2.4)return '古树 · 花间';if(Math.hypot(x-3,z+2.45)<2.5)return '小居 · 远望';if(z>3.2)return '云门 · 初见';return '桃径 · 漫游'}
let location='',dream=false,dreamCount=0;
function setDream(v){if(dream===v)return;if(v)closePortal();release();if(v){showMenu(false);life.clear('dream');dreamCount++}dream=v;stage.dataset.dream=String(v);$('dreamExit').hidden=!v;}
const swingButton=$('swingAction');function toggleSwing(){if(menuOpen||dream||portalOpen)return;if(swing.active){swing.leave();return}if(swing.near(pos)){release();life.clear('swing');swing.start(pos,yaw)}}swingButton.onclick=toggleSwing;addEventListener('keydown',e=>{if(e.key==='Escape'&&!dream&&!menuOpen&&swing.active){e.preventDefault();swing.leave()}});
$('dreamMode').onclick=()=>setDream(true);$('dreamExit').onclick=()=>setDream(false);addEventListener('keydown',e=>{if(dream&&e.key==='Escape'){e.preventDefault();setDream(false)}});
function portalNear(){return portalEnabled&&walkable(...pos)&&Math.abs(pos[0]-(hx-.33))<=.72&&pos[1]>=hz+1.32&&pos[1]<=hz+1.62&&Math.hypot(...vel)<.08}
function portalDeparting(){return !!window.celestiaGateState?.().passage.departing}
function closePortal(){if(!portalOpen)return;portalOpen=false;release();$('peachDoorChoices').hidden=true;stage.dataset.portal='false'}
function portalReady(){return portalNear()&&!menuOpen&&!dream&&!swing.active&&!life.inspect().dialog&&!document.hidden&&$('loading').hidden&&$('rotatePrompt').hidden&&window.celestiaGateState?.().ready&&!portalDeparting()}
$('peachDoorOpen').onclick=e=>{if(!e.isTrusted||portalOpen||!portalReady())return;release();life.clear('portal');portalOpen=true;stage.dataset.portal='true';$('peachDoorChoices').hidden=false;sound.onLife('portal')};
$('peachDoorCancel').onclick=e=>{if(e.isTrusted&&!portalDeparting())closePortal()};
addEventListener('keydown',e=>{if(e.key==='Escape'&&portalOpen&&!portalDeparting()){e.preventDefault();closePortal()}});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&!portalDeparting())closePortal()});
addEventListener('celestia-layout-change',()=>{if(portalOpen&&!portalDeparting())closePortal()});
function portalUpdate(dt){if(portalOpen&&!portalNear()&&!portalDeparting())closePortal();const goal=portalOpen?1:0;doorProgress=reduced?goal:clamp(doorProgress+Math.sign(goal-doorProgress)*Math.min(Math.abs(goal-doorProgress),dt/.72),0,1);const q=doorProgress*doorProgress*(3-2*doorProgress),a=q*70*Math.PI/180;if(doorGlowEnabled&&portalEnabled)doorGlowMat.emissiveColor=C('#f9d08b').scale((sky==='night'?.75:.18)+q*1.0);cottageDoor.rotation.y=-a;cottageDoor.position.set(hingeX+.215*Math.cos(a),.54,hingeZ+.215*Math.sin(a));$('peachDoorOpen').hidden=portalOpen||!portalReady()||doorProgress>0;for(const id of ['peachDoor-home','peachDoor-snow'])$(id).disabled=!portalOpen||doorProgress<.999||portalDeparting()}
window.peachDoorGlowState=()=>({enabled:portalEnabled&&doorGlowEnabled,progress:doorProgress,sky,emissive:doorGlowMat.emissiveColor.asArray(),shared:mats.gold.emissiveColor.asArray(),name:doorGlowMat.name});
window.peachPortalState=()=>({enabled:portalEnabled,near:portalNear(),open:portalOpen,progress:doorProgress,angle:cottageDoor.rotation.y,position:cottageDoor.position.asArray(),hinge:[hingeX,.54,hingeZ],triangles:cottageDoor.getTotalIndices()/3,walkable:walkable(hx,hz),doorCenter:[hx-.33,hz+.845],front:[hx-.33,hz+1.32,hz+1.62],meshCount:scene.meshes.length});
window.peachPortalProbe=(x,z)=>({x,z,walkable:walkable(x,z),surface:height(x,z)});
function frame(t){if(disposed)return;const dt=prev?Math.min(.1,(t-prev)/1000):0;if(prev){rafSamples.push(t-prev);if(rafSamples.length>120)rafSamples.shift()}prev=t;clock+=dt;angle+=(targetAngle-angle)*smooth(14,dt);pitch+=(targetPitch-pitch)*smooth(14,dt);zoom+=(targetZoom-zoom)*smooth(14,dt);pan=pan.map((v,i)=>v+(targetPan[i]-v)*smooth(14,dt));
let distance=0;if(!swing.active){let dx=Number(keys.has('right'))-Number(keys.has('left')),dz=Number(keys.has('down'))-Number(keys.has('up'));if(!dx&&!dz)[dx,dz]=stick;let mag=Math.hypot(dx,dz);if(mag>1){dx/=mag;dz/=mag;mag=1}const x=dx*Math.cos(angle)+dz*Math.sin(angle),z=-dx*Math.sin(angle)+dz*Math.cos(angle),before=[...pos];for(let a=dt;a>1e-8;){let h=Math.min(a,1/120);a-=h;const k=smooth(mag?22:35,h);vel[0]+=(x*2.7-vel[0])*k;vel[1]+=(z*2.7-vel[1])*k;if(!mag&&Math.hypot(...vel)<.035)vel=[0,0];if(walkable(pos[0]+vel[0]*h,pos[1]))pos[0]+=vel[0]*h;else vel[0]=0;if(walkable(pos[0],pos[1]+vel[1]*h))pos[1]+=vel[1]*h;else vel[1]=0}distance=Math.hypot(pos[0]-before[0],pos[1]-before[1]);if(mag){const a=Math.atan2(x,z);yaw+=clamp(Math.atan2(Math.sin(a-yaw),Math.cos(a-yaw)),-16*dt,16*dt)}
player.position.set(pos[0],.045+height(...pos),pos[1]);player.rotation.set(0,yaw,0);rig.pose(dt,distance,clock,distance>.0005,height);}else{vel=[0,0];swing.update(dt,menuOpen||dream||document.hidden);}
const cr=river(pos[0]),cu=clamp((2.9-Math.abs(pos[1]-cr.c))/1.5,0,1)*clamp((3.8-Math.abs(pos[0]))/1.2,0,1);creekWelcomeTarget=creekWelcomeEnabled&&!reduced&&!menuOpen&&!dream&&!portalOpen&&!document.hidden?cu*cu*(3-2*cu):0;creekWelcome=reduced||!creekWelcomeEnabled?0:creekWelcome+(creekWelcomeTarget-creekWelcome)*(1-Math.exp(-3.2*dt));
for(const o of dynamic){if(o.kind==='cloud'){const [x,y,z]=o.base,a=o.phase;const t=reduced?0:clock;o.q.position.set(x+.27*Math.sin(t*.24+a),y+.08*Math.sin(t*.35+a),z+.13*Math.cos(t*.27+a))}else{const x=-7.4+14.8*((o.phase+(reduced?0:clock*.055))%1),r=river(x);o.q.position.set(x,-.091,r.c+.28*Math.sin(o.phase*37));const e=clamp((7.2-Math.abs(x))/.9,0,1),fade=streamGlintEnabled?e*e*(3-2*e):1;const u=clamp(1-Math.abs(x-pos[0])/3.0,0,1),w=creekWelcome*u*u*(3-2*u)*clamp((5.6-Math.abs(x))/1.5,0,1);o.welcome=w;o.fade=fade;o.q.scaling.x=o.baseWidth*Math.max(.02,fade)*(1+1.6*w);o.q.scaling.z=.025*(.25+.75*fade)*(1+4.0*w);o.q.setEnabled(Math.abs(x)<7.2)}}
const cw=Math.max(1,canvas.clientWidth),ch=Math.max(1,canvas.clientHeight);requestedScale=platform.scale(cw,ch,rafSamples);if(cw!==cw0||ch!==ch0||Math.abs(engine.getHardwareScalingLevel()-1/requestedScale)>.0001){cw0=cw;ch0=ch;engine.setHardwareScalingLevel(1/requestedScale);engine.resize()}const asp=engine.getRenderWidth()/engine.getRenderHeight(),hh=Math.max(6.6,6.45/asp)/zoom,rad=Math.hypot(14,10.85),horizontal=rad*Math.cos(pitch),target=V(pan[0],.35+pan[1],pan[2]);camera.position.set(Math.sin(angle)*horizontal+target.x,target.y+rad*Math.sin(pitch),Math.cos(angle)*horizontal+target.z);camera.setTarget(target);camera.orthoLeft=-hh*asp;camera.orthoRight=hh*asp;camera.orthoTop=hh;camera.orthoBottom=-hh;const label=zone();if(label!==location){location=label;$('location').textContent=label}
updateRipples(dt,pos,menuOpen||document.hidden||portalOpen,reduced);swimmers.update(dt,pos,distance>.0005,menuOpen||document.hidden,dream,sky,reduced);sound.update(pos,angle,sky,menuOpen,{bridge:bridgeAt(...pos),distance:distance,quiet:dream||swing.active||portalOpen,swingPhase:swing.mode==='riding'&&!reduced&&!dream&&!portalOpen?swing.soundPhase:null});life.update(dt,clock,pos,distance>.0005,menuOpen||dream||swing.active||portalOpen,sky,bridgeAt(...pos));stage.dataset.swing=String(swing.active);swingButton.hidden=menuOpen||dream||(!swing.active&&!swing.near(pos))||(!swing.active&&life.inspect().dialog);swingButton.textContent=swing.active?(swing.mode==='settling'||swing.mode==='landing'?'正在下来…':'下来'):'荡秋千';swingButton.disabled=swing.mode==='settling'||swing.mode==='landing';portalUpdate(dt);const start=performance.now();scene.render();life.place();lastMS=performance.now()-start;frames++;raf=requestAnimationFrame(frame)}
const gl=engine._gl,ext=gl.getExtension('WEBGL_debug_renderer_info');
window.peachState=()=>({frames,clock,position:[...pos],velocity:[...vel],walkable:walkable(...pos),surface:height(...pos),bridge:bridgeAt(...pos),playerY:player.position.y,rig:rig.state,sky,angle,pitch,zoom,targetZoom,pan:[...pan],viewPointers:pointers.size,joystick,stick:[...stick],menuOpen,dream,dreamCount,location,quality:platform.quality,scale:requestedScale,css:[canvas.clientWidth,canvas.clientHeight],canvas:[canvas.width,canvas.height],dpr:devicePixelRatio,msaa:gl.getParameter(gl.SAMPLES),glError:gl.getError(),renderer:ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER),life:life.inspect(),envMeshes:staticMeshes.length+dynamic.length+life.meshes.length+swimmers.meshes.length+swing.meshes.length,envTriangles:[...staticMeshes,...dynamic.map(o=>o.q),...life.meshes,...swimmers.meshes,...swing.meshes].reduce((n,m)=>n+m.getTotalIndices()/3,0),playerParts:parts.length,activeMeshes:scene.getActiveMeshes().length,meshCount:scene.meshes.length,materials:scene.materials.length,textures:scene.textures.length,shadowCasters:shadow.getShadowMap().renderList.length,lastMS,layout:platform.layout,disposed});
window.peachCreekWelcomeState=()=>({enabled:creekWelcomeEnabled,streamGlintEnabled,blend:creekWelcome,target:creekWelcomeTarget,glints:dynamic.filter(o=>o.kind==='water').map(o=>({phase:o.phase,width:o.baseWidth,weight:o.welcome,fade:o.fade,position:o.q.position.asArray(),scale:o.q.scaling.asArray(),visible:o.q.isEnabled(),triangles:o.q.getTotalIndices()/3}))});
window.peachInspect=()=>({rig:rig.inspect(),meshes:[...staticMeshes,...dynamic.map(o=>o.q),...life.meshes,...swimmers.meshes,...swing.meshes].map(m=>{const p=m.getVerticesData(B.VertexBuffer.PositionKind),idx=m.getIndices(),n=m.getVerticesData(B.VertexBuffer.NormalKind);return {name:m.name,vertices:p.length/3,triangles:idx.length/3,finite:p.every(Number.isFinite)&&n.every(Number.isFinite),validIndices:idx.every(i=>i>=0&&i<p.length/3)}})});
addEventListener('pagehide',()=>{if(disposed)return;disposed=true;sound.dispose();swing.dispose();swimmers.dispose();life.clear('exit');release();cancelAnimationFrame(raf);scene.dispose();engine.dispose();window.peachDisposed=true},{once:true});raf=requestAnimationFrame(frame);platform.ready();
}catch(e){console.error(e);platform.fail(e);swing?.dispose();swimmers?.dispose();scene?.dispose();engine?.dispose()}})();
