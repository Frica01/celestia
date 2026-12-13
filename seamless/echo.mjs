// Original return echo, extracted from world-gates.js. Only lifecycle ownership is changed.
export function mountEcho(realm,from){
 const scene=realm.scene,stage=realm.scope,received={from},reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
 let echoMeshes=[],echoMats=[],echoObserver=null,echoStart=0,noticeTimer=null,echoMeta={kind:null,active:false,created:0,disposed:0,materialsDisposed:0,triangles:0,elapsed:0,reduced:reduce,samples:[]};
 const notice=document.createElement('div');notice.id='worldGateNotice';notice.hidden=true;notice.setAttribute('role','status');stage.append(notice);
 function showNotice(message){notice.textContent=message;notice.hidden=false;clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>notice.hidden=true,2600)}
function beginEcho(){
 if(!['peach','snow'].includes(received.from)||scene.isDisposed||!realm.active)return;
 const B=window.BABYLON,flower=received.from==='peach',type=flower?'petal':'snow',duration=reduce?4000:12000;
 let positions=[],indices=[];
 if(flower){
  positions=[0,0,.035, -.40,-.25,0, -.51,.15,.012, -.31,.49,0,0,.61,-.025,.31,.49,0,.51,.15,.012,.40,-.25,0,0,-.62,-.025];
  for(let i=1;i<=8;i++)indices.push(0,i,i===8?1:i+1);
 }else{
  for(let i=0;i<6;i++){const a=i*Math.PI/3,c=Math.cos(a),s=Math.sin(a),p=positions.length/3;
   positions.push(0,0,0, c*.48-s*.095,s*.48+c*.095,0,c*.78,s*.78,0,c*.48+s*.095,s*.48-c*.095,0);
   indices.push(p,p+1,p+2,p,p+2,p+3);
  }
 }
 const normals=[];B.VertexData.ComputeNormals(positions,indices,normals);
 const mesh=new B.Mesh('UNION_ECHO_'+type+'_0',scene),data=new B.VertexData();data.positions=positions;data.indices=indices;data.normals=normals;data.applyToMesh(mesh);
 const palette=flower?['#F4AFCB','#FAD9E3']:['#D8F1FF','#F4FBFF'];
 echoMats=palette.map((hex,i)=>{const m=new B.StandardMaterial('UNION_ECHO_'+type+'_mat_'+i,scene);m.diffuseColor=B.Color3.FromHexString(hex);m.emissiveColor=m.diffuseColor.scale(.72);m.disableLighting=true;m.backFaceCulling=false;m.specularColor.set(0,0,0);m.alpha=0;return m});
 echoMeshes=Array.from({length:12},(_,i)=>{const m=i===0?mesh:mesh.clone('UNION_ECHO_'+type+'_'+i);m.material=echoMats[i%2];m.isPickable=false;m.checkCollisions=false;m.receiveShadows=false;m.alwaysSelectAsActiveMesh=false;const size=(flower?.13:.16)+.012*(i%4);m.scaling.setAll(size);return m});
 echoMeta={kind:type,active:true,created:echoMeshes.length,disposed:0,materialsDisposed:0,triangles:echoMeshes.reduce((n,m)=>n+m.getTotalIndices()/3,0),elapsed:0,reduced:reduce,duration:duration/1000,samples:[],geometry:{positions:[...positions],indices:[...indices],normals:[...normals]},baseline:{meshes:scene.meshes.length-echoMeshes.length,materials:scene.materials.length-echoMats.length}};
 echoStart=performance.now();showNotice(flower?'桃源的花瓣，随你回来了。':'雪隐境的雪花，随你回来了。');
 echoObserver=scene.onBeforeRenderObservable.add(updateEcho);updateEcho();
}
function updateEcho(){
 if(scene.isDisposed||!realm.active||!echoMeta.active)return;
 const t=(performance.now()-echoStart)/1000,limit=echoMeta.duration;echoMeta.elapsed=Math.min(t,limit);
 if(t>=limit){finishEcho();return}
 const motion=reduce?0:t;
 const alpha=Math.min(1,t/.65,(limit-t)/1.7)*.94;for(const m of echoMats)m.alpha=Math.max(0,alpha);
 for(const [i,m] of echoMeshes.entries()){
  const a=i*2.399963229728653,r=.62+.18*(i%5),phase=i*.73;
  const fall=reduce?0:motion*.068;
  m.position.set(Math.cos(a)*r+.20*Math.sin(phase+motion*.72),.38+((i*7)%12)*.107+.12*Math.sin(phase+motion*.58)-fall*.35,2.45+Math.sin(a)*r+.12*Math.cos(phase+motion*.55));
  m.rotation.set(.48+.46*Math.sin(phase+motion*.64),a+motion*.48,.3+.48*Math.cos(phase+motion*.56));
 }
 echoMeta.samples=echoMeshes.map(m=>({position:m.position.asArray(),rotation:m.rotation.asArray(),scale:m.scaling.asArray(),triangles:m.getTotalIndices()/3,pickable:m.isPickable,collision:m.checkCollisions}));echoMeta.alpha=alpha;
}
function finishEcho(){
 if(!echoMeta.active)return;echoMeta.active=false;
 if(!scene.isDisposed){if(echoObserver)scene.onBeforeRenderObservable.remove(echoObserver);for(const m of echoMeshes){m.dispose(false,false);if(m.isDisposed())echoMeta.disposed++}for(const m of echoMats){m.dispose();echoMeta.materialsDisposed++}echoMeta.final={meshes:scene.meshes.length,materials:scene.materials.length};}
 echoObserver=null;echoMeshes=[];echoMats=[];echoMeta.alpha=0;echoMeta.samples=[];
}



 beginEcho();
 function dispose(){finishEcho();clearTimeout(noticeTimer);notice.remove()}
 return {dispose,inspect:()=>JSON.parse(JSON.stringify(echoMeta))};
}
