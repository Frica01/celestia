import pathlib,zipfile,hashlib,json,base64,struct
src=pathlib.Path('xii-nature/kenney_nature-kit.zip')
out=pathlib.Path('art-reset-xii-fix-output');out.mkdir(exist_ok=True)
target=pathlib.Path('experiments/genesis-x/art-reset-xii-oak-data.js')
try:
    digest=hashlib.sha256(src.read_bytes()).hexdigest()
    assert digest=='fa7974a0d342bfe63c38664ba9f8ec1a4aab8ea25f099bdc56870e33588c4d9d'
    with zipfile.ZipFile(src) as z:
        assert z.testzip() is None
        license_path=next(n for n in z.namelist() if pathlib.PurePosixPath(n).name.lower().startswith('license') and not n.endswith('/'))
        license=z.read(license_path).decode('utf-8','replace')
        assert 'CC0' in license or 'Creative Commons Zero' in license
        name=next(n for n in z.namelist() if pathlib.PurePosixPath(n).name.lower()=='tree_oak.glb')
        raw=z.read(name)
    magic,ver,total=struct.unpack_from('<4sII',raw);assert magic==b'glTF' and ver==2 and total==len(raw)
    n,typ=struct.unpack_from('<I4s',raw,12);assert typ==b'JSON'
    model=json.loads(raw[20:20+n]);bn,bt=struct.unpack_from('<I4s',raw,20+n);assert bt==b'BIN\x00'
    blob=raw[28+n:28+n+bn]
    assert len(model['buffers'])==1 and not model['buffers'][0].get('uri')
    assert not model.get('skins') and not model.get('animations') and not model.get('extensionsRequired')
    assert not model.get('textures') and not model.get('images'),'unexpected textured GLB; do not drop channels'
    def accessor(i):
        a=model['accessors'][i];v=model['bufferViews'][a['bufferView']]
        assert not a.get('sparse') and not a.get('normalized') and v.get('buffer',0)==0
        code={5121:'B',5123:'H',5125:'I',5126:'f'}[a['componentType']]
        dims={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}[a['type']]
        stride=v.get('byteStride',struct.calcsize('<'+code*dims));off=v.get('byteOffset',0)+a.get('byteOffset',0)
        values=[]
        for j in range(a['count']):values.extend(struct.unpack_from('<'+code*dims,blob,off+j*stride))
        return {'count':a['count'],'dims':dims,'type':a['componentType'],'data':base64.b64encode(struct.pack('<'+code*len(values),*values)).decode()}
    mats=[]
    for m in model.get('materials',[]):
        assert not m.get('extensions') and not m.get('normalTexture') and not m.get('occlusionTexture') and not m.get('emissiveTexture')
        assert m.get('alphaMode','OPAQUE')=='OPAQUE'
        p=m.get('pbrMetallicRoughness',{});assert not p.get('baseColorTexture') and not p.get('metallicRoughnessTexture')
        mats.append({'color':p.get('baseColorFactor',[1,1,1,1]),'metalness':p.get('metallicFactor',1),'roughness':p.get('roughnessFactor',1),'emissive':m.get('emissiveFactor',[0,0,0]),'doubleSided':m.get('doubleSided',False)})
    meshes=[];triangles=0
    for mesh in model['meshes']:
        rows=[]
        for p in mesh['primitives']:
            assert p.get('mode',4)==4 and not p.get('targets') and not p.get('extensions')
            assert 'POSITION' in p['attributes'] and 'NORMAL' in p['attributes'] and set(p['attributes'])<= {'POSITION','NORMAL','TEXCOORD_0','COLOR_0','TANGENT'}
            attrs={k:accessor(i) for k,i in p['attributes'].items()}
            idx=accessor(p['indices']) if 'indices'in p else None
            triangles+=(idx['count'] if idx else attrs['POSITION']['count'])//3
            rows.append({'attrs':attrs,'index':idx,'material':p.get('material',-1)})
        meshes.append(rows)
    nodes=[]
    for node in model['nodes']:
        assert not node.get('skin') and not node.get('extensions')
        nodes.append({k:v for k,v in node.items() if k in ('mesh','children','matrix','translation','rotation','scale')})
    assert 0<triangles<=10000
    data={'meshes':meshes,'materials':mats,'nodes':nodes,'roots':model['scenes'][model.get('scene',0)]['nodes'],'triangles':triangles,'sourceSha256':hashlib.sha256(raw).hexdigest()}
    target.write_text('export const oakData='+json.dumps(data,separators=(',',':'))+';\n')
    (out/'tree_oak.glb').write_bytes(raw);(out/'tree-license.txt').write_text(license)
    (out/'tree-source.json').write_text(json.dumps({'status':'source-only','creator':'Kenney','license':'CC0','source':'https://kenney.nl/assets/nature-kit','mirror':'https://github.com/WaviestSun/atelier-packs/releases/download/packs-2/kenney_nature-kit.zip','archive_sha256':digest,'entry':name,'sha256':data['sourceSha256'],'bytes':len(raw),'triangles':triangles,'texture_channels':'none in original; material factors preserved'},indent=2))
except Exception as e:
    target.write_text('export const oakData=null;\n')
    (out/'tree-source.json').write_text(json.dumps({'status':'unavailable','error':str(e)},indent=2))
    print('Oak intake:',e)
