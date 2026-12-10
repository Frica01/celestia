/* GRAND VISION I / 云山画卷 — original authored 2.5D panorama artwork, not AI output or terrain collision. */
'use strict';
window.createSnowVista=function(B,scene){
 const TAU=Math.PI*2,meshes=[],materials=[],layers=[],C=s=>B.Color3.FromHexString(s);
 const palette={
 day:{mount:[['#a9c7d8','#eaf2f7','#c9dce7'],['#7599b3','#eef4f7','#b9cedc'],['#50758d','#f5f7f2','#92b2c6']],mist:'#e8f2f6',mist2:'#d4e4ee'},
 dusk:{mount:[['#a8aec8','#f1e4e3','#d4c8d7'],['#7f91b2','#f4d9cc','#b9aec6'],['#5d7897','#fae7d5','#a4a9bd']],mist:'#f2dedb',mist2:'#d6cddc'},
 night:{mount:[['#435b82','#9eb5d1','#687d9c'],['#365575','#b8cce0','#6a87a7'],['#284a65','#d2e0e8','#6385a0']],mist:'#a9bdd4',mist2:'#6785a4'}
 };
 const W=1024,H=512;
 const requested=new URLSearchParams(location.search).get('vista');
 const variant=requested==='legacy'?'legacy':requested==='off'?'off':'stable';
 // Stable panorama is a sibling behind the transparent WebGL canvas, not a depth-tested plane.
 let backdrop=null,backCtx=null,paintedSky=null,drawAngle=null,revision=0;
 if(variant==='stable'){
  backdrop=document.createElement('canvas');backdrop.id='snowVistaBackdrop';backdrop.width=W;backdrop.height=H;
  backdrop.setAttribute('aria-hidden','true');Object.assign(backdrop.style,{position:'absolute',inset:'0',width:'100%',height:'100%',objectFit:'cover',pointerEvents:'none'});
  const view=document.getElementById('view');view.parentNode.insertBefore(backdrop,view);backCtx=backdrop.getContext('2d',{willReadFrequently:true});
  scene.onDisposeObservable.addOnce(()=>{backdrop.remove();backdrop.width=backdrop.height=0;for(const l of layers){const c=l.tex.getContext().canvas;c.width=c.height=0}});
 }
 const wrap=u=>((u%1)+1)%1;
 function drawStable(angle,force=false){
  if(!backdrop)return;const delta=drawAngle===null?Infinity:Math.abs(Math.atan2(Math.sin(angle-drawAngle),Math.cos(angle-drawAngle)));
  if(!force&&delta<.00035)return;
  backCtx.clearRect(0,0,W,H);
  for(const l of layers){
   const src=l.tex.getContext().canvas,u=wrap(angle/TAU+l.i*.083),sx=u*W,span=W*.58,a=Math.min(span,W-sx),dw=W*a/span;
   if(a>0)backCtx.drawImage(src,sx,0,a,H,0,0,dw,H);
   if(a<span)backCtx.drawImage(src,0,0,span-a,H,dw,0,W-dw,H);
   l.tex.uOffset=u;
  }
  drawAngle=angle;revision++;
 }
 function hash(x){let n=Math.imul(x|0,1597334677);n=Math.imul(n^(n>>>16),2246822519);return ((n^(n>>>13))>>>0)/4294967295}
 function periodic(u,k,seed){const x=u*k,i=Math.floor(x),t=x-i,s=t*t*(3-2*t),a=hash(((i%k+k)%k)+seed*97),b=hash((((i+1)%k+k)%k)+seed*97);return a+(b-a)*s}
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 function ridge(u,i){
  // continuous periodic skyline: long sweeping ranges, separated peaks and fine fracture.
  const broad=periodic(u,5,11+i*7),mass=periodic(u,11,24+i*11),detail=periodic(u,43,37+i*3);
  return [160,214,272][i]-[116,144,168][i]*(.42*broad+.45*mass+.13*detail)+9*Math.sin(TAU*(u*3+i*.23));
 }
 function path(ctx,points){ctx.beginPath();ctx.moveTo(...points[0]);for(const p of points.slice(1))ctx.lineTo(...p);ctx.closePath()}
 function paintMountain(layer,k){
  const ctx=layer.tex.getContext(),i=layer.i,[dark,snow,haze]=palette[k].mount[i];ctx.clearRect(0,0,W,H);
  const ys=Array.from({length:W+1},(_,x)=>ridge(x/W,i));
  const poly=ys.map((y,x)=>[x,y]);poly.push([W,H],[0,H]);ctx.save();path(ctx,poly);ctx.clip();
  const g=ctx.createLinearGradient(0,30,0,H);g.addColorStop(0,snow);g.addColorStop(.40,dark);g.addColorStop(.78,haze);g.addColorStop(1,haze);ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
  // Painted broad slopes and snow channels, not regular low-poly triangles.
  for(let j=-2;j<49;j++){const u=(j+.3*hash(j+31+i*23))/46,x=u*W,y=ridge(u,i),span=25+hash(j+81)*64,depth=85+hash(j+112)*170;
   ctx.globalAlpha=.26+.22*hash(j+5);ctx.fillStyle=dark;path(ctx,[[x,y],[x+span*.25,y+depth*.28],[x+span,y+depth],[x+span*.23,y+depth*.82],[x-span*.22,y+depth*.4]]);ctx.fill();
   ctx.globalAlpha=.48+.26*hash(j+57);ctx.fillStyle=snow;path(ctx,[[x-4,y],[x+span*.13,y+depth*.18],[x+span*.02,y+depth*.34],[x-span*.22,y+depth*.51],[x-span*.16,y+depth*.23]]);ctx.fill();
  }
  ctx.globalAlpha=1;const air=ctx.createLinearGradient(0,H*.35,0,H);air.addColorStop(0,'rgba(255,255,255,0)');air.addColorStop(1,haze);ctx.fillStyle=air;ctx.fillRect(0,H*.35,W,H*.65);ctx.restore();
  // Fade foothills into the cloud sea; the mountain top stays crisp.
  ctx.globalCompositeOperation='destination-in';const fade=ctx.createLinearGradient(0,0,0,H);fade.addColorStop(0,'rgba(0,0,0,1)');fade.addColorStop(.55,'rgba(0,0,0,1)');fade.addColorStop(.86,'rgba(0,0,0,.30)');fade.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=fade;ctx.fillRect(0,0,W,H);ctx.globalCompositeOperation='source-over';layer.tex.update();
 }
 function paintCloud(layer,k){const ctx=layer.tex.getContext(),p=palette[k];ctx.clearRect(0,0,W,H);for(let j=0;j<5;j++){ctx.save();ctx.globalAlpha=[.28,.37,.45,.54,.68][j];const poly=[];for(let x=0;x<=W;x+=4){const u=x/W,y=285+j*35+25*(periodic(u,5+j,81+j)-.5)+12*Math.sin(TAU*(u*(2+j)+j*.23));poly.push([x,y])}poly.push([W,H],[0,H]);path(ctx,poly);ctx.clip();const g=ctx.createLinearGradient(0,260+j*35,0,H);g.addColorStop(0,p.mist);g.addColorStop(.65,p.mist2);g.addColorStop(1,p.mist);ctx.fillStyle=g;ctx.fillRect(0,0,W,H);ctx.restore()}layer.tex.update()}
 function make(i,d){
  if(variant==='off')return;
  if(variant==='stable'){const canvas=document.createElement('canvas');canvas.width=W;canvas.height=H;const ctx=canvas.getContext('2d');layers.push({i,d,tex:{name:'SCROLL_painted_'+i,getContext:()=>ctx,getSize:()=>({width:W,height:H}),update:()=>{},uOffset:0}});return}
  const tex=new B.DynamicTexture('SCROLL_painted_'+i,{width:W,height:H},scene,false,B.Texture.BILINEAR_SAMPLINGMODE);tex.hasAlpha=true;tex.wrapU=B.Texture.WRAP_ADDRESSMODE;tex.wrapV=B.Texture.CLAMP_ADDRESSMODE;
  const mat=new B.StandardMaterial('SCROLL_ink_'+i,scene);mat.disableLighting=true;mat.backFaceCulling=false;mat.diffuseColor.set(0,0,0);mat.specularColor.set(0,0,0);// StandardMaterial adds vEmissiveColor to the emissive texture: white would saturate every painted texel.
  mat.emissiveColor.set(0,0,0);mat.emissiveTexture=tex;mat.opacityTexture=tex;mat.opacityTexture.getAlphaFromRGB=false;mat.transparencyMode=B.Material.MATERIAL_ALPHABLEND;mat.disableDepthWrite=true;
  const q=B.MeshBuilder.CreatePlane('SCROLL_layer_'+i,{size:1},scene);q.material=mat;q.billboardMode=B.Mesh.BILLBOARDMODE_ALL;q.isPickable=false;q.checkCollisions=false;q.receiveShadows=false;q.alphaIndex=i;q.alwaysSelectAsActiveMesh=true;
  meshes.push(q);materials.push(mat);layers.push({i,d,tex,q});
 }
 // Four composited depth planes. The opaque original world draws before them and occludes them by depth.
 make(0,47);make(1,38);make(2,29);make(3,23);
 let mode=true,sky='day',visible=0,last=null;
 function setSky(k){sky=k;if(variant==='stable'&&paintedSky===k)return;for(const l of layers)if(l.i===3)paintCloud(l,k);else paintMountain(l,k);paintedSky=k;if(variant==='stable'&&last)drawStable(last[0],true)}
 function update(angle,pitch,pan){last=[angle,pitch,[...pan]];
  if(variant==='off'){visible=0;return}
  if(variant==='stable'){backdrop.hidden=!mode;backdrop.style.display=mode?'block':'none';visible=mode?layers.length:0;if(mode)drawStable(angle);return}
  const cam=scene.activeCamera,sa=Math.sin(angle),ca=Math.cos(angle),cp=Math.cos(pitch),sp=Math.sin(pitch);
  const width=Math.max(40,(cam.orthoRight-cam.orthoLeft)*1.16),height=Math.max(17,(cam.orthoTop-cam.orthoBottom)*1.22);
  visible=0;for(const l of layers){const q=l.q;const show=mode;q.setEnabled(show);if(!show)continue;
   q.position.set(pan[0]-sa*cp*l.d,.35+pan[1]-sp*l.d,pan[2]-ca*cp*l.d);q.scaling.set(width,height,1);
   l.tex.uScale=.58;l.tex.uOffset=((angle/TAU+(pan[0]*ca-pan[2]*sa)*[.002,.004,.007,.011][l.i]+l.i*.083)%1+1)%1;
   l.tex.vScale=1;l.tex.vOffset=0;visible++;
  }
 }
 function enable(v){mode=!!v;if(backdrop){backdrop.hidden=!mode;backdrop.style.display=mode?'block':'none'}if(last)update(...last);else for(const q of meshes)q.setEnabled(mode);if(!mode)visible=0}
 function inspect(){return {enabled:mode&&variant!=='off',variant,sky,visible,revision,drawAngle,backdrop:!!backdrop,backgroundBytes:backdrop?W*H*4*(layers.length+1):0,depthIndependent:variant==='stable',meshes:meshes.length,materials:materials.length,triangles:meshes.reduce((n,q)=>n+q.getTotalIndices()/3,0),enabledMeshes:meshes.filter(q=>q.isEnabled()).length,textureBytes:variant==='legacy'?W*H*4*layers.length:0,textures:layers.map(l=>({name:l.tex.name,width:l.tex.getSize().width,height:l.tex.getSize().height,u:l.tex.uOffset,depth:l.d})),geometry:meshes.map(q=>({name:q.name,triangles:q.getTotalIndices()/3,finite:q.getVerticesData(B.VertexBuffer.PositionKind).every(Number.isFinite),pickable:q.isPickable,collision:q.checkCollisions,position:q.position.asArray()}))}}
 setSky('day');return {update,setSky,enable,inspect};
};
