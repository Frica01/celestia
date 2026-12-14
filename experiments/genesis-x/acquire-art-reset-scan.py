import urllib.request,urllib.parse,json,pathlib,hashlib,base64
out=pathlib.Path('art-reset-i-scan-output');out.mkdir(exist_ok=True)
asset='rock_moss_set_01'
def sha(b):return hashlib.sha256(b).hexdigest()
def fetch(url,limit):
 u=urllib.parse.urlparse(url);assert u.scheme=='https' and (u.hostname=='api.polyhaven.com' or u.hostname=='dl.polyhaven.org' or u.hostname=='cdn.polyhaven.com'),url
 req=urllib.request.Request(url,headers={'User-Agent':'CELESTIA-ART-RESET/1.0 (CC0 model evaluation)'})
 with urllib.request.urlopen(req,timeout=90) as f:
  final=urllib.parse.urlparse(f.geturl());assert final.scheme=='https' and final.hostname in ['api.polyhaven.com','dl.polyhaven.org','cdn.polyhaven.com'],f.geturl()
  b=f.read(limit+1)
 assert len(b)<=limit,url
 return b
api=fetch('https://api.polyhaven.com/files/'+asset,2000000)
(out/'upstream-files.json').write_bytes(api)
data=json.loads(api)
def walk(x,path=()):
 if isinstance(x,dict):
  if 'url' in x and isinstance(x['url'],str) and x['url'].endswith('.gltf') and any(str(k).lower()=='1k' for k in path):yield path,x
  for k,v in x.items():yield from walk(v,path+(k,))
candidates=list(walk(data))
assert len(candidates)==1,[(x,y.get('url')) for x,y in candidates]
path,main=candidates[0];include=main.get('include',{});assert isinstance(include,dict) and include
proof={'asset':asset,'license':'CC0-1.0','source':'https://polyhaven.com/a/'+asset,'license_url':'https://polyhaven.com/license','api_sha256':sha(api),'files':{}}
total=0
def get(n,e):
 global total
 size=e.get('size');assert isinstance(size,int) and 0<size<=40000000
 b=fetch(e['url'],size);assert len(b)==size
 assert 'md5' in e and hashlib.md5(b).hexdigest()==e['md5']
 total+=len(b);assert total<=60000000
 q=pathlib.PurePosixPath(n);assert not q.is_absolute() and '..' not in q.parts
 f=out/'source'/q;f.parent.mkdir(parents=True,exist_ok=True);f.write_bytes(b)
 proof['files'][n]={'url':e['url'],'sha256':sha(b),'bytes':len(b),'md5':e['md5']}
 return b
raw=get('source.gltf',main);g=json.loads(raw);assert g['asset']['version']=='2.0'
assert not g.get('skins') and not g.get('animations')
for row in g.get('buffers',[])+g.get('images',[]):
 if 'uri' not in row:continue
 n=row['uri'];assert not n.startswith('data:') and n in include,(n,list(include))
 b=get(n,include[n]);mime='application/octet-stream' if n.endswith('.bin') else 'image/png' if n.lower().endswith('.png') else 'image/jpeg' if n.lower().endswith(('.jpg','.jpeg')) else None;assert mime
 row['uri']='data:'+mime+';base64,'+base64.b64encode(b).decode()
proof['sourceBytes']=total;proof['meshes']=len(g.get('meshes',[]));proof['materials']=len(g.get('materials',[]));proof['images']=len(g.get('images',[]));proof['nodes']=len(g.get('nodes',[]));proof['triangleAccessors']=sum(g['accessors'][q['indices']]['count']//3 for mesh in g['meshes'] for q in mesh['primitives'] if q.get('mode',4)==4 and 'indices'in q)
(out/'provenance.json').write_text(json.dumps(proof,indent=2))
pathlib.Path('experiments/genesis-x/art-reset-scan-data.js').write_text('export const source='+json.dumps(json.dumps(g,separators=(',',':')))+';\n')
print(proof)
