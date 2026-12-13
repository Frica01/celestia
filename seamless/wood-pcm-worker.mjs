import {buildWoodPCM} from './wood-pcm.mjs';
self.onmessage=({data})=>{try{const at=performance.now(),pcm=buildWoodPCM(data.kind,data.flags),ms=performance.now()-at;self.postMessage({pcm,ms},Object.values(pcm.buffers).flat().map(a=>a.buffer))}catch(e){self.postMessage({error:String(e)})}};
