/* ---------- online: Google Sheet via Apps Script ---------- */
// 貼上你部署好的 Apps Script 網頁應用程式網址（結尾是 /exec）。留空 = 離線模式，只存在自己的瀏覽器。
const API_URL='https://script.google.com/macros/s/AKfycbw5R6TD88UJdtlwwne0PorI8zFEj0rW5BtMzlMOhEzaspLxSMzg-f6k5QPrM80QCNBb/exec';
const PID=store.get('vortex_pid','')||(()=>{const id='p'+Math.random().toString(36).slice(2)+Date.now().toString(36);store.set('vortex_pid',id);return id})();
let NAME=store.get('vortex_name','');
const num=(x,max=1e7)=>Math.max(0,Math.min(max,Math.floor(Number(x)||0)));
async function api(body){const r=await fetch(API_URL,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(body)});return r.json()}
async function apiGet(q){const r=await fetch(API_URL+'?'+new URLSearchParams(q));return r.json()}
/* ---------- 成績上傳：先存手機，再排隊送出 ----------
   一位玩家、一種模式、一個賽日只留最高分，最多 10 筆。伺服器確認後才刪掉那一筆。
   失敗後 2、6、15 秒各重試一次，還是不行就留著，等玩家按「重試」、恢復連線或下次打開。 */
const QKEY='vortex_sendq',QW={wait:[2000,6000,15000],limit:5000,abort:12000};
let SQ=[],sqBusy=false,sqTimer=0;const NET={}; // NET：每個榜目前的狀態，結算畫面照它顯示
const sqKey=e=>e.m+'|'+e.d,sqSave=()=>store.set(QKEY,SQ);
const dayNo=d=>Date.UTC(Math.floor(d/10000),Math.floor(d/100)%100-1,d%100)/864e5;
function sqLoad(){ // 換了帳號、恢復別的存檔，或已經過期的都不送
  const a=store.get(QKEY,[]);
  SQ=(Array.isArray(a)?a:[]).filter(e=>e&&e.id===PID&&(e.m==='sprint'||e.m==='submit')&&Number.isInteger(e.s)&&Math.abs(dayNo(e.d)-dayNo(today()))<=1).map(e=>({...e,tr:0,at:0}));
  if(Array.isArray(a)&&a.length)sqSave();
  sqRun()
}
function sqAdd(m,d,s,b,ms){
  const it={id:PID,m,d,s,b,run:S.runId,ms:Math.max(0,Math.min(864e5,Math.round(ms)))/* 暫停放過夜也算一天內 */,n:1,tr:0,at:0},i=SQ.findIndex(e=>sqKey(e)===sqKey(it));
  if(i<0)SQ.push(it);
  else{const o=SQ[i];it.at=o.lim>Date.now()?o.lim:0;it.lim=o.lim;it.n=o.n+1;if(s>o.s)SQ[i]=it;else Object.assign(o,{n:it.n,tr:0,at:it.at})}
  while(SQ.length>10)SQ.splice(SQ.reduce((w,e,j)=>e.d<SQ[w].d?j:w,0),1);
  if(SET.stat){STA.due++;staSave()}
  NET[sqKey(it)]={st:'send'};sqSave();S.nk=sqKey(it);sqRun()
}
async function sqRun(){
  clearTimeout(sqTimer);if(sqBusy||!API_URL||NOSAVE)return;
  const now=Date.now(),e=SQ.find(q=>q.tr<4&&q.at<=now);
  if(!e){const w=SQ.filter(q=>q.tr<4);if(w.length)sqTimer=setTimeout(sqRun,Math.max(100,Math.min(...w.map(q=>q.at))-now));sqPaint();return}
  const k=sqKey(e),sent={run:e.run,n:e.n};
  if(navigator.onLine===false){e.tr=4;NET[k]={st:'off'};sqPaint();sqRun();return}
  sqBusy=true;NET[k]={st:'send'};sqPaint();
  let r=null;const ac2=new AbortController(),to=setTimeout(()=>ac2.abort(),QW.abort);
  try{r=await(await fetch(API_URL,{method:'POST',signal:ac2.signal,headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({...e.b,a:e.m,id:PID,name:NAME||'匿名',d:e.d,s:e.s,runId:e.run,clientVersion:CUR,elapsedMs:e.ms})})).json()}catch(er){}
  clearTimeout(to);sqBusy=false;
  const i=SQ.findIndex(q=>sqKey(q)===k),cur=SQ[i],same=cur&&cur.run===sent.run,drop=()=>{if(same){SQ.splice(i,1);sqSave()}};
  if(r&&r.ok){
    drop();STA.ack+=same?cur.n:sent.n;STA.ack=Math.min(STA.ack,STA.due);staSave();if(cur&&!same){cur.n=Math.max(1,cur.n-sent.n);sqSave()}
    NET[k]={st:cur&&!same?'send':'ok',rank:num(r.rank),total:num(r.total),best:Math.max(num(r.best),e.s)};
    if(cur&&!same){cur.lim=cur.at=Date.now()+QW.limit}
  }else if(r&&r.error==='unknown action'){drop();NET[k]={st:'none'}}
  else if(r&&r.code==='INVALID_RESULT'){drop();NET[k]={st:'bad'}}
  else if(cur){
    const slow1=r&&r.error==='too fast',w=Math.max(QW.wait[cur.tr]||0,slow1?Math.max(QW.limit,num(r.retryAfterMs)):0);
    cur.tr++;cur.at=Date.now()+w;if(slow1)cur.lim=cur.at;
    NET[k]={st:cur.tr>=4?'fail':'wait'}
  }
  sqPaint();sqRun()
}
function sqRetry(){const now=Date.now();for(const e of SQ){e.tr=0;e.at=e.lim>now?e.lim:0;NET[sqKey(e)]={st:'send'}}sqPaint();sqRun()}
addEventListener('online',sqRetry);
/* 只有「現在開著的那一局結算」才更新文字，晚到的回應不會蓋到新的一局 */
function sqPaint(){
  const p=$('netS'),b=$('netR');if(mode!=='over'||!S)return;
  const n=S.nk?NET[S.nk]:null,race=!!S.fast,bn=race?'極速榜':'排行榜';let t=S.netMsg||'';
  if(n&&n.txt)t=n.txt;else if(n)t=n.st==='send'?`正在更新${bn}…`:n.st==='wait'?'連線不太順，等一下自動再送':n.st==='off'?'目前沒有網路，分數先留著，連上後會自動再送':
    n.st==='fail'?'尚未上榜，分數先留著':n.st==='none'?'本局只計個人紀錄':n.st==='bad'?'這局的成績沒有通過檢查，只計個人紀錄':
    (n.rank?`今日第 ${n.rank} 名`+(n.total?`（共 ${n.total} 人）`:''):'已更新今日最佳')+(n.best>S.score?`　今日最佳 ${n.best} 分`:'');
  p.textContent=t;b.style.display=n&&(n.st==='fail'||n.st==='off'||n.st==='wait')?'':'none'
}

