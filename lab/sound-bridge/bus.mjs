import {rainBuffer,noiseBuffer} from './pcm.mjs';
export function createBridge(ctx,output=ctx.destination){
 const master=ctx.createGain(),meter=ctx.createAnalyser();meter.fftSize=2048;master.gain.value=1;master.connect(meter);meter.connect(output);
 const sources={},levels={rain:.32,sea:.135},gains={};let kind=null,muted=false,closed=false,changes=0;
 const buffers={rain:rainBuffer(ctx),sea:noiseBuffer(ctx,6.4,'surf')};
 for(const k of ['rain','sea']){const source=ctx.createBufferSource(),gain=ctx.createGain();source.buffer=buffers[k];source.loop=true;gain.gain.value=0;source.connect(gain);gain.connect(master);source.start(0,k==='rain'?.5:1.2);sources[k]=source;gains[k]=gain;}
 function ramp(p,to,at,duration){if(typeof p.cancelAndHoldAtTime==='function')p.cancelAndHoldAtTime(at);else{const v=p.value;p.cancelScheduledValues(at);p.setValueAtTime(v,at)}p.linearRampToValueAtTime(to,at+duration)}
 function select(k,at=ctx.currentTime,duration=.65){if(closed||!Object.hasOwn(gains,k))return false;if(k===kind)return true;for(const id of Object.keys(gains))ramp(gains[id].gain,id===k?levels[id]:0,at,duration);kind=k;changes++;return true}
 function mute(v,at=ctx.currentTime){if(closed)return;muted=!!v;ramp(master.gain,muted?0:1,at,.035)}
 function sample(){const a=new Float32Array(meter.fftSize);meter.getFloatTimeDomainData(a);return {time:ctx.currentTime,kind,muted,changes,state:ctx.state,rms:Math.sqrt(a.reduce((s,v)=>s+v*v,0)/a.length),peak:a.reduce((s,v)=>Math.max(s,Math.abs(v)),0),gains:Object.fromEntries(Object.entries(gains).map(([k,g])=>[k,g.gain.value]))}}
 function dispose(){if(closed)return;closed=true;for(const k of Object.keys(sources)){try{sources[k].stop()}catch{}sources[k].disconnect();gains[k].disconnect()}master.disconnect();meter.disconnect()}
 return {select,mute,sample,dispose,buffers};
}
export async function offlineComparison(){
 const rate=44100,seconds=5,results={};
 for(const mode of ['gap-reference','continuous']){const ctx=new OfflineAudioContext(1,rate*seconds,rate),referenceGain=ctx.createGain();referenceGain.connect(ctx.destination);const bus=createBridge(ctx,referenceGain);bus.select('rain',0,.035);
 if(mode==='continuous')bus.select('sea',1.2,.65);else{referenceGain.gain.setValueAtTime(1,0);referenceGain.gain.setValueAtTime(0,1.2);referenceGain.gain.setValueAtTime(1,4.0);bus.select('sea',1.2,.035)}
 const a=(await ctx.startRendering()).getChannelData(0);let silent=0,longest=0,run=0,peak=0,rows=[];
 for(let i=0;i+441<=a.length;i+=441){const slice=a.subarray(i,i+441),rms=Math.sqrt(slice.reduce((s,x)=>s+x*x,0)/slice.length);rows.push({time:i/rate,rms});if(i/rate>=1.2&&i/rate<4.5){if(rms<.0001){silent++;run++;longest=Math.max(longest,run)}else run=0}for(const x of slice)peak=Math.max(peak,Math.abs(x))}
 results[mode]={sampleRate:rate,windows:rows,silentMs:silent*10,longestSilentMs:longest*10,peak,pcm:Array.from(a)};
 }
 return results;
}