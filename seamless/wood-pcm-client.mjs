import {buildWoodPCM} from './wood-pcm.mjs';
// Same transfer-only pattern as the accepted home PCM Worker. Per-construction abort authority.
export function requestWoodPCM(kind,flags,signal){return new Promise(resolve=>{
 const at=performance.now(),trace={completed:0,terminated:0,fallback:0,pending:true,bytes:0};let w=null,timer=null,done=false;
 function finish(pcm,reason,workerMs=null){if(done)return;done=true;clearTimeout(timer);signal.removeEventListener('abort',abort);if(w){w.terminate();w=null;trace.terminated++}trace.pending=false;trace.workerMs=workerMs;trace.roundTripMs=performance.now()-at;if(pcm){trace.completed++;trace.bytes=Object.values(pcm.buffers).flat().reduce((n,a)=>n+a.byteLength,0)}else if(!signal.aborted){trace.fallback++;trace.error=reason}else trace.cancelled=true;resolve({pcm,trace})}
 function abort(){finish(null,'aborted')}
 if(signal.aborted){abort();return}signal.addEventListener('abort',abort,{once:true});try{w=new Worker(new URL('./wood-pcm-worker.mjs',import.meta.url),{type:'module'});w.onmessage=e=>{const p=e.data?.pcm;if(!p||p.rate!==24000||!Object.keys(p.buffers||{}).length||!Object.values(p.buffers).every(rows=>Array.isArray(rows)&&[1,2].includes(rows.length)&&rows.every(a=>a instanceof Float32Array&&a.length===rows[0].length&&a.length>0))){finish(null,e.data?.error||'invalid PCM');return}finish(p,null,e.data.ms)};w.onerror=e=>{e.preventDefault();finish(null,e.message||'worker error')};w.onmessageerror=()=>finish(null,'worker message error');timer=setTimeout(()=>finish(null,'worker timeout'),15000);w.postMessage({kind,flags})}catch(e){finish(null,String(e))}
})}
export async function compareWoodPCM(kind,flags,buffers){
 const ref=buildWoodPCM(kind,flags),rows=[],digest=async a=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',a.buffer.slice(a.byteOffset,a.byteOffset+a.byteLength))),x=>x.toString(16).padStart(2,'0')).join('');
 if(Object.keys(ref.buffers).sort().join('|')!==Object.keys(buffers).sort().join('|'))throw Error('PCM source set');
 for(const [name,channels] of Object.entries(ref.buffers)){const b=buffers[name];if(b.sampleRate!==ref.rate||b.numberOfChannels!==channels.length)throw Error('PCM format '+name);
 for(let c=0;c<channels.length;c++){const expected=channels[c],actual=b.getChannelData(c);if(actual.length!==expected.length)throw Error('PCM length '+name);const a=new Uint32Array(actual.buffer,actual.byteOffset,actual.length),v=new Uint32Array(expected.buffer,expected.byteOffset,expected.length);let mismatches=0,peak=0;for(let i=0;i<a.length;i++){if(a[i]!==v[i])mismatches++;if(!Number.isFinite(actual[i]))throw Error('nonfinite '+name);peak=Math.max(peak,Math.abs(actual[i]))}rows.push({name,channel:c,rate:b.sampleRate,samples:a.length,mismatches,peak,actualSHA:await digest(actual),referenceSHA:await digest(expected)})}}
 return rows;
}
