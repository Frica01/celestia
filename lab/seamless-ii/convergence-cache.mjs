// Original production travel-shell prewarm, adapted only to same isolated cache namespace.
async function prewarm(root,kind,to){const lock=await fetch(new URL('assets-lock.json',root),{cache:'no-cache'}).then(r=>{if(!r.ok)throw Error('lock');return r.json()});const shared='celestia-seamless-ii-assets-v1',child=shared,from=await caches.open(kind==='home'?shared:child),dest=await caches.open(to==='home'?shared:child);let reused=0,copied=0,miss=0;const entries=Object.entries(lock).filter(([n])=>n!=='rig.js'&&n!=='game.js');
async function one([name,meta]){const u=new URL(name,root).href;let r=await dest.match(u),copy=false;if(!r){r=await from.match(u);copy=true}if(!r){miss++;return}const b=await r.arrayBuffer(),h=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b)),v=>v.toString(16).padStart(2,'0')).join('');if(b.byteLength!==meta.size||h!==meta.sha256){miss++;return}if(copy){await dest.put(u,new Response(b));copied++}else reused++}
// Cold child-to-home requires actual durable copies before the source document is discarded.
if(to==='home'){for(let i=0;i<entries.length;i+=4)await Promise.all(entries.slice(i,i+4).map(one))}else for(const entry of entries)await one(entry);
return {reused,copied,miss}}
export {prewarm};
