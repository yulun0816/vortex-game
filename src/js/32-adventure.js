/* ---------- 冒險：平溪夜遊 ----------
   九站一趟。戰鬥沿用極速的固定能力骨架（S.fast），用 S.fast.adv 區分：可以暫停，時間在 advTick() 算。
   vortex_adv 是這一趟的整份快照，只屬於這台裝置；每次選路、買東西、過站都一次寫完整份，寫好才換畫面。
   徽章和稱號在 vortex_advb，用固定 id，拿幾次都只有一個，會跟著雲端走。不寫任何最高分、打王次數、任務。
   ARULE 是規則版本：改了站別、獎勵或存檔內容就加 1，舊的旅程會請玩家重新出發，收藏不受影響。 */
const AKEY='vortex_adv',ABKEY='vortex_advb',ARULE=1,AHP=3;
/* 一站一筆，陣列裡是可以選的路。g 目標數是用 sim.py adv free 量出來的：安全路約一般玩家實力的六成，危險路約八成，王約七成（模擬瞄王比真人準）。
   ro 繩子、bu 泡泡、arm 要打兩下的比例、fx 特殊規則。t：fight 點燈、boss 打王、shop 商店、shrine 神社、god 土地公 */
const AST=[
 [{n:'平溪車站',t:'fight',g:15,c:10,bg:'pingxi',d:'畫圈吸住天燈，往上甩，點亮 15 盞'}],
 [{n:'老街',t:'fight',g:45,c:10,ro:3,bg:'oldstreet',d:'點亮 45 盞，有的綁了繩子'},{n:'暴風山谷',t:'fight',g:72,c:25,hard:1,fx:'wind',bg:'storm',d:'點亮 72 盞，每 8 秒換風向'}],
 [{n:'廟口夜市',t:'shop',bg:'market',d:'用旅錢買東西'},{n:'天燈神社',t:'shrine',bg:'temple',d:''}],
 [{n:'燈籠王',t:'boss',b:'king',g:22,s:45,c:20,bg:'temple',d:'45 秒內打中他 22 下。甩中算一下，完美放手算兩下'}],
 [{n:'山路',t:'fight',g:36,c:15,arm:.2,ro:2,bu:2,bg:'sakura',d:'點亮 36 盞，有繩子也有泡泡'},{n:'黑暗森林',t:'fight',g:58,c:30,hard:1,arm:.2,fx:'dark',bg:'forest',d:'點亮 58 盞。燈光只照得到一塊，會跟著手指左右移；甩出去會全亮 1 秒'}],
 [{n:'山中小店',t:'shop',bg:'market',d:'用旅錢買東西'},{n:'土地公廟',t:'god',bg:'temple',d:'付 10 旅錢抽一次，也可以拜拜就走'}],
 [{n:'河岸',t:'fight',g:40,c:15,arm:.3,bu:3,bg:'river',d:'點亮 40 盞，泡泡點一下就破'},{n:'精英燈陣',t:'fight',g:54,c:30,hard:1,arm:.4,ro:3,fx:'elite',bg:'parade',d:'點亮 54 盞，裡面有要打三下的精英'},{n:'秘境',t:'fight',g:16,c:30,sec:1,ro:2,fx:'gold',bg:'secret',d:'收集 16 盞金燈，紅燈不算'}],
 [{n:'終點前整備',t:'shop',bg:'oldstreet',d:''}],
 [{n:'舞龍燈',t:'boss',b:'dragon',g:34,s:60,c:0,bg:'parade',d:'60 秒內打中他 34 下，打到一半他會加速'}]];
