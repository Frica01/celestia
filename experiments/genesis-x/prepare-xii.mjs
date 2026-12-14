import fs from 'node:fs';import crypto from 'node:crypto';import assert from 'node:assert/strict';import {gzipSync} from 'node:zlib';
const root='genesis-x-xi-horizon-output',m=JSON.parse(fs.readFileSync(root+'/geometry.json')),raw=fs.readFileSync(root+'/geometry.bin');const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
assert.equal(sha(raw),'84d41e770e06357cfd2141d1d8f5111b3b5a07b1a8108e6f8846c203f74f3f16');assert.equal(m.rawSHA,sha(raw));assert.equal(m.triangles,11644);assert.equal(m.rows.length,29);assert.equal(m.verts,9372);
for(const row of m.rows)for(const k of ['p','n','uv','i']){const a=row[k];assert.equal(sha(raw.subarray(a.offset,a.offset+a.count*4)),a.sha256)}
// Keep the accepted original bytes and full metadata in the evidence archive.
// Only omit verification-only fields from the delivery bundle.
const meta={rawBytes:m.rawBytes,triangles:m.triangles,rows:m.rows.map(r=>({name:r.name,material:r.material,matrix:r.matrix,flip:r.flip,...Object.fromEntries(['p','n','uv','i'].map(k=>[k,{offset:r[k].offset,count:r[k].count}]))}))};
fs.writeFileSync('experiments/genesis-x/horizon-data.js','export const meta='+JSON.stringify(meta)+';\nexport const payload='+JSON.stringify(gzipSync(raw,{level:9}).toString('base64'))+';\n');console.log('accepted 116 source chunks verified; no geometry re-export');