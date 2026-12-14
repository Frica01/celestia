import pathlib,json,hashlib,base64,struct,io
import numpy as np
from PIL import Image
out=pathlib.Path('art-reset-iii-output');out.mkdir(exist_ok=True)
sha=lambda b:hashlib.sha256(b).hexdigest()
assets={};proof={}
def load(name,root,ids):
 root=pathlib.Path(root);prov=json.loads((root/'provenance.json').read_text())
 if name=='pavilion':
  b=(root/'original.glb').read_bytes();assert sha(b)==prov['sha256']=='09f5b7bc78752404d43af010b47906280a4d9104ccca8ca9c73069b29e92ab15'
  n=struct.unpack_from('<I',b,12)[0];g=json.loads(b[20:20+n]);raw=b[28+n:]
 else:
  for k,v in prov['files'].items():assert sha((root/'source'/k).read_bytes())==v['sha256']
  g=json.loads((root/'source/source.gltf').read_text());raw=(root/'source'/g['buffers'][0]['uri']).read_bytes()
 def view(i):
  v=g['bufferViews'][i];return raw[v.get('byteOffset',0):v.get('byteOffset',0)+v['byteLength']]
 def arr(i):
  a=g['accessors'][i];d={'VEC3':3,'VEC2':2,'SCALAR':1}[a['type']]
  assert not a.get('sparse') and not g['bufferViews'][a['bufferView']].get('byteStride')
  return np.frombuffer(view(a['bufferView']),dtype={5126:'<f4',5123:'<u2',5125:'<u4'}[a['componentType']],count=a['count']*d,offset=a.get('byteOffset',0)).reshape(-1,d)
 def encode(q):
  d=np.diff(q,axis=0,prepend=np.zeros_like(q[:1])).astype(q.dtype).T.copy()
  assert np.array_equal(np.cumsum(d.T,axis=0).astype(q.dtype),q)
  return base64.b64encode(d.tobytes()).decode()
 meshes=[];errs=[0,0,0]
 for i in ids:
  pr=g['meshes'][i]['primitives'][0];assert len(g['meshes'][i]['primitives'])==1 and pr.get('mode',4)==4
  attrs=[]
  for k,kind in enumerate(['POSITION','NORMAL','TEXCOORD_0']):
   x=arr(pr['attributes'][kind]).astype('f8');assert np.isfinite(x).all()
   if kind=='NORMAL':
    x/=np.linalg.norm(x,axis=1,keepdims=True);oct=x/np.abs(x).sum(1,keepdims=True);uv=oct[:,:2];uv=np.where(oct[:,2:]<0,(1-np.abs(uv[:,::-1]))*np.where(uv>=0,1,-1),uv);q=np.rint(uv*32767).astype('<i2');uv=q.astype('f8')/32767;z=1-np.abs(uv).sum(1,keepdims=True);xy=np.where(z<0,(1-np.abs(uv[:,::-1]))*np.where(uv>=0,1,-1),uv);rec=np.concatenate([xy,z],axis=1);rec/=np.linalg.norm(rec,axis=1,keepdims=True);errs[k]=max(errs[k],float(np.degrees(np.arccos(np.clip(np.sum(x*rec,axis=1),-1,1))).max()));attrs.append({'kind':'oct','count':len(q),'d':2,'data':encode(q)})
   else:
    lo=x.min(0);span=np.maximum(x.max(0)-lo,1e-20);q=np.rint((x-lo)/span*65535).astype('<u2');rec=q.astype('f8')/65535*span+lo;errs[k]=max(errs[k],float(np.max(np.abs(x-rec))));attrs.append({'kind':'linear','count':len(q),'d':q.shape[1],'lo':lo.tolist(),'span':span.tolist(),'data':encode(q)})
  idx=arr(pr['indices']);assert idx.max()<65536 and len(idx)%3==0;q=idx.astype('<u2');assert np.array_equal(idx,q);meshes.append({'attrs':attrs,'idx':{'count':len(q),'d':1,'data':encode(q)},'tri':len(q)//3,'sourceMesh':i,'indicesSHA':sha(q.tobytes())})
 assert errs[0]<.0001 and errs[1]<.02 and errs[2]<.00002,errs
 mat=g['materials'][0];maps={};mp={}
 for k,ti in [('color',mat['pbrMetallicRoughness']['baseColorTexture']['index']),('normal',mat['normalTexture']['index']),('orm',mat['pbrMetallicRoughness']['metallicRoughnessTexture']['index'])]:
  im=g['images'][g['textures'][ti]['source']];b=view(im['bufferView']) if 'bufferView'in im else (root/'source'/im['uri']).read_bytes()
  img=Image.open(io.BytesIO(b));orig=img.size;img=img.convert('RGB');img.thumbnail((512,512),Image.Resampling.LANCZOS)
  if k=='normal':
   a=np.asarray(img,dtype='f4')/127.5-1;a/=np.maximum(1e-8,np.linalg.norm(a,axis=2,keepdims=True));img=Image.fromarray(np.rint((a+1)*127.5).clip(0,255).astype('uint8'))
  o=io.BytesIO();img.save(o,'JPEG',quality=85 if k=='color' else 80,subsampling=0,optimize=True);d=o.getvalue();maps[k]='data:image/jpeg;base64,'+base64.b64encode(d).decode();mp[k]={'sourceSHA':sha(b),'derivedSHA':sha(d),'sourceSize':orig,'size':img.size,'bytes':len(d)}
 assets[name]={'meshes':meshes,'maps':maps,'doubleSided':mat.get('doubleSided',False)}
 proof[name]={'source':prov,'triangles':sum(m['tri'] for m in meshes),'positionError':errs[0],'normalDegrees':errs[1],'uvError':errs[2],'indicesExact':True,'maps':mp}
load('rock','verified-rock',[2]);load('fern','verified-fern',[0,2]);load('pavilion','verified-pavilion',[0])
(out/'provenance.json').write_text(json.dumps(proof,indent=2))
pathlib.Path('experiments/genesis-x/art-reset-iii-data.js').write_text('export const assets='+json.dumps(assets,separators=(',',':'))+';\n')