const AAB={wind:{n:'順風',v:[.1,.18],d:v=>`甩得更快 +${Math.round(v*100)}%，吸天燈的範圍也變大`,i:'風',c:'#3aa8a0'},long:{n:'長明',v:[2,4],d:v=>`每一場多 ${v} 秒`,i:'明',c:'#e0a313'},wide:{n:'廣照',v:[.08,.14],d:v=>`更容易打中，範圍 +${Math.round(v*100)}%`,i:'廣',c:'#d7343a'}};
const ASHOP={heart:{n:'補一顆心',p:20},time:{n:'下一場加 5 秒',p:15},rad:{n:'下一場更容易打中 +5%',p:10}};
const ABAD={river:'秘境探險家',night:'平溪夜行',pair:'最佳拍檔'};
const aOpt=a=>AST[a.at-1][a.path[a.at]]||AST[a.at-1][0],aHard=(a,k)=>{const o=AST[k-1][a.path[k]];return!!(o&&o.hard)};
const aSecret=a=>!a.hurt&&aHard(a,2)&&aHard(a,5); // 秘境：第 2、5 站都走危險的路，而且還沒扣過心
const aAb=(a,k)=>a.ab===k?AAB[k].v[a.evo?1:0]:0;
/* ---- 純計算：傳進一份旅程，回傳要改的欄位 ---- */
const aNew=seed=>({rule:ARULE,pid:PID,id:'a'+Date.now().toString(36)+(seed%1296).toString(36),seed,n:0,at:1,st:'road',path:{},hp:AHP,coin:0,ab:'',evo:0,hurt:0,it:{time:0,rad:0},eff:{t:0,r:0},buy:{},ev:{},win:0,msg:''});
/* 走到下一站；第 8 站一到就先回一心 */
function aStep(a,p={}){const b={...a,...p},at=b.at+1;return at===8?{...p,at,st:'shop',path:{...b.path,8:0},hp:Math.min(AHP,b.hp+1),msg:b.hp<AHP?'喝口熱茶，回復一顆心':'喝口熱茶，精神滿滿'}:{...p,at,st:'road',msg:p.msg||''}}
function aGo(a,i){const o=AST[a.at-1][i];if(a.st!=='road'||!o||(o.sec&&!aSecret(a)))return null;const path={...a.path,[a.at]:i};
  if(o.t==='shop')return{path,st:'shop',msg:''};
  if(o.t==='god')return{path,st:'god',msg:''};
  if(o.t==='shrine')return aStep(a,a.hp<AHP?{path,hp:a.hp+1,msg:'神社的風鈴響了，回復一顆心'}:{path,coin:a.coin+5,msg:'心是滿的，撿到 5 旅錢'});
  return{path,st:'fight',msg:'',eff:{t:a.it.time?5:0,r:a.it.rad?.05:0},it:{time:0,rad:0}}} // 道具在開打那一刻用掉
function aWin(a){const o=aOpt(a),p={coin:a.coin+o.c,eff:{t:0,r:0},msg:o.c?`過站！拿到 ${o.c} 旅錢`:''};
  if(a.at===1)return{...p,st:'pick'};
  if(a.at===4)return aStep(a,{...p,evo:1,msg:`打倒燈籠王！拿到 ${o.c} 旅錢，「${AAB[a.ab]?.n||'能力'}」進化了`});
  if(a.at===9)return{...p,coin:0,st:'end',win:1};
  return aStep(a,p)}
const aLose=a=>a.hp<=1?{hp:0,hurt:1,coin:0,eff:{t:0,r:0},st:'end',win:0}:{hp:a.hp-1,hurt:1,eff:{t:0,r:0},st:'retry',msg:'時間到，少一顆心。排法一樣，再試一次！'};
const aCan=(a,k)=>{const q=ASHOP[k];return a.st!=='shop'||!q?'現在不能買':(a.buy[a.at]||[]).includes(k)?'買過了':k==='heart'&&a.hp>=AHP?'心是滿的':k!=='heart'&&a.it[k]?'已經有一個':a.coin<q.p?'旅錢不夠':''};
function aBuy(a,k){if(aCan(a,k))return null;const p={coin:a.coin-ASHOP[k].p,buy:{...a.buy,[a.at]:[...(a.buy[a.at]||[]),k]},msg:'買好了：'+ASHOP[k].n};return k==='heart'?{...p,hp:a.hp+1}:{...p,it:{...a.it,[k]:1}}}
/* 土地公：結果由種子決定，重新整理也不會變 */
function aDraw(a){if(a.st!=='god'||a.ev.god||a.coin<10)return null;const big=mk(a.seed+606)()<.5,c=a.coin-10;
  return big?{coin:c+25,ev:{...a.ev,god:'coin'},msg:'土地公笑了，給你 25 旅錢！'}:a.it.time?{coin:c+5,ev:{...a.ev,god:'five'},msg:'你已經有加時道具，改給 5 旅錢'}:{coin:c,it:{...a.it,time:1},ev:{...a.ev,god:'time'},msg:'土地公點了一盞長壽燈：下一場加 5 秒！'}}
