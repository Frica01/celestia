import pathlib,zipfile,hashlib,json,base64,struct,sys
src=pathlib.Path('xii-nature/kenney_nature-kit.zip')
out=pathlib.Path('art-reset-xii-output');out.mkdir(exist_ok=True)
data=pathlib.Path('experiments/genesis-x/art-reset-xii-tree-data.js')
try:
    with zipfile.ZipFile(src) as z:
        names=z.namelist()
        licenses=[n for n in names if pathlib.PurePosixPath(n).name.lower().startswith('license') and not n.endswith('/')]
        assert licenses,'upstream license absent'
        license=z.read(licenses[0]).decode('utf-8','replace')
        assert 'CC0' in license or 'Creative Commons Zero' in license,license
        matches=[n for n in names if pathlib.PurePosixPath(n).name.lower()=='tree_oak.glb']
        assert matches,'oak GLB missing'
        raw=z.read(matches[0]);assert len(raw)<45000
        magic,ver,total=struct.unpack_from('<4sII',raw)
        assert magic==b'glTF' and ver==2 and total==len(raw)
        n,typ=struct.unpack_from('<I4s',raw,12)
        assert typ==b'JSON';model=json.loads(raw[20:20+n])
        assert not any('uri' in v for v in model.get('buffers',[]))
        assert not any('uri' in v for v in model.get('images',[]))
        triangles=0
        for mesh in model['meshes']:
            for p in mesh['primitives']:
                assert p.get('mode',4)==4
                triangles+=model['accessors'][p.get('indices',p['attributes']['POSITION'])]['count']//3
        assert 0<triangles<=10000
        (out/'tree_oak.glb').write_bytes(raw);(out/'tree-license.txt').write_text(license)
        (out/'tree-source.json').write_text(json.dumps({'source':'https://kenney.nl/assets/nature-kit','download':'https://kenney.nl/media/pages/assets/nature-kit/37ac38a37b-1677698939/kenney_nature-kit.zip','archive_sha256':hashlib.sha256(src.read_bytes()).hexdigest(),'entry':matches[0],'sha256':hashlib.sha256(raw).hexdigest(),'bytes':len(raw),'triangles':triangles,'license':'CC0','status':'source-only; visual acceptance pending'},indent=2))
        data.write_text('export const oakGLB='+json.dumps(base64.b64encode(raw).decode())+';\n')
except Exception as e:
    (out/'tree-source.json').write_text(json.dumps({'status':'unavailable','error':str(e)},indent=2))
    data.write_text('export const oakGLB="";\n')
    print('Isolated tree intake failed:',e,file=sys.stderr)
