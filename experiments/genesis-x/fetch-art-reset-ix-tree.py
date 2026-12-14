import json, pathlib, urllib.request, urllib.parse, hashlib
root=pathlib.Path('art-reset-iii-output/tree-source');root.mkdir(parents=True,exist_ok=True)
def fetch(url,limit):
 assert urllib.parse.urlparse(url).scheme=='https'
 with urllib.request.urlopen(urllib.request.Request(url,headers={'User-Agent':'CELESTIA-asset-study/1.0 (Powered by Poly Haven)'}),timeout=45) as r:
  b=r.read(limit+1)
 assert len(b)<=limit
 return b
api='https://api.polyhaven.com/files/island_tree_03'
raw=fetch(api,2000000);(root/'api.json').write_bytes(raw)
j=json.loads(raw);entry=j['gltf']['1k']['gltf']
files={}
def save(name,item):
 p=pathlib.PurePosixPath(name)
 assert not p.is_absolute() and '..' not in p.parts
 assert urllib.parse.urlparse(item['url']).hostname in ['dl.polyhaven.org','cdn.polyhaven.com']
 b=fetch(item['url'],150000000)
 if item.get('size'):assert len(b)==item['size']
 if item.get('md5'):assert hashlib.md5(b).hexdigest()==item['md5']
 dest=root/name;dest.parent.mkdir(parents=True,exist_ok=True);dest.write_bytes(b)
 files[name]={'sha256':hashlib.sha256(b).hexdigest(),'bytes':len(b),'url':item['url']}
save('source.gltf',entry)
for name,item in entry.get('include',{}).items():save(name,item)
g=json.loads((root/'source.gltf').read_text())
for row in g.get('buffers',[])+g.get('images',[]):
 if 'uri' in row:
  p=pathlib.PurePosixPath(row['uri']);assert not p.is_absolute() and '..' not in p.parts and (root/p).is_file()
proof={'asset':'island_tree_03','license':'CC0-1.0','source':'https://polyhaven.com/a/island_tree_03','credit':'Powered by Poly Haven','files':files,'meshes':len(g['meshes']),'materials':g['materials'],'accessors':g['accessors']}
(root/'provenance.json').write_text(json.dumps(proof,indent=2))