/* ---- 存檔 ---- */
function aRead(){const q=store.get(AKEY,null),int=(v,a,b)=>Number.isInteger(v)&&v>=a&&v<=b;if(!q||typeof q!=='object'||q.pid!==PID)return null;if(q.rule!==ARULE)return{old:1};
  const ok=int(q.seed,0,4294967295)&&int(q.n,0,1e6)&&int(q.at,1,9)&&int(q.hp,0,AHP)&&int(q.coin,0,999)&&(q.ab===''||AAB[q.ab])&&(q.at===1||AAB[q.ab])&&['road','fight','retry','pick','shop','god','end'].includes(q.st)&&(q.st==='end'||q.hp>0)
    &&['path','it','eff','buy','ev'].every(k=>q[k]&&typeof q[k]==='object')&&Object.keys(q.path).every(k=>AST[k-1]?.[q.path[k]])&&Object.values(q.buy).every(Array.isArray)&&(!['fight','retry'].includes(q.st)||['fight','boss'].includes(aOpt(q).t)&&q.path[q.at]!=null);
  return ok?q:{old:1}}
let ADV=aRead(),aAt=0,aSure=0;
/* 寫入一步。別的分頁已經走得更遠（或重新出發了）就照那邊的，不寫；回傳有沒有寫成功 */
function aPut(p){if(!p||!ADV||ADV.old)return false;const q=aRead();if(q&&!q.old&&(q.id!==ADV.id||q.n>ADV.n)){ADV=q;return false}ADV={...ADV,...p,n:ADV.n+1};store.set(AKEY,ADV);return true}
const aOwn=()=>{const q=store.get(ABKEY,{});return q&&typeof q==='object'&&!Array.isArray(q)?q:{}};
function aGot(k){const q=aOwn();if(q[k])return false;q[k]=today();store.set(ABKEY,q);return true}
function advShelf(){const q=aOwn(),a=Object.keys(ABAD).filter(k=>q[k]);return a.length?'<p style="margin:10px 0 4px"><b>冒險與合力收藏</b></p><div class="chips">'+a.map(k=>`<span class="syn">★ ${ABAD[k]}</span>`).join('')+'</div>':''}
const aLive=()=>ADV&&!ADV.old&&ADV.st!=='end';
function advHome(){$('advI').textContent=aLive()?`第 ${ADV.at} 站續玩`:'4～6 分鐘'}
/* ---- 戰鬥 ---- */
const advNow=()=>S&&S.fast&&S.fast.adv?S.fast:null;
const advSp=()=>advNow()?1+aAb(ADV,'wind'):1,advCap=()=>advNow()&&ADV.ab==='wind'?(ADV.evo?26:16):0,advR=()=>{const r=advNow();return r?1+aAb(ADV,'wide')+r.er:1};
function advFight(){if(!aLive()||!['fight','retry'].includes(ADV.st))return;if(ADV.st==='retry'&&!aPut({st:'fight',msg:''}))return advPaint();begin('adv')}
function advStart(){const o=aOpt(ADV);
  S.fast={adv:o,start:performance.now(),hold:null,settle:false,k:ADV.id+'/'+ADV.n,hit:0,round:0,er:ADV.eff.r,done:0,late:0,wd:0,wt:8,see:1,rush:0};
  S.kin=[];S.mods=[];S.mx=[];S.fm=null;S.sway={a:16,sp:.8,ph:0};S.en=.5;S.wave=1;S.wind.wait=3;S.dgX=0;S.bossT=5;
  S.time=S.t0s=(o.s||30)+aAb(ADV,'long')+ADV.eff.t;
  if(o.t==='boss'){S.drop=.8;preBoss(o.b);
    if(o.b==='dragon')for(let i=5;i>=0;i--)S.tg.push({k:'boss',bt:'dragon',seg:i,bx:200,by:150,r:i?24:32,hp:o.g,mhp:o.g,lit:0,glow:0});
    else S.tg.push({k:'boss',bt:o.b,bx:200,by:140,r:44,hp:o.g,mhp:o.g,lit:0,glow:0})}
  else advGrid();
  if(o.fx==='wind')S.fast.wd=mk(ADV.seed+ADV.at)()<.5?-1:1;
  $('wv').textContent=`第 ${ADV.at} 站・${o.n}`;windNote(S.wind,o.fx==='gold'?'只有金燈才算':o.fx==='wind'?'順著風向補一點角度':o.fx==='dark'?'手指左右移，燈光跟著走':o.t==='boss'?'甩中算一下，完美放手算兩下':`點亮 ${o.g} 盞就過站`)}
