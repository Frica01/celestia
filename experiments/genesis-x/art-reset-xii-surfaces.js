// Independent, static art candidates. No new simulation or render loop.
export async function surfaceArt(T,scene,geo,mats,tex,q,oakGLB,GLTFLoader){
 const mode=q.get('art')||'none';
 const ground=scene.children.find(o=>o.isMesh&&o.geometry.type==='PlaneGeometry');
 const pond=scene.children.find(o=>o.isMesh&&o.geometry.type==='CircleGeometry');
 if(!ground||!pond)throw Error('garden geometry anchors missing');
 function texture(data,n,srgb=false){
   const t=new T.DataTexture(data,n,n,T.RGBAFormat);t.colorSpace=srgb?T.SRGBColorSpace:T.NoColorSpace;
   t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;tex.add(t);return t;
 }
 if(mode==='grass'||mode==='all'){
   // Preserve existing ground vertices and colors; a deterministic, low-frequency color detail layer.
   const n=128,a=new Uint8Array(n*n*4);let seed=1827;
   for(let y=0;y<n;y++)for(let x=0;x<n;x++){
     seed=(Math.imul(seed,1664525)+1013904223)>>>0;
     const u=x/n*2*Math.PI,v=y/n*2*Math.PI;
     const grain=(seed>>>24)/255,patch=.5+.22*Math.sin(3*u+2*Math.sin(v))+.15*Math.cos(4*v-u);
     const k=Math.max(0,Math.min(255,Math.round(211+22*patch+13*grain)));
     a.set([k,Math.min(255,k+6),Math.max(0,k-8),255],(y*n+x)*4);
   }
   const t=texture(a,n,true);t.repeat.set(12,11);ground.material.map=t;ground.material.needsUpdate=true;
 }
 if(mode==='water'||mode==='all'){
   // Static ripple slopes; no fake reflection claim, no time uniform.
   const n=128,a=new Uint8Array(n*n*4),col=new Uint8Array(n*n*4);
   for(let y=0;y<n;y++)for(let x=0;x<n;x++){
     const u=x/n*2*Math.PI,v=y/n*2*Math.PI;
     const p=4*u+7*v+Math.sin(3*v)*.6, z=8*u-3*v;
     const dx=.14*Math.cos(p)+.065*Math.cos(z),dy=.24*Math.cos(p)-.035*Math.cos(z),l=Math.hypot(dx,dy,1);
     a.set([Math.round(127.5+127.5*dx/l),Math.round(127.5+127.5*dy/l),Math.round(127.5+127.5/l),255],(y*n+x)*4);
     const edge=Math.min(1,Math.hypot((x+.5)/n-.5,(y+.5)/n-.5)*2);
     const k=Math.round(188+38*edge+8*Math.sin(p));col.set([k,Math.min(255,k+12),Math.min(255,k+16),255],(y*n+x)*4);
   }
   const normal=texture(a,n),color=texture(col,n,true);normal.repeat.set(2,1);
   Object.assign(pond.material,{normalMap:normal,map:color,roughness:.30,metalness:.08});
   pond.material.normalScale.set(.55,.55);pond.material.color.set('#47877f');pond.material.needsUpdate=true;
 }
 if(mode==='tree'||mode==='all'){
   if(!oakGLB)throw Error('CC0 tree missing');
   const raw=Uint8Array.from(atob(oakGLB),x=>x.charCodeAt(0));
   const gltf=await new GLTFLoader().parseAsync(raw.buffer,'');
   const master=gltf.scene;master.updateMatrixWorld(true);
   const bounds=new T.Box3().setFromObject(master),size=bounds.getSize(new T.Vector3()),center=bounds.getCenter(new T.Vector3());
   if(!(size.y>0&&size.y<100))throw Error('bad tree bounds');
   let triangles=0;
   master.traverse(o=>{if(o.isMesh){geo.add(o.geometry);triangles+=(o.geometry.index?.count||o.geometry.attributes.position.count)/3;for(const m of [o.material].flat()){mats.add(m);for(const k of ['map','normalMap','roughnessMap','metalnessMap','aoMap'])if(m[k])tex.add(m[k]);}o.castShadow=true;o.receiveShadow=true}});
   if(!(triangles>0&&triangles<=10000))throw Error('tree triangle cap');
   const ray=new T.Raycaster();
   ground.updateMatrixWorld(true);
   for(const [x,z,h,yaw] of [[-6.7,-5.3,3.5,.6],[6.4,-5.9,3.1,-.7]]){
     ray.set(new T.Vector3(x,3,z),new T.Vector3(0,-1,0));const hit=ray.intersectObject(ground)[0];if(!hit)throw Error('tree ground contact');
     const o=master.clone(true),s=h/size.y;o.scale.setScalar(s);o.rotation.y=yaw;
     const offset=new T.Vector3(center.x,bounds.min.y,center.z).multiplyScalar(s).applyAxisAngle(new T.Vector3(0,1,0),yaw);
     o.position.set(x-offset.x,hit.point.y-offset.y,z-offset.z);scene.add(o);
   }
   scene.userData.tree={source:'Kenney Nature Kit CC0 oak',triangles,instances:2,bounds:size.toArray()};
 }
 scene.userData.artMode=mode;
}
