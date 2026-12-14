import {Group,BufferGeometry,BufferAttribute,Float32BufferAttribute,Mesh,MeshStandardMaterial,MeshBasicMaterial,Color,Vector3,Box3,CircleGeometry,CylinderGeometry,ConeGeometry,SphereGeometry,IcosahedronGeometry,TorusGeometry,BoxGeometry,DoubleSide,Raycaster} from 'three';
import {createRig} from './rig-xiii.js';import {avatarMeta,avatarBytes} from './art-reset-v-avatar-data.js';
const themes={
 snow:{name:'松间听雪',sky:'#ccdce8',fog:'#ccdce8',ground:'#e3edf0',ambient:'#eaf5ff',bounce:'#7e9ba9',sun:'#fff0d9',light:2.4},
 cloud:{name:'云海仙踪',sky:'#f1d1b1',fog:'#eac6ad',ground:'#8ea46c',ambient:'#fff1dc',bounce:'#746b78',sun:'#ffe0a0',light:2.8},
 moon:{name:'月下荷语',sky:'#17283e',fog:'#24384d',ground:'#536d66',ambient:'#a6c7ed',bounce:'#304459',sun:'#a9ceff',light:1.8}
};
export function buildNewWorld(scene,geo,mats,models,theme,sun){
 const t=themes[theme];if(!t)throw Error('unknown scene');scene.background=new Color(t.sky);scene.fog.color.set(t.fog);scene.fog.density=theme==='moon'?.032:.022;scene.children.find(o=>o.isHemisphereLight).color.set(t.ambient);scene.children.find(o=>o.isHemisphereLight).groundColor.set(t.bounce);sun.color.set(t.sun);sun.intensity=t.light;sun.position.set(-7,12,5);
 const obstacles=[],decor=[],mat=(c,rough=.88)=>{const m=new MeshStandardMaterial({color:c,roughness:rough});mats.add(m);return m},basic=c=>{const m=new MeshBasicMaterial({color:c});mats.add(m);return m};
 function mesh(g,m,x,y,z,shadow=true){const o=new Mesh(g,m);o.position.set(x,y,z);o.castShadow=shadow;o.receiveShadow=shadow;scene.add(o);geo.add(g);mats.add(m);return o}
 function disk(r,m,x,y,z){const g=new CircleGeometry(r,64);g.rotateX(-Math.PI/2);return mesh(g,m,x,y,z,false)}
 function box(w,h,d,m,x,y,z){return mesh(new BoxGeometry(w,h,d),m,x,y,z)}
 function gem(x,y,z,w,h,d,m){const o=mesh(new IcosahedronGeometry(1,1),m,x,y,z);o.scale.set(w,h,d);return o}
 function mark(o){o.updateMatrixWorld(true);const b=new Box3().setFromObject(o);obstacles.push(b);decor.push({min:b.min.toArray(),max:b.max.toArray()});return o}
 const ground=disk(6.8,mat(t.ground),0,0,0);ground.receiveShadow=true;
 const edge=mat(theme==='snow'?'#869cae':theme==='cloud'?'#9b7761':'#374e58');const body=mesh(new CylinderGeometry(6.8,4.3,2.2,48),edge,0,-1.12,0);body.receiveShadow=true;
 // All playable positions are inside real flat support, no traversal of visual-only scenery.
 const pathMat=mat(theme==='snow'?'#a9bdc7':theme==='cloud'?'#d0bc91':'#82978c');
 for(let i=0;i<9;i++){const o=box(1.8,.035,.69,pathMat,0,.0175,3.6-i*.8);o.rotation.y=Math.sin(i*1.8)*.035;obstacles.length; }
 const supports=[ground,...scene.children.filter(o=>o.isMesh&&o.material===pathMat)];
 const bark=mat('#655849'),pine=mat(theme==='snow'?'#3c665e':'#5d7954'),snow=mat('#eff6f7');
 function tree(x,z,h,rot=0){const g=new Group();g.position.set(x,0,z);scene.add(g);function part(geom,m,y){const o=new Mesh(geom,m);o.position.y=y;o.castShadow=o.receiveShadow=true;g.add(o);geo.add(geom);mats.add(m)}part(new CylinderGeometry(.10*h,.14*h,h*.65,8),bark,h*.325);for(let i=0;i<3;i++){const w=h*(.39-i*.085),y=h*(.52+i*.18);part(new ConeGeometry(w,h*.43,11),pine,y);if(theme==='snow')part(new ConeGeometry(w*.92,h*.38,11),snow,y+.09*h)}g.rotation.y=rot;mark(g)}
 function mature(name,x,z,width,yaw){const a=models[name]?.[0];if(!a)return;const g=a.g,bb=g.boundingBox,sz=bb.getSize(new Vector3()),ctr=bb.getCenter(new Vector3()),s=width/Math.max(sz.x,sz.z),o=mesh(g,a.mat,0,0,0);o.scale.setScalar(s);o.rotation.y=yaw;const v=new Vector3(ctr.x,bb.min.y,ctr.z).multiplyScalar(s).applyAxisAngle(new Vector3(0,1,0),yaw);o.position.set(x-v.x,-v.y,z-v.z);mark(o)}
 function lantern(x,z){const m=mat(theme==='moon'?'#354851':'#766047'),glow=basic('#ffcf80');box(.22,1.1,.22,m,x,.55,z);box(.46,.12,.46,m,x,1.13,z);box(.34,.36,.34,glow,x,1.36,z);const roof=mesh(new ConeGeometry(.43,.25,4),m,x,1.67,z);roof.rotation.y=Math.PI/4;mark(roof)}
 if(theme==='snow'){
  for(const [x,z,h] of [[-4,2,3.2],[4.1,1.1,3.6],[-3.8,-2.7,4.0],[3.9,-3.1,3.4],[-1.9,-5.2,3.1],[2.0,-5.4,3.6]])tree(x,z,h);
  const m=mat('#95aab9');for(let i=0;i<12;i++){const a=i*Math.PI/6;gem(Math.cos(a)*17,-1,Math.sin(a)*17,5,5+2*Math.sin(i*2),5,m)}
  mature('rock',-4.4,.1,1.6,.7);mature('pavilion',0,-5.4,2.6,.2);lantern(-1.6,-4.5);lantern(1.6,-4.5);
 }else if(theme==='cloud'){
  const cliff=mat('#aa8a7b'),top=mat('#9dad78'),cloud=mat('#f8e3d5');
  for(let i=0;i<7;i++){const a=i*2.4,r=12+i*1.5,x=Math.cos(a)*r,z=Math.sin(a)*r;gem(x,-2.5,z,2.8,4,2.6,cliff);disk(2.4,top,x,-.65,z);for(let j=0;j<3;j++)gem(x+j*1.8-1.8,-3.5,z+2,3,1.1,2,cloud)}
  for(const [x,z,h] of [[-4,1.2,3],[4,-1,3.1],[-3.6,-3.3,3.6],[3.7,-3.1,2.8]])tree(x,z,h);
  mature('pavilion',0,-5.1,3.1,.3);mature('rock',4.4,2.2,1.6,2);mature('fern',-4.4,2.7,.9,1);lantern(-1.6,-4.1);lantern(1.6,-4.1);
  const sunDisk=mesh(new SphereGeometry(1.9,24,16),basic('#ffe5a4'),-10,7,-22,false);
 }else{
  const water=mat('#284e66',.28);water.metalness=.22;disk(22,water,0,-.23,0);
  const leaf=mat('#487d68'),petal=mat('#ed9bb4'),heart=basic('#ffe9a5');
  for(let i=0;i<16;i++){const a=i*2.39996,rad=7.7+(i%4)*.66,x=Math.cos(a)*rad,z=Math.sin(a)*rad;disk(.51,leaf,x,-.19,z);if(i%2===0){for(let k=0;k<5;k++){const b=k*Math.PI*2/5,o=gem(x+Math.cos(b)*.15,-.04,z+Math.sin(b)*.15,.13,.21,.13,petal)}gem(x,.08,z,.10,.10,.10,heart)}}
  for(const [x,z,h] of [[-4.1,-1.7,3.3],[4.1,-2.4,3.6],[-3.8,3.1,2.6]])tree(x,z,h);
  mature('pavilion',0,-5.1,3.1,.3);mature('rock',-4.4,.5,1.5,1);mature('fern',4.6,2.2,.9,2);lantern(-1.7,-4.0);lantern(1.7,-4.0);lantern(-3.4,1.5);lantern(3.4,1.5);
  mesh(new SphereGeometry(1.65,32,16),basic('#e6f1ff'),-8,8,-23,false);
  const stars=basic('#d2e7ff');for(let i=0;i<22;i++){const a=i*2.39996;gem(Math.cos(a)*23,5+(i%7)*1.7,Math.sin(a)*23,.045,.045,.045,stars)}
 }
 const avatar=new Group();scene.add(avatar);const rig=createRig(avatar),raw=Uint8Array.from(atob(avatarBytes),c=>c.charCodeAt(0)).buffer;
 for(const a of avatarMeta.rows){const g=new BufferGeometry();g.setAttribute('position',new BufferAttribute(new Float32Array(raw,a.p.offset,a.p.count).slice(),3));g.setAttribute('normal',new BufferAttribute(new Float32Array(raw,a.n.offset,a.n.count).slice(),3));g.setIndex(new BufferAttribute(new Uint32Array(raw,a.i.offset,a.i.count).slice(),1));const m=new MeshStandardMaterial({color:new Color(...a.material.baseColorFactor.slice(0,3)),roughness:a.material.roughnessFactor,metalness:a.material.metallicFactor,side:DoubleSide});rig.add(a.name,g,m);geo.add(g);mats.add(m)}
 const bindError=rig.bindProof();let x=0,z=2.6,y=.035,moves=0,rejected=0,maxJump=0,clock=0;const audit=[],ray=new Raycaster(),down=new Vector3(0,-1,0);
 function floor(x,z){ray.set(new Vector3(x,.8,z),down);ray.far=1;return ray.intersectObjects(supports,false)[0]?.point.y??0}
 scene.updateMatrixWorld(true);y=floor(x,z);avatar.position.set(x,y+.045,z);avatar.updateMatrixWorld(true);
 function roam(dx,dz,dt){const n=Math.hypot(dx,dz);if(n<.01||!Number.isFinite(n+dt))return 0;const h=Math.min(dt,.05),nx=Math.max(-2.55,Math.min(2.55,x+dx/n*1.8*h*Math.min(1,n))),nz=Math.max(-3.35,Math.min(4.15,z+dz/n*1.8*h*Math.min(1,n))),d=Math.hypot(nx-x,nz-z);if(d<1e-8)return 0;
 const ny=floor(nx,nz),jump=Math.abs(ny-y);if(jump>.15||obstacles.some(b=>nx+.43>b.min.x&&nx-.43<b.max.x&&nz+.43>b.min.z&&nz-.43<b.max.z)){rejected++;return 0}
 x=nx;z=nz;y=ny;maxJump=Math.max(maxJump,jump);avatar.rotation.y=Math.atan2(dx,dz);avatar.position.set(x,y+.045,z);avatar.updateMatrixWorld(true);clock+=h;rig.pose(h,d,clock,true,floor);moves++;if(audit.length<2000)audit.push({x,z,y});return d}
 return {name:t.name,decor,bindError,traversal:{roam,tick:()=>false,start(){},stop(){},freeState:()=>({x,z,y,moves,rejected,maxJump,supportError:0,audit,wide:false,fast:false}),stats:()=>({bindError,rig:rig.inspect()}),dispose(){rig.dispose()}}}
}
