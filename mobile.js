'use strict';

// CRYSTAL VISION II: opt-in staged resolution only; no paused animation or new render resources.
// The pure controller consumes actual monotonic wall time and one completed RAF interval per call.
function createCrystalPolicy(){
 let budget=0,level=0,base=.75,quietSince=0,changedAt=0,coolUntil=0,serial=0,reason='off',lastSize='',history=[],intervals=[],lastBusy=true,cap=0,current=0,probed=false;
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 function transition(n,why,now){if(n!==level||reason!==why){level=n;reason=why;changedAt=now;serial++;history.push({serial,level,reason,at:now});if(history.length>80)history.shift();intervals=[]}}
 function select(b,auto,now){budget=b===1500000||b===2000000?b:0;base=clamp(Number.isFinite(auto)?auto:.75,.75,.85);level=0;quietSince=changedAt=now;coolUntil=0;lastSize='';intervals=[];history=[];serial=0;lastBusy=true;probed=false;cap=current=0;transition(0,budget?'selected':'off',now)}
 function reset(now,why){quietSince=now;lastBusy=true;intervals=[];if(level!==0||reason!==why)transition(0,why,now)}
 function tick({w,h,dpr,max,now,busy,interval}){
  if(!budget)return null;
  const limit=Math.min(Number.isFinite(dpr)&&dpr>0?dpr:1,Math.sqrt(budget/(w*h)),max/w,max/h);
  cap=Math.max(.01,limit);const low=Math.min(base,cap),middle=Math.min(1.25,cap),high=Math.min(1.5,cap),levels=[low,Math.max(low,middle),Math.max(low,high),Math.max(low,cap)];
  const size=w+'x'+h+'@'+dpr+'#'+max;
  if(size!==lastSize){lastSize=size;reset(now,'layout')}
  if(busy){quietSince=now;lastBusy=true;if(level!==0||reason!=='interaction')transition(0,'interaction',now);intervals=[];current=low;return current}
  if(lastBusy){quietSince=now;lastBusy=false;intervals=[];changedAt=now}
  if(Number.isFinite(interval)&&interval>0&&interval<2000&&now-changedAt>200){intervals.push(interval);if(intervals.length>24)intervals.shift()}
  const recent=intervals.slice(-12).sort((a,b)=>a-b),p90=recent.length?recent[Math.floor((recent.length-1)*.9)]:null;
  // First explicit opt-in may try the modest middle tier once after the quiet dwell.
  // Higher levels always require measured headroom; even that first probe is denied on severely slow input.
  if(level>0&&(Number.isFinite(interval)&&interval>220&&now-changedAt>200||intervals.slice(-6).filter(x=>x>65).length>=3||recent.length>=12&&p90>50)){coolUntil=now+12000;transition(0,'slow-backoff',now);current=low;return current}
  if(now>=coolUntil&&now-quietSince>=1400&&now-changedAt>=1000&&recent.length>=12){
   const healthy=p90<=40;const firstProbe=level===0&&!probed&&p90<=100;
   if((healthy||firstProbe)&&level<3){let next=level+1;while(next<3&&levels[next]<=levels[level]+.001)next++;if(levels[next]>levels[level]+.001){probed=true;transition(next,firstProbe&&!healthy?'bounded-probe':'headroom',now)}}
  }
  current=levels[level];return current
 }
 return {select,reset,tick,inspect(){return {budget,level,base,cap,current,quietSince,changedAt,coolUntil,serial,reason,probed,intervals:[...intervals],history:history.map(x=>({...x}))}}}
}
(()=>{const $=id=>document.getElementById(id);const mobile=matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>0;const assetsCache='celestia-assets-9.38.1-v1';let choice='auto',auto=1.5,last=performance.now(),portraitAllowed=false,loaded=0,total=0,complete=false,lock,cache=null;
const button=$('quality'),crystalButton=$('crystalMode'),crystal=createCrystalPolicy();let crystalBudget=0,activityAt=-Infinity;
const labels={auto:'高清优先',smooth:'流畅',high:'极致高清'};
function setCrystal(b){crystalBudget=b;const now=performance.now();crystal.select(b,auto,now);activityAt=now;last=now;crystalButton.textContent=b===1500000?'观景 · 150万':b===2000000?'观景 · 200万':'观景实验 · 关';crystalButton.setAttribute('aria-pressed',String(!!b))}
button.onclick=()=>{if(crystalBudget)setCrystal(0);choice=choice==='auto'?'smooth':choice==='smooth'?'high':'auto';button.textContent=labels[choice];last=performance.now();};
crystalButton.onclick=()=>{const b=crystalBudget===0?1500000:crystalBudget===1500000?2000000:0;if(b){choice='auto';button.textContent=labels[choice]}setCrystal(b)};
function markActivity(){if(crystalBudget)activityAt=performance.now()}
for(const ev of ['pointerdown','wheel','keydown','blur','celestia-layout-change'])addEventListener(ev,markActivity,{capture:true,passive:true});
document.addEventListener('visibilitychange',()=>{if(crystalBudget){markActivity();crystal.reset(performance.now(),'visibility')}});
addEventListener('pagehide',()=>{if(crystalBudget)crystal.reset(performance.now(),'pagehide')},{once:true});
function scale(w,h,samples,interaction=false,max=4096){if(crystalBudget){const now=performance.now();return crystal.tick({w,h,dpr:devicePixelRatio||1,max,now,busy:interaction||document.hidden||now-activityAt<300,interval:samples.at(-1)})}if(!mobile&&choice==='auto')return Math.min(2,Math.max(1.5,devicePixelRatio||1),Math.sqrt(4000000/(w*h)));const now=performance.now();if(choice==='auto'&&samples.length>=60&&now-last>4500){const a=[...samples].sort((x,y)=>x-y),p=a[Math.floor(a.length*.9)];if(p>42)auto=Math.max(.75,auto-.125);else if(p<23)auto=Math.min(1.5,auto+.125);last=now;}const wanted=choice==='smooth'?.85:choice==='high'?1.5:auto;const budget=choice==='smooth'?800000:2000000;return Math.min(wanted,Math.sqrt(budget/(w*h)));}
function stageMode(w,h,manual,orientation){if(w>=h)return 0;if(manual==='portrait')return 0;if(manual==='landscape'||orientation===90||orientation===-90)return orientation===-90?-90:90;return 0}
function stagePoint(x,y,r,rotation){return rotation===90?[y-r.top,r.right-x]:rotation===-90?[r.bottom-y,x-r.left]:[x-r.left,y-r.top]}
let manual='auto',rotation=0,stageW=0,stageH=0,rotationTimers=[],fullscreenPending=false,immersive='window',orientationLocked=false;
function orientationHint(){const o=screen.orientation;if(o?.type?.startsWith('landscape'))return o.angle===270?-90:90;const a=window.orientation;return a===90||a===-90?a:0}
function point(x,y){return stagePoint(x,y,$('stage').getBoundingClientRect(),rotation)}
function rotate(){const vv=window.visualViewport,usable=vv&&Math.abs(vv.scale-1)<.01;const w=Math.max(1,Math.round(usable?vv.width:innerWidth)),h=Math.max(1,Math.round(usable?vv.height:innerHeight));const next=mobile?stageMode(w,h,manual,orientationHint()):0,sw=next?h:w,sh=next?w:h;const changed=rotation!==next||stageW!==sw||stageH!==sh;rotation=next;stageW=sw;stageH=sh;const s=$('stage');s.style.width=sw+'px';s.style.height=sh+'px';s.dataset.rotation=String(rotation);s.classList.toggle('landscape-stage',sw>=sh);s.classList.toggle('portrait-stage',sw<sh);s.style.transform=rotation===90?'translateX('+w+'px) rotate(90deg)':rotation===-90?'translateY('+h+'px) rotate(-90deg)':'none';const portrait=sh>sw;$('rotatePrompt').hidden=!(complete&&mobile&&portrait&&!portraitAllowed&&manual!=='portrait');$('rotateToggle').hidden=!mobile;$('rotateToggle').textContent=rotation?'竖屏':portrait?'横屏':'横屏';$('rotateToggle').disabled=!portrait&&!rotation;if(changed)window.dispatchEvent(new Event('celestia-layout-change'));}
function settleRotation(){rotate();rotationTimers.forEach(clearTimeout);rotationTimers=[80,250,600].map(t=>setTimeout(rotate,t))}
function forceLandscape(){manual='landscape';portraitAllowed=true;settleRotation()}
$('rotateToggle').onclick=()=>{if(rotation){manual='portrait';portraitAllowed=true;if(!nativeFullscreen())immersive='window';syncFullscreen()}else{forceLandscape();if(!nativeFullscreen())immersive='viewport';syncFullscreen()}};
$('rotateManual').onclick=forceLandscape;

function nativeFullscreen(){return !!(document.fullscreenElement||document.webkitFullscreenElement)}
function releaseOrientation(){if(orientationLocked){try{screen.orientation?.unlock?.()}catch{}orientationLocked=false}}
function syncFullscreen(){const full=nativeFullscreen();if(full)immersive='native';else if(immersive==='native'){releaseOrientation();immersive=mobile&&manual==='landscape'?'viewport':'window'}const b=$('full');b.title=full?'退出全屏':'沉浸全屏';b.setAttribute('aria-label',b.title);b.setAttribute('aria-pressed',String(full));$('stage').dataset.immersive=immersive;settleRotation()}
function fullscreenMessage(t){const toast=$('toast');toast.textContent=t;toast.classList.add('show');clearTimeout(fullscreenMessage.timer);fullscreenMessage.timer=setTimeout(()=>toast.classList.remove('show'),2500)}
async function fullscreen(notify=fullscreenMessage){
if(fullscreenPending)return;fullscreenPending=true;
try{
if(nativeFullscreen()){const exit=document.exitFullscreen||document.webkitExitFullscreen;if(exit)await exit.call(document);releaseOrientation();immersive=mobile&&manual==='landscape'?'viewport':'window';return}
if(mobile)forceLandscape();
const request=document.documentElement.requestFullscreen||document.documentElement.webkitRequestFullscreen;
if(!request){immersive=mobile?'viewport':'window';notify(mobile?'已手动横屏 · 浏览器不支持原生全屏':'浏览器不支持原生全屏');return}
try{await request.call(document.documentElement);if(!nativeFullscreen()){immersive=mobile?'viewport':'window';notify('已适配视口 · 系统栏由浏览器控制');return}immersive='native';if(mobile&&screen.orientation?.lock)try{await screen.orientation.lock('landscape');orientationLocked=true}catch{}}
catch{immersive=mobile?'viewport':'window';notify(mobile?'已手动横屏 · 浏览器限制原生全屏':'浏览器限制原生全屏')}
}finally{fullscreenPending=false;syncFullscreen()}}
$('rotateFull').onclick=()=>fullscreen();
$('portraitContinue').onclick=()=>{manual='portrait';portraitAllowed=true;settleRotation()};addEventListener('resize',settleRotation);addEventListener('orientationchange',()=>{if(manual==='portrait'){manual='auto';portraitAllowed=false}settleRotation()});screen.orientation?.addEventListener?.('change',settleRotation);window.visualViewport?.addEventListener('resize',settleRotation);document.addEventListener('fullscreenchange',syncFullscreen);document.addEventListener('webkitfullscreenchange',syncFullscreen);addEventListener('pagehide',releaseOrientation,{once:true});document.addEventListener('visibilitychange',()=>{if(!document.hidden)settleRotation()});settleRotation();$('retry').onclick=()=>location.reload();
function progress(n){loaded+=n;$('loadProgress').value=Math.min(1,loaded/Math.max(1,total));$('loadText').textContent=`读取资源 ${Math.round(loaded/1024)} / ${Math.round(total/1024)} KB`;}
async function digest(bytes){if(!crypto.subtle)throw Error('请使用 HTTPS 或 localhost');return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),x=>x.toString(16).padStart(2,'0')).join('');}
async function get(n){const meta=lock[n],mutable=n==='game.js'||n==='rig.js',u=new URL(n,location.href);if(mutable)u.searchParams.set('v',meta.sha256);const url=u.href;let resp=!mutable&&cache&&await cache.match(url);if(!resp)resp=await fetch(url,mutable?{cache:'no-cache'}:undefined);if(!resp.ok)throw Error(n+' HTTP '+resp.status);const reader=resp.body.getReader(),bytes=new Uint8Array(meta.size);let offset=0;while(true){const {value,done}=await reader.read();if(done)break;if(offset+value.length>bytes.length)throw Error(n+' 文件过长');bytes.set(value,offset);offset+=value.length;progress(value.length);}if(offset!==meta.size||await digest(bytes)!==meta.sha256){if(cache)await cache.delete(url);throw Error(n+' 校验失败');}if(cache&&n!=='game.js'&&n!=='rig.js')try{await cache.put(url,new Response(bytes));}catch{}return bytes;}
async function script(bytes){const url=URL.createObjectURL(new Blob([bytes],{type:'text/javascript'}));try{await new Promise((res,rej)=>{const e=document.createElement('script');e.src=url;e.onload=()=>{e.remove();res()};e.onerror=()=>{e.remove();rej(Error('脚本加载失败'))};document.head.append(e)});}finally{URL.revokeObjectURL(url);}}
function fail(e){$('loadText').textContent='加载失败：'+(e.message||e);$('retry').hidden=false;$('loading').hidden=false;}
async function ready(){complete=true;$('loading').hidden=true;rotate();if('serviceWorker'in navigator&&isSecureContext)try{await navigator.serviceWorker.register('sw.js',{scope:'./',updateViaCache:'none'});}catch(e){console.warn('离线缓存不可用',e.message);}}
window.CELESTIA_PLATFORM={mobile,scale,fullscreen,ready,fail,point,get layout(){return {rotation,width:stageW,height:stageH,manual,immersive,nativeFullscreen:nativeFullscreen(),orientationLocked,fullscreenPending}},raw:null,get quality(){return choice},get autoScale(){return auto},get crystalActive(){return !!crystalBudget},get crystal(){return crystal.inspect()}};
(async()=>{try{lock=await (await fetch('assets-lock.json',{cache:'no-cache'})).json();total=Object.values(lock).reduce((a,x)=>a+x.size,0);try{if('caches'in window)cache=await caches.open(assetsCache)}catch{};const names=Object.keys(lock).filter(n=>n.startsWith('vendor/babylonjs/parts/')).sort();if(names.length!==12)throw Error('引擎片段缺失');const pieces=[];for(let i=0;i<names.length;i+=4)pieces.push(...await Promise.all(names.slice(i,i+4).map(get)));const engine=new Uint8Array(pieces.reduce((a,x)=>a+x.length,0));let offset=0;for(const b of pieces){engine.set(b,offset);offset+=b.length;}if(await digest(engine)!=='d7d3bb93f01d3dbdfca8a0ec8bd3baf3a8f5979ae7585535c12efc28a489686c')throw Error('引擎还原校验失败');const [loader,raw,rig,game]=await Promise.all(['vendor/babylonjs-loaders/runtime.js','assets/CELESTIA-MINI.glb','rig.js','game.js'].map(get));window.CELESTIA_PLATFORM.raw=raw;$('loadText').textContent='正在启动三维世界…';await script(engine);await script(loader);await script(rig);await script(game);}catch(e){console.error(e);fail(e)}})();})();
