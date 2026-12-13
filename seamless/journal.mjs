// Extracted from the accepted original world-gates.js journal. Same schema, key, UI, validation and limits.
export function mountJournal(kind,realm,root,signal,travel,canTravel){
 if(!['home','peach','snow'].includes(kind))return null;
 const stage=realm.scope,$=id=>stage.querySelector('#'+id),state=()=>realm.state(),menuIsOpen=s=>s?.menuOpen===true||!$('settingsMenu').hidden,readPrefs=s=>({sky:kind==='home'?s.atmosphere?.sky:s.sky});
 let noticeTimer;
 function showNotice(txt){let n=$('journalNotice');if(!n){n=document.createElement('div');n.id='journalNotice';n.setAttribute('role','status');n.style.cssText='position:absolute;top:24%;left:50%;transform:translateX(-50%);z-index:9;background:#fff9ed;color:#405e61;border-radius:12px;padding:9px 14px;font-size:13px;pointer-events:none';stage.append(n)}n.textContent=txt;n.hidden=false;clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>n.hidden=true,1800)}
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
 if(event?.isTrusted!==true||!journalOpen||!canTravel())return;
 const latest=readJournal(),row=latest.rows.find(x=>x.id===id),s=state(),q=realm.quickState();
 if(latest.status!=='ok'||!row||!s||!menuIsOpen(s)||!realm.active||!q.walkable||q.dream||q.seated||q.dialog||q.portalOpen||s.done||s.life?.dialog||stage.dataset.swing==='true'){renderJournal('此页暂时无法重游。');return}
 if(row.world!==kind){
  if(navigator.onLine===false){journalMessage.textContent='云路暂歇 · 联网后再重游';return}
  closeJournal();travel(row.world,{trusted:true,viaMenu:true,viaJournal:true,journalSky:row.sky,click:performance.timeOrigin+event.timeStamp,pointer:performance.timeOrigin+event.timeStamp,handler:performance.timeOrigin+performance.now(),position:q.position});return;
 }
 realm.api.celestiaClock.freeze(row.sky);closeJournal();$('menuClose')?.click();showNotice('山水有相逢 · 重温此刻');
}
function currentJournalPage(){const s=state();if(!s||!canTravel()||!realm.active||!menuIsOpen(s))return null;const sky=readPrefs(s).sky;return Object.hasOwn(journalSkies,sky)?{world:kind,sky}:null}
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
`;stage.append(css);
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
 journalObserver=new MutationObserver(()=>{if(settings.hidden||!realm.active)closeJournal()});journalObserver.observe(settings,{attributes:true,attributeFilter:['hidden']});
 window.addEventListener('storage',event=>{if(event.key===journalKey&&journalOpen&&realm.active)renderJournal()},{signal});
}

 mountJournal();
 function dispose(){closeJournal();journalObserver?.disconnect();clearTimeout(noticeTimer)}
 signal.addEventListener('abort',dispose,{once:true});
 return {close:closeJournal,inspect:()=>({open:journalOpen,status:journalStatus,rows:journalRows.length})};
}
