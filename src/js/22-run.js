/* ---------- 一局的邊界 ----------
   later()：會動到分數或燈籠的延遲效果（落雷、鞭炮連鎖、流星…）一律用它。
   換局、換場（S.tg 換成新的一組）、離開，或極速時間到，就直接作廢，不會打到新目標。 */
let runNo=0,strokeId=null,spareId=null;
const raceLive=()=>!S?.fast||S.fast.adv||performance.now()-S.fast.start<(S.fast.len||60)*1000;
function later(fn,ms){
  const s=S,run=s.runId,grid=s.tg;s.pend++;
  return setTimeout(()=>{s.pend--;if(S&&S.runId===run&&S.tg===grid&&mode==='play'&&raceLive())fn()},ms)
}
/* 放棄目前這一筆手勢，不算甩出 */
function endStroke(){
  if(strokeId!=null)try{cv.releasePointerCapture(strokeId)}catch(e){}
  strokeId=spareId=null;down=false;cutS=false;pts=[];trail=[];tapA=null;if(S){S.turn=null;S.fused=false}V.s=0;V.heat=0;humSet(0)
}
/* 開新的一局：清掉上一局的手勢、熱度、慢動作和畫面特效；永久解鎖與設定不動 */
function resetRunState(){
  endStroke();lastTap=null;strokeN=0;slow=0;shake=0;parts=[];texts=[];perf=[];last=0;
  V={x:W/2,y:BAND,R:70,s:0,w:0,dir:1,heat:0,cool:0};vx0={x:0,y:-1}
}
/* 換一組燈籠：清掉還綁在舊燈籠上的東西；玩家正在畫的圈和吸住的天燈不動 */
function clearGridEffects(){S.F=[];S.cl=[];S.bolts=[];S.beam=S.zap=S.phx=S.hole=null;S.pull=0}

/* ---------- game state ---------- */
const U=k=>S.up[k]||0,Y=k=>S.syn[k]?1:0;
function skUI(){grUI()}
function skList(){
  $('skTop').innerHTML=`<header><b>使用中 · ${ACT[act].n}</b><strong>${lvName(act)}</strong></header>`;
  $('sklist').innerHTML=Object.keys(TIER).map(k=>{
    const v=ACT[k],o=open(k),lock=LOCK[k],lv=skLv(k),x=SKX[k]||0,base=LVX[lv-1],hi=LVX[lv];
    return `<article class="${k===act?'chosen':''}">
      <header><section><b>${v.n}</b><span class="tier t-${TIER[k]}">${TIER[k]}</span>${o?lvName(k):''}</section>
      ${o?`<button data-a="${k}" class="${k===act?'cur':''}">${k===act?'使用中':'選用'}</button>`:'<strong>未解鎖</strong>'}</header>
      <small>${v.d}</small>
      ${o?`${growBar(lv===SKM?100:(x-base)/(hi-base)*100)}
      <small><strong>${lv===SKM?'已經滿級':`經驗 ${x} / ${hi}`}</strong>${lv<5?'　Lv5 開放專精':''}</small>
      ${lv>5?`<small>目前效果 · ${lvText(k,lv)}</small>`:''}
      ${lv<SKM?`<small>下一級 · ${lvText(k,lv+1)}</small>`:''}
      ${lv>=5?`<small>專精可切換，再點一次取消</small><section class="growSpec">
      ${['a','b'].map(t=>`<button data-sp="${k}:${t}" aria-pressed="${SPEC[k]===t}" class="${SPEC[k]===t?'cur':''}">${t==='a'?'<b>充能</b>風能量 +20%':'<b>爆發</b>施放後 4 秒分數 ×1.5'}</button>`).join('')}</section>`:''}`
      :`<small class="growWhere">解鎖 · ${lock.t}${lock.prog?`（${lock.prog()}）`:''}</small>`}</article>`
  }).join('')}
function startMenu(){vBack=0;skUI();$('fuq').style.display='none';if(typeof logBadge==='function')logBadge();if(DM.d!==today())DM=dmLoad();$('goMiss').textContent=`今日任務 ${DM.done.length}/3`;mode='start';endStroke();S=null;$('vsbar').innerHTML='';$('tip').classList.remove('on');['race','over','pick','board','achv','vs','codex','skov','setv','logv','missv','cardv','pausev','bossv','storyv','stv','mapv','morev','cpv','cultv','cldv','savev','fbv','pracv','revv','budv','worldv','advv','coopv','vilv'].forEach(i=>$(i).classList.remove('on'));$('start').classList.add('on');
  homeUI();$('bl').textContent='最高';$('bs').textContent=store.get('vortex_best',0);$('sc').textContent=0;$('tm').textContent=60;$('wv').textContent='第 1 關'}
