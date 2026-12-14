import {Group,BufferGeometry,BufferAttribute,Float32BufferAttribute,Mesh,InstancedMesh,MeshStandardMaterial,MeshBasicMaterial,Color,Vector3,Matrix4,Box3,PlaneGeometry,CircleGeometry,CylinderGeometry,ConeGeometry,SphereGeometry,IcosahedronGeometry,BoxGeometry,DoubleSide,Raycaster} from 'three';
import {createRig} from './rig-xiii.js';import {avatarMeta,avatarBytes} from './art-reset-v-avatar-data.js';
const themes={
 canyon:{name:'幽谷寻泉',sky:'#b5d4d2',fog:'#b5d4d2',ground:'#718b68',ambient:'#e1f4ef',bounce:'#637468',sun:'#ffe6bb',light:2.5},
 bridge:{name:'烟水长廊',sky:'#ead0bd',fog:'#e6c6b6',ground:'#a59176',ambient:'#fff0d9',bounce:'#7b8a9a',sun:'#ffdcac',light:2.6},
 meadow:{name:'花海逐风',sky:'#b7def2',fog:'#b7def2',ground:'#8dbb68',ambient:'#f2faff',bounce:'#87a569',sun:'#fff3bc',light:2.8}
};
export function buildNewWorld(scene,geo,mats,models,theme,sun){
 const t=themes[theme];if(!t)throw Error('unknown scene');scene.background=new Color(t.sky);scene.fog.color.set(t.fog);scene.fog.density=.028;const hemi=scene.children.find(o=>o.isHemisphereLight);hemi.color.set(t.ambient);hemi.groundColor.set(t.bounce);sun.color.set(t.sun);sun.intensity=t.light;sun.position.set(-7,12,5);
 const obstacles=[],decor=[],supports=[],bounds=theme==='meadow'?[-4.8,4.8,-6,5.1]:[-1.38,1.38,-8,5.1];
 const mat=(c,rough=.85)=>{const m=new MeshStandardMaterial({color:c,roughness:rough});mats.add(m);return m},basic=c=>{const m=new MeshBasicMaterial({color:c});mats.add(m);return m};
 function mesh(g,m,x,y,z,shadow=true){const o=new Mesh(g,m);o.position.set(x,y,z);o.castShadow=shadow;o.receiveShadow=true;scene.add(o);geo.add(g);mats.add(m);return o}
 function box(w,h,d,m,x,y,z,shadow=true){return mesh(new BoxGeometry(w,h,d),m,x,y,z,shadow)}
 function mark(o){o.updateMatrixWorld(true);const b=new Box3().setFromObject(o);obstacles.push(b);decor.push({min:b.min.toArray(),max:b.max.toArray()});return o}
 function terrain(w,d,fn,c0,c1){const g=new PlaneGeometry(w,d,48,64);g.rotateX(-Math.PI/2);const p=g.attributes.position,colors=[],a=new Color(c0),b=new Color(c1);for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i);p.setY(i,fn(x,z));const c=a.clone().lerp(b,.5+.22*Math.sin(x*1.7+z*.8)+.18*Math.cos(z*2.1-x*.5));colors.push(c.r,c.g,c.b)}g.setAttribute('color',new Float32BufferAttribute(colors,3));g.computeVertexNormals();return mesh(g,new MeshStandardMaterial({vertexColors:true,roughness:.94}),0,0,0,false)}
 function mature(name,x,z,width,yaw,y=0,height=1,blocking=true){const a=models[name]?.[0];if(!a)return;const g=a.g,bb=g.boundingBox,sz=bb.getSize(new Vector3()),ctr=bb.getCenter(new Vector3()),s=width/Math.max(sz.x,sz.z),o=mesh(g,a.mat,0,0,0);o.scale.set(s,s*height,s);o.rotation.y=yaw;const v=new Vector3(ctr.x,bb.min.y,ctr.z).multiply(o.scale).applyAxisAngle(new Vector3(0,1,0),yaw);o.position.set(x-v.x,y-v.y,z-v.z);if(blocking)mark(o);return o}
 function water(w,d,y){const g=new PlaneGeometry(w,d,32,48);g.rotateX(-Math.PI/2);const p=g.attributes.position,colors=[],a=new Color('#467d87'),b=new Color('#91c8bd');for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),v=.5+.3*Math.sin(x*4+z*1.8)+.15*Math.sin(z*7-x*1.2);p.setY(i,.012*Math.sin(x*3+z*2));const c=a.clone().lerp(b,v);colors.push(c.r,c.g,c.b)}g.setAttribute('color',new Float32BufferAttribute(colors,3));g.computeVertexNormals();return mesh(g,new MeshStandardMaterial({vertexColors:true,roughness:.32,metalness:.12}),0,y,0,false)}
 const wood=mat('#795c47'),gold=basic('#ffdb99'),roof=mat('#4c6e6e');
 function lantern(x,z,y=0){box(.16,1.05,.16,wood,x,y+.525,z);box(.30,.10,.30,wood,x,y+1.05,z);box(.23,.31,.23,gold,x,y+1.25,z);const o=mesh(new ConeGeometry(.30,.20,4),roof,x,y+1.51,z);o.rotation.y=Math.PI/4}
 const hill=(x,z)=>.34*Math.sin(x*.36)*Math.sin(z*.31)+.16*Math.cos(z*.48)+.22;
 if(theme==='canyon'){
  // Long, intimate gorge with mature rock formations rising on both sides.
  supports.push(terrain(26,32,()=>0,'#657e5b','#a1a984'));
  const path=mat('#b5b09b');for(let i=0;i<14;i++){const z=5-i*1.03;supports.push(box(2.7,.045,.94,path,0,.0225,z))}
  for(let i=0;i<6;i++){const z=4.4-i*2.65;for(const side of [-1,1]){mature('rock',side*(4.1+.3*Math.sin(i)),z,3.1+(i%2)*.4,i*.9+side,0,2.1,true);mature('fern',side*2.8,z+.4,.65,i*1.1,0,1,false)}}
  for(const side of [-1,1])for(let i=0;i<3;i++)mature('rock',side*(5.6+i*2.6),-11-i*3,5.3,.8+i,0,2.8,false);
  // Real spring pool beyond the end of the walk, framed by rocks.
  const g=new CircleGeometry(2.1,64);g.rotateX(-Math.PI/2);mesh(g,mat('#589f9e',.25),0,.012,-11,false);
  const stream=mat('#d2eee2',.34);for(let i=0;i<5;i++){const o=box(.22,.04,2.8,stream,-.45+i*.22,1.5,-12.0,false);o.rotation.x=1.2}
  lantern(-1.9,-5.8);lantern(1.9,-5.8);
 }else if(theme==='bridge'){
  // Water on both sides; long deck with actual continuous support and visible rail boundaries.
  water(56,56,-.7);const deck=mat('#b59171'),rail=mat('#795647');
  supports.push(box(4,.14,15.8,deck,0,-.07,-1.65));
  const seam=mat('#987459');for(let i=0;i<34;i++)box(3.94,.006,.035,seam,0,.003,6.0-i*.46,false);
  for(const side of [-1,1]){for(let i=0;i<9;i++){const z=5.7-i*1.8;box(.17,1.05,.17,rail,side*1.92,.525,z);box(.28,.12,.28,rail,side*1.92,1.08,z);if(i%3===0)lantern(side*2.04,z)}
  for(const y of [.44,.90])box(.105,.105,15.4,rail,side*1.92,y,-1.65);
  for(let i=0;i<4;i++)box(.34,1.3,.34,rail,side*1.4,-.72,4-i*3.8)}
  mature('pavilion',0,-11.6,4.8,.2,-.35,1,false);
  for(let i=0;i<5;i++){const z=-4-i*4;const side=i%2?1:-1;mature('rock',side*(7+i*.8),z,4.8,.8+i,-.8,1.15,false)}
  mesh(new SphereGeometry(1.8,24,16),basic('#ffe5a4'),-12,6,-27,false);
 }else{
  // Broad rolling flower meadow: free lateral roaming, real slope support.
  supports.push(terrain(30,32,hill,'#79b05e','#c0cc78'));
  const stem=mat('#4e884c'),petals=[mat('#f9acbe'),mat('#f6d07a'),mat('#d9b5ed'),mat('#fff0c9')];
  const stemGeo=new CylinderGeometry(.018,.022,.26,5),flowerGeo=new SphereGeometry(.095,5,3),headGeo=new SphereGeometry(.038,5,3);
  function scatter(g,m,rows){const o=new InstancedMesh(g,m,rows.length),mx=new Matrix4();for(let i=0;i<rows.length;i++){const [x,y,z,sx,sy,sz]=rows[i];mx.makeScale(sx,sy,sz);mx.setPosition(x,y,z);o.setMatrixAt(i,mx)}o.castShadow=false;o.receiveShadow=true;scene.add(o);geo.add(g);mats.add(m)}
  const stalks=[],heads=[],batches=[[],[],[],[]];let seed=137;const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296;
  for(let i=0;i<620;i++){const x=(rnd()-.5)*24,z=(rnd()-.5)*25;if(Math.abs(x)<1.15&&z>-7&&z<6)continue;const y=hill(x,z),h=.75+rnd()*.7,k=Math.floor(rnd()*4);stalks.push([x,y+.13*h,z,h,h,h]);heads.push([x,y+.30*h,z,h,h,h]);for(let j=0;j<5;j++){const a=j*6.283185/5;batches[k].push([x+.08*h*Math.cos(a),y+.27*h,z+.08*h*Math.sin(a),h,.45*h,h])}}
  scatter(stemGeo,stem,stalks);scatter(headGeo,gold,heads);for(let k=0;k<4;k++)scatter(flowerGeo,petals[k],batches[k]);
  for(let i=0;i<8;i++){const a=i*2.39996,x=Math.cos(a)*11,z=Math.sin(a)*11;mature('rock',x,z,3.4,a,hill(x,z),1.4,false)}
  // Offset overlook, not a central pavilion.
  mature('pavilion',-8.3,-8.5,3.9,.75,hill(-8.3,-8.5),1,false);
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
