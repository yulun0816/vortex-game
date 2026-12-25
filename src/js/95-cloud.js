/* ---------- 雲端存檔（只有 GitHub 版） ----------
   進度先存手機，每局結束後再傳一份到試算表的 saves 工作表。一個存檔代碼一列。
   rev 版本、ep 管理者重置／還原的次數、ra 重置時間、dirty 有還沒上傳的進度 */
const CKEY='vortex_cloud',CSKIP=[CKEY,'vortex_set','vortex_seenver',QKEY,TKEY,WKEY,AKEY,'vortex_here']/* 待送成績和摘要只屬於這台裝置 */;
let CLD=store.get(CKEY,null),cldOff='',cldBusy=0,cldLast=0,cldFail=0,cldWait=null,cldAsk=null,cldTxt='';
const cldRand=n=>{const A='ABCDEFGHJKLMNPQRSTUVWXYZ23456789',u=new Uint8Array(n);crypto.getRandomValues(u);return[...u].map(x=>A[x%32]).join('')};
const cldFmt=s=>{s=String(s).toUpperCase().replace(/[^A-Z0-9]/g,'');return/^[A-HJ-NP-Z2-9]{12}$/.test(s)?`風-${s.slice(0,4)}-${s.slice(4,8)}-${s.slice(8)}`:''};
const cldKeep=()=>{if(!NOSAVE)try{localStorage.setItem(CKEY,JSON.stringify(CLD))}catch(e){}};
const cldHas=()=>!!(raceRows().length||store.get('vortex_tutseen',0)||store.get('vortex_best',0)||total>0||cuSum()||CUL.f);
const cldData=()=>{const d={};vxKeys().sort().forEach(k=>{if(!CSKIP.includes(k))d[k]=localStorage.getItem(k)});return JSON.stringify(d)};
const cldSum=()=>`${cuRank()}・福氣 ${CUL.f}・修行 ${cuSum()} 級・故事 ${Object.values(NDATA).reduce((a,b)=>a+(+b||0),0)} 星・最高 ${store.get('vortex_best',0)}`;
{const set0=store.set;store.set=(k,v)=>{let a=null;try{a=localStorage.getItem(k)}catch(e){}set0(k,v);if(CLD&&!CSKIP.includes(k)&&!CLD.dirty){let b=null;try{b=localStorage.getItem(k)}catch(e){}if(a!==b){CLD.dirty=1;cldKeep()}}}} // 進度有變就記下來，等這局結束再上傳
function cldInit(){if(CLD&&cldFmt(CLD.code))return true;if(!cldHas())return false;CLD={code:cldFmt(cldRand(12)),dev:'d'+cldRand(8),rev:0,ep:0,ra:0,dirty:1,at:0};cldKeep();return true}
function cldApply(r,code){ // 用雲端的進度取代這台；data 是空的代表被重置
  let d={};if(r.data){try{d=JSON.parse(r.data)}catch(e){return false}if(!d||typeof d!=='object')return false}
  const c={code:code||CLD.code,dev:(CLD&&CLD.dev)||'d'+cldRand(8),rev:r.rev,ep:r.ep,ra:r.ra||0,dirty:0,at:r.at||0};
  NOSAVE=1;try{vxKeys().forEach(k=>{if(!CSKIP.includes(k))localStorage.removeItem(k)});
    for(const k in d){const v=d[k];if(!/^vortex_[a-z0-9_]{1,40}$/.test(k)||CSKIP.includes(k)||typeof v!=='string')continue;try{JSON.parse(v)}catch(e){continue}localStorage.setItem(k,v)}
    localStorage.setItem(CKEY,JSON.stringify(c));sessionStorage.setItem('vortex_msg',r.data?'已載入雲端進度':'進度已重置，重新開始')}catch(e){NOSAVE=0;return false}
  location.reload();return true}
async function cldPull(why){const r=await api({a:'load',code:CLD.code});if(!r||!r.ok||r.none)return;if(mode==='start')cldApply(r);else cldWait=r} // 正在玩就等回到主選單再換
function cldShow(r){cldAsk=r;$('cldA').textContent=cldSum();$('cldB').textContent=(r.empty?'（空的）':r.sum)+(r.at?`　${cldTime(r.at)} 存的`:'');show('cldv')}
const cldTime=t=>{const d=new Date(t);return`${d.getMonth()+1}/${d.getDate()} ${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`};
async function cldPush(o={}){if(!API_URL||cldOff||cldBusy||NOSAVE||cldWait||(cldAsk&&!o.force)||!cldInit())return;cldBusy=1;cldLast=Date.now();const data=cldData();
  try{const r=await fetch(API_URL,{method:'POST',keepalive:!!o.bye&&data.length<50000,headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({a:'save',code:CLD.code,dev:CLD.dev,rev:CLD.rev,ep:CLD.ep,id:PID,name:NAME||'匿名',sum:cldSum(),data,force:o.force?1:0})}).then(r=>r.json());
    cldFail=0;if(r.error==='unknown action')cldOff='雲端存檔暫時無法使用，進度先存在手機';else if(r.error)throw r.error;
    else if(r.forced)await cldPull();else if(r.conflict){if(mode==='start')cldShow(r);else cldLast=0}
    else{CLD.rev=r.rev;CLD.ep=r.ep;CLD.at=Date.now();if(cldData()===data)CLD.dirty=0;cldKeep()}
  }catch(e){cldFail++}cldBusy=0;cldUI()}
