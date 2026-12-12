import {rainBuffer,noiseBuffer} from './pcm.mjs';
export function createBridge(ctx,output=ctx.destination){
 const master=ctx.createGain(),meter=ctx.createAnalyser();meter.fftSize=2048;master.gain.value=1;master.connect(meter);meter.connect(output);
 const sources={},levels={rain:.32,sea:.135},gains={};let kind=null,muted=false,closed=false,changes=0,splashCalls=0;const effects=new Set(),distance=ctx.createGain();distance.gain.value=1;
 const buffers={rain:rainBuffer(ctx),sea:noiseBuffer(ctx,6.4,'surf')};
 for(const k of ['rain','sea']){const source=ctx.createBufferSource(),gain=ctx.createGain();source.buffer=buffers[k];source.loop=true;gain.gain.value=0;if(k==='sea'){source.connect(distance);distance.connect(gain)}else source.connect(gain);gain.connect(master);source.start(0,k==='rain'?.5:1.2);sources[k]=source;gains[k]=gain;}
 function ramp(p,to,at,duration){if(typeof p.cancelAndHoldAtTime==='function')p.cancelAndHoldAtTime(at);else{const v=p.value;p.cancelScheduledValues(at);p.setValueAtTime(v,at)}p.linearRampToValueAtTime(to,at+duration)}
 function select(k,at=ctx.currentTime,duration=.65){if(closed||!Object.hasOwn(gains,k))return false;if(k===kind)return true;for(const id of Object.keys(gains))ramp(gains[id].gain,id===k?levels[id]:0,at,duration);kind=k;changes++;return true}
 function mute(v,at=ctx.currentTime){if(closed)return;muted=!!v;ramp(master.gain,muted?0:1,at,.035)}
 const splashBuffer=noiseBuffer(ctx,.70,'splash'),fxMeter=ctx.createAnalyser();fxMeter.fftSize=1024;fxMeter.connect(master);
 function splash(){if(closed||muted||kind!=='sea'||ctx.state!=='running')return false;const q=ctx.createBufferSource(),g=ctx.createGain();q.buffer=splashBuffer;g.gain.value=.144;q.connect(g);g.connect(fxMeter);const pair={q,g};effects.add(pair);q.onended=()=>{q.disconnect();g.disconnect();effects.delete(pair)};q.start();splashCalls++;return true}
 function setSeaDistance(v){distance.gain.setTargetAtTime(v/.45,ctx.currentTime,.035)}
 function sample(){const a=new Float32Array(meter.fftSize);meter.getFloatTimeDomainData(a);const fx=new Float32Array(fxMeter.fftSize);fxMeter.getFloatTimeDomainData(fx);return {fxRms:Math.sqrt(fx.reduce((s,v)=>s+v*v,0)/fx.length),effects:effects.size,time:ctx.currentTime,kind,muted,changes,splashCalls,state:ctx.state,rms:Math.sqrt(a.reduce((s,v)=>s+v*v,0)/a.length),peak:a.reduce((s,v)=>Math.max(s,Math.abs(v)),0),gains:Object.fromEntries(Object.entries(gains).map(([k,g])=>[k,g.gain.value]))}}
 function dispose(){if(closed)return;closed=true;for(const {q,g} of effects){try{q.stop()}catch{}q.disconnect();g.disconnect()}effects.clear();fxMeter.disconnect();distance.disconnect();for(const k of Object.keys(sources)){try{sources[k].stop()}catch{}sources[k].disconnect();gains[k].disconnect()}master.disconnect();meter.disconnect()}
 return {select,mute,sample,dispose,buffers,splash,setSeaDistance};
}
