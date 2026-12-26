function raceCast(){
  if(S.en<1){windNote(S.wind,'風能量還沒滿');return}
  S.en=0;S.homing=2.6;if(S.fair)dm('cast',1);if(S.kind==='fast')S.fast.castN=(S.fast.castN||0)+1;windNote(S.wind,'追蹤風暴 · 甩出自動追蹤');tone(990,.2,'triangle',.1)
}
const raceRows=()=>store.get('vortex_sprint',[]);
// 只在 60 秒完賽時結算，由 end() 防止重複。迷你王只算任務，不加收服次數。
function raceProgress(){
  if(S.kind!=='fast'||S.time>0)return '';
  const r=S.fast,boss=r.beat?1:0,lit=Math.max(0,S.lit-boss);
  rvTick();
  if(lit)cuGain(1);
  dmAdd('lit',lit);dmAdd('boss',boss);dmAdd('fling',S.maxFling,1);
  dmAdd('streak',S.bestStreak,1);dmAdd('cast',r.castN||0);dmAdd('pure',r.pureN||0);
  store.set('vortex_dm',DM);
  const hint=!RV.cu?`再玩 ${RVC-RV.n} 局開放修行、村莊和冒險`:RV.nw?'已開放修行、村莊和冒險！':rvNew;
  rvNew='';
  return [lit?'福氣 +1':'',hint].filter(Boolean).join(' · ')
}
function raceEnd(){
  if(S.fast.world)return S.fast.world.co?coEnd():worldEnd();
  const r=S.fast;if(INV&&r.goal===INV.goal&&S.score>r.goal)INV=null;
  const old=raceRows(),rows=old.concat({name:NAME||'我',s:S.score,d:r.day}).sort((a,b)=>b.s-a.s).slice(0,10);
  store.set('vortex_sprint',rows);
  const kept=!NOSAVE&&JSON.stringify(store.get('vortex_sprint',null))===JSON.stringify(rows);
  $('ot').textContent=r.goal?(S.score>r.goal?'挑戰成功！':S.score===r.goal?'平手！':'差 '+(r.goal-S.score+1)+' 分超越好友'):S.score>(old[0]?.s||0)?'極速新紀錄！':'衝線！';
  $('of').textContent=S.score;$('om').textContent='極速 60 秒 · 個人最佳 '+rows[0].s;
  $('s1').textContent=S.lit;$('s2').textContent=S.maxFling+' 盞';$('s3').textContent=S.recordLit||0;
  $('stat3').textContent='一甩點亮';$('build').textContent=PATHS[r.path][0]+'流 · '+RACE_EVENTS[r.event][0]+(r.beat?' · 擊倒迷你王':'');
  $('vsres').replaceChildren();$('again').textContent='再跑一局';$('share').textContent='複製挑戰連結';windResult();
  const own=store.get('vortex_titles',[]),nt=TITLES.slice().reverse().find(t=>!own.includes(t.n)&&t.n!=='熱血旋風'/* 不鼓勵失控 */);const progress=raceProgress();$('why').textContent='';
  $('goals').innerHTML=(S.score<rows[0].s?`<div>再 <b>${fmt(rows[0].s-S.score+1)}</b> 分就破個人最佳</div>`:'')+(nt?`<div>下一個稱號「${nt.n}」：<b>${nt.h}</b></div>`:'')+`<div>${progress?progress+' · ':''}${kept?'個人紀錄已保存':'這台裝置存不下紀錄，請先截圖留念'}</div>`;
  show('over');$('over').scrollTop=0;
  // 開跑時是今天的題目就能上榜，跨過午夜才跑完也算開跑那天
  if(API_URL&&r.rank&&S.score>0)sqAdd('sprint',r.day,S.score,{w:6,f:S.maxFling,k:S.bestStreak,c:[r.path]},r.now-r.start);
  else S.netMsg=r.rank&&API_URL?'這局 0 分，不送榜':'本局只計個人紀錄';
  sqPaint();statSend('end')
}
async function raceBoard(){
  const key=++fastLoad,note=$('bnote'),box=$('blist');
  const paint=(list,remote)=>{box.innerHTML=list.map((r,i)=>'<div'+(r.me===true?' class="me"':'')+'><i>'+(i+1)+'</i><span>'+esc((r.me===true?'你（':'')+String(r.name).slice(0,16)+(r.me===true?'）':''))+'<small>'+(remote?'今日極速':num(r.d,99999999))+'</small></span><b>'+num(r.s,10000000)+'</b></div>').join('')};
  paint(raceRows(),false);note.textContent='個人極速紀錄 · 最佳十局';
  if(!API_URL)return;
  note.textContent='正在讀取今日極速榜…';
  const b=await apiGet({a:'sprint',me:PID,d:today()}).catch(()=>null);
  if(key!==fastLoad)return;
  if(!Array.isArray(b?.rows)){note.textContent='今日極速榜暫時讀不到，先看個人最佳十局';return}
  if(b.rows.length){paint(b.rows,true);const me=num(b.myRank)||b.rows.findIndex(x=>x.me)+1;note.textContent='今日極速榜 · 每人最高分'+(me?`　你第 ${me} 名（共 ${num(b.total)} 人）`:'')}else note.textContent='今天還沒有人上榜 · 下方為個人紀錄'
}

