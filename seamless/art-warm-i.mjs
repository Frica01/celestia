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
const clone=c=>c?.asArray?.()||null;
export function makeArtLab(realm){
 const scene=realm.scene,stage=realm.scope,camera=scene.activeCamera,B=BABYLON,hemi=scene.lights.find(x=>x.name==='Sky fill'),sun=scene.lights.find(x=>x.name==='Sun');
 if(!hemi||!sun)throw Error('original lighting missing');
 let saved=null,paused=false,originalCamera=null,mode='original';
 function cameraState(){return {position:camera.position.asArray(),target:camera.getTarget().asArray(),ortho:[camera.orthoLeft,camera.orthoRight,camera.orthoTop,camera.orthoBottom],fov:camera.fov}}
 function setCamera(c){camera.position.set(...c.position);camera.setTarget(B.Vector3.FromArray(c.target));[camera.orthoLeft,camera.orthoRight,camera.orthoTop,camera.orthoBottom]=c.ortho;camera.fov=c.fov}
 function snapshot(){return {materials:scene.materials.filter(m=>palette[m.name]&&m.diffuseColor).map(m=>({m,name:m.name,d:clone(m.diffuseColor),e:clone(m.emissiveColor),s:clone(m.specularColor),power:m.specularPower})),hemi:{i:hemi.intensity,d:clone(hemi.diffuse),g:clone(hemi.groundColor)},sun:{i:sun.intensity,d:clone(sun.diffuse)},ambient:clone(scene.ambientColor),bg:stage.style.background}}
 function restore(){if(!saved)return;for(const x of saved.materials){x.m.diffuseColor.set(...x.d);if(x.e)x.m.emissiveColor.set(...x.e);if(x.s)x.m.specularColor.set(...x.s);x.m.specularPower=x.power}hemi.intensity=saved.hemi.i;hemi.diffuse.set(...saved.hemi.d);hemi.groundColor.set(...saved.hemi.g);sun.intensity=saved.sun.i;sun.diffuse.set(...saved.sun.d);scene.ambientColor.set(...saved.ambient);stage.style.background=saved.bg;mode='original'}
 function warm(sky){const p=skies[sky];if(!p)throw Error('sky');for(const x of saved.materials){const c=x.d.map((v,i)=>v+(palette[x.name][i]-v)*p.blend);x.m.diffuseColor.set(...c);
 // Preserve emissive ratio and never recolor existing lamps, eyes or player. Unlit path remains unlit.
 if(x.e){if(x.m.disableLighting)x.m.emissiveColor.set(...x.e.map((v,i)=>x.d[i]>.001?v*c[i]/x.d[i]:v));else x.m.emissiveColor.set(...x.e)}
 if(x.s&&!x.m.disableLighting){x.m.specularColor.set(...x.s.map(v=>v*.55));x.m.specularPower=Math.max(16,x.power*.7)}}
 hemi.intensity=p.h;hemi.diffuse.set(...p.hc);hemi.groundColor.set(...p.gc);sun.intensity=p.s;sun.diffuse.set(...p.sc);scene.ambientColor.set(...p.ambient);
 stage.style.background='radial-gradient(ellipse at 72% 16%,'+p.bg[0]+' 0,transparent 36%),linear-gradient(155deg,'+p.bg[1]+','+p.bg[2]+' 55%,'+p.bg[3]+')';mode='warm'}
 function begin(){if(paused)throw Error('already frozen');realm.pause();originalCamera=cameraState();saved=snapshot();paused=true;return inspect()}
 function inspect(){return {mode,paused,camera:cameraState(),materials:saved?.materials.map(x=>({name:x.name,diffuse:clone(x.m.diffuseColor),emissive:clone(x.m.emissiveColor),specular:clone(x.m.specularColor),power:x.m.specularPower}))||[],lights:{hemi:hemi.intensity,sun:sun.intensity,ambient:clone(scene.ambientColor)},meshCount:scene.meshes.length,materialCount:scene.materials.length,triangles:scene.meshes.reduce((n,m)=>n+(m.getTotalIndices?.()||0)/3,0),sky:stage.style.background,canvas:[scene.getEngine().getRenderWidth(),scene.getEngine().getRenderHeight()]}}
 function render(look,shot,sky){if(!paused)throw Error('freeze first');restore();setCamera(originalCamera);
 if(shot==='pavilion'){const asp=scene.getEngine().getRenderWidth()/scene.getEngine().getRenderHeight(),hh=3.9;setCamera({position:[7,6.4,20],target:[0,1.05,11.4],ortho:[-hh*asp,hh*asp,hh,-hh],fov:originalCamera.fov})}else if(shot!=='arrival')throw Error('shot');
 if(look==='warm')warm(sky);else if(look!=='original')throw Error('look');
 scene.render();const gl=scene.getEngine()._gl;if(gl.getError()!==0)throw Error('WebGL error');
 const c=document.createElement('canvas');c.width=160;c.height=80;const ctx=c.getContext('2d',{willReadFrequently:true});ctx.drawImage(scene.getEngine().getRenderingCanvas(),0,0,160,80);
 return {...inspect(),pixels:Array.from(ctx.getImageData(0,0,160,80).data)}}
 function end(clock,prefs){if(!paused)return;restore();setCamera(originalCamera);saved=null;paused=false;realm.resume(clock,prefs)}
 return {begin,render,end,inspect};
}
