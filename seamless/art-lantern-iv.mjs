// ART REBIRTH I: authored material colors, no geometry, texture, gameplay or global saturation changes.
const palette={
 'BLOOM_MAT_grass':[.53,.73,.34], 'BLOOM_MAT_rock':[.57,.50,.49], 'BLOOM_MAT_path':[.94,.79,.57],
 'BLOOM_MAT_wood':[.78,.52,.30], 'BLOOM_MAT_rail':[.93,.78,.55], 'BLOOM_MAT_stem':[.30,.57,.26],
 'BLOOM_MAT_leaf':[.42,.72,.34], 'BLOOM_MAT_rose':[.96,.49,.61], 'BLOOM_MAT_peach':[.99,.68,.40],
 'BLOOM_MAT_sun':[.98,.80,.32], 'BLOOM_MAT_violet':[.70,.54,.82], 'BLOOM_MAT_cream':[.98,.91,.74],
 'BLOOM_MAT_cloud':[.93,.96,.95], 'BLOOM_MAT_seed':[.59,.38,.22],
 'WIND_MAT_turf':[.44,.63,.40], 'WIND_MAT_rock':[.48,.53,.59], 'WIND_MAT_cloud':[.88,.94,.95],
 'WIND_MAT_azure':[.35,.65,.79], 'WIND_MAT_honey':[.90,.68,.28], 'WIND_MAT_ivory':[.91,.83,.65],
 'FLOW_MAT_jade turf':[.46,.68,.33], 'FLOW_MAT_slate':[.44,.50,.52], 'FLOW_MAT_jade water':[.23,.62,.69],
 'FLOW_MAT_mist':[.88,.94,.96], 'FLOW_MAT_lotus leaf':[.33,.64,.31], 'FLOW_MAT_lotus rose':[.94,.48,.60],
 'FLOW_MAT_lotus ivory':[.97,.89,.71], 'FLOW_MAT_pollen':[.98,.76,.30], 'FLOW_MAT_dock timber':[.65,.42,.25],
 'FLOW_MAT_lotus ribs':[.30,.52,.46], 'FLOW_MAT_shore':[.65,.67,.58],
 'HORIZON_MAT_jade':[.59,.77,.51], 'HORIZON_MAT_ivory':[.97,.89,.72], 'HORIZON_MAT_cloudstone':[.64,.67,.68],
 'HORIZON_MAT_roof gold':[.88,.58,.26], 'HORIZON_MAT_eaves':[.57,.34,.23], 'HORIZON_MAT_mist pine':[.32,.57,.43],
 'HORIZON_MAT_cloud':[.94,.95,.97], 'HORIZON_MAT_bell':[.90,.69,.29], 'HORIZON_MAT_warm stone':[.80,.73,.59],
 'HORIZON_MAT_terrace warm jade':[.91,.76,.52], 'HORIZON_MAT_terrace approach jade':[.96,.87,.69]
};
const skies={
 day:{h:.86,s:1.22,hc:[1,.98,.93],gc:[.56,.65,.77],sc:[1,.91,.76],ambient:[.15,.16,.17],bg:['#fff4d3','#8fc5df','#c5e3da','#e5d8eb'],blend:1},
 dusk:{h:.73,s:.91,hc:[1,.87,.80],gc:[.52,.56,.74],sc:[1,.77,.53],ambient:[.18,.14,.16],bg:['#ffd69a','#db9ca5','#f1cdb0','#8d9fc9'],blend:.82},
 night:{h:.68,s:.42,hc:[.66,.77,.98],gc:[.37,.43,.64],sc:[.68,.77,1],ambient:[.16,.19,.25],bg:['#9bafdc','#32476e','#667aa6','#81789c'],blend:.45}
};
// Original procedural paint, periodic world-aligned strokes, not a screen filter.
// StandardMaterial and original glTF PBR material slots are treated separately.
const refinement={
 'BLOOM_MAT_grass':{c:[.36,.54,.25],tex:'grass'},'WIND_MAT_turf':{c:[.33,.48,.29],tex:'grass'},'FLOW_MAT_jade turf':{c:[.34,.51,.26],tex:'grass'},'HORIZON_MAT_jade':{c:[.47,.59,.36],tex:'grass'},
 'HORIZON_MAT_roof gold':{c:[.61,.36,.15],tex:'roof'},'HORIZON_MAT_eaves':{c:[.48,.30,.20]},'HORIZON_MAT_ivory':{c:[.84,.76,.60]},'HORIZON_MAT_mist pine':{c:[.27,.45,.33]},'FLOW_MAT_dock timber':{c:[.55,.34,.20],tex:'wood'},
 'BLOOM_MAT_wood':{c:[.60,.40,.23],tex:'wood'},'BLOOM_MAT_leaf':{c:[.34,.54,.29]},'HORIZON_MAT_bell':{c:[.70,.47,.20]},
 '#65B66F':{hex:'#709A58',tex:'grass'},'#92D77B':{hex:'#94B86B',tex:'grass'},'#248D91':{hex:'#387F7C',tex:'roof'},'#A57855':{hex:'#966B49',tex:'wood'},
 '#A85C52':{hex:'#A36553',tex:'wood'},'#359D78':{hex:'#4D896B'},'#69C78A':{hex:'#76AB72'},'#4CBA83':{hex:'#629D6E'},'#72CC91':{hex:'#85B77B'}
};
const jadeSkies={
 day:{h:.78,s:.99,hc:[1,.98,.94],gc:[.49,.58,.69],sc:[1,.94,.83],ambient:[.12,.13,.15]},
 dusk:{h:.67,s:.79,hc:[1,.89,.82],gc:[.48,.50,.65],sc:[1,.79,.60],ambient:[.15,.13,.15]},
 night:{h:.65,s:.39,hc:[.68,.77,.98],gc:[.35,.41,.60],sc:[.68,.77,1],ambient:[.15,.18,.24]}
};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),clone=c=>c?.asArray?.()||null;
// ART REBIRTH III: periodic irregular color washes, original grass/wood unchanged.
// Value-noise octaves avoid the previous evenly spaced sinusoidal roof stripes.
function wash(u,v,n,seed){
 const ix=Math.floor(u*n),iy=Math.floor(v*n),a=u*n-ix,b=v*n-iy;
 const f=t=>t*t*(3-2*t),h=(x,y)=>{let k=Math.imul((x%n+n)%n+seed,374761393)^Math.imul((y%n+n)%n+17,668265263);k=Math.imul(k^(k>>>13),1274126177);return ((k^(k>>>16))>>>0)/4294967295};
 const s=f(a),t=f(b),lo=h(ix,iy)*(1-s)+h(ix+1,iy)*s,hi=h(ix,iy+1)*(1-s)+h(ix+1,iy+1)*s;
 return lo*(1-t)+hi*t;
}
function makePaint(B,scene,type,soft=false){
 const N=256,texture=new B.DynamicTexture('JADE_'+type,{width:N,height:N},scene,true,B.Texture.TRILINEAR_SAMPLINGMODE);
 const ctx=texture.getContext(),im=ctx.createImageData(N,N);let seed=type==='grass'?1729:type==='roof'?2027:3571;
 const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
 const TAU=2*Math.PI;
 // Low-frequency color washes, quiet strokes and fine grain. All periodic at the tile boundary except sub-1% grain.
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){const u=x/N*TAU,v=y/N*TAU,w=Math.sin(u*2+Math.sin(v*3))*.5+Math.cos(v*2-u)*.3+Math.sin(u*5+v*4)*.2;
 let lum,offset;if(type==='grass'){lum=218+20*w+7*Math.sin(u*13+v*9)*Math.sin(v*11)+3*(rand()-.5);offset=[5,5,-4]}
 else if(type==='roof'){if(soft){const a=x/N,b=y/N,warp=.035*Math.sin(v*2+Math.sin(u)),wash0=wash(a,b,5,17),wash1=wash(a+warp,b,11,53),stroke=wash(a+warp,b,27,97);lum=222+22*(wash0-.5)+11*(wash1-.5)+6*(stroke-.5)+2*(rand()-.5);offset=[7,2,-3]}else{lum=221+14*w+8*Math.cos(u*16+.22*Math.sin(v*2))+2*(rand()-.5);offset=[7,2,-3]}}
 else {lum=215+19*w+8*Math.sin(u*21+1.4*Math.sin(v*2))+3*(rand()-.5);offset=[8,2,-5]}
 const i=(y*N+x)*4;for(let c=0;c<3;c++)im.data[i+c]=clamp(Math.round(lum+offset[c]),0,255);im.data[i+3]=255}
 ctx.putImageData(im,0,0);texture.wrapU=texture.wrapV=B.Texture.WRAP_ADDRESSMODE;texture.gammaSpace=true;texture.update(false);return {texture,bytes:new Uint8Array(im.data.buffer),type};
}

