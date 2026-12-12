/* CELESTIA QUIET JOURNAL II — revisit a remembered world and sky, without changing the journal. */
'use strict';
(()=>{const script=document.currentScript,kind=script?.dataset.world,root=new URL('./',script.src),$=id=>document.getElementById(id),stage=$('stage');if(!['home','peach','snow','jiangnan','autumn','moonsea'].includes(kind)||!stage)return;
const original=['home','peach','snow'].includes(kind);let site=kind==='home'?[-1.65,1.65]:original?[0,4.55]:null,siteProof=null;const radius=kind==='home'?1.35:original?1.30:.85;
const destinations={home:{label:'归心岛',url:root.href},peach:{label:'世外桃源',url:new URL('peach/',root).href},snow:{label:'雪隐境',url:new URL('snow/',root).href},jiangnan:{label:'烟雨江南',url:new URL('jiangnan/',root).href},autumn:{label:'秋山如画',url:new URL('autumn/',root).href},moonsea:{label:'海上生明月',url:new URL('moonsea/',root).href}};
const choices=kind==='home'?['peach','snow','jiangnan','autumn','moonsea']:['home'];let scene=null,observer=null,raf=0,stopped=false,ready=false,near=false,reason='loading',last=0,meshList=[],mats=[];
const style=document.createElement('style');style.textContent=`
#worldGate{position:absolute;right:var(--safe-r,12px);bottom:calc(var(--safe-b,10px) + 54px);z-index:4;max-width:calc(100% - 24px);display:flex;flex-direction:column;align-items:flex-end;gap:4px}
#worldGate[hidden]{display:none!important}#worldGate .gateLabel{font-size:11px;color:#405e61;background:#fff9eced;padding:4px 10px;border-radius:11px;pointer-events:none}
#worldGate .gateChoices{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;max-width:min(330px,82vw)}#worldGate .gateChoices:has(>button:only-child){grid-template-columns:1fr}#worldGate button[data-to="jiangnan"],#worldGateMenu button[data-to="jiangnan"]{background:#dceee7;color:#426b60}#worldGate button[data-to="autumn"],#worldGateMenu button[data-to="autumn"]{background:#f6e6cd;color:#835c35}#worldGate button[data-to="moonsea"],#worldGateMenu button[data-to="moonsea"]{background:#e0e6f6;color:#4b608a}#worldGate button,#worldGateMenu button{height:44px;min-width:94px;padding:0 12px;border-radius:16px;font-size:13px;font-weight:700;touch-action:manipulation}
#worldGate button[data-to="peach"],#worldGateMenu button[data-to="peach"]{background:#fae3e4;color:#784b63}#worldGate button[data-to="snow"],#worldGateMenu button[data-to="snow"]{background:#e0f0f6;color:#3d6179}
#worldGate button[data-to="home"],#worldGateMenu button[data-to="home"]{background:#e4efd9;color:#456249}#worldGateMenu{display:flex;flex-wrap:wrap;align-items:center;gap:6px;padding:8px 0 10px;border-bottom:1px solid #b5c6b580;margin-bottom:6px}
#worldGateMenu span{flex:1;min-width:70px;font-size:12px}#stage[data-dream="true"] #worldGate,#stage[data-swing="true"] #worldGate{display:none!important}
#worldGateNotice{position:absolute;left:50%;top:24%;transform:translateX(-50%);max-width:86%;z-index:9;background:#fff9ed;color:#405e61;border-radius:12px;padding:9px 14px;font-size:13px;pointer-events:none}#worldGateNotice[hidden]{display:none}
#worldPassage{position:absolute;inset:0;z-index:8;display:grid;place-items:center;pointer-events:none;opacity:0;transition:opacity .18s ease;background:radial-gradient(ellipse at 50% 42%,#fffdf5 0%,#e9f3ed 42%,#cbdde6 100%);color:#48656b;text-align:center}
#worldPassage[data-phase="departing"]{z-index:12;pointer-events:auto;opacity:1}
#worldPassage[data-phase="arriving"]{opacity:1}
#worldPassage[hidden]{display:none!important}
#worldPassage .passageWords{padding:20px;letter-spacing:.08em}#worldPassage strong{display:block;font-size:clamp(23px,4vw,34px);margin:9px 0 7px}#worldPassage small{font-size:12px;letter-spacing:.12em}
@media(prefers-reduced-motion:reduce){#worldPassage{transition:none}}
@media(max-width:480px){#worldGate .gateChoices{flex-wrap:wrap;justify-content:flex-end}#worldGate .gateChoices{grid-template-columns:repeat(2,minmax(0,1fr))}#worldGate button{min-width:84px;padding:0 8px}}
`;document.head.append(style);
const panel=document.createElement('section');panel.id='worldGate';panel.hidden=true;panel.setAttribute('aria-label',kind==='home'?'云门 · 选择去处':'归途云门');
const title=document.createElement('span');title.className='gateLabel';title.textContent=kind==='home'?'云门 · 随心往返':'云门 · 归心';panel.append(title);const buttons=document.createElement('div');buttons.className='gateChoices';panel.append(buttons);stage.append(panel);
const notice=document.createElement('div');notice.id='worldGateNotice';notice.hidden=true;notice.setAttribute('role','status');stage.append(notice);let noticeTimer=0;
const handoffKey='celestia:union:travel:v2:'+root.pathname,reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const allowed={quality:['auto','smooth','high'],joystick:['floating','fixed'],sky:['day','dusk','night'],view:['orbit','pan']};
let departing=false,departTimer=0,recoverTimer=0,arrivalTimer=0,received=null,applied=null,travelRecord=null,storageOK=true;
let sceneDisposed=false,lastPrefs=null,geometrySnapshot=[],departureSnapshot=null;
let echoMeshes=[],echoMats=[],echoObserver=null,echoStart=0,echoMeta={kind:null,active:false,created:0,disposed:0,materialsDisposed:0,triangles:0,elapsed:0,reduced:reduce,samples:[]};
const clone=v=>v==null?null:JSON.parse(JSON.stringify(v));
const passage=document.createElement('div');passage.id='worldPassage';passage.hidden=true;passage.setAttribute('role','status');const words=document.createElement('div');words.className='passageWords';const small=document.createElement('small'),heading=document.createElement('strong'),line=document.createElement('small');words.append(small,heading,line);passage.append(words);stage.append(passage);
function validPrefs(p){return !!p&&Object.keys(allowed).every(k=>allowed[k].includes(p[k]))}
function readPrefs(s){return {quality:s.quality||window.CELESTIA_PLATFORM?.quality,joystick:kind==='home'?s.joystickMode:s.joystick,sky:kind==='home'?s.atmosphere?.sky:s.sky,view:$('panMode')?.getAttribute('aria-pressed')==='true'?'pan':'orbit'}}
function showPassage(phase,to){passage.dataset.phase=phase;small.textContent=phase==='departing'?'云门 · 随风而行':'云门 · 已至';heading.textContent=destinations[to].label;line.textContent=phase==='departing'?'云海相送，山水有约':'不必匆忙，且随心漫游';passage.hidden=false;}
function clearReceipt(){try{sessionStorage.removeItem(handoffKey)}catch{storageOK=false}}
function takeReceipt(){try{const raw=sessionStorage.getItem(handoffKey);if(!raw)return null;sessionStorage.removeItem(handoffKey);if(raw.length>1024)return null;const v=JSON.parse(raw);if(!v||v.v!==2||v.to!==kind||v.from===kind||!Object.hasOwn(destinations,v.from)||!Number.isFinite(v.at)||Date.now()-v.at<0||Date.now()-v.at>120000||!validPrefs(v.prefs))return null;if(v.intent!==undefined&&!['journal','portal'].includes(v.intent))return null;if(v.intent==='portal'&&!((v.from==='snow'&&['home','peach'].includes(kind))||(v.from==='peach'&&['home','snow'].includes(kind))))return null;if(v.intent!=='journal'&&v.intent!=='portal'&&v.from!=='home'&&kind!=='home')return null;return {v:2,from:v.from,to:kind,at:v.at,prefs:Object.fromEntries(Object.keys(allowed).map(k=>[k,v.prefs[k]])),...(v.intent?{intent:v.intent}:{})}}catch{storageOK=false;return null}}
received=takeReceipt();if(received){showPassage('arriving',kind);if(received.intent==='journal')line.textContent='山水有相逢，故景依然';if(received.intent==='portal')line.textContent='推门而至，别有天地';}
function restorePrefs(s){if(!received)return;const p=received.prefs;if(!window.CELESTIA_TRAVEL?.receipt&&window.celestiaClock)window.celestiaClock.freeze(p.sky);else if(!window.celestiaClock&&received.intent==='journal'&&kind==='home'&&s.atmosphere?.auto===true)$('skyAuto')?.click();for(const [key,id] of [['quality','quality'],['joystick','joystickMode'],...(window.celestiaClock?[]:[['sky','skyMode']]),['view','panMode']]){for(let i=0;i<3&&readPrefs(state()||s)[key]!==p[key];i++){$(id)?.click()}}
applied=readPrefs(state()||s);
}
function hidePassage(){clearTimeout(arrivalTimer);passage.dataset.phase='';if(reduce){passage.hidden=true;return}arrivalTimer=setTimeout(()=>{passage.hidden=true},200)}
function showNotice(message){notice.textContent=message;notice.hidden=false;clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>notice.hidden=true,2600)}
function recover(){departing=false;departureSnapshot=null;clearReceipt();hidePassage();for(const b of document.querySelectorAll('#worldGate button,#worldGateMenu button'))b.disabled=false;showNotice('云路暂歇 · 请稍后再试')}

function state(){if(stopped||sceneDisposed)return null;return kind==='home'?window.celestiaState?.():kind==='peach'?window.peachState?.():kind==='snow'?window.snowState?.():kind==='jiangnan'?window.jiangnanState?.():window.realmState?.()}
// Root dream is the Star Dream Island object; only the two retreats expose a boolean dream flag.
function quiet(s){return kind==='home'?(s?.atmosphere?.quiet===true||s?.horizon?.quiet===true):s?.dream===true}
function menuIsOpen(s){const m=$('settingsMenu');return s?.menuOpen===true||!!(m&&!m.hidden)}
function available(s){return !!s&&s.frames>0&&!menuIsOpen(s)&&!s.done&&!s.seated&&!quiet(s)&&stage.dataset.swing!=='true'&&!s.life?.dialog&&!document.hidden&&$('loading')?.hidden&&$('rotatePrompt')?.hidden}
function travel(to,viaMenu,event,revisit=null,viaPortal=false){const s=state(),isJournal=!!revisit,p=viaPortal?(kind==='snow'?window.snowPortalState?.():kind==='peach'?window.peachPortalState?.():null):null;const permitted=viaPortal?event?.isTrusted===true&&((kind==='snow'&&['home','peach'].includes(to))||(kind==='peach'&&['home','snow'].includes(to)))&&p?.open&&p.near&&p.progress>=.999&&available(s):isJournal?event?.isTrusted===true&&journalOpen&&menuIsOpen(s)&&Object.hasOwn(destinations,to)&&to!==kind&&allowed.sky.includes(revisit.sky)&&revisit.world===to&&!quiet(s)&&!s.done&&!s.life?.dialog:event?.isTrusted===true&&choices.includes(to);if(!permitted||!ready||stopped||departing||!s||(kind!=='home'&&quiet(s))||stage.dataset.swing==='true')return;if(!viaMenu&&!viaPortal&&(!site||!available(s)||Math.hypot(s.position[0]-site[0],s.position[1]-site[1])>radius+.05))return;
if(navigator.onLine===false){showNotice('云路暂歇 · 联网后再前往');return}
const prefs=readPrefs(s),targetPrefs=isJournal?{...prefs,sky:revisit.sky}:prefs;const record={v:2,from:kind,to,at:Date.now(),prefs:targetPrefs,...(viaPortal?{intent:'portal'}:isJournal?{intent:'journal'}:{})};
let saved=false;try{if(validPrefs(targetPrefs)){sessionStorage.setItem(handoffKey,JSON.stringify(record));saved=true}else clearReceipt()}catch{storageOK=false}
if(viaPortal&&!saved){clearReceipt();showNotice('当前无法保存穿越交接，请稍后再试。');return}
if(isJournal&&!saved){clearReceipt();journalMessage.textContent='当前无法保存重游交接，请稍后再试。';return}
departing=true;lastPrefs=clone(prefs);travelRecord=record;departureSnapshot={from:kind,to,viaMenu,position:[...s.position],walkable:s.walkable,preferences:clone(prefs),trusted:event?.isTrusted===true,at:performance.now(),...(viaPortal?{intent:'portal'}:isJournal?{intent:'journal',targetSky:revisit.sky}:{})};
for(const b of document.querySelectorAll('#worldGate button,#worldGateMenu button'))b.disabled=true;
closeJournal();showPassage('departing',to);if(viaPortal)line.textContent='一门三境，山水相逢';if(isJournal)line.textContent='旧景重游，山水有相逢';const navigate=()=>{if(stopped)return;if(navigator.onLine===false){recover();return}try{if(window.CELESTIA_TRAVEL&&window.celestiaClock){void window.CELESTIA_TRAVEL.go(to,isJournal?'journal':viaPortal?'portal':'gate',isJournal?revisit.sky:null).then(ok=>{if(!ok)recover()})}else location.assign(destinations[to].url);recoverTimer=setTimeout(recover,15000)}catch{recover()}};
if(reduce)navigate();else departTimer=setTimeout(navigate,180);
}
if(kind==='snow')for(const to of ['home','peach'])$('snowDoor-'+to)?.addEventListener('click',e=>travel(to,false,e,null,true));
if(kind==='peach')for(const to of ['home','snow'])$('peachDoor-'+to)?.addEventListener('click',e=>travel(to,false,e,null,true));
function makeButton(to,viaMenu){const b=document.createElement('button');b.type='button';b.id=(viaMenu?'gateMenu-':'gate-')+to;b.dataset.to=to;b.textContent=(to==='home'?'返回':'前往')+destinations[to].label;b.addEventListener('click',e=>travel(to,viaMenu,e));return b}
for(const to of choices)buttons.append(makeButton(to,false));const menu=document.createElement('div');menu.id='worldGateMenu';const label=document.createElement('span');label.textContent='六境云门';$('freedomDestinations')?.remove();menu.append(label);for(const to of choices)menu.append(makeButton(to,true));$('settingsMenu')?.querySelector('.settingsScroll')?.prepend(menu);

/* Optional, private local journal. No automatic entries, remote calls, tracking or gameplay rewards. */
const journalKey='celestia:quiet-journal:v1:'+root.pathname;
const journalWorlds={home:{title:'云上六岛',mark:'云',line:'云山无尽，此心有归。'},peach:{title:'世外桃源',mark:'花',line:'一径桃花，风也温柔。'},snow:{title:'雪隐境',mark:'雪',line:'雪落无声，心中有暖。'}};
const journalSkies={day:'晴昼',dusk:'暮色',night:'星夜'};
let journalObserver=null,journalRows=[],journalStatus='closed',journalOpen=false,journalBox=null,journalToggle=null,journalInput=null,journalList=null,journalMessage=null,journalSave=null,journalPreview=null;
function readJournal(){
 try{const raw=localStorage.getItem(journalKey);if(raw===null)return {rows:[],status:'ok'};
  if(raw.length>18000)return {rows:[],status:'invalid'};
  const p=JSON.parse(raw);if(!p||p.v!==1||!Array.isArray(p.rows)||p.rows.length>12)return {rows:[],status:'invalid'};
  const seen=new Set();
  for(const x of p.rows){if(!x||typeof x.id!=='string'||!(/^[a-f0-9]{24}$/).test(x.id)||seen.has(x.id)||!Object.hasOwn(journalWorlds,x.world)||!Object.hasOwn(journalSkies,x.sky)||!Number.isSafeInteger(x.at)||x.at<0||x.at>8640000000000000||typeof x.note!=='string'||x.note.length>60)return {rows:[],status:'invalid'};seen.add(x.id)}
  return {rows:p.rows.map(x=>({id:x.id,world:x.world,sky:x.sky,at:x.at,note:x.note})),status:'ok'};
 }catch(e){return {rows:[],status:e instanceof SyntaxError?'invalid':'unavailable'}}
}
function writeJournal(rows){try{localStorage.setItem(journalKey,JSON.stringify({v:1,rows}));return true}catch{return false}}
function journalElement(tag,cls,txt){const e=document.createElement(tag);if(cls)e.className=cls;if(txt!==undefined)e.textContent=txt;return e}
function journalButton(id,txt){const b=journalElement('button','',txt);b.type='button';b.id=id;return b}
function revisitJournal(id,event){
 if(event?.isTrusted!==true||!journalOpen||departing)return;
 const latest=readJournal(),row=latest.rows.find(x=>x.id===id),s=state();
 if(latest.status!=='ok'||!row||!s||!menuIsOpen(s)||!ready||stopped||sceneDisposed||quiet(s)||s.done||s.life?.dialog||stage.dataset.swing==='true'){renderJournal('此页暂时无法重游。');return}
 if(row.world!==kind){
  if(navigator.onLine===false){journalMessage.textContent='云路暂歇 · 联网后再重游';return}
  travel(row.world,true,event,row);return;
 }
 // Same world: restore just the saved sky, with no position, camera or engine reset.
 if(window.celestiaClock){window.celestiaClock.freeze(row.sky);closeJournal();$('menuClose')?.click();showNotice('山水有相逢 · 重温此刻');return}
 if(kind==='home'&&s.atmosphere?.auto===true)$('skyAuto')?.click();
 for(let i=0;i<3&&readPrefs(state()||s).sky!==row.sky;i++)$('skyMode')?.click();
 if(readPrefs(state()||s).sky!==row.sky){renderJournal('暂时无法恢复这一刻的天色。');return}
 closeJournal();$('menuClose')?.click();showNotice('山水有相逢 · 重温此刻');
}
function currentJournalPage(){const s=state();if(!s||!ready||!menuIsOpen(s)||departing||stopped||sceneDisposed)return null;const sky=readPrefs(s).sky;return Object.hasOwn(journalSkies,sky)?{world:kind,sky}:null}
function renderJournal(message=''){
 const loaded=readJournal();journalRows=loaded.rows;journalStatus=loaded.status;
 const current=currentJournalPage();journalPreview.textContent=current?journalWorlds[current.world].title+' · '+journalSkies[current.sky]:'正在准备这一刻…';
 journalSave.disabled=!current||loaded.status!=='ok'||journalRows.length>=12;
 journalMessage.textContent=message||(loaded.status==='invalid'?'旧游记格式无法读取，原数据已保留。':loaded.status==='unavailable'?'当前浏览器无法读取游记。':journalRows.length>=12?'游记已满。可以自行移除旧页，不会自动覆盖。':'只留在此设备，不上传。');
 journalList.replaceChildren();
 if(!journalRows.length){journalList.append(journalElement('p','journalEmpty',loaded.status==='ok'?'尚无游记。喜欢这一刻，就留下一页。':'暂时无法显示游记。'));return}
 for(const row of journalRows){
  const theme=journalWorlds[row.world],card=journalElement('article','journalCard');card.dataset.world=row.world;card.dataset.id=row.id;
  const seal=journalElement('span','journalSeal',theme.mark);seal.setAttribute('aria-hidden','true');
  const content=journalElement('div','journalContent'),title=journalElement('strong','journalTitle',theme.title+' · '+journalSkies[row.sky]),note=journalElement('p','journalNote',row.note||theme.line);
  const stamp=journalElement('time','journalDate',new Date(row.at).toLocaleDateString('zh-CN',{year:'numeric',month:'long',day:'numeric'}));stamp.dateTime=new Date(row.at).toISOString();
  const remove=journalButton('journal-remove-'+row.id,'移除');remove.setAttribute('aria-label','移除这一页 · '+theme.title);let confirmed=false;
  remove.addEventListener('click',()=>{if(!confirmed){confirmed=true;remove.textContent='确认移除';return}const latest=readJournal();if(latest.status!=='ok'){renderJournal('无法读取原数据，未移除。');return}if(!writeJournal(latest.rows.filter(x=>x.id!==row.id))){renderJournal('未能保存更改，原游记保留。');return}renderJournal('这一页已移除。')});
  const revisit=journalButton('journal-revisit-'+row.id,row.world===kind?'重温天色':'重游此境');revisit.className='journalRevisit';revisit.setAttribute('aria-label',(row.world===kind?'重温天色 · ':'重游此境 · ')+theme.title+' · '+journalSkies[row.sky]);revisit.addEventListener('click',e=>revisitJournal(row.id,e));
  const rowActions=journalElement('div','journalPageActions');rowActions.append(revisit,remove);
  content.append(title,note,stamp,rowActions);card.append(seal,content);journalList.append(card);
 }
}
function closeJournal(){if(!journalBox)return;journalOpen=false;journalBox.hidden=true;journalToggle.setAttribute('aria-expanded','false');journalInput.value='';journalStatus='closed'}
function mountJournal(){
 const settings=$('settingsMenu'),scroll=settings?.querySelector('.settingsScroll');if(!scroll)return;
 const css=journalElement('style');css.textContent=`
#quietJournalRow{display:flex;align-items:center;justify-content:space-between;min-height:48px;gap:8px;border-bottom:1px solid #b5c6b580;padding:3px 0}
#quietJournalRow>span{font-size:13px;font-weight:600}#quietJournal[hidden]{display:none!important}
#quietJournal{color:#45615e;background:#f4f6ec;border:1px solid #ced8c9;border-radius:14px;padding:10px;margin:6px 0 10px;box-sizing:border-box;overflow-wrap:anywhere;touch-action:pan-y}
#stage #settingsMenu #quietJournalRow button,#stage #settingsMenu #quietJournal button{position:static!important;inset:auto!important;transform:none!important;margin:0!important;min-height:44px;height:auto!important;width:auto!important;min-width:76px;white-space:normal;line-height:1.3;padding:8px 12px;border-radius:12px;touch-action:manipulation}
#quietJournal h3{font-size:16px;margin:0 0 6px}#journalPreview{font-size:13px;color:#55766d;margin:4px 0 8px}
#journalInput{width:100%;min-height:48px;max-height:100px;box-sizing:border-box;padding:9px;border:1px solid #b6c8bc;border-radius:9px;background:#fffdf7;color:#354f48;font:inherit;font-size:16px;resize:vertical;touch-action:auto}
#quietJournal .journalActions{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin:8px 0}#journalSave{background:#d8eadb;color:#355842}#journalMessage,.journalEmpty{font-size:12px;margin:5px 0 8px;line-height:1.55}
#journalList{display:grid;gap:8px}#quietJournal .journalCard{display:flex;align-items:flex-start;gap:9px;min-width:0;padding:10px;border:1px solid #d5dfcf;border-radius:12px;background:#fcfdf5}
#quietJournal .journalCard[data-world="peach"]{background:#fff1f3;border-color:#e8cbd7}#quietJournal .journalCard[data-world="snow"]{background:#eff8fd;border-color:#c6dfe9}
#quietJournal .journalSeal{display:grid;place-items:center;flex:0 0 34px;height:34px;border-radius:50%;font-size:16px;background:#dce9da;color:#58776a}
#quietJournal [data-world="peach"] .journalSeal{background:#f4d6e2;color:#98637d}#quietJournal [data-world="snow"] .journalSeal{background:#d8eaf4;color:#527e94}
#quietJournal .journalContent{min-width:0;flex:1}#quietJournal .journalTitle{font-size:13px}#quietJournal .journalNote{white-space:pre-wrap;font-size:14px;line-height:1.55;margin:5px 0}
#quietJournal .journalDate{display:block;font-size:11px;color:#5f746c;margin-bottom:6px}#quietJournal .journalContent button{font-size:12px;background:#f9fbf6;color:#5c7165}#quietJournal .journalPageActions{display:flex;gap:8px;flex-wrap:wrap}#stage #settingsMenu #quietJournal .journalRevisit{background:#dceadb;color:#355c49}
`;document.head.append(css);
 const row=journalElement('div');row.id='quietJournalRow';row.append(journalElement('span','','三境游记'));journalToggle=journalButton('journalToggle','打开游记');journalToggle.setAttribute('aria-expanded','false');journalToggle.setAttribute('aria-controls','quietJournal');row.append(journalToggle);
 journalBox=journalElement('section');journalBox.id='quietJournal';journalBox.hidden=true;journalBox.setAttribute('aria-label','三境游记');
 const title=journalElement('h3','','一页云笺');journalPreview=journalElement('p');journalPreview.id='journalPreview';
 const label=journalElement('label','','留一句话（可不写）');label.htmlFor='journalInput';journalInput=journalElement('textarea');journalInput.id='journalInput';journalInput.maxLength=60;journalInput.rows=2;journalInput.placeholder='此刻，想留下些什么？';
 // Root binds Space for scene interactions. Text input owns its own keyboard events.
 for(const name of ['keydown','keyup','keypress'])journalInput.addEventListener(name,e=>{if(e.key!=='Escape')e.stopPropagation()});
 const actions=journalElement('div','journalActions');journalSave=journalButton('journalSave','留下一页');const close=journalButton('journalFold','收起');actions.append(journalSave,close);
 journalMessage=journalElement('p');journalMessage.id='journalMessage';journalMessage.setAttribute('role','status');journalList=journalElement('div');journalList.id='journalList';journalBox.append(title,journalPreview,label,journalInput,actions,journalMessage,journalList);
 // Existing settings menu owns pause, scroll and focus. No competing modal or HUD.
 const anchor=$('worldGateMenu');if(anchor){anchor.after(row,journalBox)}else scroll.prepend(row,journalBox);
 journalToggle.addEventListener('click',()=>{if(journalOpen){closeJournal();return}if(!currentJournalPage())return;journalOpen=true;journalBox.hidden=false;journalToggle.setAttribute('aria-expanded','true');renderJournal()});
 close.addEventListener('click',()=>{closeJournal();journalToggle.focus({preventScroll:true})});
 journalSave.addEventListener('click',()=>{const current=currentJournalPage(),latest=readJournal();if(!journalOpen||!current||latest.status!=='ok'||latest.rows.length>=12){renderJournal();return}
  let id;try{id=Array.from(crypto.getRandomValues(new Uint8Array(12)),b=>b.toString(16).padStart(2,'0')).join('')}catch{renderJournal('无法创建这一页。');return}
  const entry={id,...current,at:Date.now(),note:journalInput.value.trim().slice(0,60)};
  if(!writeJournal([entry,...latest.rows])){renderJournal('未能保存，请检查浏览器存储设置。');return}journalInput.value='';renderJournal('这一刻，已留在云笺中。')
 });
 journalObserver=new MutationObserver(()=>{if(settings.hidden||departing||stopped)closeJournal()});journalObserver.observe(settings,{attributes:true,attributeFilter:['hidden']});
 addEventListener('storage',event=>{if(event.key===journalKey&&journalOpen)renderJournal()});
}
if(original)mountJournal();

function makeHomeGate(B,s){const V=B.Vector3,C=B.Color3,mat=(name,color,glow)=>{const m=new B.StandardMaterial('UNION_'+name,s);m.diffuseColor=C.FromHexString(color);m.emissiveColor=m.diffuseColor.scale(glow);m.specularColor=new C(.12,.12,.12);mats.push(m);return m},jade=mat('jade','#D5E7D3',.14),gold=mat('rim','#DDBE83',.20),pink=mat('peach','#F0ABC5',.22),ice=mat('snow','#BBDDF4',.25);
const put=(q,x,y,z,m)=>{q.name='UNION_'+q.name;q.position.set(x,y,z);q.material=m;q.isPickable=false;q.receiveShadows=true;meshList.push(q);return q};
const [x,z]=site;put(B.MeshBuilder.CreateTorus('floor-ring',{diameter:1.27,thickness:.045,tessellation:24},s),x,.055,z,gold);
put(B.MeshBuilder.CreateTorus('moon-gate',{diameter:1.22,thickness:.095,tessellation:24},s),x,.94,z,jade).rotation.x=Math.PI/2;
for(const sign of [-1,1]){const p=put(B.MeshBuilder.CreateSphere(sign<0?'peach-light':'snow-light',{diameter:.23,segments:6},s),x+sign*.47,1.42,z,sign<0?pink:ice);p.scaling.y=1.25;put(B.MeshBuilder.CreateSphere('footstone',{diameter:1,segments:5},s),x+sign*.56,.085,z,gold).scaling.set(.23,.16,.25)}
}

/* Small original open-surface meshes: curved peach petal or six pointed ice arms.
   Shared geometry and material palette; no textures, collision, picking or shadows. */
function beginEcho(){
 if(kind!=='home'||!received||!['peach','snow'].includes(received.from)||sceneDisposed||stopped)return;
 const B=window.BABYLON,flower=received.from==='peach',type=flower?'petal':'snow',duration=reduce?4000:12000;
 let positions=[],indices=[];
 if(flower){
  positions=[0,0,.035, -.40,-.25,0, -.51,.15,.012, -.31,.49,0,0,.61,-.025,.31,.49,0,.51,.15,.012,.40,-.25,0,0,-.62,-.025];
  for(let i=1;i<=8;i++)indices.push(0,i,i===8?1:i+1);
 }else{
  for(let i=0;i<6;i++){const a=i*Math.PI/3,c=Math.cos(a),s=Math.sin(a),p=positions.length/3;
   positions.push(0,0,0, c*.48-s*.095,s*.48+c*.095,0,c*.78,s*.78,0,c*.48+s*.095,s*.48-c*.095,0);
   indices.push(p,p+1,p+2,p,p+2,p+3);
  }
 }
 const normals=[];B.VertexData.ComputeNormals(positions,indices,normals);
 const mesh=new B.Mesh('UNION_ECHO_'+type+'_0',scene),data=new B.VertexData();data.positions=positions;data.indices=indices;data.normals=normals;data.applyToMesh(mesh);
 const palette=flower?['#F4AFCB','#FAD9E3']:['#D8F1FF','#F4FBFF'];
 echoMats=palette.map((hex,i)=>{const m=new B.StandardMaterial('UNION_ECHO_'+type+'_mat_'+i,scene);m.diffuseColor=B.Color3.FromHexString(hex);m.emissiveColor=m.diffuseColor.scale(.72);m.disableLighting=true;m.backFaceCulling=false;m.specularColor.set(0,0,0);m.alpha=0;return m});
 echoMeshes=Array.from({length:12},(_,i)=>{const m=i===0?mesh:mesh.clone('UNION_ECHO_'+type+'_'+i);m.material=echoMats[i%2];m.isPickable=false;m.checkCollisions=false;m.receiveShadows=false;m.alwaysSelectAsActiveMesh=false;const size=(flower?.13:.16)+.012*(i%4);m.scaling.setAll(size);return m});
 echoMeta={kind:type,active:true,created:echoMeshes.length,disposed:0,materialsDisposed:0,triangles:echoMeshes.reduce((n,m)=>n+m.getTotalIndices()/3,0),elapsed:0,reduced:reduce,duration:duration/1000,samples:[],geometry:{positions:[...positions],indices:[...indices],normals:[...normals]},baseline:{meshes:scene.meshes.length-echoMeshes.length,materials:scene.materials.length-echoMats.length}};
 echoStart=performance.now();showNotice(flower?'桃源的花瓣，随你回来了。':'雪隐境的雪花，随你回来了。');
 echoObserver=scene.onBeforeRenderObservable.add(updateEcho);updateEcho();
}
function updateEcho(){
 if(stopped||sceneDisposed||!echoMeta.active)return;
 const t=(performance.now()-echoStart)/1000,limit=echoMeta.duration;echoMeta.elapsed=Math.min(t,limit);
 if(t>=limit){finishEcho();return}
 const motion=reduce?0:t;
 const alpha=Math.min(1,t/.65,(limit-t)/1.7)*.94;for(const m of echoMats)m.alpha=Math.max(0,alpha);
 for(const [i,m] of echoMeshes.entries()){
  const a=i*2.399963229728653,r=.62+.18*(i%5),phase=i*.73;
  const fall=reduce?0:motion*.068;
  m.position.set(Math.cos(a)*r+.20*Math.sin(phase+motion*.72),.38+((i*7)%12)*.107+.12*Math.sin(phase+motion*.58)-fall*.35,2.45+Math.sin(a)*r+.12*Math.cos(phase+motion*.55));
  m.rotation.set(.48+.46*Math.sin(phase+motion*.64),a+motion*.48,.3+.48*Math.cos(phase+motion*.56));
 }
 echoMeta.samples=echoMeshes.map(m=>({position:m.position.asArray(),rotation:m.rotation.asArray(),scale:m.scaling.asArray(),triangles:m.getTotalIndices()/3,pickable:m.isPickable,collision:m.checkCollisions}));echoMeta.alpha=alpha;
}
function finishEcho(){
 if(!echoMeta.active)return;echoMeta.active=false;
 if(!sceneDisposed&&scene){if(echoObserver)scene.onBeforeRenderObservable.remove(echoObserver);for(const m of echoMeshes){m.dispose(false,false);if(m.isDisposed())echoMeta.disposed++}for(const m of echoMats){m.dispose();echoMeta.materialsDisposed++}echoMeta.final={meshes:scene.meshes.length,materials:scene.materials.length};}
 echoObserver=null;echoMeshes=[];echoMats=[];echoMeta.alpha=0;echoMeta.samples=[];
}


// Jiangnan-only visual site proof against the real merged architectural triangles.
function quayViewProof(B,scene,eye,x,z,y){const from=B.Vector3.FromArray(eye),rows=[.45,1.05,1.4].map(h=>{const d=new B.Vector3(x,y+h,z).subtract(from),len=d.length();if(len<.08)return {h,clear:false,hit:'eye-too-close'};const ray=new B.Ray(from,d.scale(1/len),len-.05),hit=scene.pickWithRay(ray,m=>m.name.startsWith('JIANGNAN_ART_')&&/lime-plaster|ink-tile|tile-eave|courtyard|old-cedar|dark-timber|stone-plinth|warm-plaster|lacquer-red|indigo-cloth|bamboo/.test(m.material?.name||''),false);return {h,clear:!hit?.hit,hit:hit?.pickedMesh?.name||null,distance:hit?.hit?hit.distance:null}});return {eye:[...eye],rows,clear:rows.every(q=>q.clear)}}
// Reuse the previously verified Jiangnan quay coordinate, but revalidate against live geometry.
let selectionTiming=null,selectionInput=null,quayCache=null;
function chooseReturnSite(B,s,st,fast=true){
 const probe=kind==='jiangnan'?window.jiangnanProbe:window.realmProbe;if(typeof probe!=='function')return null;
 const began=performance.now(),counts={candidates:0,probes:0,rays:0},start=st.position,compact=kind==='jiangnan',dirs=compact?[[-1,0],[-1,-.2],[-.8,.3],[0,-1]]:[[0,-1],[-1,0],[1,0],[0,1]];
 const sectors=compact?64:16,candidates=[...dirs,...Array.from({length:sectors},(_,i)=>[Math.cos(i*2*Math.PI/sectors),Math.sin(i*2*Math.PI/sectors)])];
 const distances=compact?[1.05,1.4,1.75,2.15,2.5,3,3.5,4]:[1.75,2.15,2.5,1.4];
 const checked=(x,z)=>{counts.probes++;return probe(x,z)};
 function check(x,z,scale){counts.candidates++;const p=checked(x,z),footprintRadius=(compact?.76:.74)*scale;
  if(!p.walkable||compact&&x>start[0]+.1)return null;
  const rim=Array.from({length:16},(_,i)=>checked(x+footprintRadius*Math.cos(i*Math.PI/8),z+footprintRadius*Math.sin(i*Math.PI/8)));
  if(!rim.every(q=>q.walkable&&Math.abs(q.surface-p.surface)<.22))return null;
  const line=Array.from({length:19},(_,i)=>checked(start[0]+(x-start[0])*i/18,start[1]+(z-start[1])*i/18));
  if(!line.every(q=>q.walkable))return null;
  let view=null;if(compact&&st.camera?.position){counts.rays+=3;view=quayViewProof(B,s,[st.camera.position[0]+x-start[0],st.camera.position[1]+p.surface-st.surface,st.camera.position[2]+z-start[1]],x,z,p.surface)}
  if(compact&&!view?.clear)return null;
  return {site:[x,z],modelScale:scale,proof:{start:[...start],line,rim,y:p.surface,modelScale:scale,footprintRadius,...(compact?{view}:{})}};
 }
 const finish=(result,method)=>({result,method,ms:performance.now()-began,...counts});
 let attempted=false;
 if(fast&&compact&&Math.hypot(start[0]-7,start[1]-4.675264540980383)<1e-7){attempted=true;const known=check(start[0]-1.05,start[1],.8);if(known)return finish(known,'verified-site')}
 for(const scale of compact?[1,.8,.65,.55]:[1])for(const distance of distances)for(const [dx,dz] of candidates){
  const n=Math.hypot(dx,dz),x=start[0]+dx/n*distance,z=start[1]+dz/n*distance;
  if(attempted&&scale===.8&&Math.abs(x-(start[0]-1.05))<1e-9&&Math.abs(z-start[1])<1e-9)continue;
  const result=check(x,z,scale);if(result)return finish(result,'search');
 }
 return finish(null,'none');
}
function cachedQuayView(B,s,st){const p=st.camera.position,key=JSON.stringify([p,st.position,st.surface]);if(quayCache?.key===key)return quayCache.value;const value=quayViewProof(B,s,p,st.position[0],st.position[1],st.surface);quayCache={key,value};return value}
function makeReturnGate(B,s,st){selectionInput=kind==='jiangnan'?{position:[...st.position],surface:st.surface,camera:{position:[...st.camera.position]}}:null;
 const selected=chooseReturnSite(B,s,st,true);if(!selected?.result)return;
 const {result,...timing}=selected;selectionTiming=timing;site=result.site;siteProof=result.proof;const modelScale=result.modelScale;
const jade=new B.StandardMaterial('UNION_RETURN_JADE',s),gold=new B.StandardMaterial('UNION_RETURN_GOLD',s);jade.diffuseColor=B.Color3.FromHexString('#d6e7d3');jade.emissiveColor=jade.diffuseColor.scale(.24);gold.diffuseColor=B.Color3.FromHexString('#dfbf85');gold.emissiveColor=gold.diffuseColor.scale(.24);mats.push(jade,gold);
const [x,z]=site,y=siteProof.y,put=(name,m,h,mat)=>{m.name='UNION_RETURN_'+name;m.position.set(x,y+h*modelScale,z);m.scaling.setAll(modelScale);m.material=mat;m.isPickable=false;m.checkCollisions=false;meshList.push(m);return m};
put('floor',B.MeshBuilder.CreateTorus('floor',{diameter:1.22,thickness:.035,tessellation:24},s),.035,gold);
put('arch',B.MeshBuilder.CreateTorus('arch',{diameter:1.4,thickness:.075,tessellation:24},s),.91,jade).rotation.x=Math.PI/2;
for(const sign of [-1,1]){const m=put('foot-'+sign,B.MeshBuilder.CreateSphere('foot',{diameter:.20,segments:5},s),.10,gold);m.position.x+=sign*.66*modelScale}
}

function tick(){if(stopped||!scene)return;const now=performance.now();if(now-last<120)return;last=now;const s=state();if(!s)return;lastPrefs=readPrefs(s);near=!!site&&s.walkable&&Math.hypot(s.position[0]-site[0],s.position[1]-site[1])<=radius;const ok=available(s);reason=!ok?(quiet(s)?'quiet':menuIsOpen(s)?'menu':s.done?'done':stage.dataset.swing==='true'?'swing':s.life?.dialog?'dialog':document.hidden?'hidden':'loading-or-rotate'):near?'near':'far';panel.hidden=!ok||!near;}
function start(){if(stopped)return;const s=state(),B=window.BABYLON;if(!s||!s.frames||!B||!B.EngineStore.LastCreatedScene){if($('retry')?.hidden===false){reason='load-failed';hidePassage();return}raf=requestAnimationFrame(start);return}
scene=B.EngineStore.LastCreatedScene;scene.onDisposeObservable.addOnce(()=>{sceneDisposed=true;echoMeta.active=false;echoObserver=null;echoMeshes=[];echoMats=[]});scene.getEngine().onDisposeObservable.addOnce(()=>{sceneDisposed=true});if(kind==='home')makeHomeGate(B,scene);else if(!original)makeReturnGate(B,scene,s);geometrySnapshot=meshList.map(m=>({name:m.name,position:m.position.asArray(),triangles:m.getTotalIndices()/3,finite:m.getVerticesData(BABYLON.VertexBuffer.PositionKind).every(Number.isFinite),pickable:m.isPickable,collision:m.checkCollisions,valid:m.getIndices().every(i=>i>=0&&i<m.getTotalVertices())}));restorePrefs(s);lastPrefs=readPrefs(state()||s);if(received)hidePassage();ready=true;beginEcho();observer=scene.onAfterRenderObservable.add(tick);tick();}
// Diagnostics are pure cached data once disposal begins. Never query a destroyed shadow map or mesh.
window.celestiaGateSelectionBenchmark=()=>{if(kind!=='jiangnan'||!scene||!selectionInput||stopped||sceneDisposed)return null;return [false,true,false].map(fast=>chooseReturnSite(BABYLON,scene,selectionInput,fast))};
window.celestiaGateState=()=>{const live=!stopped&&!sceneDisposed;const s=live?state():null;if(s)lastPrefs=readPrefs(s);return {kind,ready,near,reason,visible:live&&!panel.hidden,passage:{departing,phase:passage.dataset.phase||'',visible:live&&!passage.hidden,received:clone(received),applied:clone(applied),travel:clone(travelRecord),storageOK,reduced:reduce},preferences:clone(lastPrefs),departure:clone(departureSnapshot),echo:clone(echoMeta),journal:{open:journalOpen,status:journalStatus,visible:!!journalBox&&!journalBox.hidden},site:site?[...site]:null,siteProof:clone(siteProof),quayView:kind==='jiangnan'&&site&&s?.camera?.position&&live?cachedQuayView(BABYLON,scene,s):null,selectionTiming:clone(selectionTiming),radius,stopped,sceneDisposed,diagnosticSource:live?'live':'cached',meshes:geometrySnapshot.length,triangles:geometrySnapshot.reduce((n,m)=>n+m.triangles,0),liveTriangles:live?geometrySnapshot.reduce((n,m)=>n+m.triangles,0):0,materials:mats.length,geometry:clone(geometrySnapshot)}};
addEventListener('pagehide',()=>{closeJournal();journalObserver?.disconnect();finishEcho();stopped=true;cancelAnimationFrame(raf);clearTimeout(noticeTimer);clearTimeout(departTimer);clearTimeout(recoverTimer);clearTimeout(arrivalTimer);if(!sceneDisposed&&scene&&observer)scene.onAfterRenderObservable.remove(observer);observer=null;scene=null;panel.hidden=true;},{once:true});
// Original runtimes dispose on pagehide; a BFCache restore must create a new valid document.
addEventListener('pageshow',e=>{if(e.persisted)location.reload()});raf=requestAnimationFrame(start);
})();