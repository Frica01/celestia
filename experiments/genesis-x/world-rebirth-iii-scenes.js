import {Group,BufferGeometry,BufferAttribute,Float32BufferAttribute,Mesh,InstancedMesh,MeshStandardMaterial,MeshBasicMaterial,Color,Vector3,Matrix4,Box3,PlaneGeometry,CircleGeometry,CylinderGeometry,ConeGeometry,SphereGeometry,IcosahedronGeometry,BoxGeometry,DoubleSide,Raycaster,PointLight} from 'three';
import {createRig} from './rig-xiii.js';import {avatarMeta,avatarBytes} from './art-reset-v-avatar-data.js';
const themes={
 village:{name:'烟雨人家',sky:'#c1d0cf',fog:'#bccdcc',ground:'#899b83',ambient:'#e5f0ef',bounce:'#7c8d82',sun:'#f9e9cf',light:1.9},
 farm:{name:'田园牧歌',sky:'#c5e2eb',fog:'#c6dddc',ground:'#b5ac65',ambient:'#f5f4df',bounce:'#94a16c',sun:'#fff0ba',light:2.7},
 market:{name:'灯火人间',sky:'#243047',fog:'#374052',ground:'#776b68',ambient:'#bec8e6',bounce:'#766d79',sun:'#efbb91',light:1.25}
};
export function buildNewWorld(scene,geo,mats,models,theme,sun){
 const t=themes[theme];if(!t)throw Error('unknown scene');scene.background=new Color(t.sky);scene.fog.color.set(t.fog);scene.fog.density=.028;const hemi=scene.children.find(o=>o.isHemisphereLight);hemi.color.set(t.ambient);hemi.groundColor.set(t.bounce);sun.color.set(t.sun);sun.intensity=t.light;sun.position.set(-7,12,5);
 const obstacles=[],decor=[],supports=[],bounds=theme==='farm'?[-1.8,1.8,-8,5.1]:[-1.35,1.35,-8,5.1];
 const mat=(c,rough=.85)=>{const m=new MeshStandardMaterial({color:c,roughness:rough});mats.add(m);return m},basic=c=>{const m=new MeshBasicMaterial({color:c});mats.add(m);return m};
 function mesh(g,m,x,y,z,shadow=true){const o=new Mesh(g,m);o.position.set(x,y,z);o.castShadow=shadow;o.receiveShadow=true;scene.add(o);geo.add(g);mats.add(m);return o}
 function box(w,h,d,m,x,y,z,shadow=true){return mesh(new BoxGeometry(w,h,d),m,x,y,z,shadow)}
 function mark(o){o.updateMatrixWorld(true);const b=new Box3().setFromObject(o);obstacles.push(b);decor.push({min:b.min.toArray(),max:b.max.toArray()});return o}
 function terrain(w,d,fn,c0,c1){const g=new PlaneGeometry(w,d,48,64);g.rotateX(-Math.PI/2);const p=g.attributes.position,colors=[],a=new Color(c0),b=new Color(c1);for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i);p.setY(i,fn(x,z));const c=a.clone().lerp(b,.5+.22*Math.sin(x*1.7+z*.8)+.18*Math.cos(z*2.1-x*.5));colors.push(c.r,c.g,c.b)}g.setAttribute('color',new Float32BufferAttribute(colors,3));g.computeVertexNormals();return mesh(g,new MeshStandardMaterial({vertexColors:true,roughness:.94}),0,0,0,false)}
 function mature(name,x,z,width,yaw,y=0,height=1,blocking=true){const a=models[name]?.[0];if(!a)return;const g=a.g,bb=g.boundingBox,sz=bb.getSize(new Vector3()),ctr=bb.getCenter(new Vector3()),s=width/Math.max(sz.x,sz.z),o=mesh(g,a.mat,0,0,0);o.scale.set(s,s*height,s);o.rotation.y=yaw;const v=new Vector3(ctr.x,bb.min.y,ctr.z).multiply(o.scale).applyAxisAngle(new Vector3(0,1,0),yaw);o.position.set(x-v.x,y-v.y,z-v.z);if(blocking)mark(o);return o}
 function water(w,d,y){const g=new PlaneGeometry(w,d,32,48);g.rotateX(-Math.PI/2);const p=g.attributes.position,colors=[],a=new Color('#467d87'),b=new Color('#91c8bd');for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),v=.5+.3*Math.sin(x*4+z*1.8)+.15*Math.sin(z*7-x*1.2);p.setY(i,.012*Math.sin(x*3+z*2));const c=a.clone().lerp(b,v);colors.push(c.r,c.g,c.b)}g.setAttribute('color',new Float32BufferAttribute(colors,3));g.computeVertexNormals();return mesh(g,new MeshStandardMaterial({vertexColors:true,roughness:.32,metalness:.12}),0,y,0,false)}

 // Shared original architecture kit: closed wall volumes, continuous pitched roofs, gable ends,
 // contrasting structural trim, recessed window panels. Mature rock/fern/pavilion reused where fitting.
 const plaster=mat(theme==='market'?'#c3a88c':'#e5dfcd'),timber=mat('#59463c'),tile=mat('#43545a'),stone=mat('#89918c'),dark=mat('#39474a'),windowLight=basic(theme==='market'?'#ffc56e':'#b6c9bf');
 function roofMesh(w,d,h,rise,m,x,y,z){
  const v=[-w/2,0,-d/2,w/2,0,-d/2,w/2,0,d/2,-w/2,0,d/2,0,rise,-d/2,0,rise,d/2];
  const g=new BufferGeometry();g.setAttribute('position',new Float32BufferAttribute(v,3));g.setIndex([0,3,5,0,5,4,1,4,5,1,5,2,0,4,1,3,2,5,0,1,2,0,2,3]);g.computeVertexNormals();return mesh(g,m,x,y+h,z);
 }
 function house(x,z,w,d,h,face=1){
  const wall=box(w,h,d,plaster,x,h/2,z);mark(wall);
  box(w+.12,.16,d+.12,stone,x,.08,z);roofMesh(w+.55,d+.65,h,.95,tile,x,0,z);
  for(const dx of [-w*.43,w*.43])for(const dz of [-d*.46,d*.46])box(.12,h,.12,timber,x+dx,h/2,z+dz);
  const fx=x+face*(w/2+.018);
  box(.045,1.35,.72,timber,fx,.675,z);
  for(const dz of [-d*.30,d*.30]){box(.055,.65,.68,timber,fx,1.34,z+dz);box(.06,.49,.52,windowLight,fx+face*.032,1.34,z+dz);box(.075,.5,.045,timber,fx+face*.058,1.34,z+dz)}
  for(const dz of [-d*.32,d*.32])box(w+.60,.10,.10,tile,x,h+.025,z+dz);
  return wall
 }
 function lamp(x,y,z,red=false){
  const shade=mat(red?'#a43732':'#82604b'),glow=basic(red?'#ff7947':'#ffd694');
  const g=new SphereGeometry(.23,12,8),o=mesh(g,glow,x,y,z,false);o.scale.y=1.12;
  box(.22,.075,.22,shade,x,y+.26,z,false);box(.18,.06,.18,shade,x,y-.27,z,false);box(.025,.28,.025,timber,x,y+.43,z,false);box(.035,.22,.035,shade,x,y-.39,z,false);
 }
 function tree(x,z,y=0,h=2.7){const bark=mat('#6c5a45'),leaf=mat('#68875d');box(.16,h*.72,.16,bark,x,y+h*.36,z);for(let i=0;i<4;i++){const a=i*2.4;const o=mesh(new IcosahedronGeometry(.65,1),leaf,x+.42*Math.cos(a),y+h*(.72+i*.075),z+.42*Math.sin(a));o.scale.set(1.2,.88,1.1)}}
 function stepsPath(w,z0,z1){const m=mat('#aaa79a');for(let i=0;i<Math.ceil((z1-z0)/.72);i++)supports.push(box(w,.04,.67,m,0,.02,z0+i*.72))}
 if(theme==='village'){
  // Canal on the left, whitewashed houses on the right, stone walkway continuously supported.
  water(48,44,-.38);
  supports.push(box(4.1,.38,20,stone,.30,-.19,-2.0));
  const bank=mat('#7e8c80');box(14,.44,24,bank,9,-.22,-2);
  stepsPath(2.95,-9,6);
  for(let i=0;i<5;i++){const z=5-i*3.65;house(4.0,z,2.7,2.9,2.65,-1);if(i%2===0){lamp(2.40,2.05,z);mature('fern',2.55,z+1.35,.65,i,0,1,false)}}
  // Opposite canal bank and picturesque stepped bridge in the distance (outside current walking route).
  box(10,.42,24,bank,-11,-.21,-2);for(let i=0;i<4;i++)house(-8.1,3-i*4.8,3.8,3.5,2.6,1);
  const arch=mat('#b0b5ae');for(let i=0;i<15;i++){const x=-6.1+i*.45,y=.9*Math.sin(i/14*Math.PI);box(.48,.32,2.3,arch,x,y-.15,-10.7);for(const side of [-1,1])box(.45,.48,.16,arch,x,y+.23,-10.7+side*1.05)}
  // Flat-bottomed moored boat, visual only.
  const boat=mat('#805e43');box(.92,.22,2.9,boat,-3.9,-.17,-3.7);for(const side of [-1,1])box(.12,.32,2.7,timber,-3.9+side*.44,-.02,-3.7);box(.82,.07,.54,timber,-3.9,.03,-3.7);
  tree(-1.88,4.9,0,2.5);tree(-6.5,-6.5,0,3.4);
 }else if(theme==='farm'){
  // Central earthen lane, terraced fields descend to either side. Flat certified walk path.
  supports.push(terrain(5.0,24,()=>0,'#b9ad81','#c9ba91'));
  const earth=mat('#a18b55'),gold=mat('#e0b84b'),green=mat('#b9bc63');
  const riceGeo=new CylinderGeometry(.027,.018,.45,5),grainGeo=new SphereGeometry(.065,5,3);
  const stems=[],grains=[],mx=new Matrix4();
  for(const sign of [-1,1])for(let tier=0;tier<4;tier++){
   const center=sign*(4.05+tier*3.0),y=-.38-tier*.45;
   box(3.12,.48,22,earth,center,y-.24,-2);box(2.96,.055,21.7,green,center,y+.025,-2,false);
   for(let j=0;j<8;j++)for(let k=0;k<36;k++){const x=center-1.19+j*.34,z=8.1-k*.56;const h=.72+.22*Math.sin(j*2.3+k*1.4);stems.push([x,y+.24*h,z,h]);grains.push([x,y+.48*h,z,h])}
  }
  function scatter(g,m,rows,grain){const o=new InstancedMesh(g,m,rows.length);for(let i=0;i<rows.length;i++){const [x,y,z,h]=rows[i];mx.makeScale(h,grain?h*1.9:h,h);mx.setPosition(x,y,z);o.setMatrixAt(i,mx)}o.receiveShadow=true;scene.add(o);geo.add(g);mats.add(m)}
  scatter(riceGeo,green,stems,false);scatter(grainGeo,gold,grains,true);
  house(4.1,-10.6,3.4,3.3,2.4,-1);house(-4.2,-10.7,3.7,3.6,2.5,1);
  mature('pavilion',0,-13,3.4,.3,0,1,false);
  for(const side of [-1,1]){tree(side*2.65,-8.9,0,3.4);for(let i=0;i<3;i++)mature('rock',side*(10+i*3),-15-i*2,5.1,i*.8,-2,2,false)}
  // Low fence posts outside the roaming lane.
  for(const sign of [-1,1]){for(let i=0;i<10;i++)box(.09,.62,.09,timber,sign*2.45,.31,5-i*1.5);box(.10,.09,14.3,timber,sign*2.45,.49,-1.75)}
 }else{
  // Warm enclosed street with stalls on both sides and overhead lantern strings.
  supports.push(terrain(22,30,()=>0,'#676064','#897c70'));
  stepsPath(3.5,-10,7);
  const stallMat=mat('#9a624c'),fabric=[mat('#aa4440'),mat('#b68a49'),mat('#527b83')];
  for(const sign of [-1,1])for(let i=0;i<5;i++){
   const z=5-i*3.6;house(sign*5.2,z,3.1,3.1,3.25,-sign);
   const x=sign*2.85;mark(box(1.15,.88,1.85,stallMat,x,.44,z));
   for(const dx of [-.48,.48])for(const dz of [-.82,.82])box(.075,1.1,.075,timber,x+dx,1.39,z+dz);
   roofMesh(1.55,2.2,1.93,.28,fabric[i%3],x,0,z);
   for(let j=0;j<3;j++){const fruit=mesh(new SphereGeometry(.13,8,5),fabric[(j+1)%3],x-sign*.23,.99,z-.53+j*.46,false);fruit.scale.y=.8}
   lamp(sign*2.12,2.62,z,true);
  }
  for(let i=0;i<4;i++){const z=3.8-i*3.7;box(5.8,.025,.025,timber,0,3.58,z,false);for(let j=0;j<5;j++)lamp(-2.4+j*1.2,3.1-.18*Math.sin(j/4*Math.PI),z,true)}
  for(const [x,z] of [[-2.4,2.2],[2.4,-2.8],[-2.4,-7.8]]){const light=new PointLight('#ffab5e',7,6,2);light.position.set(x,2.1,z);scene.add(light)}
  mature('pavilion',0,-12.6,4.0,.2,0,1,false);
 }
 const avatar=new Group();scene.add(avatar);const rig=createRig(avatar),raw=Uint8Array.from(atob(avatarBytes),c=>c.charCodeAt(0)).buffer;
 for(const a of avatarMeta.rows){const g=new BufferGeometry();g.setAttribute('position',new BufferAttribute(new Float32Array(raw,a.p.offset,a.p.count).slice(),3));g.setAttribute('normal',new BufferAttribute(new Float32Array(raw,a.n.offset,a.n.count).slice(),3));g.setIndex(new BufferAttribute(new Uint32Array(raw,a.i.offset,a.i.count).slice(),1));const m=new MeshStandardMaterial({color:new Color(...a.material.baseColorFactor.slice(0,3)),roughness:a.material.roughnessFactor,metalness:a.material.metallicFactor,side:DoubleSide});rig.add(a.name,g,m);geo.add(g);mats.add(m)}
 const bindError=rig.bindProof();let x=0,z=2.6,y=.035,moves=0,rejected=0,maxJump=0,clock=0;const audit=[],ray=new Raycaster(),down=new Vector3(0,-1,0);
 function floor(x,z){ray.set(new Vector3(x,3,z),down);ray.far=5;return ray.intersectObjects(supports,false)[0]?.point.y??NaN}
 scene.updateMatrixWorld(true);y=floor(x,z);avatar.position.set(x,y+.045,z);avatar.updateMatrixWorld(true);
 function roam(dx,dz,dt){const n=Math.hypot(dx,dz);if(n<.01||!Number.isFinite(n+dt))return 0;const h=Math.min(dt,.05),nx=Math.max(bounds[0],Math.min(bounds[1],x+dx/n*1.8*h*Math.min(1,n))),nz=Math.max(bounds[2],Math.min(bounds[3],z+dz/n*1.8*h*Math.min(1,n))),d=Math.hypot(nx-x,nz-z);if(d<1e-8)return 0;
 const ny=floor(nx,nz),jump=Math.abs(ny-y);if(!Number.isFinite(ny)||jump>.15||obstacles.some(b=>nx+.43>b.min.x&&nx-.43<b.max.x&&nz+.43>b.min.z&&nz-.43<b.max.z)){rejected++;return 0}
 x=nx;z=nz;y=ny;maxJump=Math.max(maxJump,jump);avatar.rotation.y=Math.atan2(dx,dz);avatar.position.set(x,y+.045,z);avatar.updateMatrixWorld(true);clock+=h;rig.pose(h,d,clock,true,floor);moves++;if(audit.length<2000)audit.push({x,z,y});return d}
 return {name:t.name,decor,bindError,bounds,traversal:{roam,tick:()=>false,start(){},stop(){},freeState:()=>({x,z,y,moves,rejected,maxJump,supportError:0,audit,bounds,wide:false,fast:false}),stats:()=>({bindError,rig:rig.inspect()}),dispose(){rig.dispose()}}}
}