export function makeArtLab(realm){
 const scene=realm.scene,stage=realm.scope,camera=scene.activeCamera,B=BABYLON,hemi=scene.lights.find(x=>x.name==='Sky fill'),sun=scene.lights.find(x=>x.name==='Sun');
 if(!hemi||!sun)throw Error('original lighting missing');
 const shadow=sun.getShadowGenerator();if(!shadow)throw Error('original shadow generator missing');
 let saved=null,paused=false,originalCamera=null,mode='original',paints=new Map(),projected=[],local=null,floorSaved=[];
 function cameraState(){return {position:camera.position.asArray(),target:camera.getTarget().asArray(),ortho:[camera.orthoLeft,camera.orthoRight,camera.orthoTop,camera.orthoBottom],fov:camera.fov}}
 function setCamera(c){camera.position.set(...c.position);camera.setTarget(B.Vector3.FromArray(c.target));[camera.orthoLeft,camera.orthoRight,camera.orthoTop,camera.orthoBottom]=c.ortho;camera.fov=c.fov}
 function snapshot(){const floors=scene.meshes.filter(m=>/^HORIZON_static_HORIZON_MAT_terrace (warm jade|approach jade)$/.test(m.name)).map(mesh=>({mesh,receive:mesh.receiveShadows,unlit:mesh.material.disableLighting}));if(floors.length!==2||floors.some(x=>!x.unlit))throw Error('original floor snapshot');return {floors,lights:scene.lights.length,shadow:{darkness:shadow.getDarkness(),filter:shadow.filter,quality:shadow.filteringQuality},textures:scene.textures.length,materials:scene.materials.filter(m=>(palette[m.name]&&m.diffuseColor)||(refinement[m.name]&&m.albedoColor)).map(m=>({m,name:m.name,d:clone(m.diffuseColor),a:clone(m.albedoColor),e:clone(m.emissiveColor),s:clone(m.specularColor),power:m.specularPower,unlit:m.disableLighting,ambient:clone(m.ambientColor),roughness:m.roughness,metallic:m.metallic,texture:m.albedoColor?m.albedoTexture:m.diffuseTexture})),hemi:{i:hemi.intensity,d:clone(hemi.diffuse),g:clone(hemi.groundColor)},sun:{i:sun.intensity,d:clone(sun.diffuse)},ambient:clone(scene.ambientColor),bg:stage.style.background}}
 function clearPaint(){for(const x of projected){if(x.uv)x.mesh.setVerticesData(B.VertexBuffer.UVKind,x.uv,false,2);else x.mesh.removeVerticesData(B.VertexBuffer.UVKind)}projected=[];for(const p of paints.values())p.texture.dispose();paints.clear()}
 function restore(){if(!saved)return;if(local){local.dispose();local=null}for(const x of floorSaved)x.mesh.receiveShadows=x.receive;floorSaved=[];shadow.filter=saved.shadow.filter;shadow.filteringQuality=saved.shadow.quality;shadow.setDarkness(saved.shadow.darkness);for(const x of saved.materials){if(x.d)x.m.diffuseColor.set(...x.d);if(x.a){x.m.albedoColor.set(...x.a);x.m.albedoTexture=x.texture;x.m.roughness=x.roughness;x.m.metallic=x.metallic}else x.m.diffuseTexture=x.texture;if(x.e)x.m.emissiveColor.set(...x.e);if(x.s)x.m.specularColor.set(...x.s);if(x.power!==undefined)x.m.specularPower=x.power;if(x.unlit!==undefined)x.m.disableLighting=x.unlit;if(x.ambient&&x.m.ambientColor)x.m.ambientColor.set(...x.ambient)}clearPaint();hemi.intensity=saved.hemi.i;hemi.diffuse.set(...saved.hemi.d);hemi.groundColor.set(...saved.hemi.g);sun.intensity=saved.sun.i;sun.diffuse.set(...saved.sun.d);scene.ambientColor.set(...saved.ambient);stage.style.background=saved.bg;mode='original'}
 function warm(sky){const p=skies[sky];if(!p)throw Error('sky');for(const x of saved.materials){if(!x.d||!palette[x.name])continue;const c=x.d.map((v,i)=>v+(palette[x.name][i]-v)*p.blend);x.m.diffuseColor.set(...c);
 // Preserve emissive ratio and never recolor existing lamps, eyes or player. Unlit path remains unlit.
 if(x.e){if(x.m.disableLighting)x.m.emissiveColor.set(...x.e.map((v,i)=>x.d[i]>.001?v*c[i]/x.d[i]:v));else x.m.emissiveColor.set(...x.e)}
 if(x.s&&!x.m.disableLighting){x.m.specularColor.set(...x.s.map(v=>v*.55));x.m.specularPower=Math.max(16,x.power*.7)}}
 hemi.intensity=p.h;hemi.diffuse.set(...p.hc);hemi.groundColor.set(...p.gc);sun.intensity=p.s;sun.diffuse.set(...p.sc);scene.ambientColor.set(...p.ambient);
 stage.style.background='radial-gradient(ellipse at 72% 16%,'+p.bg[0]+' 0,transparent 36%),linear-gradient(155deg,'+p.bg[1]+','+p.bg[2]+' 55%,'+p.bg[3]+')';mode='warm'}
 function jade(sky,soft=false,lantern=false,reuse=false){
 warm(sky);const light=jadeSkies[sky],mix=sky==='night'?.64:sky==='dusk'?.88:1;
 for(const x of saved.materials){const rule=refinement[x.name];if(!rule)continue;const mat=x.m;
 if(x.a){const target=B.Color3.FromHexString(rule.hex).toLinearSpace().asArray();mat.albedoColor.set(...x.a.map((v,i)=>v+(target[i]-v)*mix));mat.roughness=.96;mat.metallic=0}
 else {const current=mat.diffuseColor.asArray();mat.diffuseColor.set(...current.map((v,i)=>v+(rule.c[i]-v)*mix));if(x.s){mat.specularColor.set(.018,.016,.013);mat.specularPower=14}}
 if(!rule.tex||reuse)continue;if(x.texture)throw Error('would replace existing texture '+x.name);
 let p=paints.get(rule.tex);if(!p){p=makePaint(B,scene,rule.tex,soft);paints.set(rule.tex,p)}
 const meshes=scene.meshes.filter(m=>m.material===mat&&m.getTotalVertices()>0);
 if(!meshes.length)throw Error('empty material '+x.name);
 for(const mesh of meshes){
 const pos=mesh.getVerticesData(B.VertexBuffer.PositionKind),old=mesh.getVerticesData(B.VertexBuffer.UVKind),uv=new Float32Array(pos.length/3*2),world=mesh.computeWorldMatrix(true);
 for(let i=0,j=0;i<pos.length;i+=3,j+=2){const v=B.Vector3.TransformCoordinates(B.Vector3.FromArray(pos,i),world);
 // Horizontal projection for lawns and roof; vertical grain for timber.
 uv[j]=(v.x+v.z*.29)/(rule.tex==='grass'?2.8:rule.tex==='roof'?2.6:1.5);uv[j+1]=rule.tex==='wood'?v.y/2.0:v.z/(rule.tex==='grass'?2.8:2.6)}
 if(!uv.every(Number.isFinite))throw Error('bad UV');projected.push({mesh,uv:old?new Float32Array(old):null,added:!old,vertices:pos.length/3});mesh.setVerticesData(B.VertexBuffer.UVKind,uv,false,2)
 }
 if(x.a)mat.albedoTexture=p.texture;else mat.diffuseTexture=p.texture;
 }
 hemi.intensity=light.h;hemi.diffuse.set(...light.hc);hemi.groundColor.set(...light.gc);sun.intensity=light.s;sun.diffuse.set(...light.sc);scene.ambientColor.set(...light.ambient);mode='jade';
 if(soft){
  // Keep map resolution, caster list and original PCF family. High-quality PCF, less dense shadow.
  shadow.filteringQuality=B.ShadowGenerator.QUALITY_HIGH;shadow.setDarkness(.42);
  // Actual small, bounded point light. No artificial screen glow or lamp geometry.
  const targets=scene.meshes.filter(m=>/^HORIZON_pavilion_|^HORIZON_bell_|^HORIZON_static_HORIZON_MAT_(jade|mist pine|warm stone)$/.test(m.name)&&m.material&&!m.material.disableLighting);
  if(targets.length<5)throw Error('local light target set');
  if(!local)local=new B.PointLight('ART III pavilion reflected lantern light',new B.Vector3(0,2.02,12.22),scene);
  local.diffuse=new B.Color3(1,.68,.36);local.specular=new B.Color3(.10,.06,.03);local.range=4.2;
  local.intensity=sky==='day'?.12:sky==='dusk'?.34:.52;local.includedOnlyMeshes=targets;
  // Terrain remains green, not washed out. A small amount of indirect sky fill softens faceted columns.
  hemi.intensity=light.h+.045;hemi.groundColor.set(...light.gc.map((v,i)=>v+[.035,.025,.015][i]));
  mode='light';
  if(lantern){
   const floorNames=['HORIZON_static_HORIZON_MAT_terrace warm jade','HORIZON_static_HORIZON_MAT_terrace approach jade'];
   const floors=floorNames.map(n=>scene.meshes.find(m=>m.name===n));
   if(floors.some(m=>!m||!m.material||!m.material.disableLighting))throw Error('original two unlit floors missing');
   for(const [i,mesh] of floors.entries()){
    const mat=mesh.material;
    // Original warm-jade stair and path geometry retained. Matte lit stone, with a restrained
    // ambient emissive floor to avoid unreadable treads at night. No fake painted light pool.
    if(!reuse)floorSaved.push({mesh,receive:mesh.receiveShadows});
    mat.disableLighting=false;
    // First actual daylight A/B (16675938155) showed clipped red at 255 on the warm stone.
    // Use a muted, warm mineral base in daylight; retain the separate dusk/night treatment.
    mat.diffuseColor.set(...(sky==='day'?(i?[.43,.39,.31]:[.34,.30,.25]):(i?[.68,.57,.39]:[.63,.49,.30])));
    mat.ambientColor.set(.19,.16,.12);
    const e=sky==='night'?.10:sky==='dusk'?.075:.035;
    mat.emissiveColor.set(e,e*.85,e*.60);
    mat.specularColor.set(.012,.010,.008);mat.specularPower=20;
    // Receive existing scene shadows only; do not add casters or change the original shadow map.
    mesh.receiveShadows=true;
   }
   local.includedOnlyMeshes=[...targets,...floors];
   local.position.set(0,1.92,12.22);local.diffuse.set(1,.72,.42);
   local.range=4.2;local.intensity=sky==='day'?.12:sky==='dusk'?.72:1.05;
   local.specular.set(.045,.025,.010);
   mode='lantern';
  }
 }
 }
 function begin(){if(paused)throw Error('already frozen');realm.pause();originalCamera=cameraState();saved=snapshot();paused=true;return inspect()}
 function inspect(){return {mode,paused,camera:cameraState(),materials:saved?.materials.map(x=>({name:x.name,diffuse:clone(x.m.diffuseColor),albedo:clone(x.m.albedoColor),roughness:x.m.roughness,texture:(x.m.albedoColor?x.m.albedoTexture:x.m.diffuseTexture)?.name||null,emissive:clone(x.m.emissiveColor),specular:clone(x.m.specularColor),power:x.m.specularPower,unlit:x.m.disableLighting,ambient:clone(x.m.ambientColor)}))||[],lights:{hemi:hemi.intensity,sun:sun.intensity,ambient:clone(scene.ambientColor)},shadow:{filter:shadow.filter,quality:shadow.filteringQuality,darkness:shadow.getDarkness(),map:shadow.getShadowMap().getSize().width,casters:shadow.getShadowMap().renderList.length},lightCount:scene.lights.length,local:local?{name:local.name,position:local.position.asArray(),range:local.range,intensity:local.intensity,color:local.diffuse.asArray(),targets:local.includedOnlyMeshes.map(m=>m.name)}:null,floors:scene.meshes.filter(m=>/^HORIZON_static_HORIZON_MAT_terrace (warm jade|approach jade)$/.test(m.name)).map(m=>({name:m.name,unlit:m.material.disableLighting,receiveShadows:m.receiveShadows,triangles:m.getTotalIndices()/3,diffuse:m.material.diffuseColor.asArray(),emissive:m.material.emissiveColor.asArray(),bounds:{min:m.getBoundingInfo().boundingBox.minimumWorld.asArray(),max:m.getBoundingInfo().boundingBox.maximumWorld.asArray()},collision:m.checkCollisions,pickable:m.isPickable})),textureCount:scene.textures.length,paint:[...paints.values()].map(p=>({name:p.type,size:p.texture.getSize(),bytes:p.bytes.length,ready:p.texture.isReady(),sample:Array.from(p.bytes.slice(0,32))})),uv:projected.map(x=>({name:x.mesh.name,added:x.added,vertices:x.vertices})),meshCount:scene.meshes.length,materialCount:scene.materials.length,triangles:scene.meshes.reduce((n,m)=>n+(m.getTotalIndices?.()||0)/3,0),sky:stage.style.background,canvas:[scene.getEngine().getRenderWidth(),scene.getEngine().getRenderHeight()]}}
 function render(look,shot,sky){if(!paused)throw Error('freeze first');restore();setCamera(originalCamera);
 if(shot==='pavilion'){const asp=scene.getEngine().getRenderWidth()/scene.getEngine().getRenderHeight(),hh=3.9;setCamera({position:[7,6.4,20],target:[0,1.05,11.4],ortho:[-hh*asp,hh*asp,hh,-hh],fov:originalCamera.fov})}else if(shot!=='arrival')throw Error('shot');
 if(look==='warm')warm(sky);else if(look==='jade')jade(sky);else if(look==='light')jade(sky,true);else if(look==='lantern')jade(sky,true,true);else if(look!=='original')throw Error('look');
 return capture()}
 function capture(){scene.render();const gl=scene.getEngine()._gl;if(gl.getError()!==0)throw Error('WebGL error');
 const c=document.createElement('canvas');c.width=160;c.height=80;const ctx=c.getContext('2d',{willReadFrequently:true});ctx.drawImage(scene.getEngine().getRenderingCanvas(),0,0,160,80);
 return {...inspect(),pixels:Array.from(ctx.getImageData(0,0,160,80).data)}}
 // Continuous camera orbit on the same frozen scene and same resources. Not a simulated player walk.
 function sweep(angle){if(!paused||!['jade','light','lantern'].includes(mode)||!Number.isFinite(angle)||Math.abs(angle)>45)throw Error('invalid sweep');
  const a=angle*Math.PI/180,asp=scene.getEngine().getRenderWidth()/scene.getEngine().getRenderHeight(),hh=3.9;
  setCamera({position:[7*Math.cos(a)+8.6*Math.sin(a),6.4,11.4+8.6*Math.cos(a)-7*Math.sin(a)],target:[0,1.05,11.4],ortho:[-hh*asp,hh*asp,hh,-hh],fov:originalCamera.fov});return capture()
 }
 // Same camera and scene; toggle only the existing local point light to prove actual floor response.
 function lightProbe(on){if(!paused||mode!=='lantern'||!local||typeof on!=='boolean')throw Error('probe');local.setEnabled(on);return capture()}
 async function proof(){
  const digest=async b=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b)),v=>v.toString(16).padStart(2,'0')).join('');
  const tex=[];for(const p of paints.values())tex.push({name:p.type,sha256:await digest(p.bytes),rgba:Array.from(p.bytes)});
  const uv=[];for(const x of projected){const a=x.mesh.getVerticesData(B.VertexBuffer.UVKind);uv.push({name:x.mesh.name,vertices:x.vertices,original:x.uv?Array.from(x.uv):null,current:Array.from(a)})}return {tex,uv}
 }
 function end(clock,prefs){if(!paused)return;const textureCount=saved.textures,lightCount=saved.lights,oldShadow=saved.shadow,originalFloors=saved.floors,uv=projected.map(x=>({mesh:x.mesh,uv:x.uv}));restore();
  if(scene.textures.length!==textureCount||scene.lights.length!==lightCount||shadow.filter!==oldShadow.filter||shadow.filteringQuality!==oldShadow.quality||shadow.getDarkness()!==oldShadow.darkness)throw Error('resource restoration');
  const restored=uv.map(x=>{const a=x.mesh.getVerticesData(B.VertexBuffer.UVKind);return {name:x.mesh.name,equal:x.uv?!!a&&a.length===x.uv.length&&a.every((v,i)=>v===x.uv[i]):!a}});
  if(restored.some(x=>!x.equal))throw Error('UV restoration');const floorRestored=originalFloors.map(x=>({name:x.mesh.name,unlit:x.mesh.material.disableLighting,receive:x.mesh.receiveShadows,equal:x.mesh.material.disableLighting===x.unlit&&x.mesh.receiveShadows===x.receive}));if(floorRestored.some(x=>!x.equal))throw Error('floor restore');setCamera(originalCamera);saved=null;paused=false;realm.resume(clock,prefs);return {textureCount,lightCount,shadow:oldShadow,restored,floorRestored}
 }

 // Live adaptation: allocate paint/UVs and the bounded point light once per scene.
 // Render-only palette/lighting overrides are restored after each frame, so original
 // atmosphere and gameplay continue to update their own unmodified values.
 function installLive(blendSky){
  if(saved||paused)throw Error('art already active');
  saved=snapshot();const profiles={};
  const keys=['diffuseColor','albedoColor','emissiveColor','specularColor','ambientColor'];
  const scalars=['specularPower','roughness','metallic'];
  const material=m=>({colors:Object.fromEntries(keys.filter(k=>m[k]?.asArray).map(k=>[k,m[k].asArray()])),scalars:Object.fromEntries(scalars.filter(k=>Number.isFinite(m[k])).map(k=>[k,m[k]]))});
  const lights=()=>({h:hemi.intensity,s:sun.intensity,hc:hemi.diffuse.asArray(),gc:hemi.groundColor.asArray(),sc:sun.diffuse.asArray(),amb:scene.ambientColor.asArray()});
  const setLights=x=>{hemi.intensity=x.h;sun.intensity=x.s;hemi.diffuse.set(...x.hc);hemi.groundColor.set(...x.gc);sun.diffuse.set(...x.sc);scene.ambientColor.set(...x.amb)};
  const setMat=(m,x)=>{for(const [k,a] of Object.entries(x.colors))m[k].set(...a);for(const [k,a] of Object.entries(x.scalars))m[k]=a};
  const initial=saved.materials.map(x=>material(x.m)),initialLights=lights(),initialBg=stage.style.background;
  for(const [i,sky] of ['day','dusk','night'].entries()){
   if(i)for(const [j,x] of saved.materials.entries())setMat(x.m,initial[j]);
   jade(sky,true,true,i>0);
   profiles[sky]={m:saved.materials.map(x=>material(x.m)),l:lights(),local:local.intensity,bg:skies[sky].bg.map(c=>B.Color3.FromHexString(c).asArray())};
  }
  for(const [i,x] of saved.materials.entries())setMat(x.m,initial[i]);
  setLights(initialLights);stage.style.background=initialBg;
  let frame=0,prior=null,last=null;
  const mix=(a,b,t)=>a+(b-a)*t,arr=(a,b,t)=>a.map((x,i)=>mix(x,b[i],t));
  const before=scene.onBeforeRenderObservable.add(()=>{
   if(prior)return;
   const {a,b,t}=blendSky(realm.api.celestiaClock.read()),p=profiles[a],q=profiles[b];
   prior={m:saved.materials.map(x=>material(x.m)),l:lights()};
   for(const [i,x] of saved.materials.entries()){
    const u=p.m[i],v=q.m[i];for(const [k,c] of Object.entries(u.colors))x.m[k].set(...arr(c,v.colors[k],t));for(const [k,n] of Object.entries(u.scalars))x.m[k]=mix(n,v.scalars[k],t);
   }
   setLights({h:mix(p.l.h,q.l.h,t),s:mix(p.l.s,q.l.s,t),hc:arr(p.l.hc,q.l.hc,t),gc:arr(p.l.gc,q.l.gc,t),sc:arr(p.l.sc,q.l.sc,t),amb:arr(p.l.amb,q.l.amb,t)});
   local.intensity=mix(p.local,q.local,t);const rgb=c=>'rgb('+c.map(n=>Math.round(n*255)).join(',')+')',bg=p.bg.map((c,i)=>rgb(arr(c,q.bg[i],t)));stage.style.background='radial-gradient(ellipse at 72% 16%,'+bg[0]+' 0,transparent 36%),linear-gradient(155deg,'+bg[1]+','+bg[2]+' 55%,'+bg[3]+')';
   last={a,b,t,hemi:hemi.intensity,sun:sun.intensity,local:local.intensity};frame++;
  });
  const after=scene.onAfterRenderObservable.add(()=>{if(!prior)return;for(const [i,x] of saved.materials.entries())setMat(x.m,prior.m[i]);setLights(prior.l);prior=null});
  return {inspect:()=>({kind:'home',frames:frame,last,materials:saved.materials.length,textures:paints.size,localLights:1,triangles:scene.meshes.reduce((n,m)=>n+(m.getTotalIndices()||0)/3,0)}),dispose(){scene.onBeforeRenderObservable.remove(before);scene.onAfterRenderObservable.remove(after);restore();saved=null;prior=null}};
 }

 return {begin,render,end,inspect,sweep,proof,lightProbe,installLive};
}
