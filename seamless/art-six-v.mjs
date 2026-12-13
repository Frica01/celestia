// ART REBIRTH V: per-realm authored material palettes. No postprocess, new geometry or textures.
import {makeArtLab as homeLab} from './art-lantern-iv.mjs';
const palettes={
 peach:{prefix:'PEACH_',colors:{meadow:'#83c866','meadow-dapple':'#bce992',cliff:'#97aaa4','cliff-lower':'#738e91',path:'#ffe0a3',riverbank:'#cbb897','jade-water':'#47c6cc','warm-wood':'#98704d','wood-highlight':'#bd9672','bridge-plank':'#d4a879','dark-timber':'#795b49','cottage-plaster':'#fff0ce','roof-jade':'#369d91','roof-edge':'#44776e',leaf:'#6ca36c','leaf-light':'#9ac878','petal-rose':'#f477b0','petal-blush':'#ffb4d2','petal-cream':'#ffe3da','petal-shadow':'#d95c95','river-stone':'#a4b7b1','creek-bed':'#8cb6a6'},fill:[1.02,1.04,1.10],sun:[.92,.91,.96]},
 snow:{prefix:'SNOW_',colors:{powder:'#edf8ff','snow-cap':'#fffaf0',cliff:'#729cc9','lower-cliff':'#456f9e','packed-snow':'#b5d6ed','frozen-lake':'#4bbbe8','ice-edge':'#b4efff','ice-fissure':'#b4dfeb',timber:'#ba7848','dark-timber':'#65544e',cedar:'#e1ab69','paper-wall':'#ffe5b2','roof-slate':'#477da9','bamboo-jade':'#70978c','bamboo-joint':'#a2b9a6','winter-leaf':'#77a49e','hearth-stone':'#8d9cae','wild-wood':'#8b715b','wild-pine':'#277d79','wild-snow':'#eff8fc'},fill:[1.01,1.05,1.12],sun:[.95,.95,.95]},
 jiangnan:{prefix:'JIANGNAN_',colors:{'wet-bank':'#659b87','wet-stone':'#b4c1b4','stone-joints':'#9aaea3','lime-plaster':'#fff1dd','stone-plinth':'#8d9f96','ink-tile':'#304e64','tile-eave':'#365b68','old-cedar':'#8a6d50','dark-timber':'#675447',willow:'#55ae71','willow-light':'#a8dc87','willow-bark':'#87755a','distant-hill':'#91b2a9','mist-hill':'#bbd0c8','boat-timber':'#886547','boat-awning':'#485a54','old-bridge-moss':'#7a9b69','old-bridge-moss-shadow':'#597e5e','carved-old-stone':'#bac4b4','warm-plaster':'#e3cba6','muted-ink':'#4f7974','lacquer-red':'#c65b49','indigo-cloth':'#478cac',celadon:'#70bfaa','courtyard-lime':'#dbe3d5','courtyard-slate':'#526d70','courtyard-foliage':'#83aa86'},fill:[.97,1.03,1.08],sun:[.92,.90,.98]},
 autumn:{prefix:'REALM_',colors:{'autumn-earth':'#ca9152','gold-grass':'#edc35b','worn-path':'#f5d49a','maple-bark':'#9b5135','old-stone':'#a49b83','pavilion-roof':'#65766a','pavilion-master-ivory':'#f1e3c2','pavilion-master-eaves':'#a85d38','dry-grassland':'#dcb568','distant-sand':'#e8c78e','long-river':'#77b7c7','ancient-tree':'#664b3a','dry-vine':'#856b4e','campfire-stone':'#9b8167'},fill:[.98,1.00,1.13],sun:[.91,.93,.95]},
 moonsea:{prefix:'REALM_',colors:{'wet-sand':'#b6d3d5','shore-rock':'#6e8bb1','shore-rock-light':'#a4c1d8','old-wood':'#c28c58','bench-aged-wood':'#a78461','bench-stone':'#869bab','bench-back':'#c1a47a','boat-dark-timber':'#8c6246','boat-deck':'#c5a77c','beach-grass':'#80b98a','beach-grass-tip':'#c1cb92','beach-shell':'#ffe3c5','beach-shell-pink':'#f0a1a4','beach-net':'#a9916f','beach-hut-wood':'#aa8867','beach-roof':'#4c819f'},fill:[.98,1.04,1.10],sun:[.94,.94,.94]}
};
const rgb=c=>c?.asArray?.()||null;
export function makeSixLab(realm,kind){
 if(kind==='home')return homeLab(realm);
 const B=BABYLON,s=realm.scene,p=palettes[kind],cam=s.activeCamera,hemi=s.lights.find(l=>l instanceof B.HemisphericLight),sun=s.lights.find(l=>l instanceof B.DirectionalLight);
 if(!p||!hemi||!sun)throw Error('realm light '+kind);
 let original=null;
 const state=()=>({position:cam.position.asArray(),target:cam.getTarget().asArray(),fov:cam.fov});
 const selected=s.materials.filter(m=>m.diffuseColor&&p.colors[m.name.slice(p.prefix.length)]&&m.name.startsWith(p.prefix)&&!m.disableLighting&&!m.diffuseTexture);
 const snap=()=>({materials:selected.map(m=>({m,name:m.name,d:rgb(m.diffuseColor),e:rgb(m.emissiveColor),sp:rgb(m.specularColor),power:m.specularPower})),hemi:hemi.intensity,sun:sun.intensity,ground:rgb(hemi.groundColor),camera:state(),counts:counts(),live:realm.quickState()});
 function counts(){return {meshes:s.meshes.length,materials:s.materials.length,textures:s.textures.length,lights:s.lights.length,triangles:s.meshes.reduce((n,m)=>n+(m.getTotalIndices()||0)/3,0)}}
 function restore(){for(const x of original.materials){x.m.diffuseColor.set(...x.d);x.m.emissiveColor.set(...x.e);x.m.specularColor.set(...x.sp);x.m.specularPower=x.power}hemi.intensity=original.hemi;sun.intensity=original.sun;hemi.groundColor.set(...original.ground)}
 function inspect(){return {kind,camera:state(),counts:counts(),materials:selected.map(m=>({name:m.name,d:rgb(m.diffuseColor),e:rgb(m.emissiveColor),sp:rgb(m.specularColor)})),lights:{hemi:hemi.intensity,sun:sun.intensity,ground:rgb(hemi.groundColor)},live:realm.quickState()}}
 function begin(){realm.pause();original=snap();if(selected.length<8)throw Error('too few exact material slots '+kind+' '+selected.length);return inspect()}
 function render(look,shot,sky){if(!original)throw Error('begin');restore();if(look==='six'){const i=['day','dusk','night'].indexOf(sky);if(i<0)throw Error('sky');for(const x of original.materials){const c=B.Color3.FromHexString(p.colors[x.name.slice(p.prefix.length)]);x.m.diffuseColor.copyFrom(B.Color3.Lerp(B.Color3.FromArray(x.d),c,i===2?.84:1.0));x.m.specularColor.scaleInPlace(.70);x.m.specularPower=Math.max(14,x.power*.82)}hemi.intensity*=p.fill[i];sun.intensity*=p.sun[i]}else if(look!=='original')throw Error('look');s.render();if(s.getEngine()._gl.getError())throw Error('gl');const c=document.createElement('canvas');c.width=160;c.height=80;const ctx=c.getContext('2d');ctx.drawImage(s.getEngine().getRenderingCanvas(),0,0,160,80);return {...inspect(),pixels:Array.from(ctx.getImageData(0,0,160,80).data)}}
 function end(clock,prefs){restore();const restored=inspect(),before=original;original=null;realm.resume(clock,prefs);return {restored,original:{camera:before.camera,counts:before.counts,live:before.live,materials:before.materials.map(({m,...x})=>x),hemi:before.hemi,sun:before.sun,ground:before.ground}}}
 return {begin,render,end};
}


 // Same clock anchors as the existing six realms. Fixed skies use exact lab values;
 // automatic skies continuously interpolate rather than stepping or compounding gains.
 export function liveSkyBlend(clock){
  if(clock.mode==='fixed')return {a:clock.fixed,b:clock.fixed,t:0};
  const anchors=[[0,'night'],[22.5,'night'],[30,'dusk'],[40,'day'],[77.5,'day'],[92.5,'dusk'],[105,'night'],[120,'night']];
  const phase=Math.max(0,Math.min(120,clock.phase));let i=0;while(i<anchors.length-2&&phase>anchors[i+1][0])i++;const [start,a]=anchors[i],[end,b]=anchors[i+1],u=(phase-start)/(end-start);return {a,b,t:u*u*(3-2*u)};
 }
 export function installLiveArt(realm,kind){
  if(kind==='home')return homeLab(realm).installLive(liveSkyBlend);
  const B=BABYLON,s=realm.scene,p=palettes[kind],hemi=s.lights.find(l=>l instanceof B.HemisphericLight),sun=s.lights.find(l=>l instanceof B.DirectionalLight);
  if(!p||!hemi||!sun)throw Error('live palette '+kind);
  const selected=s.materials.filter(m=>m.diffuseColor&&m.name.startsWith(p.prefix)&&p.colors[m.name.slice(p.prefix.length)]&&!m.disableLighting&&!m.diffuseTexture).map(m=>({m,target:B.Color3.FromHexString(p.colors[m.name.slice(p.prefix.length)]),d:new B.Color3(),sp:new B.Color3(),power:0}));
  if(selected.length<8)throw Error('live palette slots '+kind);
  const ix={day:0,dusk:1,night:2},mix=(x,y,t)=>x+(y-x)*t;
  let prior=null,frames=0,last=null;
  const before=s.onBeforeRenderObservable.add(()=>{
   if(prior)return;
   const {a,b,t}=liveSkyBlend(realm.api.celestiaClock.read()),i=ix[a],j=ix[b],w=mix(a==='night'?.84:1,b==='night'?.84:1,t);
   prior={h:hemi.intensity,s:sun.intensity};
   for(const x of selected){x.d.copyFrom(x.m.diffuseColor);x.sp.copyFrom(x.m.specularColor);x.power=x.m.specularPower;x.m.diffuseColor.set(mix(x.d.r,x.target.r,w),mix(x.d.g,x.target.g,w),mix(x.d.b,x.target.b,w));x.m.specularColor.scaleInPlace(.70);x.m.specularPower=Math.max(14,x.power*.82)}
   hemi.intensity*=mix(p.fill[i],p.fill[j],t);sun.intensity*=mix(p.sun[i],p.sun[j],t);
   last={a,b,t,hemi:hemi.intensity,sun:sun.intensity};frames++;
  });
  const restore=()=>{if(!prior)return;for(const x of selected){x.m.diffuseColor.copyFrom(x.d);x.m.specularColor.copyFrom(x.sp);x.m.specularPower=x.power}hemi.intensity=prior.h;sun.intensity=prior.s;prior=null};
  const after=s.onAfterRenderObservable.add(restore);
  return {inspect:()=>({kind,frames,last,materials:selected.length,textures:0,localLights:0,triangles:s.meshes.reduce((n,m)=>n+(m.getTotalIndices()||0)/3,0)}),dispose(){s.onBeforeRenderObservable.remove(before);s.onAfterRenderObservable.remove(after);restore()}};
 }
