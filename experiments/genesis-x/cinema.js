// Original lightweight optical experiments. No reference HTML code/assets.
// Each feature can be isolated by ?quality=cinema&fx=ibl,ao,soft,scatter,reflection.
import {DataTexture,RGBAFormat,FloatType,EquirectangularReflectionMapping,PMREMGenerator,Color,PlaneGeometry,Vector3} from 'three';
import {Reflector} from 'three/addons/objects/Reflector.js';
import {makeSkyRadiance} from './sky-v.js';
export function makeCinema(renderer,scene,sun,quality,landscape=false){
 const names=quality==='cinema'?new Set((new URLSearchParams(location.search).get('fx')||'ibl,ao,soft,scatter').split(',')):new Set();
 const extras=[];let env=null,reflection=null,frame=0,sky=null;const query=new URLSearchParams(location.search),atmos=landscape&&quality==='cinema'&&query.get('atmos')!=='legacy',waves=atmos&&query.get('waves')!=='off'&&!names.has('reflection'),reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;const waterClock={value:0};let frozen=reduced?0:null;const started=performance.now();
 if(names.has('ibl')){
  const w=128,h=64,data=new Float32Array(w*h*4),sunDir=new Vector3(-7,12,6).normalize();
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const theta=(y+.5)*Math.PI/h,phi=(x+.5)*2*Math.PI/w;
   const d=new Vector3(-Math.sin(theta)*Math.cos(phi),Math.cos(theta),Math.sin(theta)*Math.sin(phi)),k=Math.max(0,d.y),horizon=Math.exp(-Math.abs(d.y)*5),spot=Math.pow(Math.max(0,d.dot(sunDir)),80)*5;
   const i=(y*w+x)*4;
   data[i]=.19+.32*k+.30*horizon+spot;
   data[i+1]=.23+.44*k+.25*horizon+spot*.83;
   data[i+2]=.30+.62*k+.22*horizon+spot*.55;data[i+3]=1;
  }
  const tex=new DataTexture(data,w,h,RGBAFormat,FloatType);tex.mapping=EquirectangularReflectionMapping;tex.needsUpdate=true;
  const pmrem=new PMREMGenerator(renderer);if(atmos){sky=makeSkyRadiance();scene.background=sky;scene.backgroundIntensity=.82;scene.fog.color.set('#b4cbd0');}env=pmrem.fromEquirectangular(sky||tex);scene.environment=env.texture;scene.environmentIntensity=.32;pmrem.dispose();tex.dispose();
 }
 if(names.has('soft')){sun.shadow.mapSize.set(1024,1024);sun.shadow.radius=2;sun.shadow.normalBias=.014;sun.shadow.bias=-.00008;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;}
 function attach(name,mesh,mat){
  if(names.has('reflection')&&name==='water'){
   const geo=new PlaneGeometry(85,85);reflection=new Reflector(geo,{textureWidth:384,textureHeight:384,color:0x8bafb5,clipBias:.003,multisample:0});reflection.rotation.x=-Math.PI/2;reflection.position.y=-1.675;scene.add(reflection);mesh.visible=false;extras.push({geo,reflection});return;
  }
  const water=landscape&&name==='water',mountain=landscape&&name==='mountain';
  if(!names.has('ao')&&!names.has('scatter')&&!water&&!mountain)return;
  const useAO=names.has('ao')&&['stone','ivory','jade','wood'].includes(name),useScatter=names.has('scatter');
  mat.customProgramCacheKey=()=>String(useAO)+String(useScatter)+String(water)+String(mountain)+String(waves);
  mat.onBeforeCompile=shader=>{
   shader.vertexShader='varying vec3 gxWorld;\n'+shader.vertexShader;
   shader.vertexShader=shader.vertexShader.replace('#include <worldpos_vertex>','#include <worldpos_vertex>\ngxWorld=(modelMatrix*vec4(transformed,1.0)).xyz;');
   shader.fragmentShader='varying vec3 gxWorld;\n'+shader.fragmentShader;if(water&&waves){shader.uniforms.gxWaterTime=waterClock;shader.fragmentShader='uniform float gxWaterTime;\n'+shader.fragmentShader;}
   if(water){
    // Original world-space wave slopes. No tiled albedo/normal map, no extra pass.
    shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
     vec2 wp=gxWorld.xz;
     float nearShore=exp(-max(0.,length(wp)-5.9)*.65);
     float broad=sin(dot(wp,vec2(.47,.31))) * sin(dot(wp,vec2(-.19,.58)));
     diffuseColor.rgb=mix(vec3(.032,.125,.167),vec3(.072,.24,.235),nearShore*.70)+.012*broad;
    `);
    shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
     vec2 wpN=gxWorld.xz;
     float w1=cos(dot(wpN,vec2(.83,.59))+.36*sin(wpN.y*.35)${waves?'+gxWaterTime*.55':''});
     float w2=cos(dot(wpN,vec2(-1.28,1.71))+.29*sin(wpN.x*.41)${waves?'-gxWaterTime*.91':''});
     float w3=cos(dot(wpN,vec2(3.77,2.15))+.43*sin(wpN.y*.66)${waves?'+gxWaterTime*1.34':''});
     vec2 slope=.043*w1*vec2(.83,.59)+.018*w2*vec2(-1.28,1.71)+.007*w3*vec2(3.77,2.15);
     vec3 wn=normalize(vec3(-slope.x,1.,-slope.y));
     normal=normalize((viewMatrix*vec4(wn,0.)).xyz);
    `);
   }
   if(mountain)shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    float slopeColor=clamp((gxWorld.y+1.7)/8.,0.,1.);
    float grain=.025*sin(gxWorld.x*2.3+sin(gxWorld.z*1.5))*sin(gxWorld.z*1.6);
    diffuseColor.rgb=mix(vec3(.095,.19,.19),vec3(.25,.34,.35),slopeColor)+grain;
   `);
   if(useAO)shader.fragmentShader=shader.fragmentShader.replace('#include <aomap_fragment>',`#include <aomap_fragment>
    float contact=0.;
    for(int a=0;a<2;a++){for(int b=0;b<2;b++){
      vec2 p=vec2(a==0?-1.48:1.48,b==0?-.91:.91);
      contact+=exp(-length(gxWorld.xz-p)*6.)*exp(-abs(gxWorld.y-.40)*8.);
    }}
    float terrace=exp(-abs(gxWorld.y-.34)*5.)*exp(-max(0.,abs(gxWorld.x)-2.15)*4.)*exp(-max(0.,abs(gxWorld.z)-1.63)*4.);
    float occ=clamp(1.-.45*contact-.14*terrace,.50,1.);
    reflectedLight.indirectDiffuse*=occ;
    reflectedLight.directDiffuse*=mix(1.,occ,.42);
   `);
   // Six midpoint samples integrate height-dependent optical depth on the actual
   // camera-to-surface ray. Analytic single scattering, not shadowed god rays.
   if(useScatter)shader.fragmentShader=shader.fragmentShader.replace('#include <fog_fragment>',`#include <fog_fragment>
    vec3 ray=gxWorld-cameraPosition;float len=length(ray),optical=0.;
    for(int i=0;i<6;i++){float t=(float(i)+.5)/6.;float y=(cameraPosition+ray*t).y;optical+=exp(-max(0.,y+1.4)*.65);}
    float trans=exp(-.016*optical*len/6.);
    float phase=.45+.55*pow(max(0.,dot(normalize(ray),normalize(vec3(-7.,12.,6.)))),4.);
    vec3 scatter=mix(vec3(.58,.73,.80),vec3(.95,.81,.60),phase*.36);
    gl_FragColor.rgb=mix(scatter,gl_FragColor.rgb,trans);
   `);
  };
 }
 return {attach,beforeFrame(){waterClock.value=frozen===null?(performance.now()-started)/1000:frozen},setWaterTime(t){if(t!==null&&(!Number.isFinite(t)||t<0))throw Error('invalid time');frozen=reduced?0:t;},afterFrame(){frame++},stats:()=>({features:[...names],landscape,atmos,sky:!!sky,waves,reduced,waterTime:waterClock.value,worldSpaceWater:landscape&&!names.has('reflection'),env:!!env,reflection:!!reflection,reflectionSize:reflection?[384,384]:null,frame,shadowStatic:names.has('soft')}),dispose(){scene.environment=null;if(sky){scene.background=null;sky.dispose();sky=null}env?.dispose();for(const q of extras){scene.remove(q.reflection);q.reflection.dispose();q.geo.dispose()}}};
}
