// Original lightweight optical experiments. No reference HTML code/assets.
// Each feature can be isolated by ?quality=cinema&fx=ibl,ao,soft,scatter,reflection.
import {DataTexture,RGBAFormat,FloatType,EquirectangularReflectionMapping,PMREMGenerator,Color,PlaneGeometry,Vector3} from 'three';
import {Reflector} from 'three/addons/objects/Reflector.js';
export function makeCinema(renderer,scene,sun,quality){
 const names=quality==='cinema'?new Set((new URLSearchParams(location.search).get('fx')||'ibl,ao,soft,scatter,reflection').split(',')):new Set();
 const extras=[];let env=null,reflection=null,frame=0;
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
  const pmrem=new PMREMGenerator(renderer);env=pmrem.fromEquirectangular(tex);scene.environment=env.texture;scene.environmentIntensity=.65;pmrem.dispose();tex.dispose();
 }
 if(names.has('soft')){sun.shadow.mapSize.set(1024,1024);sun.shadow.radius=2;sun.shadow.normalBias=.014;sun.shadow.bias=-.00008;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;}
 function attach(name,mesh,mat){
  if(names.has('reflection')&&name==='water'){
   const geo=new PlaneGeometry(85,85);reflection=new Reflector(geo,{textureWidth:384,textureHeight:384,color:0x8bafb5,clipBias:.003,multisample:0});reflection.rotation.x=-Math.PI/2;reflection.position.y=-1.675;scene.add(reflection);mesh.visible=false;extras.push({geo,reflection});return;
  }
  if(!names.has('ao')&&!names.has('scatter'))return;
  const useAO=names.has('ao')&&['stone','ivory','jade','wood'].includes(name),useScatter=names.has('scatter');
  mat.customProgramCacheKey=()=>String(useAO)+String(useScatter);
  mat.onBeforeCompile=shader=>{
   shader.vertexShader='varying vec3 gxWorld;\n'+shader.vertexShader;
   shader.vertexShader=shader.vertexShader.replace('#include <worldpos_vertex>','#include <worldpos_vertex>\ngxWorld=(modelMatrix*vec4(transformed,1.0)).xyz;');
   shader.fragmentShader='varying vec3 gxWorld;\n'+shader.fragmentShader;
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
    float trans=exp(-.034*optical*len/6.);
    float phase=.45+.55*pow(max(0.,dot(normalize(ray),normalize(vec3(-7.,12.,6.)))),4.);
    vec3 scatter=mix(vec3(.58,.73,.80),vec3(.95,.81,.60),phase*.36);
    gl_FragColor.rgb=mix(scatter,gl_FragColor.rgb,trans);
   `);
  };
 }
 return {attach,afterFrame(){frame++},stats:()=>({features:[...names],env:!!env,reflection:!!reflection,reflectionSize:reflection?[384,384]:null,frame,shadowStatic:names.has('soft')}),dispose(){scene.environment=null;env?.dispose();for(const q of extras){scene.remove(q.reflection);q.reflection.dispose();q.geo.dispose()}}};
}
