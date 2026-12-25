/* ---------- 每週世界王 ----------
   戰鬥沿用極速的純規則骨架（S.fast：不停表、不補秒、固定技能），用 S.fast.world 區分。
   伺服器確認可以開局才開始倒數。手機只負責算自己的傷害，共同血量在結算時由伺服器扣。
   vortex_world 只屬於這台裝置：打到一半的那場、還沒送出的結果。徽章在 vortex_wbadge，會跟著雲端走。 */
const WKEY='vortex_world',WMS=60000,WDMG={hit:10,pf:5,fu:5,br:5,cnt:30,cap:8};
const WPH=[['丟火球','王會朝你丟火球，放手閃開，或劃一下切掉'],['火球加雷雲','雷雲會吃掉天燈，劃一下就散'],['加上紅光','看到紅光先放手，不然天燈會被震散'],['暴走','一次丟兩顆火球，攻擊更快']];
/* 每個階段的招式輪流出，gap 是兩招之間隔幾秒（不能小於 3）。每一招都有預告，也都有辦法躲 */
const WAT=[['fire'],['fire','cloud'],['fire','red','cloud'],['fire2','red','fire2','cloud']],WGAP=[4.6,4.2,3.8,3.2],WFLY=1,WLOCK=.45; // 火球飛多久、落地前多久鎖定落點
const wPhase=(h,m)=>h>=m*.75?0:h>=m*.5?1:h>=m*.25?2:3,wName=id=>BKN[id]||'燈籠王',wDay=w=>`${Math.floor(w/100)%100}/${w%100}`;
let WS=null,wsAt2=0,wsOff=false,wOfs=0,wTimer=0,wBusy=false,wReq='',WQ=(()=>{const q=store.get(WKEY,null);return q&&q.id===PID&&typeof q==='object'?{id:PID,run:q.run&&typeof q.run.runId==='string'?q.run:null,fin:Array.isArray(q.fin)?q.fin.filter(f=>f&&typeof f.runId==='string').slice(-6):[]}:{id:PID,run:null,fin:[]}})();
const wSave=()=>store.set(WKEY,WQ),wNow=()=>Date.now()+wOfs;
function worldBegin(run){WRUN=run;begin('world')}
let WRUN=null;
function worldStart(){
  const u=WRUN,gone=u.co?Math.max(0,Math.min(COMS-1,Date.now()-u.at)):u.prac?0:Math.max(0,Math.min(WMS-1,Date.now()-u.at));
  S.fast={world:u,len:u.co?COMS/1000:60,start:performance.now()-gone,now:0,hold:null,settle:false,phase:-2,dmg:num(u.d),hits:num(u.h),pfh:num(u.p),cnt:num(u.c),sv:0,ai:0,next:3,red:0,fb:[],cuts:0,hurt:0};
  S.kin=[];S.mods=[];S.mx=[];S.sway={a:46,sp:.7,ph:0};S.fm=null;S.en=.5;S.wave=1;S.wind.wait=2;S.bossT=1e9;S.drop=.62;S.score=S.fast.dmg;
  const hp=Math.max(1,u.hp);
  S.tg=[{k:'boss',bt:u.boss,bx:200,by:128,r:52,hp:Math.max(1,hp-S.fast.dmg),hp0:hp,mhp:Math.max(hp,u.max),lit:0,glow:0,rage:true,pulse:5}];preBoss(u.boss);if(!u.co&&WART[u.boss]){IMG(wPic(u.boss,'n'));IMG(wPic(u.boss,'a'))}
  if(u.co){S.kind='coop';S.fast.seen=0;$('wv').textContent='合力打王';windNote(S.wind,'兩人 5 秒內都打中，多扣 2')}else{$('wv').textContent=(u.prac?'練習・':'世界王・')+WPH[u.phase][0];
  windNote(S.wind,WPH[u.phase][1])}raceClock(performance.now())
}
/* 王的招式：開局時的血量決定階段，中途不換。破防時不出招 */
function worldTick(dt){
  const r=S.fast,b=S.tg[0];if(!b)return;if(r.world.co&&coTick(b))return;const ph=r.world.phase,t=(r.len||60)-S.time;
  if(!r.world.co){S.score=r.dmg;b.hp=Math.max(1,b.hp0-r.dmg)}if(!r.world.co&&r.hs!==r.dmg){r.hs=r.dmg;$('bs').textContent=Math.max(0,b.hp0-r.dmg)}
  if(!r.world.prac&&t-r.sv>2){r.sv=t;worldKeep()}
  for(const f of r.fb){f.t+=dt;if(!f.side&&V.s>.12&&f.t<WFLY-WLOCK){const q=worldAim();f.tx+=(q.x-f.tx)*Math.min(1,dt*9);f.ty+=(q.y-f.ty)*Math.min(1,dt*9)}const k=Math.min(1,f.t/WFLY);f.x=f.x0+(f.tx-f.x0)*k;f.y=f.y0+(f.ty-f.y0)*k*k;if(k>=1){f.off=1;worldBurn(f)}}
  r.fb=r.fb.filter(f=>!f.off);
  if(r.red>0&&(r.red-=dt)<=0)worldQuake(b);
  if(b.stun>0){b.stun-=dt;return}
  if((b.pulse-=dt)<=0)b.pulse=[7,6.5,6,4.8][ph];
  if((r.next-=dt)>0||S.time<2)return;
  const a=WAT[ph][r.ai%WAT[ph].length];
  if(a!=='cloud'&&V.s<.12&&r.next>-1.5)return;// 等玩家開始畫圈才出手，最多等 1.5 秒
  r.ai++;r.next=WGAP[ph];
  if(a==='cloud'){if(S.cl.filter(c=>!(c.off>0)).length<3)S.cl.push({x:b.x,y:230+RW()*70,s:(b.x>200?-1:1)*(70+RW()*50)});noise(.3,400,1500,.1)}
  else if(a==='red'){r.red=1.2;tone(196,.35,'sawtooth',.07)}
  else{ // 瞄準玩家正在畫圈的地方；第二顆丟在旁邊
    const {x,y}=worldAim();
    for(let i=0;i<(a==='fire2'?2:1);i++)r.fb.push({x:b.x,y:b.y,x0:b.x,y0:b.y,tx:i?(x>200?x-130:x+130):x,ty:y,side:i,t:-i*.35});
    b.glow=1;noise(.3,900,200,.18);tone(260,.25,'sawtooth',.06);if(!r.told){r.told=1;windNote(S.wind,'火球！放手閃開，或劃一下切掉')}}
}
const worldAim=()=>({x:Math.max(70,Math.min(W-70,V.x)),y:Math.max(BAND-90,Math.min(H-150,V.y))});
/* 手勢被打斷：吸住的天燈散掉，停一下才能再颳 */
function worldStop(cool,s){const r=S.fast;r.hurt++;V.s=0;V.heat=0;V.cool=cool;pts=[];S.fused=false;S.turn=null;shake=reduced()?0:10;buzz([40,30,60]);texts.push({x:V.x,y:V.y-60,s,l:1.1,c:'#ff9a9a',big:1})}
const WFR=95; // 火球落地的範圍：圓心在裡面而且還在畫，就會被打中
function worldBurn(f){
  parts.push({ring:1,x:f.tx,y:f.ty,vx:0,vy:0,l:.5,c:'#ff8a4a',r0:20});burst(f.tx,f.ty,'#ff9a4a',22);noise(.4,500,90,.2);
  for(const l of S.L){const dx=l.x-f.tx,dy=l.y-f.ty,d=Math.hypot(dx,dy)||1;if(!l.held&&d<WFR){l.vx+=dx/d*260;l.vy+=dy/d*200}}
  if(V.s>.12&&Math.hypot(V.x-f.tx,V.y-f.ty)<WFR){worldStop(1.5,'被火球打中！');S.wind.power=Math.max(0,S.wind.power-12)}
}
function worldQuake(b){
  parts.push({ring:1,x:b.x,y:b.y,vx:0,vy:0,l:.7,c:'#ff6a6a',r0:b.r});noise(.4,90,500,.2);
  for(const l of S.L)if(!l.held)l.vx+=(l.x<200?-1:1)*(V.s>.12?320:120);
  if(V.s>.12)worldStop(.6,'被震散了！')
}
/* 劃過火球：切掉，多一點風能量 */
function worldCut(x1,y1,x2,y2){const r=S.fast;for(const f of r.fb)if(!f.off&&f.t>0&&dSeg(f.x,f.y,x1,y1,x2,y2)<38){f.off=1;r.cuts++;S.en=Math.min(1,S.en+.2);burst(f.x,f.y,'#ffd27a',20);noise(.12,5000,1800,.14);buzz(15);texts.push({x:f.x,y:f.y-26,s:'切掉了！',l:.9,c:'#ffe08a',big:1})}r.fb=r.fb.filter(f=>!f.off)}
function worldDraw(){
  const r=S.fast,b=S.tg[0];if(!b)return;g.save();g.textAlign='center';
  if(r.red>0){const u=r.red/1.2;g.strokeStyle='#ff5a5a';g.lineWidth=5;g.setLineDash([10,8]);g.beginPath();g.arc(b.x,b.y,b.r+16+u*26,0,7);g.stroke();g.setLineDash([]);g.font='900 20px "Noto Sans TC",sans-serif';g.lineWidth=5;g.strokeStyle='#3a0a1a';g.strokeText('紅光！先放手',W/2,BAND-120);g.fillStyle='#ffb0a8';g.fillText('紅光！先放手',W/2,BAND-120)}
  for(const f of r.fb){if(f.t<0)continue;const k=Math.min(1,f.t/WFLY);
    const lk=f.side||f.t>=WFLY-WLOCK;g.fillStyle=`rgba(255,80,50,${lk?.3:.1})`;g.strokeStyle=lk?'#ff4a3a':'#ff9a6a';g.lineWidth=3;g.setLineDash([9,7]);g.beginPath();g.arc(f.tx,f.ty,WFR,0,7);g.fill();g.stroke();g.setLineDash([]);
    g.lineWidth=4;g.strokeStyle='#ffd27a';g.beginPath();g.arc(f.tx,f.ty,WFR*(1-k),0,7);g.stroke();
    const s=18+k*10,q=g.createRadialGradient(f.x,f.y,2,f.x,f.y,s*1.7);q.addColorStop(0,'#fff6c8');q.addColorStop(.4,'#ffb03a');q.addColorStop(.7,'rgba(240,70,30,.85)');q.addColorStop(1,'rgba(240,70,30,0)');
    for(let i=3;i>0;i--){const p=Math.max(0,k-i*.05);g.globalAlpha=.28-i*.06;g.fillStyle='#ff8a3a';g.beginPath();g.arc(f.x0+(f.tx-f.x0)*p,f.y0+(f.ty-f.y0)*p*p,s*(1-i*.15),0,7);g.fill()}
    g.globalAlpha=1;g.fillStyle=q;g.beginPath();g.arc(f.x,f.y,s*1.7,0,7);g.fill()}
  g.restore()
}
function worldHit(t,f){
  const r=S.fast,q=f.grp;t.glow=.5;burst(f.x,f.y,'#ffb37a',8);if(r.world.co)return coHit(t,q);
  q.wn=(q.wn||0)+1;if(q.wn>WDMG.cap)return'block';// 一甩最多認列八盞
  const d=WDMG.hit+(q.precise?WDMG.pf:0)+(q.fusion?WDMG.fu:0)+(t.stun>0?WDMG.br:0)+(q.bud?10:0);// 夥伴助攻固定 20，後端規定一下最多 25
  r.dmg+=d;r.hits++;if(q.precise)r.pfh++;S.lit++;S.recordLit=Math.max(S.recordLit||0,q.wn);S.en=Math.min(1,S.en+.03);
  tone(180+q.wn*30,.08,'square',.05);buzz(8);texts.push({x:f.x,y:f.y-12,s:'+'+d,l:.5,c:t.stun>0?'#87ffdd':'#fff3d0'});return'block'
}
function worldCounter(){const r=S.fast;if(r.world.co){r.cnt++;return}if(r.cnt>=20)return;r.cnt++;r.dmg+=WDMG.cnt;S.tg[0].pulse=[7,6.5,6,4.8][r.world.phase];texts.push({x:S.tg[0].x,y:S.tg[0].y+80,s:'反擊 +30',l:1.2,c:'#87ffdd',big:1})}
/* 每兩秒、切出畫面時記一次，重新整理還接得回同一場 */
function worldKeep(){const r=S&&S.fast;if(!r||!r.world||r.world.prac||mode!=='play')return;WQ.run={...r.world,d:r.dmg,h:r.hits,p:r.pfh,c:r.cnt,el:Math.min(WMS,Math.round(performance.now()-r.start))};wSave()}
addEventListener('pagehide',()=>worldKeep());
const wFin=(u,d,h,p,c,el)=>({runId:u.runId,weekId:u.weekId,damage:d,hitCount:h,perfectCount:p,counterCount:c,elapsedMs:el,exp:u.exp,tr:0,at:0});
function worldEnd(){
  const r=S.fast,u=r.world,el=Math.max(0,Math.min(WMS,Math.round(r.now-r.start)));S.score=r.dmg;
  $('ot').textContent=u.prac?'練習結束':'出戰結束！';$('of').textContent=fmt(r.dmg);$('om').textContent=u.prac?'練習不計入傷害':`你對${wName(u.boss)}造成的傷害`;
  $('why').textContent=r.hurt>=3?`被打斷 ${r.hurt} 次，看到火球先放手或劃掉`:r.cnt?'':'金圈亮起時完美放手，反擊一次多 30';
  $('s1').textContent=r.hits;$('s2').textContent=S.maxFling+' 盞';$('s3').textContent=r.cnt;$('stat1').textContent='命中';$('stat3').textContent='反擊成功';
  $('goals').innerHTML=`<div>完美命中 <b>${r.pfh}</b> 盞　切掉火球 <b>${r.cuts}</b> 顆　被打斷 <b>${r.hurt}</b> 次</div>`;
  $('vsres').replaceChildren();$('build').replaceChildren();$('mkCard').style.display='none';$('again').textContent='回世界王';$('share').textContent='複製戰績';
  show('over');$('over').scrollTop=0;
  if(u.prac)S.netMsg='';
  else{WQ.run=null;WQ.fin.push(wFin(u,r.dmg,r.hits,r.pfh,r.cnt,el));wSave();S.nk='w|'+u.runId;NET[S.nk]={st:'send',txt:'正在把傷害送給大家…'};wSend()}
  sqPaint();statSend('end')
}
/* 送出結果：同一個 runId 送幾次都只算一次，所以逾時就直接再送 */
async function wSend(){
  clearTimeout(wTimer);if(wBusy||!API_URL||NOSAVE||wsOff)return;
  const now=Date.now(),e=WQ.fin.find(f=>f.tr<4&&f.at<=now);
  if(!e){const w=WQ.fin.filter(f=>f.tr<4);if(w.length)wTimer=setTimeout(wSend,Math.max(100,Math.min(...w.map(f=>f.at))-now));return}
  const k='w|'+e.runId,drop=()=>{WQ.fin=WQ.fin.filter(f=>f!==e);wSave()};
  if(navigator.onLine===false){e.tr=4;NET[k]={st:'off',txt:'目前沒有網路，連上後會自動送出（結束後 2 分鐘內有效）'};sqPaint();return}
  wBusy=true;const r=await wPost({a:'worldFinish',runId:e.runId,damage:e.damage,hitCount:e.hitCount,perfectCount:e.perfectCount,counterCount:e.counterCount,elapsedMs:e.elapsedMs});wBusy=false;
  if(r&&r.ok){drop();NET[k]={st:'ok',txt:`認列 ${fmt(r.credited)} 傷害　`+(r.defeated?'王已經被打倒了！':`王還剩 ${fmt(r.hp)}`)+(r.mine?.rank?`　貢獻第 ${num(r.mine.rank)} 名`:'')};wsAt2=0}
  else if(r&&['EXPIRED','INVALID_RUN','INVALID_RESULT'].includes(r.code)){drop();NET[k]={st:'bad',txt:r.code==='EXPIRED'?'超過補送時間，這場沒有計入':'這場的結果沒有通過檢查，沒有計入'}}
  else if(r&&r.error==='unknown action'){drop();wsOff=true;NET[k]={st:'none',txt:'世界王暫停開放，這場沒有計入'}}
  else{const w=Math.max(QW.wait[e.tr]||0,num(r&&r.retryAfterMs));e.tr++;e.at=Date.now()+w;NET[k]=e.tr>=4?{st:'fail',txt:'還沒送出，傷害先留著'}:{st:'wait',txt:'連線不太順，等一下自動再送'}}
  sqPaint();wSend()
}
const wRetry=()=>{for(const f of WQ.fin){f.tr=0;f.at=0;NET['w|'+f.runId]={st:'send',txt:'正在把傷害送給大家…'}}sqPaint();wSend()};
addEventListener('online',wRetry);
async function wPost(b){const c=new AbortController(),t=setTimeout(()=>c.abort(),QW.abort);try{return await(await fetch(API_URL,{method:'POST',signal:c.signal,headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({...b,id:PID,name:NAME||'匿名',clientVersion:CUR})})).json()}catch(e){return null}finally{clearTimeout(t)}}
/* 上次沒打完：還在 60 秒內可以接著打，超過就把記到的傷害送出去 */
function worldPending(){const u=WQ.run;if(!u||(mode==='play'&&S?.fast?.world))return null;if(Date.now()-u.at<WMS-1500)return u;WQ.run=null;WQ.fin.push(wFin(u,num(u.d),num(u.h),num(u.p),num(u.c),num(u.el)));wSave();wSend();return null}
/* 首頁和活動頁才讀；活動頁每 30 秒最多一次，切到背景就停 */
async function worldLoad(force){
  if(!API_URL||wsOff||(!force&&Date.now()-wsAt2<30000))return WS;
  wsAt2=Date.now();const r=await apiGet({a:'worldStatus',me:PID,clientVersion:CUR}).catch(()=>null);
  if(!r){WS=WS?{...WS,stale:1}:null;worldPaint();return WS}
  if(r.feature!=='world'){wsOff=true;WS=null;worldPaint();return null}// 舊後端：入口不出現
  wOfs=num(r.serverNow,9e15)-Date.now();WS=r;for(const x of Array.isArray(r.got)?r.got:[])wGot(x.weekId,x.rewardId,x.bossId);worldPaint();return r
}
const wOpen=()=>$('worldv').classList.contains('on');
setInterval(()=>{if(!document.hidden&&wOpen())worldLoad()},5000);
document.addEventListener('visibilitychange',()=>{if(document.hidden)worldKeep();else if(wOpen()||$('start').classList.contains('on'))worldLoad()});
const wLeftT=()=>{const s=Math.max(0,Math.floor((num(WS.endAt,9e15)-wNow())/1000)),d=Math.floor(s/86400),h=Math.floor(s/3600)%24,m=Math.floor(s/60)%60;return d?`${d} 天 ${h} 小時`:h?`${h} 小時 ${m} 分`:`${m} 分`};
const WB={join:'參與徽章',win:'討伐稱號',top:'主力徽章'},wTitle=(w,r,b)=>r==='win'?`${wName(b)}討伐隊 ${wDay(w)}`:`${wDay(w)} 週 ${wName(b)}・${r==='top'?'主力':'參與'}`;
function wGot(w,r,b){w=num(w,99999999);if(!w||!WB[r])return;const q=store.get('vortex_wbadge',{}),o=q&&typeof q==='object'&&!Array.isArray(q)?q:{};if(o[w]&&o[w][r])return;o[w]={...(o[w]||{}),b:BKN[b]?b:'king',[r]:1};store.set('vortex_wbadge',o)}
function worldPaint(){
  const first=!got.tut&&!store.get('vortex_tutseen',0),b=$('goWorld'),pend=worldPending(),on=WS&&!first;b.style.display=on?'':'none';
  if(on){const n=(WS.claimable||[]).length,pc=Math.max(0,Math.min(100,WS.hp/WS.maxHp*100));
    b.innerHTML=`<img src="art/${wPic(WS.bossId,WS.defeated?'d':pc<50?'a':'n',1)}.webp" alt=""><span>${WS.defeated?'世界王被打倒了！':'世界王來襲'}<small>${pend?'還有一場沒打完':n?'有獎勵可以領':WS.defeated?'下週一換新的王':`今天還能打 ${num(WS.left,3)} 次`}</small>${n||pend?'<span class="dot"></span>':''}</span><span class="hpb"><i style="width:${pc}%"></i></span>`}
  if(!wOpen())return;
  const go=$('wGo'),pr=$('wPrac');pr.disabled=false;
  if(!WS){$('wTop').innerHTML=`<img src="art/${wPic('king','n',1)}.webp" alt=""><b>${wsOff?'世界王還沒開放':'連不上，等一下再試'}</b>`;$('wTip').textContent='可以先練習，不計入傷害。';go.style.display='none';$('wRew').innerHTML='';$('wList').innerHTML='';return}
  const ph=wPhase(WS.hp,WS.maxHp),pc=Math.max(0,Math.min(100,WS.hp/WS.maxHp*100)),m=WS.mine||{};
  $('wTop').innerHTML=`<img class="${WS.defeated?'dead':''}" src="art/${wPic(WS.bossId,WS.defeated?'d':pc<50?'a':'n',1)}.webp" alt=""><b>${wName(WS.bossId)}${WS.defeated?'　已被打倒':''}</b><span class="hpb" style="margin-top:8px"><i style="width:${pc}%"></i></span><p>剩 ${fmt(WS.hp)} / ${fmt(WS.maxHp)}　${WS.defeated?'新的王':'還有'} ${wLeftT()}${WS.defeated?'後登場':''}</p>`;
  $('wTip').innerHTML=WS.defeated?'大家一起把他打倒了！這週打過的人都有討伐稱號。':`<b>${WPH[ph][0]}</b>：${WPH[ph][1]}。<br>每人每天 3 場、每場 60 秒，修行和技能等級不算，夥伴會幫忙。<b>開打就算一次</b>，中途離開也不退，離開畫面仍會計時。`;
  go.style.display='';go.disabled=!!wGoing||(!pend&&(WS.defeated||!(WS.left>0)));go.textContent=wGoing?'準備中…':pend?`回到戰鬥（剩 ${Math.ceil((WMS-(Date.now()-pend.at))/1000)} 秒）`:WS.defeated?'本週已討伐':WS.left>0?`出戰（今天剩 ${num(WS.left,3)} 場）`:'今天打完了';
  const cl=WS.claimable||[],all=store.get('vortex_wbadge',{}),mine=all&&all[WS.weekId]||{};
  $('wRew').innerHTML=cl.map(c=>`<div class="cug"><span><b>${WB[c.rewardId]||''}</b><br>${esc(wTitle(num(c.weekId,99999999),c.rewardId,c.bossId))}</span><button data-w="${num(c.weekId,99999999)}:${WB[c.rewardId]?c.rewardId:''}">領取</button></div>`).join('')+
    `<div class="chips"><span${mine.join?' class="syn"':''}>打一場：參與徽章</span><span${mine.win?' class="syn"':''}>打倒王：討伐稱號</span><span${mine.top?' class="syn"':''}>貢獻 ${fmt(WS.topAt)}：主力徽章</span></div>`;
  if(m.runs)$('wMsg').dataset.d=`你這週貢獻 ${fmt(m.credited)}，第 ${num(m.rank)} 名（${num(WS.players)} 人參戰）`;else $('wMsg').dataset.d='';
  if(!$('wMsg').dataset.e)$('wMsg').textContent=$('wMsg').dataset.d
}
async function worldBoard(){if(!API_URL||wsOff)return;const b=await apiGet({a:'worldBoard',me:PID,weekId:WS?WS.weekId:0}).catch(()=>null);if(!wOpen()||!b||!Array.isArray(b.rows))return;
  $('wList').innerHTML=b.rows.map(r=>`<div class="${r.me===true?'me':''}"><i>${num(r.rank)}</i><span>${esc((r.me===true?'你（':'')+String(r.name).slice(0,16)+(r.me===true?'）':''))}<small>貢獻傷害</small></span><b>${fmt(r.s)}</b></div>`).join('')}
