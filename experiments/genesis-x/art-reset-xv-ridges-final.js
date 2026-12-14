import {BufferGeometry,Float32BufferAttribute,Mesh,MeshBasicMaterial,Color,DoubleSide} from 'three';
// Closed horizon ring, with buried lower edges; no playable terrain or collision changes.
export function addRidges(scene,geo,mats){
 const vertices=[],colors=[],indices=[],n=48;
 const layers=[{inner:17,crest:20,outer:24,height:4.4,phase:.7,base:'#82988d',peak:'#658275'},{inner:26,crest:32,outer:38,height:7.6,phase:2.4,base:'#a8bcb5',peak:'#8fa8a4'}];
 for(const l of layers){
  const start=vertices.length/3,base=new Color(l.base),peak=new Color(l.peak);
  for(let i=0;i<n;i++){
   const a=i/n*Math.PI*2,co=Math.cos(a),si=Math.sin(a);
   const h=l.height*(.53+.24*Math.sin(a*3+l.phase)+.13*Math.cos(a*5-l.phase)+.08*Math.sin(a*9+.9));
   const r=l.crest+1.5*Math.sin(a*4+l.phase);
   for(const [rr,y,c] of [[l.inner,-7,base],[r,Math.max(.8,h),peak],[l.outer,-7,base]]){
    vertices.push(rr*co,y,rr*si);colors.push(c.r,c.g,c.b);
   }
   const k=start+i*3,next=start+((i+1)%n)*3;
   for(let j=0;j<2;j++)indices.push(k+j,k+j+1,next+j,k+j+1,next+j+1,next+j);
  }
 }
 const g=new BufferGeometry();g.setAttribute('position',new Float32BufferAttribute(vertices,3));g.setAttribute('color',new Float32BufferAttribute(colors,3));g.setIndex(indices);g.computeBoundingBox();
 let minRadius=Infinity;for(let i=0;i<vertices.length;i+=3)minRadius=Math.min(minRadius,Math.hypot(vertices[i],vertices[i+2]));
 if(minRadius<16.9)throw Error('horizon crossed original terrain clearance');
 const m=new MeshBasicMaterial({vertexColors:true,side:DoubleSide,fog:true});const mesh=new Mesh(g,m);mesh.name='visual-horizon-ring-only';mesh.castShadow=false;mesh.receiveShadow=false;scene.add(mesh);geo.add(g);mats.add(m);
 scene.userData.ridges={triangles:indices.length/3,layerCount:2,minRadius,minY:g.boundingBox.min.y,closed:true,visualOnly:true};
}
