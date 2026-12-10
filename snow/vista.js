/* GRAND VISION I — original static 3D scenery, no external images or dependencies. */
'use strict';
window.createSnowVista=function(B,scene){
 const meshes=[],materials=[],peaks=[],TAU=Math.PI*2,C=x=>B.Color3.FromHexString(x);
 let seed=88421;const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
 const profiles={
 day:[['#b8d0db','#dce9ed'],['#8caabd','#e8f3f4'],['#6f92a6','#f5faf8']],
 dusk:[['#bbaac1','#e4c9d1'],['#9d91ae','#f2d7cb'],['#8c8ea9','#f5dfcb']],
 night:[['#354c76','#6d8eb4'],['#385575','#a0b5ce'],['#466982','#c0d1e6']]
 };
 const colors=[];
 function material(name){const m=new B.StandardMaterial(name,scene);m.disableLighting=true;m.backFaceCulling=false;m.specularColor.set(0,0,0);materials.push(m);return m}
 // One indexed mountain shell per sector; per-vertex facet shading and snowline. No transparent mountain layers.
 const mountainMat=material('VISTA_mountain_vertex_palette');mountainMat.emissiveColor.set(1,1,1);mountainMat.diffuseColor.set(1,1,1);
 function mountain(layer,i,theta,r,w,h){
  const n=14,rows=6,pos=[],idx=[],shade=[],snow=[];
  const peak=.22+.55*rnd(),ridge=Array.from({length:n+1},(_,j)=>{const u=j/n;return Math.pow(Math.sin(Math.PI*u),.75)*(.68+.23*Math.sin((u-peak)*7.5)+.18*Math.sin(u*20+i*2.1))});
  for(let z=0;z<=rows;z++)for(let j=0;j<=n;j++){
    const u=j/n,v=z/rows,profile=Math.sin(Math.PI*v),height=h*Math.max(0,ridge[j])*Math.pow(Math.max(0,profile),.72);
    const xx=(u-.5)*w,zz=(v-.5)*(w*.60);
    const y=-.4+height;
    pos.push(xx,y,zz);shade.push(.83+.15*Math.sin(u*13+v*9+i)+.10*Math.cos(u*26-v*11));
    snow.push(Math.max(0,Math.min(1,(height/h-.30+.13*Math.sin(u*18+v*5+i))/.29)));
  }
  for(let z=0;z<rows;z++)for(let j=0;j<n;j++){const a=z*(n+1)+j,b=a+1,c=a+n+1,d=c+1;idx.push(a,c,b,b,c,d)}
  const q=new B.Mesh('VISTA_peak_'+layer+'_'+i,scene),data=new B.VertexData(),normals=[],col=new Float32Array(pos.length/3*4);
  B.VertexData.ComputeNormals(pos,idx,normals);data.positions=pos;data.indices=idx;data.normals=normals;data.colors=col;data.applyToMesh(q,true);q.material=mountainMat;q.isPickable=false;q.checkCollisions=false;q.receiveShadows=false;q.rotation.y=theta;q.position.set(Math.sin(theta)*r,-6,Math.cos(theta)*r);
  meshes.push(q);peaks.push({q,layer,theta,r,w,h,shade,snow,col,baseY:[-2.8,-4.0,-6.0][layer]});colors.push(peaks.at(-1));
 }
 for(const [layer,r,count,w,h] of [[0,34,13,19,8.5],[1,25,11,14,7.1],[2,17,9,11,5.4]])for(let i=0;i<count;i++){const t=(i+(layer*.31))*TAU/count;mountain(layer,i,t,r+(rnd()-.5)*2,w*(.83+rnd()*.32),h*(.72+rnd()*.53))}
 // Warm silhouette in the middle distance: exact assembled eaves, pillars and platform,
 // all parts merged by material, placed outside the original walkable ellipse.
 const pavilionMats=['#a7b7bf','#d1e1e4','#e9c7a3'].map((v,i)=>{const m=material('VISTA_pavilion_'+i);m.emissiveColor=C(v);return m});
 const pparts=[[],[],[]];
 function block(name,x,y,z,w,h,d,k,rot=0){const q=B.MeshBuilder.CreateBox(name,{width:w,height:h,depth:d},scene);q.position.set(x,y,z);q.rotation.y=rot;pparts[k].push(q)}
 block('platform',0,.13,0,2.8,.26,2.1,0);for(const x of [-.94,.94])for(const z of [-.66,.66])block('post',x,.95,z,.12,1.4,.12,0);
 block('beam',0,1.70,0,2.1,.14,1.5,0);
 for(const side of [-1,1]){const p=[],idx=[];for(let a=0;a<=12;a++)for(let b=0;b<=6;b++){const x=-1.45+a*2.9/12,t=b/6;p.push(x,2.36-.66*t+.16*t*t+.13*Math.pow(Math.abs(x)/1.45,4)*t,side*1.04*t)}for(let a=0;a<12;a++)for(let b=0;b<6;b++){const j=a*7+b;idx.push(j,j+7,j+1,j+1,j+7,j+8)}const q=new B.Mesh('curved-eave',scene),v=new B.VertexData(),n=[];B.VertexData.ComputeNormals(p,idx,n);v.positions=p;v.indices=idx;v.normals=n;v.uvs=Array.from({length:p.length/3},(_,j)=>[Math.floor(j/7)/12,(j%7)/6]).flat();v.applyToMesh(q);pparts[1].push(q)}
 block('ridge',0,2.40,0,2.95,.11,.13,1);for(const x of [-.7,.7])block('lamp',x,1.25,.70,.15,.28,.15,2);
 const pavilion=[];for(let i=0;i<3;i++){const q=B.Mesh.MergeMeshes(pparts[i],true,true);q.name='VISTA_far_pavilion_'+i;q.material=pavilionMats[i];q.isPickable=false;q.checkCollisions=false;meshes.push(q);pavilion.push(q)}
 // Two low-poly non-accessible snow rock ledges, near enough to reveal real parallax.
 const rockMat=material('VISTA_rock');rockMat.emissiveColor=C('#a7bfc9');const ledges=[];
 for(const [i,x,z,s] of [[0,-10.9,-6.9,2.5],[1,10.2,4.5,1.9]]){const q=B.MeshBuilder.CreatePolyhedron('VISTA_ledge_'+i,{type:2,size:1},scene);q.scaling.set(s,.8*s,s*.72);q.position.set(x,-3.3,z);q.rotation.y=i*1.1;q.material=rockMat;q.isPickable=false;q.checkCollisions=false;meshes.push(q);ledges.push(q)}
 let mode=true,sky='day',visible=0;const rootY=(base,d,pitch,targetY)=>targetY+(base-d*Math.sin(pitch))/Math.max(.32,Math.cos(pitch));
 function setSky(k){sky=k;for(const p of colors){const [a,b]=profiles[k][p.layer].map(C);for(let j=0;j<p.shade.length;j++){const t=p.snow[j],s=p.shade[j],off=j*4;p.col[off]=Math.min(1,(a.r*(1-t)+b.r*t)*s);p.col[off+1]=Math.min(1,(a.g*(1-t)+b.g*t)*s);p.col[off+2]=Math.min(1,(a.b*(1-t)+b.b*t)*s);p.col[off+3]=1}p.q.updateVerticesData(B.VertexBuffer.ColorKind,p.col,false,false)}pavilionMats[0].emissiveColor=C(k==='night'?'#536f8b':k==='dusk'?'#a29db5':'#a7b7bf');pavilionMats[1].emissiveColor=C(k==='night'?'#879fb8':k==='dusk'?'#dbc2c7':'#d1e1e4');pavilionMats[2].emissiveColor=C(k==='night'?'#ffcf83':'#e9c7a3');rockMat.emissiveColor=C(k==='night'?'#526e89':k==='dusk'?'#a69eb4':'#a7bfc9')}
 setSky('day');
 function update(angle,pitch,pan){
  // Orthographic art staging: azimuths fixed in world, presentation-only altitude compensates pitch.
  // Never enable foreground peaks. Original camera, projection and collision stay unchanged.
  visible=0;for(const p of peaks){const d=-p.r*Math.cos(p.theta-angle);const enabled=mode&&d>p.r*.40&&pitch<1.22;p.q.setEnabled(enabled);if(enabled){p.q.position.y=rootY(p.baseY,d,pitch,.35+pan[1]);visible++}}
  const t=angle+Math.PI-.47,dist=18;for(const q of pavilion){q.setEnabled(mode&&pitch<1.15);q.position.set(Math.sin(t)*dist,rootY(-4.0,dist*Math.cos(.47),pitch,.35+pan[1]),Math.cos(t)*dist);q.rotation.y=angle}
  for(const q of ledges)q.setEnabled(mode);
 }
 let lastView=null;const rawUpdate=update;function sync(angle,pitch,pan){lastView=[angle,pitch,[...pan]];rawUpdate(angle,pitch,pan)}function enable(v){mode=!!v;if(lastView)rawUpdate(...lastView);else for(const q of meshes)q.setEnabled(mode);if(!mode)visible=0}
 function inspect(){return {enabled:mode,sky,visible,meshes:meshes.length,materials:materials.length,triangles:meshes.reduce((n,q)=>n+q.getTotalIndices()/3,0),enabledMeshes:meshes.filter(q=>q.isEnabled()).length,geometry:meshes.map(q=>({name:q.name,triangles:q.getTotalIndices()/3,finite:q.getVerticesData(B.VertexBuffer.PositionKind).every(Number.isFinite),pickable:q.isPickable,collision:q.checkCollisions,position:q.position.asArray()}))}}
 return {update:sync,setSky,enable,inspect};
};