/* ---------- 遊玩摘要：每局最多送一筆，沒有暱稱和玩家編號，設定可以關 ---------- */
const TKEY='vortex_stat';let staOff=false,lastOver=0,errNote='',STA=null;
const staSave=()=>store.set(TKEY,STA);
{const q=store.get(TKEY,null);STA=q&&typeof q.u==='string'&&/^u[a-z0-9]{8,30}$/.test(q.u)?{u:q.u,first:num(q.first,99999999)||today(),due:num(q.due),ack:num(q.ack)}:{u:'u'+[...crypto.getRandomValues(new Uint8Array(12))].map(v=>(v%36).toString(36)).join(''),first:today(),due:0,ack:0}}
// 錯誤只記種類、所在模式和行數，不記內容
addEventListener('error',e=>{const n=e.error&&e.error.name;if(!errNote&&/^[A-Za-z]{3,20}$/.test(n||''))errNote=n+'.'+(S?S.kind:mode)+'.'+num(e.lineno,99999)});
const statNew=()=>({pt:0,down:-1,hit:-1,ra:0,rf:0,off:[],pick:[],by:'',re:lastOver&&performance.now()-lastOver<30000?1:0});
function statSend(why){
  if(S?.rush)return;
  const m=S&&S.m;if(!m||m.done)return;m.done=1;if(why!=='quit'&&why!=='restart')lastOver=performance.now();
  if(!API_URL||!SET.stat||staOff)return;
  const due=STA.due,ack=STA.ack;staSave();
  api({a:'stat',u:STA.u,first:STA.first,v:CUR,kind:S.kind,why,s:S.score,sec:Math.round(m.pt),w:S.wave,fh:m.hit<0?-1:Math.round((m.hit-Math.max(0,m.down))*1000),
    step:S.tut&&!S.prac?S.tut.i+1:0,re:m.re,ra:m.ra,rf:m.rf,off:m.off,pick:m.pick,nat:S.wind?S.wind.natural:0,by:m.by,lite:SET.lite?1:0,due,ack,err:errNote})
    .then(r=>{if(r&&r.ok){STA.due=Math.max(0,STA.due-due);STA.ack=Math.max(0,STA.ack-ack);errNote='';staSave()}else if(r&&r.error==='unknown action')staOff=true}).catch(()=>{})
}
async function loadBoard(kind){
  const L=$('blist'),note=$('bnote');L.innerHTML='';
  if(!API_URL){note.textContent='目前是離線模式，看不到排行榜。';return}
  note.textContent='載入中…';
  try{const turn=fastLoad,r=await apiGet({a:'board',kind,d:today(),me:PID});if(turn!==fastLoad)return;const champ=kind==='week'&&r.champ?`上週冠軍：${String(r.champ).slice(0,16)}　`:'';const rows=(r.rows||[]).slice(0,30);
    if(!rows.length){note.textContent=(kind==='week'&&r.champ?`上週冠軍：${r.champ}　`:'')+(kind==='day'?'今天還沒有人上榜，玩一場每日挑戰搶第一！':kind==='week'?'本週還沒有人上榜':'還沒有紀錄');return}
    const mine=rows.findIndex(x=>x.me);
    note.textContent=champ+(mine>=0?`你目前第 ${mine+1} 名（共 ${num(r.total)} 人）`:(kind!=='all'?'玩一場每日挑戰就會上榜':''))+(kind==='week'?'　每週一重置':'');
    L.innerHTML=rows.map((x,i)=>{const cards=String(x.c||'').split(',').map(c=>CN[c]?.n||(c[0]==='x'?skTag(c):'')).filter(Boolean).join('、');
      return`<div class="${x.me?'me':''}"><i>${i+1}</i><span>${esc(x.me?'你（'+(x.name||'匿名')+'）':(x.name||'匿名'))}<small>${kind==='day'?`第 ${num(x.w,999)} 關・${esc(cards||'沒拿卡')}`:kind==='week'?'本週每日挑戰最佳':'每日挑戰最佳'}</small></span><b>${num(x.s)}</b></div>`}).join('');
  }catch(e){note.textContent='排行榜暫時讀不到，稍後再試'}
}

