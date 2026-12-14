import pathlib, json, base64, hashlib
from PIL import Image, ImageChops
root=pathlib.Path('xi-tree'); out=pathlib.Path('art-reset-xi-output');out.mkdir(exist_ok=True)
rows=[]; urls=[]
for size,quality in [(192,65),(160,65),(128,62)]:
    current=[]; encoded=[]
    for i in range(4):
        original=Image.open(root/f'view-{i}.png').convert('RGBA')
        small=original.resize((size,size),Image.Resampling.LANCZOS)
        p=out/f'tree-{size}-{i}.webp';small.save(p,'WEBP',quality=quality,alpha_quality=90,method=6)
        raw=p.read_bytes(); decoded=Image.open(p).convert('RGBA').resize(original.size,Image.Resampling.BILINEAR)
        a=original.getchannel('A').point(lambda x:255 if x>=128 else 0)
        b=decoded.getchannel('A').point(lambda x:255 if x>=128 else 0)
        intersection=ImageChops.multiply(a,b).histogram()[255]; union=ImageChops.lighter(a,b).histogram()[255]
        current.append({'view':i,'bytes':len(raw),'alphaIoU':intersection/max(1,union),'sha256':hashlib.sha256(raw).hexdigest()})
        encoded.append('data:image/webp;base64,'+base64.b64encode(raw).decode())
    rows.append({'size':size,'views':current,'bytes':sum(x['bytes'] for x in current)})
    if not urls and rows[-1]['bytes']<=40000 and min(x['alphaIoU'] for x in current)>=.90:urls=encoded;chosen=size
report={'candidates':rows,'chosen':chosen if urls else None,'study':'distant billboards only; not near-view geometry'}
(out/'tree-report.json').write_text(json.dumps(report,indent=2))
pathlib.Path('experiments/genesis-x/art-reset-xi-tree-data.js').write_text('export const treeViews='+json.dumps(urls)+';\n')
