import fs from 'node:fs';import crypto from 'node:crypto';import assert from 'node:assert/strict';import {NodeIO} from '@gltf-transform/core';import {ALL_EXTENSIONS} from '@gltf-transform/extensions';import {prune,resample,dedup} from '@gltf-transform/functions';
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS),out={},report={};
const pin='e47a86cdc6a7c57ea8c8e515602953da2e24c50e';
for(const [name,path,blob,patterns] of [['deer','animals_pack/Deer.glb','0c1a5a5d55ec13ca7899dd3a57256724cd9fca4e',[/walk/i,/idle/i]],['koi','cute_fish_pack/Koi.glb','5b6104d7bbfd5045cba42a6982186ba266bf8eeb',[/swim/i]]]){
 const src=fs.readFileSync('vi-animals/'+name+'.glb'),sha=crypto.createHash('sha1').update('blob '+src.length+'\0').update(src).digest('hex');assert.equal(sha,blob);
 const doc=await io.readBinary(src),root=doc.getRoot(),all=root.listAnimations(),chosen=[];for(const pat of patterns){const clip=all.find(a=>pat.test(a.getName()));if(clip)chosen.push(clip)}
 if(name==='koi'&&!chosen.length){const clip=all.find(a=>/move|run|idle/i.test(a.getName()))||all[0];if(clip)chosen.push(clip)}
 assert(chosen.length&& (name!=='deer'||chosen.some(a=>/walk/i.test(a.getName()))),all.map(a=>a.getName()).join(','));
 const originalClips=all.map(a=>a.getName());for(const a of all)if(!chosen.includes(a))a.dispose();
 await doc.transform(resample(),dedup(),prune());const packed=Buffer.from(await io.writeBinary(doc));out[name]=packed.toString('base64');report[name]={creator:'Quaternius',license:'CC0-1.0',mirrorCommit:pin,sourcePath:'public/glb/'+path,sourceGitBlob:blob,sourceSHA256:crypto.createHash('sha256').update(src).digest('hex'),sourceBytes:src.length,packedBytes:packed.length,packedSHA256:crypto.createHash('sha256').update(packed).digest('hex'),originalClips,clips:root.listAnimations().map(a=>a.getName()),skins:root.listSkins().length,triangles:root.listMeshes().flatMap(m=>m.listPrimitives()).reduce((a,p)=>a+(p.getIndices()?.getCount()??p.getAttribute('POSITION').getCount())/3,0)};
}
fs.writeFileSync('experiments/genesis-x/world-rebirth-vi-data.js','export const animalData='+JSON.stringify(out)+';\n');
fs.mkdirSync('world-rebirth-vi-output',{recursive:true});fs.writeFileSync('world-rebirth-vi-output/animal-provenance.json',JSON.stringify(report,null,2));console.log(JSON.stringify(report));