/* 每一批 12 盞，由「種子＋站＋路＋第幾批」決定，重打同一站排法一樣 */
function advGrid(){const r=S.fast,o=r.adv;RW=mk(ADV.seed+ADV.at*1009+ADV.path[ADV.at]*97+(++r.round)*31);
  for(const q of new Set(S.F.map(f=>f.grp)))if(q.hits){S.streak++;coachThrow(q)}
  clearGridEffects();S.fm=null;S.tg=[];S.drop=.62;S.refill=.7;
  const n=o.fx==='elite'?18:12,e=o.fx==='elite'?4:0;
  for(let i=0;i<n;i++){const hp=RW()<(o.arm||0)?2:1;S.tg.push({k:'n',c:RW()<.5?'g':'r',bx:42+63*(i%6),by:96+Math.floor(i/6)*56,hp,mhp:hp,lit:0,glow:0})}
  const pick=k=>{const c=S.tg.slice(),a=[];while(a.length<k)a.push(c.splice(Math.floor(RW()*c.length),1)[0]);return a};
  if(o.fx==='gold'){const g2=pick(2+Math.floor(RW()*2));for(const t of S.tg)t.c=g2.includes(t)?'g':'r'} // 每批保底 2 盞金燈
  for(const t of pick(e)){t.k='elite';t.c='g';t.hp=t.mhp=3}
  if(r.round>1||!o.ease)addGuards(o.ro||0,o.bu||0);
  if(ADV.at>=5&&!e)setForm(['belt','snake','ring','mill'][Math.floor(RW()*4)]);placeTargets()}
function advLit(t){const r=S.fast;if(r.done||(r.adv.fx==='gold'&&(t.k!=='n'||t.c!=='g')))return;r.hit++;advHud()}
/* 打王：一甩算一下，完美放手算兩下，不會被一大把天燈瞬間打完 */
function advHit(t,f){const r=S.fast,q=f.grp;t.glow=.5;burst(f.x,f.y,'#ffb37a',8);buzz(8);if(r.done||(q.an=(q.an||0)+1)>(q.precise?2:1))return'block';
  r.hit++;const left=Math.max(0,r.adv.g-r.hit);for(const b of S.tg)b.hp=Math.max(.01,left);S.en=Math.min(1,S.en+.03);tone(220+r.hit*30,.12,'square',.06);
  texts.push({x:t.x,y:t.y-t.r-14,s:q.an>1?'完美，再一下！':'打中！',l:.7,c:q.an>1?'#7dffb0':'#fff3d0'});
  if(r.adv.b==='dragon'&&left<=r.adv.g/2&&left&&!r.rush){r.rush=1;windNote(S.wind,'舞龍燈要加速了！');tone(196,.4,'sawtooth',.07)}advHud();return'block'}
