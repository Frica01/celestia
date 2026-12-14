// Original reference-class art study. No reference source/assets copied.
// Keep the original Horizon gameplay surface and obstacle coordinates.
import {Vector3,Vector2,Color,Matrix4,Quaternion,Euler,Mesh,MeshStandardMaterial,ShaderMaterial,WebGLRenderTarget,Scene,OrthographicCamera,PlaneGeometry,BoxGeometry,CylinderGeometry,TubeGeometry,CatmullRomCurve3,IcosahedronGeometry,BufferGeometry,Float32BufferAttribute,DataTexture,RGBAFormat,FloatType,EquirectangularReflectionMapping,PMREMGenerator,RepeatWrapping,LinearMipmapLinearFilter,LinearFilter,DoubleSide} from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
export function createAtelier(renderer,scene,source,sun){
const resources=[],owned=[],groups=new Map(),hidden=[],started=performance.now();let seed=719423;const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296},mix=(a,b,t)=>a+(b-a)*t,clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const full=new Scene(),fc=new OrthographicCamera(-1,1,1,-1,0,1),quad=new PlaneGeometry(2,2),shader=new ShaderMaterial({toneMapped:false,depthTest:false,depthWrite:false,uniforms:{kind:{value:0},channel:{value:0}},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`
varying vec2 v;uniform int kind,channel;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);}
float fb(vec2 p){return .57*noise(p)+.28*noise(p*2.03)+.10*noise(p*4.07)+.05*noise(p*8.2);}
float H(vec2 u){if(kind==0){vec2 p=u*vec2(40.,5.);return .48+.24*sin(p.x+fb(u*vec2(9.,3.))*7.)+.22*fb(p*1.9);}
if(kind==1){vec2 p=u*3.;vec2 q=abs(fract(p)-.5);float grout=1.-smoothstep(.466,.495,max(q.x,q.y));return .46*grout+.22*fb(u*39.)+.09*fb(u*118.);}
if(kind==2){vec2 p=u*vec2(8.,6.);float seam=smoothstep(.43,.49,abs(fract(p.y)-.5));return .6-.18*seam+.09*fb(u*65.);}
return fb(u*47.);}
void main(){float h=H(v),n=fb(v*vec2(13.,17.));vec3 c;
if(kind==0){c=mix(vec3(.115,.035,.019),vec3(.30,.135,.055),clamp(h+n*.35,0.,1.));}
else if(kind==1){float grout=smoothstep(.466,.495,max(abs(fract(v.x*3.)-.5),abs(fract(v.y*3.)-.5)));float vein=pow(max(0.,sin(v.x*24.+v.y*18.+fb(v*8.)*6.)),12.);c=mix(vec3(.27,.29,.25),vec3(.57,.59,.52),h);c*=1.-.22*vein;c=mix(c,vec3(.105,.12,.107),grout*.8);}
else if(kind==2){c=mix(vec3(.017,.053,.049),vec3(.085,.18,.145),clamp(h+n*.3,0.,1.));}
else {c=mix(vec3(.028,.065,.029),vec3(.15,.25,.075),h);}
if(channel==0)gl_FragColor=vec4(c,1.);
else if(channel==1){float d=.0025;float strength=kind==0?5.:kind==1?9.:5.;vec3 nn=normalize(vec3((h-H(v+vec2(d,0.)))*strength,(h-H(v+vec2(0.,d)))*strength,1.));gl_FragColor=vec4(nn*.5+.5,1.);}
else{float rough=kind==0?.61:kind==1?.84:kind==2?.39:.9;gl_FragColor=vec4(vec3(clamp(rough+(n-.5)*.22,.22,.97)),1.);}}
`});const screen=new Mesh(quad,shader);screen.frustumCulled=false;full.add(screen);
function maps(k){const result=[];const prev=renderer.getRenderTarget();for(let c=0;c<3;c++){const r=new WebGLRenderTarget(256,256,{depthBuffer:false,minFilter:LinearMipmapLinearFilter,magFilter:LinearFilter,generateMipmaps:true});r.texture.wrapS=r.texture.wrapT=RepeatWrapping;r.texture.generateMipmaps=true;shader.uniforms.kind.value=k;shader.uniforms.channel.value=c;renderer.setRenderTarget(r);renderer.render(full,fc);result.push(r.texture);resources.push(r)}renderer.setRenderTarget(prev);return result}
const make=(kind,metalness,normal=1)=>{const [map,normalMap,roughnessMap]=maps(kind),m=new MeshStandardMaterial({color:0xffffff,map,normalMap,roughnessMap,roughness:1,metalness,normalScale:new Vector2(normal,normal)});resources.push(m);return m};
const wood=make(0,.02,.85),stone=make(1,.02,.8),tile=make(2,.08,.6),leaf=make(3,0,.35),gold=new MeshStandardMaterial({color:'#b88b47',roughness:.35,metalness:.63}),bark=new MeshStandardMaterial({color:'#65432b',roughness:.92}),leaf2=new MeshStandardMaterial({color:'#365631',roughness:.92}),rock=new MeshStandardMaterial({color:'#637b76',roughness:.94,side:DoubleSide});
resources.push(gold,bark,leaf2,rock,quad,shader);
function add(g,mat,pos=[0,0,0],scale=[1,1,1],rot=[0,0,0]){g.applyMatrix4(new Matrix4().compose(new Vector3(...pos),new Quaternion().setFromEuler(new Euler(...rot)),new Vector3(...scale)));if(g.index){const next=g.toNonIndexed();g.dispose();g=next}if(!groups.has(mat))groups.set(mat,[]);groups.get(mat).push(g)}
function box(pos,size,mat,rot){add(new BoxGeometry(...size),mat,pos,[1,1,1],rot)}
function cylinder(pos,rt,rb,height,mat,n=18){add(new CylinderGeometry(rt,rb,height,n),mat,pos)}
function tube(points,r,mat,n=14){const curve=new CatmullRomCurve3(points.map(x=>new Vector3(...x)));add(new TubeGeometry(curve,n,r,7,false),mat)}
for(const m of source){if(/^HORIZON_pavilion_/.test(m.name)||/^HORIZON_static_HORIZON_MAT_(eaves|mist pine)$/.test(m.name)){m.visible=false;hidden.push(m.name);continue}
if(/HORIZON_static_HORIZON_MAT_(jade|cloudstone|terrace warm jade|terrace approach jade)/.test(m.name)){m.material=stone}
}
// Monumental but same footprint: stone plinth, four timber columns and carved layered bracket sets.
const zc=12.22;
for(const x of [-1.38,1.38])for(const z of [11.42,13.02]){
cylinder([x,.46,z],.17,.17,.18,stone);cylinder([x,.57,z],.13,.165,.07,stone);cylinder([x,1.48,z],.104,.124,1.76,wood,24);cylinder([x,2.38,z],.14,.112,.13,gold);
box([x,2.48,z],[.29,.13,.29],wood);box([x,2.56,z],[.54,.11,.25],wood);box([x,2.65,z],[.28,.10,.57],wood);box([x,2.72,z],[.70,.09,.30],wood);
for(const s of [-1,1]){box([x+s*.18,2.54,z],[.35,.085,.115],wood,[0,0,s*.27]);box([x,2.59,z+s*.18],[.12,.08,.32],wood,[-s*.25,0,0])}
}
for(const z of [11.42,13.02]){box([0,2.49,z],[2.9,.17,.14],wood);box([0,2.62,z],[3.2,.075,.095],gold);for(let x=-1.19;x<=1.2;x+=.24){box([x,2.74,z],[.068,.12,.48],wood);box([x,2.67,z],[.12,.06,.12],gold)}}
for(const x of [-1.38,1.38]){box([x,2.49,zc],[.14,.15,1.72],wood);box([x,2.63,zc],[.08,.07,2.05],gold)}
function roofPoint(side,s,t,rib=0){const X=mix(2.04,.75,t),Z=mix(1.40,.045,t),y=2.69+.83*Math.pow(t,1.46)+.13*Math.pow(Math.abs(s),6)*Math.pow(1-t,2)+rib;return side===0?[s*X,y,zc-Z]:side===1?[-s*X,y,zc+Z]:side===2?[-X,y,zc-s*Z]:[X,y,zc+s*Z]}
function face(side,s0,s1,raised){const p=[],uv=[],ix=[],nt=12,ns=4;for(let j=0;j<=nt;j++){const t=j/nt;for(let i=0;i<=ns;i++){const u=i/ns,s=mix(s0,s1,u),rib=raised?.034*Math.sin(Math.PI*u)+.009*Math.sin(t*Math.PI*12):-.018;p.push(...roofPoint(side,s,t,rib));uv.push(u,t*2)}}for(let j=0;j<nt;j++)for(let i=0;i<ns;i++){let a=j*(ns+1)+i,b=a+ns+1;ix.push(a,b,a+1,b,b+1,a+1)}const g=new BufferGeometry();g.setAttribute('position',new Float32BufferAttribute(p,3));g.setAttribute('uv',new Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();const n=g.attributes.normal.array;let ny=0;for(let k=1;k<n.length;k+=3)ny+=n[k];if(ny<0){for(let i=0;i<ix.length;i+=3)[ix[i+1],ix[i+2]]=[ix[i+2],ix[i+1]];g.setIndex(ix);g.computeVertexNormals()}add(g,tile)}
for(let side=0;side<4;side++){face(side,-1,1,false);const count=side<2?19:13;for(let i=0;i<count;i++)face(side,-1+2*i/count,-1+2*(i+1)/count-.006,true);for(const s of [-1,1])tube([0,.23,.48,.73,1].map(t=>roofPoint(side,s,t,.075)),.048,gold,16);tube([-1,-.5,0,.5,1].map(s=>roofPoint(side,s,0,.045)),.048,wood,20)}
tube([[-.77,3.57,zc],[0,3.60,zc],[.77,3.57,zc]],.063,tile,20);cylinder([0,3.64,zc],.05,.105,.20,gold);add(new IcosahedronGeometry(.075,2),gold,[0,3.78,zc],[1,.8,1]);
// Natural pine silhouette: bent trunks, irregular branches and flattened clusters.
function pine(x,z,h,mirror){const tr=[[x,.04,z],[x-.15*mirror,h*.35,z+.10],[x+.06*mirror,h*.72,z-.03],[x+.29*mirror,h,z+.03]];tube(tr,.095,bark,22);for(let b=0;b<7;b++){const f=b/7,y=h*(.37+f*.55),a=b*2.399+mirror*.5,length=h*(.56-f*.28),cx=x+mirror*(f*.22-.08),cz=z+.02;const ex=cx+Math.cos(a)*length,ez=cz+Math.sin(a)*length,ey=y+h*(.09+rnd()*.08);tube([[cx,y,cz],[mix(cx,ex,.45),y+.10,mix(cz,ez,.45)],[ex,ey,ez]],.042*(1-f*.55),bark,12);for(let j=0;j<6;j++){const u=.52+j*.09,theta=a+(rnd()-.5)*1.4,px=mix(cx,ex,u)+Math.cos(theta)*(.12+rnd()*.17),pz=mix(cz,ez,u)+Math.sin(theta)*(.11+rnd()*.15),py=mix(y,ey,u)+.08+rnd()*.1;const g=new IcosahedronGeometry(1,1),p=g.attributes.position;for(let k=0;k<p.count;k++){const a=p.getX(k),b=p.getY(k),c=p.getZ(k),r=1+.12*Math.sin(a*12.1+b*7.2+c*15.3);p.setXYZ(k,a*r,b*r,c*r)}g.computeVertexNormals();add(g,j%3===0?leaf2:leaf,[px,py,pz],[.25+rnd()*.14,.10+rnd()*.055,.22+rnd()*.12],[0,theta,0])}}}
pine(-2.7,9.25,2.35,1);pine(2.75,11.6,2.65,-1);
// Non-walkable distant rings give a real 3D layered landscape, no collision changes.
for(let layer=0;layer<3;layer++){const radius=25+layer*16,N=128,M=5,p=[],uv=[],ix=[];for(let j=0;j<=M;j++)for(let i=0;i<=N;i++){const a=i/N*Math.PI*2,shape=.51*Math.sin(a*5+layer)+.25*Math.sin(a*11+1.4)+.16*Math.sin(a*23+layer*.8),peak=5+layer*2+9*shape,t=j/M,r=radius+12*(1-t)+3*Math.sin(a*7+layer);p.push(r*Math.cos(a),-12+(peak+12)*Math.pow(t,1.1),10.5+r*Math.sin(a));uv.push(i/N,t)}for(let j=0;j<M;j++)for(let i=0;i<N;i++){const a=j*(N+1)+i,b=a+N+1;ix.push(a,a+1,b,b,a+1,b+1)}const g=new BufferGeometry();g.setAttribute('position',new Float32BufferAttribute(p,3));g.setAttribute('uv',new Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();add(g,rock)}
let newTriangles=0,newBatches=0;for(const [m,geos] of groups){const g=mergeGeometries(geos,false);if(!g)throw Error('atelier merge');for(const x of geos)x.dispose();const mesh=new Mesh(g,m);mesh.name='ATELIER_BATCH_'+newBatches;mesh.castShadow=m!==rock;mesh.receiveShadow=m!==rock;scene.add(mesh);owned.push(mesh);resources.push(g);newTriangles+=g.attributes.position.count/3;newBatches++}
scene.background=new Color('#a1bbcf');scene.fog.color.set('#a1bbcf');scene.fog.density=.022;sun.color.set('#ffdeb1');sun.intensity=2.55;sun.shadow.mapSize.set(1536,1536);sun.shadow.normalBias=.012;renderer.toneMappingExposure=.91;renderer.shadowMap.needsUpdate=true;
let env=null;try{const W=128,H=64,data=new Float32Array(W*H*4);for(let y=0;y<H;y++)for(let x=0;x<W;x++){const t=y/(H-1),h=Math.cos(t*Math.PI),a=x/W*Math.PI*2,k=Math.max(0,h),warm=Math.exp(-Math.abs(h)*5),spot=Math.pow(Math.max(0,Math.sin(t*Math.PI)*Math.cos(a-2.1)*.5+h*.866),70)*6,i=(y*W+x)*4;data[i]=.19+.36*k+.25*warm+spot;data[i+1]=.25+.49*k+.19*warm+spot*.8;data[i+2]=.31+.65*k+.13*warm+spot*.55;data[i+3]=1}const tx=new DataTexture(data,W,H,RGBAFormat,FloatType);tx.mapping=EquirectangularReflectionMapping;tx.needsUpdate=true;const pm=new PMREMGenerator(renderer);env=pm.fromEquirectangular(tx);scene.environment=env.texture;scene.environmentIntensity=.38;pm.dispose();tx.dispose()}catch(e){console.warn('atelier env fallback',String(e))}
const visibleSourceTriangles=source.filter(m=>m.visible).reduce((s,m)=>s+m.geometry.index.count/3,0);const report={newTriangles,newBatches,hidden,visibleSourceTriangles,materialSets:4,gpuMaterialPasses:12,environment:!!env,prepareMs:performance.now()-started};return {stats:()=>report,dispose(){scene.environment=null;env?.dispose();for(const x of owned)scene.remove(x);for(const x of resources)x.dispose()}}
}
