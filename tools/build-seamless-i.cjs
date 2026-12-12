'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const base='lab/seamless/',kinds=['jiangnan','moonsea'],manifest={};
for(const k of kinds){const raw=fs.readFileSync(k+'/world.js','utf8');let s=raw;
function one(a,b){assert.equal(s.split(a).length,2,k+': '+a);s=s.replace(a,b)}
one("(async()=>{'use strict';","export default async function startRealm(sharedEngine,signal){'use strict';\nconst listen=(target,type,fn,options={})=>target.addEventListener(type,fn,{...options,signal});");
one("engine=new B.Engine(canvas,true,{alpha:true,antialias:true,preserveDrawingBuffer:true,stencil:true,premultipliedAlpha:false},false);","engine=sharedEngine;");
one("addEventListener('pagehide',()=>{if(disposed)return;","const dispose=()=>{if(disposed)return;");
one("scene.dispose();engine.dispose();window."+ (k==='jiangnan'?'jiangnanDisposed':'realmDisposed')+"=true},{once:true});raf=requestAnimationFrame(frame);platform.ready();","scene.dispose();window."+(k==='jiangnan'?'jiangnanDisposed':'realmDisposed')+"=true};raf=requestAnimationFrame(frame);platform.ready();return {scene,dispose};");
one("}catch(e){console.error(e);platform.fail(e);scene?.dispose();engine?.dispose()}})();","}catch(e){platform.fail(e);scene?.dispose();throw e}}");
s=s.replace(/\b(pad|canvas|document)\.addEventListener\(/g,'listen($1,').replace(/(?<![\w.])addEventListener\(/g,'listen(window,');
fs.writeFileSync(base+'realm-'+k+'.mjs',s);manifest[k]={sourceSha256:crypto.createHash('sha256').update(raw).digest('hex'),derivedSha256:crypto.createHash('sha256').update(s).digest('hex')};}
fs.writeFileSync(base+'source-manifest.json',JSON.stringify(manifest,null,2));