function advHud(all){const r=S.fast,o=r.adv;$('sc').textContent=Math.min(r.hit,o.g)+'/'+o.g;if(!all)return;$('slb').textContent=o.t==='boss'?'打中':o.fx==='gold'?'金燈':'點亮';$('bl').textContent='心';$('bs').textContent='♥'.repeat(ADV.hp)+'♡'.repeat(AHP-ADV.hp)}
function advTick(dt){const r=S.fast,o=r.adv;
  if(r.done>0){if((r.done-=dt)<=0)advOpen();return}
  S.time=Math.max(0,S.time-dt);const tm=$('tm');tm.textContent=Math.ceil(S.time);tm.className=S.time<10?'low':'';
  if(r.hit>=o.g)return advSettle(true);
  if(S.time<=0){if(S.F.length&&(r.late+=dt)<.6)return;return advSettle(false)} // 時間到時還在飛的那一甩算數
  const cd=Math.ceil(S.time);if(cd<=3&&r.cd!==cd){r.cd=cd;tone(660+(3-cd)*110,.12,'square',.06)}
  if(o.fx==='wind'){const w=r.wt;r.wt-=dt;if(w>1&&r.wt<=1){windNote(S.wind,'風要轉向了！');tone(520,.2,'triangle',.07)}if(r.wt<=0){r.wt=8;r.wd*=-1;noise(.5,500,1600,.14)}
    for(const l of S.L)if(!l.held)l.vx+=r.wd*110*dt;for(const f of S.F)f.vx+=r.wd*260*dt}
  if(o.fx==='dark'){if(S.maxN!==S.F.length){if(S.F.length>(S.maxN||0))r.see=1;S.maxN=S.F.length}r.see=Math.max(0,r.see-dt);r.lx=(r.lx??200)+((V.s>.05||down?V.x:r.lx??200)-(r.lx??200))*Math.min(1,dt*7)}
  if(r.rush&&(r.rt=(r.rt||0)+dt)>1)S.dgX+=dt*.9*.2;
  if(o.t==='fight'&&S.drop===0&&(o.fx==='gold'?!S.tg.some(t=>t.k==='n'&&t.c==='g'&&!t.lit):S.tg.every(t=>t.lit)))advGrid()}
/* 結果先寫好才播過站畫面，這時候關掉也不會重打或多拿 */
function advSettle(win){const r=S.fast,o=r.adv;r.done=1;endStroke();
  const same=ADV.st==='fight'&&r.k===ADV.id+'/'+ADV.n&&aPut(win?aWin(ADV):aLose(ADV));
  if(same&&win){if(o.sec&&aGot('river'))ADV.nb='river';if(ADV.win&&aGot('night'))ADV.nb='night'}
  if(win){for(const t of S.tg)if(t.k==='boss')t.lit=1;texts.push({x:W/2,y:300,s:o.t==='boss'?`打倒${o.n}！`:'過站！',l:1.4,c:'#ffe066',big:1});burst(W/2,200,'#ffd45a',50);[523,659,784].forEach((f,i)=>setTimeout(()=>tone(f,.35,'triangle',.12),i*110));buzz([40,30,80])}
  else{texts.push({x:W/2,y:300,s:'時間到！',l:1.4,c:'#ff9a9a',big:1});tone(150,.4,'sawtooth',.08);buzz(80)}
  statSend('end')}
