import fs from 'node:fs/promises';
import crypto from 'node:crypto';
import {NodeIO} from '@gltf-transform/core';
import {ALL_EXTENSIONS} from '@gltf-transform/extensions';
import {dedup,weld,simplify,prune} from '@gltf-transform/functions';
import {MeshoptSimplifier,MeshoptDecoder,MeshoptEncoder} from 'meshoptimizer';
await Promise.all([MeshoptSimplifier.ready,MeshoptDecoder.ready,MeshoptEncoder.ready]);
const root='art-reset-iii-output',io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.decoder':MeshoptDecoder,'meshopt.encoder':MeshoptEncoder});
const doc=await io.read(root+'/tree-source/source.gltf');
const stats=()=>({meshes:doc.getRoot().listMeshes().length,materials:doc.getRoot().listMaterials().map(m=>({name:m.getName(),alpha:m.getAlphaMode(),doubleSided:m.getDoubleSided()})),triangles:doc.getRoot().listMeshes().flatMap(m=>m.listPrimitives()).reduce((n,p)=>{if(p.getMode()!==4)throw Error('non-triangle primitive');return n+(p.getIndices()?.getCount()??p.getAttribute('POSITION').getCount())/3},0)});
const before=stats();
await doc.transform(dedup(),weld(),simplify({simplifier:MeshoptSimplifier,ratio:.15,error:.01,lockBorder:true}),prune());
const after=stats();const out=await io.writeBinary(doc);
await fs.writeFile(root+'/tree-study.glb',out);
await fs.writeFile(root+'/tree-study.json',JSON.stringify({before,after,bytes:out.length,sha256:crypto.createHash('sha256').update(out).digest('hex'),status:'study only; visual, texture and runtime size gates pending'},null,2));
assertFinite(after.triangles);
function assertFinite(n){if(!Number.isFinite(n)||n<=0||n>before.triangles)throw Error('invalid triangle count')}