let wGoing=false;
const wSay=s=>{const e=$('wMsg');e.dataset.e=s?1:'';e.textContent=s||e.dataset.d||''};
function worldOpen(){ac();mode='start';endStroke();S=null;$('wMsg').dataset.d='';wSay('');show('worldv');worldPaint();worldLoad(WS?false:true).then(worldBoard)}
const WERR={BUSY:'現在很多人在打，等幾秒再按一次',NO_TICKETS:'今天的三場打完了，明天再來',WEEK_CHANGED:'換新的一週了，再按一次就能出戰',DEFEATED:'王剛剛被打倒了！',IN_RUN:'另一個畫面還在打，等那場結束再來'};
/* 同一個 requestId 重送不會多扣次數：沒收到回應就留著，下次按還是用同一個 */
async function worldGo(){
  const u=worldPending();if(u)return worldBegin(u);
  if(wGoing||!WS)return;wGoing=true;wSay('');worldPaint();
  if(!wReq)wReq='q'+Date.now().toString(36)+'-'+(performance.now()*1000|0).toString(36);
  let r=null;for(let i=0;i<3&&!r;i++){const at=Date.now();r=await wPost({a:'worldStart',weekId:WS.weekId,requestId:wReq});if(!r&&i<2)await new Promise(q=>setTimeout(q,QW.wait[0]*(i+1)));else if(r)r.sent=at}
  wGoing=false;
  if(r&&r.ok){wReq='';wOfs=num(r.serverNow,9e15)-Date.now();
    // 重送才拿到回應時，伺服器的場次可能已經開始一陣子
    const run={runId:String(r.runId),weekId:num(r.weekId,99999999),at:Date.now()-Math.max(0,num(r.serverNow,9e15)-num(r.startAt,9e15)),exp:num(r.expiresAt,9e15),phase:num(r.phase,3),hp:num(r.hp,1e9),max:num(r.maxHp,1e9)||1,boss:BKN[r.bossId]?r.bossId:'king',seed:num(r.seed,99999999)};
    if(WS)WS.left=num(r.left,3);WQ.run=run;wSave();
    if(!wOpen())return;// 已經離開這一頁：那場留著，回來可以接著打
    if(Date.now()-run.at>WMS-1500){worldPending();wSay('連線太慢，這場時間已經過了');worldLoad(true);return}
    return worldBegin(run)}
  if(r&&r.error==='unknown action'){wsOff=true;WS=null}
  else if(r&&r.code)wReq='';
  wSay(r?WERR[r.code]||'現在不能出戰，等一下再試':'連不上，還沒開打。再按一次試試');worldPaint();if(r)worldLoad(true)
}
$('goWorld').addEventListener('click',worldOpen);$('wGo').addEventListener('click',worldGo);
$('wPrac').addEventListener('click',()=>worldBegin({prac:1,boss:WS&&BKN[WS.bossId]?WS.bossId:'king',hp:WS&&WS.hp>0?WS.hp:100000,max:WS?WS.maxHp:100000,phase:WS&&WS.hp>0?wPhase(WS.hp,WS.maxHp):0,seed:7}));
$('wRew').addEventListener('click',async e=>{const b=e.target.closest('button[data-w]');if(!b||b.disabled)return;const[w,k]=b.dataset.w.split(':');b.disabled=true;b.textContent='領取中';
  const r=await wPost({a:'worldClaim',weekId:+w,rewardId:k,requestId:'c'+w+k});
  if(r&&r.ok){wGot(r.weekId,r.reward,r.bossId);if(WS)WS.claimable=WS.claimable.filter(c=>!(c.weekId===+w&&c.rewardId===k));toast('拿到「'+wTitle(+w,k,r.bossId)+'」！放在收藏裡');tone(784,.2,'triangle',.1);worldPaint()}
  else{b.disabled=false;b.textContent='領取';wSay(r&&r.code==='NOT_ELIGIBLE'?'這個獎勵不能領了':'沒領到，再按一次試試')}});
