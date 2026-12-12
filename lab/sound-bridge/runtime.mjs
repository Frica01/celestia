import {createBridge,offlineComparison} from './bus.mjs';
const $=id=>document.getElementById(id);let ctx=null,bus=null,muted=false,contextId=null,kind=null,seq=0,disposed=false;
async function select(k,e){if(!e.isTrusted||disposed)return;if(!ctx){const A=window.AudioContext||window.webkitAudioContext;if(!A){$('status').textContent='此浏览器不支持 Web Audio';return}ctx=new A();bus=createBridge(ctx);contextId=crypto.randomUUID();bus.mute(muted)}const request=++seq;try{if(ctx.state==='suspended')await ctx.resume();if(disposed||request!==seq)return;bus.select(k);kind=k;$('status').textContent=(kind==='rain'?'江南雨声':'月海浪声')+(muted?' · 静音':' · 同一声音引擎')}catch(e){$('status').textContent=String(e)}}
$('rain').onclick=e=>select('rain',e);$('sea').onclick=e=>select('sea',e);$('mute').onclick=e=>{if(!e.isTrusted)return;muted=!muted;bus?.mute(muted);$('mute').textContent=muted?'恢复声音':'静音'};
document.addEventListener('visibilitychange',()=>{if(!ctx||disposed)return;if(document.hidden)void ctx.suspend().catch(()=>{});else if(kind&&!muted)void ctx.resume().catch(()=>{})});
addEventListener('pagehide',()=>{disposed=true;seq++;bus?.dispose();void ctx?.close().catch(()=>{})},{once:true});
window.soundBridgeLab=()=>({contextId,kind,muted,disposed,sample:bus?.sample()||null});
window.soundBridgeOffline=offlineComparison;