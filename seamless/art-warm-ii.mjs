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
function makePaint(B,scene,type){
 const N=256,texture=new B.DynamicTexture('JADE_'+type,{width:N,height:N},scene,true,B.Texture.TRILINEAR_SAMPLINGMODE);
 const ctx=texture.getContext(),im=ctx.createImageData(N,N);let seed=type==='grass'?1729:type==='roof'?2027:3571;
 const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
 const TAU=2*Math.PI;
 // Low-frequency color washes, quiet strokes and fine grain. All periodic at the tile boundary except sub-1% grain.
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){const u=x/N*TAU,v=y/N*TAU,w=Math.sin(u*2+Math.sin(v*3))*.5+Math.cos(v*2-u)*.3+Math.sin(u*5+v*4)*.2;
 let lum,offset;if(type==='grass'){lum=218+20*w+7*Math.sin(u*13+v*9)*Math.sin(v*11)+3*(rand()-.5);offset=[5,5,-4]}
 else if(type==='roof'){lum=221+14*w+8*Math.cos(u*16+.22*Math.sin(v*2))+2*(rand()-.5);offset=[7,2,-3]}
 else {lum=215+19*w+8*Math.sin(u*21+1.4*Math.sin(v*2))+3*(rand()-.5);offset=[8,2,-5]}
 const i=(y*N+x)*4;for(let c=0;c<3;c++)im.data[i+c]=clamp(Math.round(lum+offset[c]),0,255);im.data[i+3]=255}
 ctx.putImageData(im,0,0);texture.wrapU=texture.wrapV=B.Texture.WRAP_ADDRESSMODE;texture.gammaSpace=true;texture.update(false);return {texture,bytes:new Uint8Array(im.data.buffer),type};
}