async function cldSync(){if(!API_URL)return;if(!cldInit())return;cldBusy=1;
  try{const r=await api({a:'sync',code:CLD.code,dev:CLD.dev});cldFail=0;
    if(r.error==='unknown action')cldOff='雲端存檔暫時無法使用，進度先存在手機';else if(r.error)throw r.error;
    else if(r.none)CLD.dirty=1;
    else if(r.ep>CLD.ep)await cldPull();
    else if(r.rev>CLD.rev&&r.dev!==CLD.dev){if(!CLD.dirty)await cldPull();else if(mode==='start')cldShow(r)}
    else if(r.rev>CLD.rev){CLD.rev=r.rev;cldKeep()}
  }catch(e){cldFail++}cldBusy=0;cldUI()}
function cldUI(){if(!$('cldS'))return;const on=API_URL&&!cldOff&&CLD&&CLD.at;$('cldS').textContent=!API_URL?'離線模式，沒有雲端存檔':cldOff?cldOff:!CLD?'玩完第一局就會自動開始存':cldFail?'現在連不上，進度先存在手機，稍後自動再傳':!CLD.at?'準備上傳中…':`${CLD.dirty?'有新進度，稍後自動上傳':'已存到雲端'}（${cldTime(CLD.at)}）`;
  $('cldC').textContent=on?CLD.code:'';$('cldCopy').style.display=on?'':'none';$('cldIn').disabled=!!cldOff||!API_URL}
$('cldCopy').addEventListener('click',async()=>{try{await navigator.clipboard.writeText(CLD.code);toast('存檔代碼已複製，請收好，不要給別人')}catch(e){toast('複製失敗，請截圖保存代碼')}});
$('cldIn').addEventListener('input',()=>{cldTxt='';$('cldGo').textContent='查詢';$('cldN').textContent=''});
$('cldGo').addEventListener('click',async()=>{const n=$('cldN'),c=cldFmt($('cldIn').value),b=$('cldGo');if(!c){n.textContent='代碼格式不對，應該像 風-ABCD-EFGH-JKMN（沒有 0、1、I、O）';return}
  if(CLD&&c===CLD.code&&!cldTxt){n.textContent='這就是這台手機正在用的代碼';return}
  b.disabled=true;n.textContent='連線中…';try{const r=await api({a:'load',code:c});
    if(r.error)n.textContent=r.error==='unknown action'?'雲端存檔尚未開通':'讀取失敗，稍後再試';else if(r.none||!r.data)n.textContent='找不到這個代碼的進度，請確認有沒有打錯';
    else if(cldTxt!==c){cldTxt=c;b.textContent='確定載入';n.textContent=`找到了：${r.sum}（${cldTime(r.at)}）。載入後會取代這台的進度（${cldSum()}），再按一次確定。`+(CLD&&CLD.at?`這台原本的代碼是 ${CLD.code}，想回來可以再輸入。`:'')}
    else if(!cldApply(r,c))n.textContent='載入失敗，目前的進度沒有被改動'}catch(e){n.textContent='連不上，稍後再試'}b.disabled=false});
$('cldUp').addEventListener('click',()=>{cldAsk=null;startMenu();cldPush({force:1}).then(()=>toast(cldFail?'連不上，稍後會再試':'已保留這台的進度'))});
$('cldDn').addEventListener('click',async()=>{$('cldQ').textContent='載入中…';try{const r=await api({a:'load',code:CLD.code});if(!r.ok||r.none||!cldApply(r))throw 0}catch(e){$('cldQ').textContent='載入失敗，請稍後再試'}});
setInterval(()=>{if(cldWait&&mode==='start'){const r=cldWait;cldWait=null;cldApply(r);return}if(CLD&&!CLD.dirty)return;if(mode!=='play'&&mode!=='pick'&&mode!=='paused'&&Date.now()-cldLast>(cldFail?60000:12000))cldPush()},3000);
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(CLD&&CLD.dirty&&Date.now()-cldLast>3000)cldPush({bye:1})}else if(mode==='start'&&Date.now()-cldLast>60000){cldLast=Date.now();cldSync()}});
