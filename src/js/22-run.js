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
function skList(){$('sklist').innerHTML=Object.keys(TIER).map(k=>[k,ACT[k]]).map(([k,v])=>{const o=open(k),L0=LOCK[k],lv=skLv(k),x=SKX[k]||0,base=LVX[lv-1],hi=lv<SKM?LVX[lv]:LVX[lv-1]+1,pct=Math.min(100,(x-base)/(hi-base)*100);
  return`<div class="${o?'':'lock'}"><span><b>${v.n}</b> <small class="tier t-${TIER[k]}" style="display:inline">${TIER[k]}</small>${o?` <small class="ok" style="display:inline;margin-right:6px">${lvName(k)}</small>`:''}<small>${v.d}${o?'':`<br>解鎖：${L0.t}${L0.prog?`（${L0.prog()}）`:''}`}</small>${o?`<div class="bar"><i style="width:${pct}%"></i></div>${lv>5?`<small>現在：${lvText(k,lv)}</small>`:''}<small>${lv<SKM?`經驗 ${x}/${hi}・下一級：${lvText(k,lv+1)}`:'已經滿級'}</small>${lv>=5?`<div class="spec"><small>專精路線（可隨時切換）</small><button data-sp="${k}:a" class="${SPEC[k]==='a'?'cur':''}">充能：風能量 +20%</button><button data-sp="${k}:b" class="${SPEC[k]==='b'?'cur':''}">爆發：放完 4 秒分數 ×1.5</button></div>`:'<small>Lv5 可以選專精路線</small>'}`:''}</span>${o?`<button data-a="${k}" class="${k===act?'cur':''}">${k===act?'使用中':'選用'}</button>`:'<small>未解鎖</small>'}</div>`}).join('')}
function startMenu(){vBack=0;skUI();$('fuq').style.display='none';if(typeof logBadge==='function')logBadge();if(DM.d!==today())DM=dmLoad();$('goMiss').textContent=`今日任務 ${DM.done.length}/3`;mode='start';endStroke();S=null;$('vsbar').innerHTML='';$('tip').classList.remove('on');['race','over','pick','board','achv','vs','codex','skov','setv','logv','missv','cardv','pausev','bossv','storyv','stv','mapv','morev','cpv','cultv','cldv','savev','fbv','pracv','revv','budv','worldv','advv','coopv','vilv'].forEach(i=>$(i).classList.remove('on'));$('start').classList.add('on');
  homeUI();$('bl').textContent='最高';$('bs').textContent=store.get('vortex_best',0);$('sc').textContent=0;$('tm').textContent=60;$('wv').textContent='第 1 關'}
