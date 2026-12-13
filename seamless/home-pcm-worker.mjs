import {buildHomePCM} from './home-pcm.mjs';
self.onmessage=()=>{try{const start=performance.now(),pcm=buildHomePCM(),ms=performance.now()-start,transfer=[...Object.values(pcm.buffers),...pcm.music].map(a=>a.buffer);self.postMessage({pcm,ms},transfer)}catch(e){self.postMessage({error:String(e)})}};