/* 森林：燈光範圍是平常的 75%，外面只剩淡淡的影子 */
const ASEE=150*.75;
function advDim(t){const r=S.fast;if(r.adv.fx!=='dark'||t.lit||r.see>0)return 1;return Math.hypot(t.x-(r.lx??200),(t.y-190)*.9)<ASEE?1:.13}
/* 森林的背景：平溪夜景壓暗，加兩排樹影。bg_forest 還沒下載好時才用這個代替 */
function advWood(){g.fillStyle='rgba(5,10,26,.6)';g.fillRect(0,0,W,H);for(const[c,y,n,h]of[['#0d1a30',H-150,9,190],['#070f1e',H-70,7,240]]){g.fillStyle=c;g.fillRect(0,y,W,H-y);for(let i=0;i<n;i++){const x=(i+.5)*W/n+((i*37)%19-9),q=h*(.7+((i*53)%10)/30),w=W/n*.62;for(let k=0;k<3;k++){const t=y-q+k*q*.27;g.beginPath();g.moveTo(x,t);g.lineTo(x-w*(.5+k*.25),t+q*.46);g.lineTo(x+w*(.5+k*.25),t+q*.46);g.fill()}}}}
function advDraw(){const r=S.fast,o=r.adv;g.save();
  if(o.fx==='dark'&&!r.done){const u=r.see>0?.1:.24,x=r.lx??200,q=g.createRadialGradient(x,190,20,x,190,ASEE*1.1);q.addColorStop(0,`rgba(255,226,150,${u})`);q.addColorStop(1,'rgba(255,226,150,0)');g.fillStyle=q;g.beginPath();g.arc(x,190,ASEE*1.1,0,7);g.fill()}
  if(o.fx==='wind'&&!r.done){const y=BAND-125,wn=r.wt<=1&&Math.sin(T*18)>0;g.textAlign='center';g.font='900 15px "Noto Sans TC",sans-serif';g.lineWidth=4;g.strokeStyle='#1a1030';const t=r.wt<=1?'要轉向了！':r.wd>0?'風往右吹':'風往左吹';g.strokeText(t,200,y-14);g.fillStyle=wn?'#ff9a9a':'#cfeaff';g.fillText(t,200,y-14);
    g.lineCap=g.lineJoin='round';for(let i=-1;i<=1;i++){const x=200+i*34+(reduced()?0:r.wd*((T*40)%14));for(const[w,c]of[[7,'#1a1030'],[3.5,wn?'#ff9a9a':'#cfeaff']]){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(x-r.wd*8,y-6);g.lineTo(x+r.wd*4,y+3);g.lineTo(x-r.wd*8,y+12);g.stroke()}}}
  if(o.fx==='gold'&&!r.done)for(const t of S.tg)if(t.k==='n'&&t.c==='g'&&!t.lit){g.strokeStyle=`rgba(255,226,110,${.6+.35*Math.sin(T*5)})`;g.lineWidth=3;g.beginPath();g.arc(t.x,t.y,24,0,7);g.stroke()}
  g.restore()}
