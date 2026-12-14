import {Box3,BufferAttribute,BufferGeometry,Color,DoubleSide,FrontSide,Group,Mesh,MeshStandardMaterial,Raycaster,Vector3} from 'three';
export async function addOak(scene,geo,mats,tex,data){
 if(!data)throw Error('verified oak source unavailable');
 function attr(a){const raw=Uint8Array.from(atob(a.data),x=>x.charCodeAt(0));const C={5121:Uint8Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array}[a.type];const arr=new C(raw.buffer);if(arr.length!==a.count*a.dims)throw Error('accessor mismatch');return new BufferAttribute(arr,a.dims)}
 const materials=data.materials.map(v=>new MeshStandardMaterial({color:new Color(...v.color.slice(0,3)),metalness:v.metalness,roughness:v.roughness,emissive:new Color(...v.emissive),side:v.doubleSided?DoubleSide:FrontSide}));const fallback=new MeshStandardMaterial();mats.add(fallback);materials.forEach(m=>mats.add(m));
 const names={POSITION:'position',NORMAL:'normal',TEXCOORD_0:'uv',COLOR_0:'color',TANGENT:'tangent'};
 const meshes=data.meshes.map(rows=>rows.map(p=>{const g=new BufferGeometry();for(const [k,a] of Object.entries(p.attrs))g.setAttribute(names[k],attr(a));if(p.index)g.setIndex(attr(p.index));g.computeBoundingBox();g.computeBoundingSphere();geo.add(g);const m=p.material<0?fallback:materials[p.material];if(g.hasAttribute('color'))m.vertexColors=true;return [g,m]}));
 function node(i){const n=data.nodes[i],g=new Group();if(n.matrix){g.matrix.fromArray(n.matrix);g.matrix.decompose(g.position,g.quaternion,g.scale)}else{if(n.translation)g.position.fromArray(n.translation);if(n.rotation)g.quaternion.fromArray(n.rotation);if(n.scale)g.scale.fromArray(n.scale)}if(n.mesh!==undefined)for(const [geometry,material] of meshes[n.mesh]){const o=new Mesh(geometry,material);o.castShadow=o.receiveShadow=true;g.add(o)}for(const j of n.children||[])g.add(node(j));return g}
 const master=new Group();for(const i of data.roots)master.add(node(i));master.updateMatrixWorld(true);
 const bb=new Box3().setFromObject(master),sz=bb.getSize(new Vector3()),center=bb.getCenter(new Vector3());
 if(!Number.isFinite(sz.y)||sz.y<=0)throw Error('tree bounds');
 const ground=scene.children.find(o=>o.isMesh&&o.geometry.type==='PlaneGeometry'),ray=new Raycaster();ground.updateMatrixWorld(true);
 const locations=[];
 for(const [x,z,h,yaw] of [[-6.7,-5.3,3.5,.6],[6.4,-5.9,3.1,-.7]]){
  ray.set(new Vector3(x,3,z),new Vector3(0,-1,0));const hit=ray.intersectObject(ground)[0];if(!hit)throw Error('tree ground contact');
  const o=master.clone(true),s=h/sz.y;o.scale.setScalar(s);o.rotation.y=yaw;const pivot=new Vector3(center.x,bb.min.y,center.z).multiplyScalar(s).applyAxisAngle(new Vector3(0,1,0),yaw);o.position.set(x-pivot.x,hit.point.y-pivot.y,z-pivot.z);scene.add(o);o.updateMatrixWorld(true);const world=new Box3().setFromObject(o);locations.push({x,z,ground:hit.point.y,minY:world.min.y,contactError:Math.abs(world.min.y-hit.point.y)});
 }
 scene.userData.tree={source:'Kenney Nature Kit CC0',sourceSha256:data.sourceSha256,triangles:data.triangles,instances:2,bounds:sz.toArray(),locations};
}
