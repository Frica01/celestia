/* CELESTIA original Snow Soul I: Xuetuan. Rigid local pivots, no external assets.
   Y up, +Z forward, ground root, world units. Non-blocking decorative life. */
'use strict';
function createSnowRabbit(B,scene,walkable,shadow){
 const V=(x,y,z)=>new B.Vector3(x,y,z),root=new B.TransformNode('XUETUAN_ground',scene),body=new B.TransformNode('XUETUAN_body',scene),head=new B.TransformNode('XUETUAN_head',scene);body.parent=root;head.parent=body;head.position.set(0,.40,.13);
 const meshes=[],materials=[],casters=[],clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),TAU=Math.PI*2;
 const mat=(name,hex)=>{const m=new B.StandardMaterial('XUETUAN_'+name,scene);m.diffuseColor=B.Color3.FromHexString(hex);m.specularColor=new B.Color3(.055,.055,.055);m.specularPower=24;materials.push(m);return m};
 const cream=mat('cream','#F5E7D6'),ivory=mat('ivory','#FFF4E8'),inner=mat('ear','#D8A8A5'),eye=mat('eyes','#45383C'),nose=mat('nose','#B47778'),scarf=mat('scarf','#BD6451'),scarfLight=mat('scarf_edge','#DA8D69');
 function shape(name,parent,x,y,z,sx,sy,sz,m,segments=8,cast=false){const q=B.MeshBuilder.CreateSphere('XUETUAN_'+name,{diameter:1,segments},scene);q.parent=parent;q.position.set(x,y,z);q.scaling.set(sx*2,sy*2,sz*2);q.material=m;q.isPickable=false;q.receiveShadows=true;meshes.push(q);if(cast){shadow.addShadowCaster(q);casters.push(q)}return q}
 shape('round_body',body,0,.235,-.055,.245,.225,.31,cream,10,true);
 shape('head',head,0,.035,.055,.235,.218,.219,ivory,10,true);
 shape('muzzle',head,0,-.05,.231,.139,.085,.058,ivory,6);
 shape('nose',head,0,-.026,.282,.047,.031,.022,nose,4);
 shape('tail',body,0,.28,-.33,.107,.102,.108,ivory,8);
 const ears=[],eyes=[],feet=[];
 for(const sign of [-1,1]){
  const ear=new B.TransformNode('XUETUAN_ear_'+sign,scene);ear.parent=head;ear.position.set(sign*.113,.199,.008);ear.rotation.z=-sign*.16;
  shape('outer_ear_'+sign,ear,0,.148,0,.077,.19,.062,cream,9,true);
  shape('inner_ear_'+sign,ear,0,.155,.046,.043,.139,.019,inner,5);ears.push(ear);
  const e=shape('eye_'+sign,head,sign*.12,.055,.231,.037,.044,.026,eye,8);e.rotation.y=sign*.29;eyes.push(e);
  shape('eye_glint_'+sign,head,sign*.112,.071,.252,.011,.012,.007,ivory,3);
  feet.push(shape('front_paw_'+sign,body,sign*.11,.069,.155,.075,.058,.115,ivory,7));
  feet.push(shape('hind_paw_'+sign,body,sign*.165,.081,-.155,.115,.070,.165,cream,8));
 }
 const collar=B.MeshBuilder.CreateTorus('XUETUAN_scarf_ring',{diameter:.337,thickness:.078,tessellation:16},scene);collar.parent=body;collar.position.set(0,.385,.108);collar.scaling.z=1.04;collar.material=scarf;collar.isPickable=false;meshes.push(collar);
 const knot=shape('scarf_knot',body,.145,.386,.235,.073,.065,.057,scarfLight,7);
 const ribbon=shape('scarf_tail',body,.19,.29,.219,.048,.12,.045,scarf,7);ribbon.rotation.z=.25;
 // The entire patrol is a bounded triangle on walkable snow, away from seats, lanterns and ice.
 const route=[[1.50,3.40],[1.15,2.62],[.25,2.83]],hopDuration=.56;
 function safe(x,z){return [[0,0],[.38,0],[-.38,0],[0,.38],[0,-.38]].every(([a,b])=>walkable(x+a,z+b))}
 for(let i=0;i<route.length;i++)for(let k=0;k<=20;k++){const a=route[i],b=route[(i+1)%route.length],t=k/20;if(!safe(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t))throw Error('rabbit patrol unsafe')}
 const blinkEnabled=new URLSearchParams(window.location.search).get('rabbitBlink')!=='0';let blinkBlend=0,blinkAmount=0,lastReduced=false,listenBlend=0;const listenEnabled=new URLSearchParams(window.location.search).get('rabbitListen')!=='0';
 let xy=[...route[0]],from=[...xy],to=[...xy],index=1,phase=0,wait=.65,clock=0,yaw=Math.PI,mode='idle',hopping=false,near=false,events=[],disposed=false,hops=0;
 const log=k=>{events.push({kind:k,t:clock});if(events.length>100)events.shift()};
 function setMode(k){if(k!==mode){mode=k;log(k)}}
 function reset(){xy=[...route[0]];from=[...xy];to=[...xy];index=1;phase=0;wait=.65;clock=0;yaw=Math.PI;mode='idle';hopping=false;near=false;hops=0;events=[];blinkBlend=blinkAmount=listenBlend=0;lastReduced=false;for(const e of eyes)e.scaling.y=.088;root.position.set(xy[0],0,xy[1]);root.rotation.y=yaw}
 function update(dt,player,moving,paused,dream,sky,reduced){if(disposed)return;if(paused)return;clock+=dt;let d=Math.hypot(player[0]-xy[0],player[1]-xy[1]);if(d<1.65&&!near){near=true;log('approach')}else if(d>2.10&&near){near=false;log('leave')}
  const peaceful=dream||sky==='night'||reduced,stop=peaceful||near;let lift=0;
  if(hopping){phase=Math.min(1,phase+dt/hopDuration);const q=phase*phase*(3-2*phase);xy=[from[0]+(to[0]-from[0])*q,from[1]+(to[1]-from[1])*q];lift=.16*Math.sin(Math.PI*phase);if(phase>=1){hopping=false;hops++;log('land');wait=.5;index=(index+1)%route.length;lift=0}}
  if(!hopping){if(stop){setMode(dream?'quiet':near?(moving?'curious':'companion'):sky==='night'?'rest':'idle');wait=.55;if(near&&!dream&&d>.22&&!reduced){const desired=Math.atan2(player[0]-xy[0],player[1]-xy[1]);yaw+=clamp(Math.atan2(Math.sin(desired-yaw),Math.cos(desired-yaw)),-3.8*dt,3.8*dt)}}else{setMode('idle');wait-=dt;if(wait<=0){from=[...xy];to=[...route[index]];yaw=Math.atan2(to[0]-from[0],to[1]-from[1]);hopping=true;phase=0;setMode('hop');log('takeoff')}}}
  if(hopping)setMode('hop');
  root.position.set(xy[0],Math.max(0,lift),xy[1]);root.rotation.y=yaw;
  const t=reduced?0:clock,breath=peaceful?.004:.008;body.position.y=breath*(1+Math.sin(t*2.3))/2;
  head.rotation.x=(hopping?-.12*Math.sin(Math.PI*phase):near&&!dream?-.065:0)+.018*Math.sin(t*2.0);head.rotation.z=near&&!dream?.075*Math.sin(t*1.6):.018*Math.sin(t);
  listenBlend=reduced?0:listenBlend+((listenEnabled&&mode==='companion'&&!hopping?1:0)-listenBlend)*(1-Math.exp(-3*dt));for(let i=0;i<ears.length;i++){const s=i===0?-1:1,listen=listenBlend*Math.pow(Math.max(0,Math.cos(t*1.6+i*Math.PI)),4);ears[i].rotation.x=(hopping?-.22*Math.sin(Math.PI*phase):peaceful?.12:.035*Math.sin(t*2+i))-.30*listen;ears[i].rotation.z=-s*(near&&!dream?.105:.18)+.025*Math.sin(t*2.1+i)-s*.22*listen;}
  lastReduced=reduced;blinkBlend+=((blinkEnabled&&mode==='companion'&&!reduced?1:0)-blinkBlend)*(1-Math.exp(-3*dt));const original=Math.pow(Math.max(0,Math.cos(t*TAU/4.7)),48),second=blinkBlend*Math.pow(Math.max(0,Math.cos((t-.32)*TAU/4.7)),72);blinkAmount=blinkEnabled?(reduced?0:Math.max(original,second)):original;for(const e of eyes)e.scaling.y=.088*(1-.82*blinkAmount);
  ribbon.rotation.z=.25+.09*Math.sin(t*2.4)+(hopping?.14*Math.sin(Math.PI*phase):0);
 }
 function inspect(){let min=Infinity,max=-Infinity,triangles=0;const parts=[];for(const m of meshes){if(m.isDisposed())continue;m.computeWorldMatrix(true);const b=m.getBoundingInfo().boundingBox;min=Math.min(min,b.minimumWorld.y);max=Math.max(max,b.maximumWorld.y);triangles+=m.getTotalIndices()/3;parts.push({name:m.name,triangles:m.getTotalIndices()/3,min:b.minimumWorld.asArray(),max:b.maximumWorld.asArray()})}return {mode,near,hopping,hops,listen:{enabled:listenEnabled,blend:listenBlend,ears:disposed?[]:ears.map(e=>e.rotation.asArray())},blink:{enabled:blinkEnabled,clock,blend:blinkBlend,amount:blinkAmount,reduced:lastReduced,eyes:disposed?[]:eyes.map(e=>e.scaling.y)},position:[...xy],lift:root.position.y,yaw,safe:safe(...xy),minY:Number.isFinite(min)?min:null,maxY:Number.isFinite(max)?max:null,triangles,meshes:parts.length,parts,events:events.slice(),disposed}}
 function geometry(){return meshes.map(m=>{const p=m.getVerticesData(B.VertexBuffer.PositionKind),n=m.getVerticesData(B.VertexBuffer.NormalKind),i=m.getIndices();return {name:m.name,vertices:p.length/3,triangles:i.length/3,finite:p.every(Number.isFinite)&&n.every(Number.isFinite),validIndices:i.every(j=>j>=0&&j<p.length/3)}})}
 function dispose(){if(disposed)return;disposed=true;for(const m of casters)shadow.removeShadowCaster(m);root.dispose(false,false);for(const m of materials)m.dispose()}
 reset();return {update,reset,inspect,geometry,dispose}
}
