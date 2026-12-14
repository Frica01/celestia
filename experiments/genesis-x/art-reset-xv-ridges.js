import {BufferGeometry,Float32BufferAttribute,Mesh,MeshBasicMaterial,Color,DoubleSide} from 'three';
// Static visual horizon only; do not extend terrain, player bounds, or collision.
export function addRidges(scene,geo,mats){
 const vertices=[],colors=[],indices=[],n=48;
 const layers=[{z:-11.2,depth:7.5,width:34,height:3.6,phase:.7,base:'#809388',crest:'#617d72'},{z:-19.2,depth:10,width:52,height:6.0,phase:2.4,base:'#a8bcb5',crest:'#8fa8a4'}];
 for(const l of layers){
  const start=vertices.length/3,base=new Color(l.base),crest=new Color(l.crest);
  for(let i=0;i<=n;i++){
   const u=i/n,x=(u-.5)*l.width,a=u*Math.PI*2;
   const h=l.height*(.47+.24*Math.sin(a*2+l.phase)+.14*Math.cos(a*4-l.phase)+.10*Math.sin(a*7+.9));
   const z=l.z-l.depth*(.40+.08*Math.sin(a*3+l.phase));
   for(const [zz,y,c] of [[l.z-.35*Math.cos(a*3),-.18,base],[z,Math.max(.6,h),crest],[l.z-l.depth,-.18,base]]){
    vertices.push(x,y,zz);colors.push(c.r,c.g,c.b);
   }
   if(i<n)for(let j=0;j<2;j++){const k=start+i*3+j;indices.push(k,k+1,k+3,k+1,k+4,k+3)}
  }
 }
 const g=new BufferGeometry();g.setAttribute('position',new Float32BufferAttribute(vertices,3));g.setAttribute('color',new Float32BufferAttribute(colors,3));g.setIndex(indices);g.computeBoundingBox();
 if(g.boundingBox.max.z>=-10.8)throw Error('horizon crossed backdrop clearance');
 const m=new MeshBasicMaterial({vertexColors:true,side:DoubleSide,fog:true});const mesh=new Mesh(g,m);mesh.name='visual-horizon-only';mesh.castShadow=false;mesh.receiveShadow=false;scene.add(mesh);geo.add(g);mats.add(m);
 scene.userData.ridges={triangles:indices.length/3,layerCount:2,maxZ:g.boundingBox.max.z,visualOnly:true};
}