/* ---- 地圖畫面 ---- */
function advOpen(){ac();mode='start';endStroke();S=null;$('tip').classList.remove('on');aSure=0;const q=aRead();if(!q||q.old||!ADV||ADV.old||q.id!==ADV.id||q.n>ADV.n)ADV=q;show('advv');$('advv').scrollTop=0;aAt=performance.now();advPaint()}
function advPaint(){const a=ADV,b=$('advb'),btn=(k,t,c='pri',x='')=>`<button class="${c}" data-av="${k}"${x}>${t}</button>`,row=h=>`<div class="row">${h}</div>`;$('avQuit').style.display=aLive()?'':'none';$('avQuit').textContent=aSure?'再按一次就放棄':'放棄這趟';
  if(!a||a.old){b.innerHTML=(a?'<p><b>冒險改版了，上次的旅程接不上。</b><br>徽章和稱號都還在，重新出發吧！</p>':'')+
    `<div class="avo"><img src="art/map_pingxi.webp" alt=""><span><b>九站一趟，約 4～6 分鐘</b><small>每到岔路自己選：安全的路，或危險但旅錢多的路。</small></span></div>
    <p>出發時有 <b>3 顆心</b>、0 旅錢。時間到沒點完會少一顆心，心用完就結束。<br>大家能力一樣，修行、技能、夥伴都不帶。中途離開會記住，下次接著走。</p>${row(btn('new','出發'))}`+(advShelf()||'<p>走完全程可以拿到稱號「平溪夜行」。</p>');return}
  const map='<div class="avm" aria-label="第 '+a.at+' 站，共 9 站">'+AST.map((o,i)=>{const k=i+1,dn=k<a.at||a.win;return`<i class="${dn?'dn':k===a.at?'nw':''}${dn&&aHard(a,k)?' hd':''}">${o[0].t==='boss'?'王':k}</i>`}).join('')+'</div>',
    ab=AAB[a.ab],its=[a.it.time?'下一場 +5 秒':'',a.it.rad?'下一場更好打中':''].filter(Boolean),
    st=`<div class="avs"><span class="h" aria-label="${a.hp} 顆心">${'♥'.repeat(a.hp)+'♡'.repeat(AHP-a.hp)}</span><span>旅錢 ${a.coin}</span>${ab?`<span>${ab.n}${a.evo?'・進化':''}</span>`:''}${its.map(x=>`<span>${x}</span>`).join('')}</div>`,msg=a.msg?`<p role="status"><b>${esc(a.msg)}</b></p>`:'',
    card=(o,i)=>{const lk=o.sec&&!aSecret(a),d=o.t==='shrine'?(a.hp<AHP?'回復一顆心':'心是滿的，改送 5 旅錢'):o.d;if(lk)return'';
      return`<button class="avo${o.hard?' hard':o.sec?' gold':''}" data-av="go:${i}"><img${o.b||o.t==='god'?' class="b"':''} src="art/${o.t==='god'?'adv_earthgod':o.b?(o.b==='dragon'?'boss_dragonfull':'boss_'+o.b)+'_n':'bg_'+o.bg}.webp" alt=""><span><b>${o.n}</b>${o.t==='fight'?`<em>${o.hard?'危險':o.sec?'隱藏':'安全'}</em>`:''}<small>${d}</small>${o.t==='fight'?`<small>30 秒・過站拿 <b style="font-size:inherit">${o.c}</b> 旅錢${o.sec?'＋徽章':''}</small>`:''}</span></button>`};
  let h='';
  if(a.st==='road'){const os=AST[a.at-1];h=`<h3>第 ${a.at} 站${os.length>1?'：走哪條路？':''}</h3>`+os.map(card).join('')+(a.at===7&&!aSecret(a)?'<p><small>聽說第 2、5 站都走危險的路、又沒少過心的人，會在這裡看到另一條路…</small></p>':'')+(os.length===1?row(btn('go:0',a.at===9?'挑戰舞龍燈':a.at===4?'挑戰燈籠王':'出發')):'')}
  else if(a.st==='fight'||a.st==='retry'){const o=aOpt(a);h=`<h3>第 ${a.at} 站：${o.n}</h3><p>${o.d}。${a.st==='fight'?'<br>上次打到一半離開，這一站從頭開始。':''}</p>`+row(btn('fight',a.st==='fight'?'回到這一站':'再試一次'))}
  else if(a.st==='pick')h='<h3>選一個能力，陪你走完全程</h3>'+Object.keys(AAB).map(k=>`<button class="avo" data-av="ab:${k}"><span class="cui" style="background:${AAB[k].c};justify-self:center">${AAB[k].i}</span><span><b>${AAB[k].n}</b><small>${AAB[k].d(AAB[k].v[0])}</small><small>打倒燈籠王後進化：${AAB[k].d(AAB[k].v[1])}</small></span></button>`).join('');
  else if(a.st==='shop')h=`<h3>第 ${a.at} 站：${aOpt(a).n}</h3><p>每樣限買一次。旅錢只在這一趟有用。</p>`+Object.keys(ASHOP).map(k=>{const no=aCan(a,k);return`<div class="cug" style="justify-content:space-between"><span><b style="color:inherit">${ASHOP[k].n}</b></span>${btn('buy:'+k,no||ASHOP[k].p+' 旅錢','',no?' disabled style="opacity:.55"':'')}</div>`}).join('')+row(btn('leave',a.at===8?'準備好了，去見舞龍燈':'繼續趕路'));
  else if(a.st==='god')h=`<h3>第 6 站：土地公廟</h3><img class="god" src="art/adv_earthgod.webp" alt="土地公">`+(a.ev.god?row(btn('leave','謝謝土地公，繼續趕路')):`<p>添 10 旅錢的香油，抽一次，兩種機會<b>各一半</b>：<br>拿到 25 旅錢，或${a.it.time?'5 旅錢（你已經有加時道具）':'下一場加 5 秒'}。<br>離開後就不能再抽。</p>`+row(btn('draw',a.coin<10?'旅錢不夠':'付 10 旅錢抽一次','pri',a.coin<10?' disabled style="opacity:.55"':'')+btn('leave','拜拜就走','sec')));
  else{const nb=a.nb&&ABAD[a.nb];h=a.win?`<h3>走完全程！</h3><p>小風和天燈仔在終點看著滿天的燈。剩 <b>${a.hp}</b> 顆心${a.hurt?'':'，<b>一顆心都沒少</b>'}。</p><div class="chips"><span class="syn">★ ${ABAD.night}</span></div><p>${nb&&a.nb==='night'?'拿到新稱號，放在收藏裡！':'這個稱號你已經有了。'}</p>`:`<h3>這趟走到第 ${a.at} 站</h3><p>${a.at<=4?'時間快到時，挑燈籠密的地方甩。':'心少的時候，選安全的路或先補心。'}下次再走遠一點！</p>`;
    h+=`<p><small>${Object.keys(a.path).map(k=>AST[k-1][a.path[k]].n).join(' → ')}</small></p>`+row(btn('new','再出發一次'))}
  b.innerHTML=map+st+msg+h}
