import json,pathlib,hashlib,base64
p=pathlib.Path('verified-avatar');a=json.loads((p/'avatar.json').read_text());b=(p/'avatar.bin').read_bytes();assert hashlib.sha256(b).hexdigest()==a['rawSHA']=='9448e0c3060fa53274498ea78ce4787953bc2f25203731cc3e6331ef563d7ec3';assert a['triangles']==3736
for row in a['rows']:
 for k in ['p','n','i']:
  v=row[k];assert hashlib.sha256(b[v['offset']:v['offset']+v['count']*4]).hexdigest()==v['sha256']
pathlib.Path('experiments/genesis-x/art-reset-v-avatar-data.js').write_text('export const avatarMeta='+json.dumps(a,separators=(',',':'))+';export const avatarBytes='+json.dumps(base64.b64encode(b).decode())+';\n')