export function makeArtLab(realm){
 const scene=realm.scene,stage=realm.scope,camera=scene.activeCamera,B=BABYLON,hemi=scene.lights.find(x=>x.name==='Sky fill'),sun=scene.lights.find(x=>x.name==='Sun');
 if(!hemi||!sun)throw Error('original lighting missing');
 let saved=null,paused=false,originalCamera=null,mode='original',paints=new Map(),projected=[];
 function cameraState(){return {position:camera.position.asArray(),target:camera.getTarget().asArray(),ortho:[camera.orthoLeft,camera.orthoRight,camera.orthoTop,camera.orthoBottom],fov:camera.fov}}
 function setCamera(c){camera.position.set(...c.position);camera.setTarget(B.Vector3.FromArray(c.target));[camera.orthoLeft,camera.orthoRight,camera.orthoTop,camera.orthoBottom]=c.ortho;camera.fov=c.fov}
 function snapshot(){return {textures:scene.textures.length,materials:scene.materials.filter(m=>(palette[m.name]&&m.diffuseColor)||(refinement[m.name]&&m.albedoColor)).map(m=>({m,name:m.name,d:clone(m.diffuseColor),a:clone(m.albedoColor),e:clone(m.emissiveColor),s:clone(m.specularColor),power:m.specularPower,roughness:m.roughness,metallic:m.metallic,texture:m.albedoColor?m.albedoTexture:m.diffuseTexture})),hemi:{i:hemi.intensity,d:clone(hemi.diffuse),g:clone(hemi.groundColor)},sun:{i:sun.intensity,d:clone(sun.diffuse)},ambient:clone(scene.ambientColor),bg:stage.style.background}}
 function clearPaint(){for(const x of projected){if(x.uv)x.mesh.setVerticesData(B.VertexBuffer.UVKind,x.uv,false,2);else x.mesh.removeVerticesData(B.VertexBuffer.UVKind)}projected=[];for(const p of paints.values())p.texture.dispose();paints.clear()}
 function restore(){if(!saved)return;for(const x of saved.materials){if(x.d)x.m.diffuseColor.set(...x.d);if(x.a){x.m.albedoColor.set(...x.a);x.m.albedoTexture=x.texture;x.m.roughness=x.roughness;x.m.metallic=x.metallic}else x.m.diffuseTexture=x.texture;if(x.e)x.m.emissiveColor.set(...x.e);if(x.s)x.m.specularColor.set(...x.s);if(x.power!==undefined)x.m.specularPower=x.power}clearPaint();hemi.intensity=saved.hemi.i;hemi.diffuse.set(...saved.hemi.d);hemi.groundColor.set(...saved.hemi.g);sun.intensity=saved.sun.i;sun.diffuse.set(...saved.sun.d);scene.ambientColor.set(...saved.ambient);stage.style.background=saved.bg;mode='original'}
 function warm(sky){const p=skies[sky];if(!p)throw Error('sky');for(const x of saved.materials){if(!x.d||!palette[x.name])continue;const c=x.d.map((v,i)=>v+(palette[x.name][i]-v)*p.blend);x.m.diffuseColor.set(...c);
 // Preserve emissive ratio and never recolor existing lamps, eyes or player. Unlit path remains unlit.
 if(x.e){if(x.m.disableLighting)x.m.emissiveColor.set(...x.e.map((v,i)=>x.d[i]>.001?v*c[i]/x.d[i]:v));else x.m.emissiveColor.set(...x.e)}
 if(x.s&&!x.m.disableLighting){x.m.specularColor.set(...x.s.map(v=>v*.55));x.m.specularPower=Math.max(16,x.power*.7)}}
 hemi.intensity=p.h;hemi.diffuse.set(...p.hc);hemi.groundColor.set(...p.gc);sun.intensity=p.s;sun.diffuse.set(...p.sc);scene.ambientColor.set(...p.ambient);
 stage.style.background='radial-gradient(ellipse at 72% 16%,'+p.bg[0]+' 0,transparent 36%),linear-gradient(155deg,'+p.bg[1]+','+p.bg[2]+' 55%,'+p.bg[3]+')';mode='warm'}
 function jade(sky){
 warm(sky);const light=jadeSkies[sky],mix=sky==='night'?.64:sky==='dusk'?.88:1;
 for(const x of saved.materials){const rule=refinement[x.name];if(!rule)continue;const mat=x.m;
 if(x.a){const target=B.Color3.FromHexString(rule.hex).toLinearSpace().asArray();mat.albedoColor.set(...x.a.map((v,i)=>v+(target[i]-v)*mix));mat.roughness=.96;mat.metallic=0}
 else {const current=mat.diffuseColor.asArray();mat.diffuseColor.set(...current.map((v,i)=>v+(rule.c[i]-v)*mix));if(x.s){mat.specularColor.set(.018,.016,.013);mat.specularPower=14}}
 if(!rule.tex)continue;if(x.texture)throw Error('would replace existing texture '+x.name);
 let p=paints.get(rule.tex);if(!p){p=makePaint(B,scene,rule.tex);paints.set(rule.tex,p)}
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
 hemi.intensity=light.h;hemi.diffuse.set(...light.hc);hemi.groundColor.set(...light.gc);sun.intensity=light.s;sun.diffuse.set(...light.sc);scene.ambientColor.set(...light.ambient);mode='jade'
 }
 function begin(){if(paused)throw Error('already frozen');realm.pause();originalCamera=cameraState();saved=snapshot();paused=true;return inspect()}
 function inspect(){return {mode,paused,camera:cameraState(),materials:saved?.materials.map(x=>({name:x.name,diffuse:clone(x.m.diffuseColor),albedo:clone(x.m.albedoColor),roughness:x.m.roughness,texture:(x.m.albedoColor?x.m.albedoTexture:x.m.diffuseTexture)?.name||null,emissive:clone(x.m.emissiveColor),specular:clone(x.m.specularColor),power:x.m.specularPower}))||[],lights:{hemi:hemi.intensity,sun:sun.intensity,ambient:clone(scene.ambientColor)},textureCount:scene.textures.length,paint:[...paints.values()].map(p=>({name:p.type,size:p.texture.getSize(),bytes:p.bytes.length,ready:p.texture.isReady(),sample:Array.from(p.bytes.slice(0,32))})),uv:projected.map(x=>({name:x.mesh.name,added:x.added,vertices:x.vertices})),meshCount:scene.meshes.length,materialCount:scene.materials.length,triangles:scene.meshes.reduce((n,m)=>n+(m.getTotalIndices?.()||0)/3,0),sky:stage.style.background,canvas:[scene.getEngine().getRenderWidth(),scene.getEngine().getRenderHeight()]}}
 function render(look,shot,sky){if(!paused)throw Error('freeze first');restore();setCamera(originalCamera);
 if(shot==='pavilion'){const asp=scene.getEngine().getRenderWidth()/scene.getEngine().getRenderHeight(),hh=3.9;setCamera({position:[7,6.4,20],target:[0,1.05,11.4],ortho:[-hh*asp,hh*asp,hh,-hh],fov:originalCamera.fov})}else if(shot!=='arrival')throw Error('shot');
 if(look==='warm')warm(sky);else if(look==='jade')jade(sky);else if(look!=='original')throw Error('look');
 scene.render();const gl=scene.getEngine()._gl;if(gl.getError()!==0)throw Error('WebGL error');
 const c=document.createElement('canvas');c.width=160;c.height=80;const ctx=c.getContext('2d',{willReadFrequently:true});ctx.drawImage(scene.getEngine().getRenderingCanvas(),0,0,160,80);
 return {...inspect(),pixels:Array.from(ctx.getImageData(0,0,160,80).data)}}
 function end(clock,prefs){if(!paused)return;const textureCount=saved.textures;restore();if(scene.textures.length!==textureCount)throw Error('texture leak');setCamera(originalCamera);saved=null;paused=false;realm.resume(clock,prefs)}
 return {begin,render,end,inspect};
}
