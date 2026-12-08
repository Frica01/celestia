'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const source=fs.readFileSync(path.join(__dirname,'../mobile.js'),'utf8');
const start=source.indexOf('function createCrystalPolicy(){'),end=source.indexOf('(()=>{const $',start);
assert(start>=0&&end>start,'controller source not found');
const create=vm.runInNewContext(source.slice(start,end)+'\ncreateCrystalPolicy');
const out=path.join(__dirname,'../evidence-crystal-ii-policy');fs.mkdirSync(out,{recursive:true});
const results=[];
function run(budget,dpr){
 const p=create();let now=0,w=844,h=390,max=4096;const rows=[];
 p.select(budget,.75,now);
 function step(ms,busy=false,dt=ms){now+=ms;const scale=p.tick({w,h,dpr,max,now,busy,interval:dt});const s=p.inspect();rows.push({now,busy,dt,scale,level:s.level,reason:s.reason,serial:s.serial});assert(scale*scale*w*h<=budget+.001);assert(scale<=dpr+.00001&&scale*w<=max+.00001&&scale*h<=max+.00001);return s}
 function forMS(ms,dt,busy=false){for(let n=0;n<Math.ceil(ms/dt);n++)step(dt,busy)}
 forMS(500,16,true);forMS(5000,16);let s=p.inspect();assert.equal(s.level,3);assert(Math.abs(s.current-Math.min(dpr,Math.sqrt(budget/(w*h))))<1e-9);const cap=s.cap;
 const first=rows.find(r=>r.level>0);assert(first.now>=500+1400);assert(rows.some(r=>r.level===1)&&rows.some(r=>r.level===2));const transitions=s.history.filter(r=>r.level>0);assert(transitions[1].at-transitions[0].at>=1000&&transitions[2].at-transitions[1].at>=1000);
 step(16,true);assert.equal(p.inspect().level,0);assert.equal(p.inspect().current,.75);forMS(1300,16);assert.equal(p.inspect().level,0);forMS(4200,16);assert.equal(p.inspect().level,3);
 forMS(600,80);s=p.inspect();assert.equal(s.level,0);assert.equal(s.reason,'slow-backoff');const until=s.coolUntil;forMS(11000,16);assert.equal(p.inspect().level,0);assert(now<until);forMS(5000,16);assert.equal(p.inspect().level,3);
 w=390;h=844;step(16);assert.equal(p.inspect().level,0);assert.equal(p.inspect().reason,'layout');forMS(5500,16);assert.equal(p.inspect().level,3);
 max=720;step(16);assert.equal(p.inspect().level,0);forMS(5500,16);assert(p.inspect().current*h<=720+.0001);p.reset(now,'visibility');assert.equal(p.inspect().level,0);step(16,true);assert.equal(p.inspect().level,0);
 p.select(0,.75,now);assert.equal(p.tick({w,h,dpr,max,now:now+16,busy:false,interval:16}),null);
 results.push({budget,dpr,cap,rows});
}
for(const budget of [1500000,2000000])for(const dpr of [2,3])run(budget,dpr);
const p=create();let t=0;p.select(2000000,.75,t);for(let i=0;i<250;i++){t+=140;p.tick({w:844,h:390,dpr:3,max:4096,now:t,busy:false,interval:140})}assert.equal(p.inspect().level,0);assert.equal(p.inspect().probed,false);
p.select(1500000,.75,t);for(let i=0;i<100;i++){t+=80;p.tick({w:844,h:390,dpr:3,max:4096,now:t,busy:false,interval:80})}assert.equal(p.inspect().level,0);assert(p.inspect().history.some(x=>x.reason==='bounded-probe'));assert(p.inspect().history.some(x=>x.reason==='slow-backoff'));
const slow=p.inspect();for(let i=0;i<400;i++){t+=80;p.tick({w:844,h:390,dpr:3,max:4096,now:t,busy:false,interval:80})}assert.equal(p.inspect().level,0);assert.equal(p.inspect().history.filter(x=>x.reason==='bounded-probe').length,1);
fs.writeFileSync(path.join(out,'policy.json'),JSON.stringify({result:'pass',scope:'synthetic monotonic time and interval inputs, not measured GPU',results,severeAndSlow:p.inspect(),firstBackoff:slow},null,2));console.log('POLICY PASS '+JSON.stringify({profiles:results.map(x=>({budget:x.budget,dpr:x.dpr,cap:x.cap,samples:x.rows.length})),slow:p.inspect().history}));
