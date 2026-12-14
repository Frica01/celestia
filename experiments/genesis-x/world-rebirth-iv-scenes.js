import {Group,BufferGeometry,BufferAttribute,Float32BufferAttribute,Mesh,InstancedMesh,MeshStandardMaterial,MeshBasicMaterial,Color,Vector3,Matrix4,Box3,PlaneGeometry,CircleGeometry,CylinderGeometry,ConeGeometry,SphereGeometry,IcosahedronGeometry,BoxGeometry,DoubleSide,Raycaster,PointLight,Points,PointsMaterial,TorusGeometry,OctahedronGeometry,AdditiveBlending} from 'three';
import {createRig} from './rig-xiii.js';import {avatarMeta,avatarBytes} from './art-reset-v-avatar-data.js';
const themes={
 galaxy:{name:'星河漫步',sky:'#0a102b',fog:'#111931',ambient:'#c7d4ff',bounce:'#536080',sun:'#c4d7ff',light:2.1},
 dragon:{name:'海底龙宫',sky:'#123e58',fog:'#174c64',ambient:'#8bdfeb',bounce:'#367b83',sun:'#b6faff',light:2.7},
 skycity:{name:'天空之城',sky:'#b5d9eb',fog:'#c3dbea',ambient:'#f3f7ff',bounce:'#8da4ae',sun:'#fff0c8',light:2.8}
};
export function buildNewWorld(scene,geo,mats,models,theme,sun){
 const t=themes[theme];if(!t)throw Error('unknown scene');scene.background=new Color(t.sky);scene.fog.color.set(t.fog);scene.fog.density=theme==='galaxy'?.004:theme==='dragon'?.035:.017;const hemi=scene.children.find(o=>o.isHemisphereLight);hemi.color.set(t.ambient);hemi.groundColor.set(t.bounce);sun.color.set(t.sun);sun.intensity=t.light;sun.position.set(-7,12,5);
 const obstacles=[],decor=[],supports=[],bounds=theme==='galaxy'?[-3.2,3.2,-5.0,4.2]:[-1.35,1.35,-8,5.1];
 const mat=(c,rough=.85)=>{const m=new MeshStandardMaterial({color:c,roughness:rough});mats.add(m);return m},basic=c=>{const m=new MeshBasicMaterial({color:c});mats.add(m);return m};
 function mesh(g,m,x,y,z,shadow=true){const o=new Mesh(g,m);o.position.set(x,y,z);o.castShadow=shadow;o.receiveShadow=true;scene.add(o);geo.add(g);mats.add(m);return o}
 function box(w,h,d,m,x,y,z,shadow=true){return mesh(new BoxGeometry(w,h,d),m,x,y,z,shadow)}
 function mark(o){o.updateMatrixWorld(true);const b=new Box3().setFromObject(o);obstacles.push(b);decor.push({min:b.min.toArray(),max:b.max.toArray()});return o}
 function terrain(w,d,fn,c0,c1){const g=new PlaneGeometry(w,d,48,64);g.rotateX(-Math.PI/2);const p=g.attributes.position,colors=[],a=new Color(c0),b=new Color(c1);for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i);p.setY(i,fn(x,z));const c=a.clone().lerp(b,.5+.22*Math.sin(x*1.7+z*.8)+.18*Math.cos(z*2.1-x*.5));colors.push(c.r,c.g,c.b)}g.setAttribute('color',new Float32BufferAttribute(colors,3));g.computeVertexNormals();return mesh(g,new MeshStandardMaterial({vertexColors:true,roughness:.94}),0,0,0,false)}
 function mature(name,x,z,width,yaw,y=0,height=1,blocking=true){const a=models[name]?.[0];if(!a)return;const g=a.g,bb=g.boundingBox,sz=bb.getSize(new Vector3()),ctr=bb.getCenter(new Vector3()),s=width/Math.max(sz.x,sz.z),o=mesh(g,a.mat,0,0,0);o.scale.set(s,s*height,s);o.rotation.y=yaw;const v=new Vector3(ctr.x,bb.min.y,ctr.z).multiply(o.scale).applyAxisAngle(new Vector3(0,1,0),yaw);o.position.set(x-v.x,y-v.y,z-v.z);if(blocking)mark(o);return o}
 function water(w,d,y){const g=new PlaneGeometry(w,d,32,48);g.rotateX(-Math.PI/2);const p=g.attributes.position,colors=[],a=new Color('#467d87'),b=new Color('#91c8bd');for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),v=.5+.3*Math.sin(x*4+z*1.8)+.15*Math.sin(z*7-x*1.2);p.setY(i,.012*Math.sin(x*3+z*2));const c=a.clone().lerp(b,v);colors.push(c.r,c.g,c.b)}g.setAttribute('color',new Float32BufferAttribute(colors,3));g.computeVertexNormals();return mesh(g,new MeshStandardMaterial({vertexColors:true,roughness:.32,metalness:.12}),0,y,0,false)}


 let seed=92841;const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296;
 function sphere(r,m,x,y,z,sx=1,sy=1,sz=1){const o=mesh(new SphereGeometry(r,24,16),m,x,y,z,false);o.scale.set(sx,sy,sz);return o}
 function ring(r,t,m,x,y,z,tilt=0){const o=mesh(new TorusGeometry(r,t,8,64),m,x,y,z,false);o.rotation.x=tilt;return o}
 function points(rows,size,opacity=1){const p=[],c=[];for(const [x,y,z,r,g,b] of rows){p.push(x,y,z);c.push(r,g,b)}const g=new BufferGeometry();g.setAttribute('position',new Float32BufferAttribute(p,3));g.setAttribute('color',new Float32BufferAttribute(c,3));const m=new PointsMaterial({size,vertexColors:true,transparent:opacity<1,opacity,depthWrite:opacity===1,fog:false,sizeAttenuation:true});const o=new Points(g,m);scene.add(o);geo.add(g);mats.add(m);return o}
 const gold=mat('#bfa56b',.38),silver=mat('#a2b5c7',.42),jade=mat('#468f92',.3),white=mat('#e8dec8'),dark=mat('#37465d'),glow=basic(theme==='galaxy'?'#9cceff':'#ffdfa4');
 function column(x,z,h,r=.3,y=0,material=gold){mesh(new CylinderGeometry(r*.92,r,h,12),material,x,y+h/2,z);for(const dy of [.12,h-.12])mesh(new CylinderGeometry(r*1.4,r*1.4,.24,12),material,x,y+dy,z)}
 function roof(w,d,h,x,z,y,m){const g=new BufferGeometry(),v=[],ind=[],n=20;for(let i=0;i<=n;i++){const u=i/n*2-1,yy=y+h*(1-Math.pow(Math.abs(u),.62))+.22*Math.pow(Math.abs(u),5);v.push(x+u*w/2,yy,z-d/2,x+u*w/2,yy,z+d/2);if(i<n){const k=2*i;ind.push(k,k+1,k+2,k+1,k+3,k+2)}}g.setAttribute('position',new Float32BufferAttribute(v,3));g.setIndex(ind);g.computeVertexNormals();return mesh(g,m,0,0,0)}
 function palace(x,z,s,y=0){const base=box(9*s,.65*s,6.8*s,white,x,y+.325*s,z);for(const dx of [-3.8,-1.9,1.9,3.8])for(const dz of [-2.6,2.6])column(x+dx*s,z+dz*s,4.4*s,.28*s,y+.65*s,gold);
  box(8.7*s,.30*s,6.5*s,gold,x,y+5*s,z);roof(10.5*s,8*s,1.65*s,x,z,y+5.2*s,jade);roof(6.8*s,5.3*s,1.25*s,x,z,y+7.2*s,jade);box(5.7*s,1.2*s,4.2*s,white,x,y+6.7*s,z);ring(.65*s,.06*s,glow,x,y+9*s,z,0);return base}
 function crystal(x,y,z,s,m){const o=mesh(new OctahedronGeometry(s),m,x,y,z,false);o.scale.y=2;return o}
 if(theme==='galaxy'){
  const diskGeo=new CircleGeometry(7,80);diskGeo.rotateX(-Math.PI/2);supports.push(mesh(diskGeo,dark,0,0,0,false));
  mesh(new CylinderGeometry(7,5.8,.8,80),silver,0,-.425,0);
  for(const r of [2.2,4.4,6.6])ring(r,.025,glow,0,.018,0,Math.PI/2);
  for(let i=0;i<16;i++){const a=i*Math.PI/8,x=6.5*Math.cos(a),z=6.5*Math.sin(a);column(x,z,.7,.10,0,silver);sphere(.10,glow,x,.8,z)}
  const stars=[];for(let i=0;i<1300;i++){const y=rnd()*2-1,a=rnd()*Math.PI*2,R=60+12*rnd(),c=.5+.5*rnd(),r=Math.sqrt(1-y*y);stars.push([R*r*Math.cos(a),R*y,R*r*Math.sin(a),c*.8,c*.88,c])}points(stars,.15);
  const spiral=[];for(let i=0;i<2200;i++){const a=rnd()*Math.PI*4,r=1.2+a*1.35+rnd()*2.5,arm=i%3*Math.PI*2/3,ang=a+arm,dx=r*Math.cos(ang),dy=r*Math.sin(ang),dz=(rnd()-.5)*1.7;const c=Math.max(.28,1-r/32);spiral.push([dx-7,dy*.65+8,dz-32, .42+c*.5,.32+c*.45,.8+c*.2])}points(spiral,.31,.85);
  const nebula=[];for(let i=0;i<550;i++){const a=rnd()*6.283,r=Math.sqrt(rnd())*7;nebula.push([Math.cos(a)*r-7,Math.sin(a)*r*.65+8,-33+(rnd()-.5)*4,.56,.35,.90])}points(nebula,.62,.25);
  const planet=mat('#a28fbd',.78);sphere(7.2,planet,17,9,-29);for(const r of [9.4,10.4,11.5]){const o=ring(r,.14,mat('#ccbcab',.78),17,9,-29,1.02);o.rotation.z=.31}sphere(1.45,mat('#98b7c9'),-15,3,-17);
  for(const side of [-1,1]){const x=side*4.7,z=-3.8;column(x,z,2.2,.22,0,silver);crystal(x,2.8,z,.42,glow)}
 }else if(theme==='dragon'){
  supports.push(terrain(30,32,()=>0,'#3d7c86','#87b1ab'));
  const path=mat('#aac9bf');for(let i=0;i<14;i++)supports.push(box(3.35,.045,.93,path,0,.0225,5-i*1.02));
  palace(0,-16,1.65,0);
  const turquoise=basic('#8cfcdf'),corals=[mat('#e785a2'),mat('#bf8fd0'),mat('#f2ae82')];
  for(let i=0;i<12;i++){const side=i%2?1:-1,z=5-(i>>1)*2.7,x=side*(3.7+.6*rnd());mature('rock',x,z,2.1,i*.8,0,1,false);mature('fern',x+side*.6,z+.8,1.0,i,0,1.4,false);for(let j=0;j<3;j++){const cx=x+side*.25+j*.36,cz=z+.65,hh=.55+rnd()*.8;const o=mesh(new CylinderGeometry(.035,.08,hh,7),corals[i%3],cx,hh/2,cz,false);o.rotation.z=(j-1)*.22;for(const d of [-1,1]){const branch=mesh(new CylinderGeometry(.025,.055,hh*.55,6),corals[i%3],cx+d*.18,hh*.65,cz,false);branch.rotation.z=-d*.65}}crystal(x,1.3,z,.22,turquoise)}
  for(const side of [-1,1]){column(side*2.7,-8.9,3.7,.24,0,gold);crystal(side*2.7,4.2,-8.9,.35,turquoise)}
  const beam=new MeshBasicMaterial({color:'#82e4ea',transparent:true,opacity:.055,depthWrite:false,side:DoubleSide});for(let i=0;i<5;i++){const o=mesh(new ConeGeometry(2.0,19,20,1,true),beam,-10+i*5,8,-8,false);o.rotation.z=.22}
  const bubbles=[];for(let i=0;i<170;i++){const x=(rnd()-.5)*23,y=.5+rnd()*13,z=-18+rnd()*24;bubbles.push([x,y,z,.55,.88,.95])}points(bubbles,.13,.65);
  const fishMat=mat('#eac67e',.42);for(let i=0;i<18;i++){const a=i*.63,x=7*Math.cos(a),z=-8+7*Math.sin(a),y=2.5+1.2*Math.sin(i*1.7);const f=sphere(.22,fishMat,x,y,z,1.7,.64,.65);f.rotation.y=-a;const tail=mesh(new ConeGeometry(.14,.30,4),fishMat,x-.32*Math.cos(a),y,z+.32*Math.sin(a),false);tail.rotation.z=Math.PI/2;tail.rotation.y=-a}
 }else{
  supports.push(box(3.8,.27,17.0,white,0,-.135,-1.65));
  for(const side of [-1,1]){for(let i=0;i<10;i++){const z=5.9-i*1.7;column(side*1.83,z,.85,.10,0,gold);sphere(.11,glow,side*1.83,.98,z)}for(const y of [.45,.75])box(.09,.10,15.6,gold,side*1.83,y,-1.65)}
  for(let i=0;i<12;i++)box(3.55,.012,.045,silver,0,.006,5.5-i*1.18,false);
  function island(x,z,y,r){const g=new CylinderGeometry(r,r*.28,r*1.4,14);const o=mesh(g,mat('#8499a0'),x,y-r*.70,z,false);mesh(new CylinderGeometry(r*.99,r*.98,.22,32),mat('#93af83'),x,y-.11,z,false);return o}
  island(0,-17,0,8.0);palace(0,-17,1.1,0);
  for(const [x,z,y,r] of [[-12,-9,1.3,4.0],[13,-13,2.7,4.5],[-20,-26,6.4,4.6],[21,-28,5,5],[-12,-38,8,4.5]]){island(x,z,y,r);mature('pavilion',x,z,r*1.32,.35,y,1,false);mature('rock',x+r*.60,z,r*.4,.7,y,1,false)}
  const cloud=mat('#e7edf0');for(let i=0;i<32;i++){const a=i*2.39996,r=8+rnd()*22,x=Math.cos(a)*r,z=Math.sin(a)*r-6,y=-3.4-rnd()*3;sphere(2.8,cloud,x,y,z,1.8,.42,1.25)}
  sphere(2.1,basic('#fff3c4'),-24,15,-38);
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
