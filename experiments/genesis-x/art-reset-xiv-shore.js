import {BufferGeometry,Float32BufferAttribute,Mesh,MeshStandardMaterial,Color,DoubleSide} from 'three';
// Original decorative shore, not a replacement for the pond or walking support.
// Inner ellipse overlaps existing water by 2 cm; all land-side geometry stays x<=-.45.
export function addShore(scene,geo,mats){
 const n=96,vertices=[],colors=[],indices=[],c0=new Color('#667d60'),c1=new Color('#899368'),c2=new Color('#7c8060');
 for(let i=0;i<=n;i++){
  const a=i/n*Math.PI*2,co=Math.cos(a),si=Math.sin(a),f=.5+.25*Math.sin(a*7+.7)+.2*Math.cos(a*11);
  const rings=[[2.43,1.58,.023,c0],[2.49+.015*f,1.72+.04*f,.035,c2],[2.55,1.83+.04*f,.006,c1]];
  for(const [rx,rz,y,base] of rings){const x=-3+rx*co,z=1.8+rz*si;vertices.push(x,y,z);const c=base.clone().multiplyScalar(.89+.17*f);colors.push(c.r,c.g,c.b)}
  if(i<n)for(let j=0;j<2;j++){const k=i*3+j;indices.push(k,k+3,k+1,k+1,k+3,k+4)}
 }
 const g=new BufferGeometry();g.setAttribute('position',new Float32BufferAttribute(vertices,3));g.setAttribute('color',new Float32BufferAttribute(colors,3));g.setIndex(indices);g.computeVertexNormals();g.computeBoundingBox();
 if(g.boundingBox.max.x>-.449999)throw Error('shore touches certified front court clearance');
 const m=new MeshStandardMaterial({vertexColors:true,roughness:.93,side:DoubleSide});const o=new Mesh(g,m);o.receiveShadow=true;scene.add(o);geo.add(g);mats.add(m);
 scene.userData.shore={triangles:indices.length/3,maxX:g.boundingBox.max.x,minY:g.boundingBox.min.y,maxY:g.boundingBox.max.y};
}
