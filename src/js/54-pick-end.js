/* ---------- roguelike pick ---------- */
function offer(){
  if(!S.cpN&&S.wind&&S.paths.length<2&&S.wins>=2*S.paths.length+(S.kind==='free'?1:2))return routeChoices(); // 自由玩第 1、3 組王，每日和對戰第 2、4 組王
  mode='pick';down=false;V.s=0;V.heat=0;humSet(0);S.F=[];
  const pool=CARDS.filter(c=>!(c.once&&U(c.id))&&(U(c.id)<3||c.id==='time'||c.id==='shield')),ch=[];
  while(ch.length<3&&pool.length){ch.push(pool.splice(Math.floor(RC()*pool.length),1)[0])}
  $('pt').textContent=S.cpN?`從第 ${S.cp+1} 關開始！先挑能力（${CPICK+1-S.cpN}/${CPICK}）`:`第 ${S.wave} 關過關！挑一張能力`;$('pp').innerHTML=S.cpN?'選完馬上開始，計時還沒開始跑':`+100 分　${S.vs||!RV.cu?'':`+${cuW(S.wave)} 福氣　`}+${S.clearB} 秒（${Math.round(S.clearW)} 秒清場${S.clearW<12?'，很快':''}）　計時暫停中`;
  $('picks').innerHTML=ch.map(c=>{const mine=SYN.filter(x=>!S.syn[x.id]&&legOk(x)&&P3(x).includes(c.id)),now=mine.filter(x=>P3(x).every(id=>id===c.id||U(id))),later=mine.filter(x=>!now.includes(x));
    const may=[...new Set(later.filter(x=>found[x.id]||x.leg).flatMap(x=>P3(x).filter(id=>id!==c.id&&!U(id)).map(id=>CN[id].n)))];
    return`<button data-kind="card" data-id="${c.id}"><em style="background:${c.c}">${c.i}</em><span><b>${c.n}${U(c.id)&&!c.once?' Lv'+(U(c.id)+1):''}${c.risk?'<small class="risk">有代價</small>':''}</b><small>${c.d}</small>${now.map(x=>`<small class="hint">★ 選這張就湊成${x.leg?'傳說組合':'組合'}「${x.n}」：${x.d}${synFree()>0?'':'（打倒下一隻燈籠王就啟動）'}</small>`).join('')}${may.length?`<small class="may">可搭配：${may.join('、')}</small>`:''}</span></button>`}).join('');
  $('owned').innerHTML=S.paths.map(k=>'<span class=syn>'+PATHS[k][0]+'流</span>').join('')+S.taken.map(id=>`<span>${CN[id].n}</span>`).join('')+SYN.filter(x=>S.syn[x.id]).map(x=>`<span class="syn">${x.n}</span>`).join('')+synReady().map(x=>`<span class="syn" style="opacity:.6">${x.n}（打王後啟動）</span>`).join('');
  $('pick').classList.add('on');
}
/* 組合格：每打倒一隻燈籠王多一格，湊齊的組合要有空格才會啟動（傳說優先） */
const synReady=()=>SYN.filter(x=>!S.syn[x.id]&&legOk(x)&&P3(x).every(U)).sort((a,b)=>(b.leg||0)-(a.leg||0));
const synFree=()=>(S.slot||0)-Object.keys(S.syn).length;
function synCheck(){for(const x of synReady()){if(synFree()<=0){const k=S.synTip||(S.synTip={});if(!k[x.id]){k[x.id]=1;setTimeout(()=>toast(`湊成組合「${x.n}」！打倒下一隻燈籠王就會啟動`),300)}continue}
  {const isNew=!found[x.id];S.syn[x.id]=1;dm('combo',1);found[x.id]=1;store.set('vortex_syn',found);if(fc()>=5)ach('combo');if(Object.keys(S.syn).length>=3)ach('combo2');setTimeout(()=>{texts.push({x:W/2,y:260,s:(x.leg?'傳說組合：':isNew?'發現新組合：':'隱藏組合：')+x.n,l:2.2,c:'#ffe08a',big:1});toast(`${x.leg?'傳說組合':isNew?'發現新組合':'隱藏組合'}「${x.n}」：${x.d}`+(isNew&&!x.leg?`（已發現 ${fc()}/${NORM.length}）`:''));tone(660,.3,'triangle',.12);setTimeout(()=>tone(990,.4,'triangle',.12),150)},200)}}}
function addCard(c){S.up[c.id]=(S.up[c.id]||0)+1;S.taken.push(c.id);if(c.id==='time')S.time+=5;if(c.id==='supply')spawnL(false);if(c.id==='shield')S.shield+=2}
$('picks').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||mode!=='pick')return;if(S.routing){S.paths.push(b.dataset.route);S.m.pick.push(b.dataset.route);S.routing=0;offer();return}const c=CN[b.dataset.id];
  addCard(c);if(S.cpN&&--S.cpN>0){offer();return}
synCheck();
  $('pick').classList.remove('on');newWave();mode='play';tone(660,.2,'triangle',.1)});