/* 每個按鈕都先檢查現在能不能做，再一次寫完整份；換畫面後 0.35 秒內的連點不算 */
$('advb').addEventListener('click',e=>{const b=e.target.closest('[data-av]');if(!b||b.disabled||performance.now()-aAt<350)return;const[k,v]=b.dataset.av.split(':');aAt=performance.now();aSure=0;let p=null;
  if(k==='new'){if(aLive())return;const q=aRead();if(q&&!q.old&&q.st!=='end'){ADV=q;return advPaint()}ADV=aNew(crypto.getRandomValues(new Uint32Array(1))[0]);store.set(AKEY,ADV);tone(660,.2,'triangle',.1);return advPaint()}
  if(!aLive())return advPaint();
  if(k==='fight')return advFight();
  if(k==='go')p=aGo(ADV,+v);else if(k==='ab')p=ADV.st==='pick'&&AAB[v]?aStep(ADV,{ab:v,msg:`學會「${AAB[v].n}」了`}):null;else if(k==='buy')p=aBuy(ADV,v);else if(k==='draw')p=aDraw(ADV);else if(k==='leave')p=['shop','god'].includes(ADV.st)?aStep(ADV,{msg:''}):null;
  const n0=ADV.n;if(p&&!aPut(p))toast('另一個分頁走得比較遠，已經換成那邊的進度');if(ADV.n>n0&&ADV.st==='fight'&&k==='go')return advFight();
  if(p){tone(k==='buy'||k==='draw'?880:660,.15,'triangle',.08);if(k!=='buy')$('advv').scrollTop=0}advPaint()});
$('avQuit').addEventListener('click',()=>{if(!aLive()||performance.now()-aAt<350)return;aAt=performance.now();if(!aSure){aSure=1;return advPaint()}aSure=0;aPut({st:'end',win:0,coin:0,hp:0,msg:'',eff:{t:0,r:0}});advPaint()});
$('goAdv').addEventListener('click',advOpen);$('vwX').addEventListener('click',vwClose);$('vwGo').addEventListener('click',e=>{const b=e.target.closest('[data-vw]');if(b)vwOpen(b.dataset.vw)});
