import {Group,BufferGeometry,BufferAttribute,Float32BufferAttribute,Mesh,InstancedMesh,MeshStandardMaterial,MeshBasicMaterial,Color,Vector3,Matrix4,Box3,PlaneGeometry,CircleGeometry,CylinderGeometry,ConeGeometry,SphereGeometry,IcosahedronGeometry,BoxGeometry,DoubleSide,Raycaster,PointLight,Points,PointsMaterial,TorusGeometry,OctahedronGeometry,AdditiveBlending,DynamicDrawUsage,Quaternion,Euler} from 'three';
import {createRig} from './rig-xiii.js';import {avatarMeta,avatarBytes} from './art-reset-v-avatar-data.js';
const themes={
 peach:{name:'桃雨纷飞',sky:'#d7e7e4',fog:'#d7e7e4',ambient:'#fff0ec',bounce:'#9eae8a',sun:'#ffe8bd',light:2.6},
 wheat:{name:'风吹麦浪',sky:'#b8ddeb',fog:'#d3e5df',ambient:'#fff3d9',bounce:'#b7a26c',sun:'#fff0b6',light:2.8},
 aurora:{name:'极光雪夜',sky:'#101c37',fog:'#1b3047',ambient:'#9cc9e4',bounce:'#667e9c',sun:'#b3d2ff',light:1.7}
};
export function buildNewWorld(scene,geo,mats,models,theme,sun){
 const t=themes[theme];if(!t)throw Error('unknown scene');scene.background=new Color(t.sky);scene.fog.color.set(t.fog);scene.fog.density=theme==='aurora'?.016:.024;const hemi=scene.children.find(o=>o.isHemisphereLight);hemi.color.set(t.ambient);hemi.groundColor.set(t.bounce);sun.color.set(t.sun);sun.intensity=t.light;sun.position.set(-7,12,5);
 const obstacles=[],decor=[],supports=[],bounds=theme==='wheat'?[-1.8,1.8,-8,5.1]:[-1.35,1.35,-8,5.1];
 const mat=(c,rough=.85)=>{const m=new MeshStandardMaterial({color:c,roughness:rough});mats.add(m);return m},basic=c=>{const m=new MeshBasicMaterial({color:c});mats.add(m);return m};
 function mesh(g,m,x,y,z,shadow=true){const o=new Mesh(g,m);o.position.set(x,y,z);o.castShadow=shadow;o.receiveShadow=true;scene.add(o);geo.add(g);mats.add(m);return o}
 function box(w,h,d,m,x,y,z,shadow=true){return mesh(new BoxGeometry(w,h,d),m,x,y,z,shadow)}
 function mark(o){o.updateMatrixWorld(true);const b=new Box3().setFromObject(o);obstacles.push(b);decor.push({min:b.min.toArray(),max:b.max.toArray()});return o}
 function terrain(w,d,fn,c0,c1){const g=new PlaneGeometry(w,d,48,64);g.rotateX(-Math.PI/2);const p=g.attributes.position,colors=[],a=new Color(c0),b=new Color(c1);for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i);p.setY(i,fn(x,z));const c=a.clone().lerp(b,.5+.22*Math.sin(x*1.7+z*.8)+.18*Math.cos(z*2.1-x*.5));colors.push(c.r,c.g,c.b)}g.setAttribute('color',new Float32BufferAttribute(colors,3));g.computeVertexNormals();return mesh(g,new MeshStandardMaterial({vertexColors:true,roughness:.94}),0,0,0,false)}
 function mature(name,x,z,width,yaw,y=0,height=1,blocking=true){const a=models[name]?.[0];if(!a)return;const g=a.g,bb=g.boundingBox,sz=bb.getSize(new Vector3()),ctr=bb.getCenter(new Vector3()),s=width/Math.max(sz.x,sz.z),o=mesh(g,a.mat,0,0,0);o.scale.set(s,s*height,s);o.rotation.y=yaw;const v=new Vector3(ctr.x,bb.min.y,ctr.z).multiply(o.scale).applyAxisAngle(new Vector3(0,1,0),yaw);o.position.set(x-v.x,y-v.y,z-v.z);if(blocking)mark(o);return o}
 function water(w,d,y){const g=new PlaneGeometry(w,d,32,48);g.rotateX(-Math.PI/2);const p=g.attributes.position,colors=[],a=new Color('#467d87'),b=new Color('#91c8bd');for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),v=.5+.3*Math.sin(x*4+z*1.8)+.15*Math.sin(z*7-x*1.2);p.setY(i,.012*Math.sin(x*3+z*2));const c=a.clone().lerp(b,v);colors.push(c.r,c.g,c.b)}g.setAttribute('color',new Float32BufferAttribute(colors,3));g.computeVertexNormals();return mesh(g,new MeshStandardMaterial({vertexColors:true,roughness:.32,metalness:.12}),0,y,0,false)}


 let seed=847221;const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296;
 const updates=[],samples=[],counts={},dynamicInstances=[];let active=false,frames=0,time=0,lastTime=null,lastMs=0,maxMs=0;
 const motion={get active(){return active},setEnabled(v){active=!!v;lastTime=null},suspend(){lastTime=null},advance(t){if(!active)return false;if(lastTime!==null&&t-lastTime<33)return false;const dt=lastTime===null?1/30:Math.min(.20,(t-lastTime)/1000);lastTime=t;time+=dt;const start=performance.now();for(const f of updates)f(time);lastMs=performance.now()-start;maxMs=Math.max(maxMs,lastMs);frames++;return true},stats(){return {active,frames,time,lastMs,maxMs,counts:{...counts},samples:samples.map(f=>f())}}};
 function sphere(r,m,x,y,z,sx=1,sy=1,sz=1,shadow=false){const o=mesh(new SphereGeometry(r,12,8),m,x,y,z,shadow);o.scale.set(sx,sy,sz);return o}
 const wood=mat('#725447'),stone=mat('#b3b9b0'),trail=mat(theme==='aurora'?'#a8c0d0':'#c4baa1');
 function path(w=2.9){for(let i=0;i<14;i++)supports.push(box(w,.04,.94,trail,0,.02,5-i*1.03))}
 function tree(x,z,h,snow=false){const g=new Group();g.position.set(x,0,z);scene.add(g);function part(geom,m,px,py,pz){const o=new Mesh(geom,m);o.position.set(px,py,pz);o.castShadow=true;o.receiveShadow=true;g.add(o);geo.add(geom);mats.add(m);return o}
  part(new CylinderGeometry(.095*h,.13*h,h*.78,8),wood,0,h*.39,0);
  if(snow){const leaf=mat('#3e626d'),cap=mat('#d6e7f0');for(let i=0;i<3;i++){const w=h*(.39-i*.083),yy=h*(.49+i*.18);part(new ConeGeometry(w,h*.43,12),leaf,0,yy,0);part(new ConeGeometry(w*.93,h*.38,12),cap,0,yy+.09*h,0)}}
  else{const colors=[mat('#dc85a1'),mat('#efacc0'),mat('#f4c6cd')];for(let i=0;i<7;i++){const a=i*2.39996,rr=i===6?0:h*.28,px=Math.cos(a)*rr,pz=Math.sin(a)*rr,yy=h*(.75+.10*Math.sin(i*2.3));const o=part(new IcosahedronGeometry(h*.28,1),colors[i%3],px,yy,pz);o.scale.set(1.3,.75,1.1)}}
  mark(g)
 }
 const mx=new Matrix4(),rot=new Quaternion(),axis=new Euler(),pos=new Vector3(),scale=new Vector3();
 function scatter(g,m,rows){const o=new InstancedMesh(g,m,rows.length);dynamicInstances.push(o);o.instanceMatrix.setUsage(DynamicDrawUsage);for(let i=0;i<rows.length;i++){const [x,y,z,sx,sy,sz]=rows[i];mx.makeScale(sx,sy,sz);mx.setPosition(x,y,z);o.setMatrixAt(i,mx)}o.castShadow=false;o.receiveShadow=true;o.frustumCulled=false;scene.add(o);geo.add(g);if(Array.isArray(m))for(const v of m)mats.add(v);else mats.add(m);return o}
 function particleFall(kind,count){const petal=kind==='petals',g=petal?new BufferGeometry():new IcosahedronGeometry(.055,0);
  if(petal){g.setAttribute('position',new Float32BufferAttribute([0,0,.13,-.09,.018,0,0,.045,-.15,.09,.018,0,0,.03,0],3));g.setIndex([0,1,4,1,2,4,2,3,4,3,0,4]);g.computeVertexNormals()}
  const m=new MeshBasicMaterial({color:petal?'#ffd0df':'#e5f5ff',side:DoubleSide,transparent:true,opacity:petal?.96:.84,depthWrite:false}),rows=Array.from({length:count},()=>({x:(rnd()-.5)*17,z:-2+(rnd()-.5)*20,y:rnd()*8,s:.55+rnd()*.9,phase:rnd()*6.28,speed:(petal?.65:.90)+rnd()*.65})),o=scatter(g,m,rows.map(()=>[0,0,0,1,1,1]));o.receiveShadow=false;
  function update(t){for(let i=0;i<rows.length;i++){const a=rows[i],y=.16+((a.y-t*a.speed)%8+8)%8,x=a.x+Math.sin(t*.73+a.phase)*.82+t*.14,z=a.z+Math.cos(t*.91+a.phase)*.48;pos.set(((x+8.5)%17+17)%17-8.5,y,z);axis.set(t*.92+a.phase,t*.54+a.phase,.6*Math.sin(t+a.phase));rot.setFromEuler(axis);scale.setScalar(a.s);mx.compose(pos,rot,scale);o.setMatrixAt(i,mx)}o.instanceMatrix.needsUpdate=true}
  update(0);updates.push(update);counts[kind]=count;samples.push(()=>{const v=[];for(const i of [0,Math.floor(count/2),count-1]){o.getMatrixAt(i,mx);v.push([mx.elements[12],mx.elements[13],mx.elements[14]])}return {kind,positions:v}});return o
 }
 if(theme==='peach'){
  supports.push(terrain(27,30,()=>0,'#84a379','#b7c59c'));path();
  // A pink flowering canopy frames the distant pavilion; keep the actual walk corridor clear.
  for(let i=0;i<6;i++){const z=4.9-i*2.6;tree(-3.95-.22*Math.sin(i),z,2.8+(i%3)*.25);tree(4.05+.23*Math.cos(i),z+.55,3.0+(i%2)*.32)}
  for(const side of [-1,1])for(let i=0;i<3;i++)mature('rock',side*(6.4+i*2),-9-i*3,3.2,i*.8,0,1.3,false);
  mature('pavilion',0,-12.2,3.8,.15,0,1,false);mature('fern',-2.65,-5.2,.65,.4,0,1,false);mature('fern',2.75,2.9,.65,1.2,0,1,false);
  // Shallow spring stream alongside the walkway, visual only outside certified region.
  const g=new PlaneGeometry(2.0,25,8,48);g.rotateX(-Math.PI/2);const p=g.attributes.position;for(let i=0;i<p.count;i++)p.setX(i,p.getX(i)+.40*Math.sin(p.getZ(i)*.36));g.computeVertexNormals();mesh(g,mat('#73b1b1',.28),-6,.012,-2,false);
  particleFall('petals',150);
 }else if(theme==='wheat'){
  supports.push(terrain(34,34,()=>0,'#aa975c','#c6b47a'));
  const soil=mat('#b2a06c');supports.push(box(4.2,.018,25,soil,0,.009,-2,false));
  // Eight phase batches: shared mesh bends continuously, exactly fixed root vertices.
  const stemMat=mat('#b59b48'),earMat=mat('#e7c86a');const groups=8;let total=0;
  for(let k=0;k<groups;k++){
   const rows=[];for(const side of [-1,1])for(let i=0;i<10;i++)for(let j=0;j<25;j++)if((i*3+j)%groups===k){const x=side*(2.6+i*.58+(rnd()-.5)*.23),z=6-j*.68+(rnd()-.5)*.23,h=.78+rnd()*.38;rows.push([x,0,z,h,h,h])}
   const g=new BufferGeometry(),v=[],idx=[];
   for(let i=0;i<2;i++){const a=i*Math.PI/2,c=Math.cos(a),s=Math.sin(a),start=v.length/3;for(const [w,h] of [[.035,0],[.028,.37],[.022,.74]])v.push(-w*c,h,-w*s,w*c,h,w*s);for(let j=0;j<2;j++){const a=start+j*2;idx.push(a,a+1,a+2,a+1,a+3,a+2)}}
   const stemCount=idx.length;const start=v.length/3;for(let i=0;i<=5;i++){const h=.69+i*.058,w=.052*Math.sin((i+.5)/6*Math.PI);for(let j=0;j<4;j++){const a=j*Math.PI/2;v.push(w*Math.cos(a),h,w*Math.sin(a))}}for(let i=0;i<5;i++)for(let j=0;j<4;j++){const a=start+i*4+j,b=start+i*4+(j+1)%4;idx.push(a,b,a+4,b,b+4,a+4)}
   g.setAttribute('position',new Float32BufferAttribute(v,3).setUsage(DynamicDrawUsage));g.setIndex(idx);g.addGroup(0,stemCount,0);g.addGroup(stemCount,idx.length-stemCount,1);g.computeVertexNormals();stemMat.side=earMat.side=DoubleSide;scatter(g,[stemMat,earMat],rows);const base=Float32Array.from(v),p=g.attributes.position;
   const update=t=>{const a=.30*Math.sin(t*1.65+k*.66)+.09*Math.sin(t*3.0-k*.7),b=.09*Math.cos(t*1.2+k*.8);for(let i=0;i<p.count;i++){const y=base[i*3+1],w=y*y;p.setXYZ(i,base[i*3]+a*w,y,base[i*3+2]+b*w)}p.needsUpdate=true;g.computeVertexNormals()};
   update(0);updates.push(update);total+=rows.length;samples.push(()=>{let rootError=0;for(let i=0;i<p.count;i++)if(base[i*3+1]===0)rootError=Math.max(rootError,Math.hypot(p.getX(i)-base[i*3],p.getY(i),p.getZ(i)-base[i*3+2]));return {kind:'wheat',group:k,rootError,tip:[p.getX(p.count-1),p.getY(p.count-1),p.getZ(p.count-1)]}})
  }
  counts.wheat=total;counts.phaseGroups=groups;
  for(const side of [-1,1])for(let i=0;i<4;i++)mature('rock',side*(10+i*3),-13-i*4,6,1+i,0,1.8,false);mature('pavilion',0,-13,3.8,.2,0,1,false);
  const cloud=mat('#f1f1df');for(let i=0;i<5;i++)sphere(2.7,cloud,-14+i*6,8+(i%2),-22-i*2,1.8,.37,1,false)
 }else{
  supports.push(terrain(26,32,()=>0,'#c9deea','#eff6fc'));path();
  for(const [x,z,h] of [[-4.7,3.5,3.1],[4.8,2.5,3.7],[-4.7,-3.3,3.4],[4.9,-5.0,3.7],[-6.5,-9,4.2],[6.8,-9.5,3.7]])tree(x,z,h,true);
  for(let i=0;i<9;i++){const a=i*2.4,r=19+i%3*2,x=Math.cos(a)*r,z=Math.sin(a)*r-6;const o=mesh(new IcosahedronGeometry(1,1),mat('#526c87'),x,-2.0,z,false);o.scale.set(5.8,3.0+(i%3)*.75,5)}
  mature('pavilion',0,-12.5,3.5,.16,0,1,false);const stars=[],colors=[];for(let i=0;i<750;i++){const y=rnd(),a=rnd()*6.283,r=Math.sqrt(1-y*y),R=58;stars.push(R*r*Math.cos(a),R*y,R*r*Math.sin(a));const c=.65+.35*rnd();colors.push(c,c,c)}const sg=new BufferGeometry();sg.setAttribute('position',new Float32BufferAttribute(stars,3));sg.setAttribute('color',new Float32BufferAttribute(colors,3));const sm=new PointsMaterial({size:.13,vertexColors:true,fog:false});scene.add(new Points(sg,sm));geo.add(sg);mats.add(sm);
  // Layered additive 3D curtains; alpha fades at both vertical edges and ends.
  for(let k=0;k<3;k++){const g=new BufferGeometry(),N=72,R=6,v=[],color=[],ix=[];for(let i=0;i<=N;i++){const u=i/N;for(let j=0;j<=R;j++){const q=j/R;v.push(-24+48*u,3+q*10,-24-k*5);const c=new Color().setRGB(.035+.55*q,.78-.42*q,.30+.65*q);color.push(c.r,c.g,c.b,Math.pow(Math.sin(q*Math.PI),.7)*Math.pow(Math.sin(u*Math.PI),.5)*(.62-k*.12)*(.75+.25*Math.sin(u*84+k)));if(i<N&&j<R){const a=i*(R+1)+j;ix.push(a,a+R+1,a+1,a+1,a+R+1,a+R+2)}}}
   const p=new Float32BufferAttribute(v,3).setUsage(DynamicDrawUsage);g.setAttribute('position',p);g.setAttribute('color',new Float32BufferAttribute(color,4));g.setIndex(ix);const m=new MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.92,toneMapped:false,blending:AdditiveBlending,depthWrite:false,side:DoubleSide,fog:false});const o=mesh(g,m,0,0,0,false);o.receiveShadow=false;o.frustumCulled=false;
   const update=t=>{for(let i=0;i<=N;i++){const u=i/N,x=-24+48*u,phase=u*11+k*1.1;for(let j=0;j<=R;j++){const q=j/R,a=i*(R+1)+j;p.setXYZ(a,x,1.9+k*.65+q*(5.1+1.2*Math.sin(phase*.63+t*.38))+.7*Math.sin(phase+t*.46),-23-k*4+2.3*Math.sin(phase+t*.64)+q*.7*Math.cos(phase*1.4+t*.7))}}p.needsUpdate=true};update(0);updates.push(update);samples.push(()=>{const i=Math.floor(N*.46)*(R+1)+3;return {kind:'aurora',ribbon:k,position:[p.getX(i),p.getY(i),p.getZ(i)]}})
  }counts.auroraRibbons=3;particleFall('snow',210)
 }
 const avatar=new Group();scene.add(avatar);const rig=createRig(avatar),raw=Uint8Array.from(atob(avatarBytes),c=>c.charCodeAt(0)).buffer;
 for(const a of avatarMeta.rows){const g=new BufferGeometry();g.setAttribute('position',new BufferAttribute(new Float32Array(raw,a.p.offset,a.p.count).slice(),3));g.setAttribute('normal',new BufferAttribute(new Float32Array(raw,a.n.offset,a.n.count).slice(),3));g.setIndex(new BufferAttribute(new Uint32Array(raw,a.i.offset,a.i.count).slice(),1));const m=new MeshStandardMaterial({color:new Color(...a.material.baseColorFactor.slice(0,3)),roughness:a.material.roughnessFactor,metalness:a.material.metallicFactor,side:DoubleSide});rig.add(a.name,g,m);geo.add(g);mats.add(m)}
 const bindError=rig.bindProof();let x=0,z=2.6,y=.035,moves=0,rejected=0,maxJump=0,clock=0;const audit=[],ray=new Raycaster(),down=new Vector3(0,-1,0);
 function floor(x,z){ray.set(new Vector3(x,3,z),down);ray.far=5;return ray.intersectObjects(supports,false)[0]?.point.y??NaN}
 scene.updateMatrixWorld(true);y=floor(x,z);avatar.position.set(x,y+.045,z);avatar.updateMatrixWorld(true);
 function roam(dx,dz,dt){const n=Math.hypot(dx,dz);if(n<.01||!Number.isFinite(n+dt))return 0;const h=Math.min(dt,.05),nx=Math.max(bounds[0],Math.min(bounds[1],x+dx/n*1.8*h*Math.min(1,n))),nz=Math.max(bounds[2],Math.min(bounds[3],z+dz/n*1.8*h*Math.min(1,n))),d=Math.hypot(nx-x,nz-z);if(d<1e-8)return 0;
 const ny=floor(nx,nz),jump=Math.abs(ny-y);if(!Number.isFinite(ny)||jump>.15||obstacles.some(b=>nx+.43>b.min.x&&nx-.43<b.max.x&&nz+.43>b.min.z&&nz-.43<b.max.z)){rejected++;return 0}
 x=nx;z=nz;y=ny;maxJump=Math.max(maxJump,jump);avatar.rotation.y=Math.atan2(dx,dz);avatar.position.set(x,y+.045,z);avatar.updateMatrixWorld(true);clock+=h;rig.pose(h,d,clock,true,floor);moves++;if(audit.length<2000)audit.push({x,z,y});return d}
 return {name:t.name,decor,bindError,bounds,traversal:{motion,roam,tick:()=>false,start(){},stop(){},freeState:()=>({x,z,y,moves,rejected,maxJump,supportError:0,audit,bounds,wide:false,fast:false}),stats:()=>({bindError,rig:rig.inspect()}),dispose(){for(const o of dynamicInstances)o.dispose();rig.dispose()}}}
}