/* ---------- end ---------- */
function skNew(){store.set('vortex_skx',SKX);const a=Object.keys(ACT).filter(k=>LOCK[k]&&open(k)&&!store.get('vortex_sk_'+k,0));a.forEach(k=>{SKO[k]=1;store.set('vortex_sk_'+k,1)});if(a.length)store.set('vortex_sknew',1);return a}
const skNewTell=(a,ms)=>{const m=rvNew+(a&&a.length?'解鎖新技能：'+a.map(k=>ACT[k].n).join('、')+'，':'');rvNew='';if(m)setTimeout(()=>toast(m+'到首頁「變強」就能選'),ms)};
function end(){
  if(!S||S.ended)return;S.ended=1;endStroke();
  if(S.fast){mode='over';raceEnd();return}
  rvTick();
  mode='over';down=false;V.s=0;humSet(0);$('again').textContent='再颳一次';
  let nb=false,old=0;
  if(!S.vs&&!S.cp){const key=S.daily?'vortex_d'+S.day:'vortex_best';old=store.get(key,0);nb=S.score>old;if(nb)store.set(key,S.score);if(S.score>store.get('vortex_best',0))store.set('vortex_best',S.score);$('bs').textContent=Math.max(old,S.score)}
  {const was=Object.keys(ACT).filter(open);store.set('vortex_total',total);store.set('vortex_skx',SKX);const R0={wave:S.wave,streak:S.bestStreak,fling:S.maxFling,syn:Object.keys(S.syn).length,score:S.score,pf:S.pfN||0};if(!S.tut&&!S.cp){for(const k in R0)rec[k]=Math.max(rec[k]||0,R0[k]);store.set('vortex_rec',rec)}store.set('vortex_boomt',boomT);store.set('vortex_icet',iceT);store.set('vortex_cutt',cutT);S.newSk=skNew();achScan()}
  if(S.daily)dm('dscore',S.score,1);store.set('vortex_dm',DM);
  if(API_URL&&!S.tut&&SET.stat)api({a:'log',id:PID,kind:S.kind,s:S.score,w:S.wave,f:S.maxFling,k:S.bestStreak,ov:S.ov,miss:S.miss,dur:Math.round((Date.now()-S.t0)/1000),act,c:S.taken,y:Object.keys(S.syn),lite:SET.lite?1:0}).catch(()=>{});
  if(!S.cp){if(S.score>=20000)ach('s3000');if(S.score>=60000)ach('s5000')}
  if(S.daily){const ds=store.get('vortex_days',[]);if(!ds.includes(today())){ds.push(today());store.set('vortex_days',ds.slice(-60))}if(ds.length>=7)ach('days3')}
  $('ot').textContent=S.vs?'時間到！':nb?(S.daily?'今日新紀錄！':'新紀錄！'):'時間到！';$('of').textContent=S.score;
  $('om').textContent=S.vs?'等其他人颳完…':(S.daily?'每日挑戰':'自由練習')+(S.cp?`　從第 ${S.cp+1} 關開始，不計最高分`:nb?'':`　最佳 ${old}`);
  $('s1').textContent=S.lit;$('why').textContent=whyEnd();$('over').scrollTop=0;windResult();
  {const gl=[];if(!S.vs&&!S.tut&&!nb&&old>0)gl.push(`再 <b>${old-S.score+1}</b> 分就破${S.daily?'今日':''}紀錄`);
   const nx=Object.keys(TIER).find(k=>LOCK[k]&&!LOCK[k].ok());if(nx&&RV.sk)gl.push(`下一個技能「${ACT[nx].n}」：${LOCK[nx].t}${LOCK[nx].prog?`（<b>${LOCK[nx].prog()}</b>）`:''}`);
   const lv=skLv(act),need=lv<SKM?LVX[lv]-(SKX[act]||0):0;if(need>0&&RV.sk)gl.push(`${ACT[act].n} 再 <b>${need}</b> 經驗升到 Lv${lv+1}`);
   const nb2=BORD.find(id=>!(BST[id]&&BST[id].k));if(nb2&&!S.tut)gl.push(`還沒打倒過「${BOSS.find(b=>b.id===nb2).n}」`);
   $('goals').innerHTML=gl.slice(0,2).map(x=>`<div>${x}</div>`).join('')}$('s2').textContent=S.maxFling+' 盞';$('s3').textContent=S.wave;
  $('ovF').innerHTML=S.tut?'':budHtml()+budGoldHtml()+cuGain(cuRun()+budGold());
  $('build').innerHTML=S.paths.map(k=>'<span class=syn>'+PATHS[k][0]+'流</span>').join('')+(S.taken.length?S.taken.map(id=>`<span>${CN[id].n}</span>`).join(''):'<span>這局沒拿到能力卡</span>')+SYN.filter(x=>S.syn[x.id]).map(x=>`<span class="syn">${x.n}</span>`).join('');
  $('vsres').innerHTML='';$('vwGo').innerHTML='';$('vwGo').dataset.h='';
  if(S.vs&&VS){VS.mine={st:'done',sc:S.score,w:S.wave};vsResult();$('vsbar').innerHTML=''}
  skNewTell(S.newSk,600);
  $('over').classList.add('on');
  if(S.daily&&API_URL)sqAdd('submit',S.day,S.score,{w:S.wave,f:S.maxFling,k:S.bestStreak,c:S.taken.slice(0,11).concat('x'+act+String.fromCharCode(96+skLv(act)))},Date.now()-S.t0);
  sqPaint();statSend('end')
}

