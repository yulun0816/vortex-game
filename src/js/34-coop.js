/* ---------- 合力打王（6.0） ----------
   兩個人各畫各的，共用一條血。戰鬥沿用世界王的骨架和火球，用 S.fast.world.co 區分。
   每秒把「這場每一下打中的時間」整份送出，血量由兩份紀錄重算（coSum 要和 Code.gs 的 coSum_ 一模一樣）。
   輸贏以伺服器的 res 為準。房間代碼放在網址 #co-，重新整理會自動回到同一場。 */
const COMS=90000,COHP=120;
function coSum(a,b){const all=a.map(t=>[t,0]).concat(b.map(t=>[t,1])).sort((x,y)=>x[0]-y[0]||x[1]-y[1]),last=[-1e9,-1e9];let hp=COHP,n=0,cd=-1e9,at=-1;
  for(const[t,w]of all){if(hp<=0)break;hp--;last[w]=t;if(t-last[1-w]<=5000&&t-cd>=5000){hp-=2;n++;cd=t;last[0]=last[1]=-1e9}if(hp<=0)at=t}return[Math.max(0,hp),n,at]}
let CO=null;
const coMate=()=>CO&&CO.r&&CO.r.ps.find(p=>!p.me)||null,coOn=()=>mode==='play'&&S?.fast?.world?.co?S.fast:null,coSay=s=>{$('coMsg').textContent=s||''};
const COERR={FULL:'這個房間已經有兩個人了',TAKEN:'剛好有人用了這個代碼，再按一次',GONE:''};
function coOpen(code,make){coStop();mode='start';endStroke();S=null;show('coopv');coSay('');if(code)coJoin(code,make);else coPaint()}
function coStop(){if(!CO)return;clearTimeout(CO.t);clearInterval(CO.ci);const c=CO;CO=null;$('cd').classList.remove('on');try{if(/^#co-/.test(location.hash))history.replaceState(null,'',location.pathname+location.search)}catch(e){}if(API_URL&&c.r)wPost({a:'coop',code:c.code,leave:1})}
function coJoin(code,make){if(!API_URL){coSay('現在是離線模式，不能連線');return coPaint()}
  CO={code,make:make?1:0,m:0,rd:0,log:[],done:0,r:null,off:0,best:1e9,miss:0,at:Date.now(),t:0,end:null};try{history.replaceState(null,'','#co-'+code)}catch(e){}coPaint();coPoll()}
async function coPoll(){const c=CO;if(!c)return;clearTimeout(c.t);const t0=Date.now(),r=await wPost({a:'coop',code:c.code,make:c.make,m:c.m,rd:c.rd,log:c.log,done:c.done});if(CO!==c)return;
  if(!r||(!r.ok&&!r.code&&r.error!=='unknown action')){c.miss++;if(!coOn())coSay('連線不太順，正在重試…')}
  else if(!r.ok){const say=COERR[r.code]||'合力打王還沒開放，晚點再來';CO=null;try{history.replaceState(null,'',location.pathname+location.search)}catch(e){}coPaint();return coSay(say)}
  else{const rt=Date.now()-t0;c.make=0;c.miss=0;if(rt<c.best){c.best=rt;c.off=r.now-(t0+Date.now())/2}// 用來回最快的那一次對時
    c.r=r;const me=r.ps.find(p=>p.me);if(r.m!==c.m){c.m=r.m;c.rd=0;c.done=0;c.log=me?me.log.slice():[];c.end=null}
    if(!coOn())coSay('');coSync()}
  if(CO===c)c.t=setTimeout(coPoll,c.r&&c.r.m&&!c.r.res?1000:1500)}
/* 看伺服器現在走到哪，決定要倒數、開打，還是看結果 */
function coSync(){const c=CO,r=c.r,now=Date.now()+c.off;if(r.res){if(coOn())coEnd();if(!c.end){c.end=r.res;if(r.res.win){aGot('pair');[523,659,784,1046].forEach((f,i)=>setTimeout(()=>tone(f,.35,'triangle',.12),i*120))}}return coPaint()}
  if(r.m&&!c.done&&!coOn()&&!c.ci&&now<r.go+COMS-500){if(!$('coopv').classList.contains('on'))return;const cd=$('cd');if(now>=r.go)return coFight();show('');mode='count';S=null;cd.classList.add('on');const tick=()=>{if(CO!==c)return clearInterval(c.ci);const s=Math.ceil((r.go-Date.now()-c.off)/1000);cd.textContent=s>0?s:'颳！';if(s<=0){clearInterval(c.ci);c.ci=0;setTimeout(()=>cd.classList.remove('on'),500);coFight()}};c.ci=setInterval(tick,100);return tick()}
  if(!coOn()&&!c.ci)coPaint()}
function coFight(){const c=CO,a=coSum(c.log,coMate()?.log||[]);worldBegin({co:1,prac:1,boss:'king',hp:a[0],max:COHP,phase:0,seed:c.r.m%1e9,at:c.r.go-c.off,h:c.log.length})}
/* 打中一次：一甩算一下，完美放手算兩下（和冒險一樣） */
function coHit(t,q){const r=S.fast;if(!CO||(q.an=(q.an||0)+1)>(q.precise?2:1))return'block';CO.log.push(Math.max(CO.log[CO.log.length-1]||0,Math.min(COMS,Math.round(performance.now()-r.start))));r.hits++;S.lit++;S.en=Math.min(1,S.en+.03);tone(300,.1,'square',.06);buzz(10);
  texts.push({x:t.x,y:t.y-t.r-14,s:q.an>1?'完美，再一下！':'打中！',l:.7,c:q.an>1?'#7dffb0':'#fff3d0'});return'block'}
/* 每格更新共用的血；回傳 true 代表打倒了 */
function coTick(b){const r=S.fast,c=CO;if(!c){r.over=1;return true}const m=coMate(),a=coSum(c.log,m?m.log:[]);b.hp=Math.max(.01,a[0]);S.score=c.log.length;r.world.phase=a[0]?wPhase(a[0],COHP):3;
  if(a[1]>r.seen){r.seen=a[1];texts.push({x:W/2,y:300,s:'合力一擊！ -2',l:1.4,c:'#87ffdd',big:1});parts.push({ring:1,x:b.x,y:b.y,vx:0,vy:0,l:.7,c:'#87ffdd',r0:b.r});tone(988,.25,'triangle',.12);shake=reduced()?0:8;buzz([20,30,40])}
  if(m&&m.log.length>(r.mn??m.log.length)){b.glow=.4;texts.push({x:b.x+(b.x>200?-70:70),y:b.y+30,s:`${m.n} 打中！`,l:.9,c:'#9fdcff'})}r.mn=m?m.log.length:0;
  if(r.hs!==a[0]){r.hs=a[0];$('bs').textContent=a[0]}if(a[0]<=0){r.over=1;return true}/* 由 raceClock 收尾，不能在這裡直接結束 */return false}
function coDraw(){const r=S.fast,c=CO,m=coMate();if(!c)return;const now=performance.now()-r.start,y=BAND-150;g.save();g.textAlign='center';g.font='900 14px "Noto Sans TC",sans-serif';
  const a=coLast(c.log,m?m.log:[]),wt=a[0]>=0?5000-(now-a[0]):0,wm=a[1]>=0?5000-(now-a[1]):0,s=!m||!m.on?'隊友斷線了，先自己撐著':wm>0?`${m.n}打中了，換你！`:wt>0?`等 ${m.n} 接上…`:`${m.n}　打中 ${m.log.length} 下`,w=Math.min(300,g.measureText(s).width+34),hot=wm>0&&m&&m.on;
  g.fillStyle=hot?'rgba(20,110,90,.92)':'rgba(24,15,53,.85)';g.beginPath();g.roundRect(200-w/2,y-19,w,28,14);g.fill();if(hot||wt>0){g.fillStyle='#87ffdd';g.fillRect(200-w/2+12,y+5,(w-24)*Math.max(0,Math.min(1,(hot?wm:wt)/5000)),2.5)}g.fillStyle=hot?'#d8fff2':m&&m.on?'#e9ddff':'#ffb3b3';g.fillText(s,200,y);
  if(c.miss>1){g.fillStyle='#ffb3b3';g.fillText('連線不穩，打中的先記著',200,y+26)}g.restore()}
/* 還沒配對的最後一下：[我, 隊友]，沒有就是 -1；冷卻中也回 -1 */
function coLast(a,b){const all=a.map(t=>[t,0]).concat(b.map(t=>[t,1])).sort((x,y)=>x[0]-y[0]||x[1]-y[1]),l=[-1e9,-1e9];let cd=-1e9;for(const[t,w]of all){l[w]=t;if(t-l[1-w]<=5000&&t-cd>=5000){cd=t;l[0]=l[1]=-1e9}}return l.map(t=>t<0?-1:t)}
function coEnd(){const c=CO;S.ended=1;statSend('end');mode='start';endStroke();S=null;$('tm').textContent=0;if(!c)return startMenu();c.done=1;show('coopv');coPaint();if(!c.r.res){clearTimeout(c.t);coPoll()}}
function coPaint(){const b=$('cob'),c=CO,btn=(k,t,x='pri',o='')=>`<button class="${x}" data-co="${k}"${o}>${t}</button>`;if(!$('coopv').classList.contains('on'))return;$('coX').textContent=c?'離開房間':'返回';
  if(!c){b.innerHTML=`<p>兩個人各拿一支手機，一起打倒燈籠王。<br>90 秒內把 <b>${COHP} 滴血</b>扣完就贏！</p><div class="avo"><img class="b" src="art/boss_king_a.webp" alt=""><span><small>甩中一次扣 1，完美放手扣 2</small><small><b style="font-size:inherit">兩人在 5 秒內都打中，再多扣 2</b></small><small>修行和技能不算，夥伴會幫忙打；王會丟火球</small></span></div><div class="row">${btn('make','建立房間')}</div><div class="codein"><input id="coCode" inputmode="numeric" maxlength="6" placeholder="6 位代碼" aria-label="房間代碼"><button class="sec" data-co="join">加入</button></div>`;return}
  const r=c.r,ps=r?r.ps:[],me=ps.find(p=>p.me),m=coMate(),list='<div class="list" style="margin-top:10px">'+ps.map(p=>`<div class="${p.me?'me':''}"><i>${p.rd?'✓':'•'}</i><span>${esc(p.me?'你':p.n)}<small>${!p.on?'斷線中':r.m&&!r.res?'打王中':p.rd?'準備好了':r.res?`打中 ${num(p.log.length)} 下`:'還沒準備'}</small></span><b></b></div>`).join('')+'</div>',
    ready=m&&m.on?btn('ready',c.rd?'等對方準備…（再按取消）':r.res?'再打一場':'準備好了','pri'):'';
  if(!r){b.innerHTML='<p>連線中…</p>';return}
  if(r.m&&!r.res){b.innerHTML='<p><b>打完了，正在跟隊友對答案…</b></p>'+list;return}
  if(r.res){b.innerHTML=`<img src="art/boss_king_${r.res.win?'d':'a'}.webp" alt="" style="width:120px;height:120px;object-fit:contain"><h3 style="margin:4px 0">${r.res.win?`打倒了！只用了 ${Math.ceil(num(r.res.ms)/1000)} 秒`:`${num(r.res.hp)<=30?'就差一點':'時間到'}，王剩 ${num(r.res.hp)} 滴血`}</h3><p>合力一擊 <b>${num(r.res.n)}</b> 次${r.res.win?'　★ 最佳拍檔':'<br>看到「換你！」趕快甩，默契越好扣越多'}</p>${list}<div class="row">${ready||'<span>隊友離開了</span>'}</div>`;return}
  const long=!m&&Date.now()-c.at>180000;b.innerHTML=`<p>${m?'兩個人都按準備，就會一起倒數。':'把代碼傳給朋友：'}</p>`+(m?'':`<div class="code">${c.code}</div><div class="row">${btn('share','分享邀請連結')}</div>`)+list+(m?'':`<p>${long?'等了三分鐘還沒有人來。':'等朋友加入…'}</p>`)+`<div class="row">${ready}${long?btn('make','換一個新房間','sec'):''}</div>`}
$('cob').addEventListener('click',async e=>{const b=e.target.closest('[data-co]');if(!b)return;const k=b.dataset.co;ac();
  if(k==='make')return coOpen(String(100000+crypto.getRandomValues(new Uint32Array(1))[0]%900000),1);
  if(k==='join'){const c=$('coCode').value.replace(/\D/g,'');return c.length===6?coOpen(c):coSay('代碼是 6 位數字')}
  if(!CO)return;
  if(k==='ready'){CO.rd=CO.rd?0:1;coPaint();clearTimeout(CO.t);return coPoll()}
  const url=location.origin+location.pathname+'#co-'+CO.code,txt=`來跟我一起打燈籠王！房間代碼 ${CO.code}，點連結直接進房：`;
  try{if(navigator.share){await navigator.share({title:'畫圈颳颱風 合力打王',text:txt,url});return}}catch(x){if(x&&x.name==='AbortError')return}
  try{await navigator.clipboard.writeText(txt+'\n'+url);toast('邀請連結已複製，貼給朋友就能直接進房')}catch(x){toast('房間代碼：'+CO.code)}});
$('coX').addEventListener('click',()=>{const c=CO;coStop();c?coOpen():startMenu()});$('goCoop').addEventListener('click',()=>coOpen());
function autoCo(){const m=location.hash.match(/^#co-(\d{6})$/);if(m&&(!CO||CO.code!==m[1])&&(mode==='start'||mode==='over'))coOpen(m[1])}
addEventListener('hashchange',autoCo);addEventListener('online',()=>{if(CO)coPoll()});
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&CO)coPoll()});
