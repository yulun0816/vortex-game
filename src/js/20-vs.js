/* ---------- battle (polling the Apps Script room every second) ---------- */
let VS=null;const VSGAP=700,VSFLY=2; // 觀戰時多久送一次、最多幾份同時在路上；後端所有房間共用一把鎖，不要再調快
const sNow=()=>Date.now()+(VS?VS.off:0);
async function vsJoin(code){
  $('vsNote').textContent='';
  if(!API_URL){$('vsNote').textContent='對戰需要先接上 Apps Script（見 README）。';return}
  await vsLeave();VS={code,fair:/^0[0-9]{3}$/.test(code),players:[],go:0,myGo:0,off:0,mine:{st:'lobby',sc:0,w:0},t:0,poll:0};
  $('vsIn').style.display='none';$('vsRoom').style.display='';$('vsShow').textContent=code;$('vsNick').value=NAME;$('vsApp').style.display=invAsk()?'':'none';try{history.replaceState(null,'','#vs-'+code)}catch(e){}vsRender();vsPoll();
}
async function vsPoll(){
  if(!VS)return;const me=VS,t0=performance.now(),n=me.sn=(me.sn||0)+1,fast=mode==='watch'||(vwOn()&&(mode==='play'||mode==='pick'));
  /* 觀戰時不等上一份回來就送下一份（最多兩份同時在路上），畫面才不會晚太多。比較舊的回覆晚到就不理它 */
  clearTimeout(me.poll);me.next=0;me.t0=t0;me.fly=(me.fly||0)+1;if(fast&&me.fly<VSFLY){me.next=1;me.poll=setTimeout(vsPoll,VSGAP)}
  if(mode!=='play'&&mode!=='pick'&&mode!=='watch')try{me.d=vDecor()}catch(e){me.d=''}
  try{const st=S&&S.vs&&(mode==='play'||mode==='pick')?{st:'play',sc:S.score,w:S.wave}:me.mine;
    const r=await api({a:'room',code:me.code,id:PID,name:(me.fair?'⚖8·':'')+(NAME||'匿名'),...st,go:me.myGo,d:me.d||'',v:vwPack()});
    if(VS!==me)return;if(n<(me.rn||0))throw 0;me.rn=n;if(r.now)me.off=r.now-Date.now();me.wv=r.wv?1:0;me.players=vsKeep(me,Array.isArray(r.players)?r.players:[]);
    // 舊房號從 1000 起。公平房保留前導零，舊版收到邀請也須先確認規則。
    if(me.fair){
      me.ready=me.players.length>0&&me.players.every(p=>String(p.n).startsWith('⚖8·'));
      me.players=me.players.map(p=>({...p,n:String(p.n||'').replace(/^⚖8·/,'')}));
      if(!me.ready&&mode==='count'){
        clearTimeout(me.t);clearInterval(me.ci);me.myGo=0;$('cd').classList.remove('on');mode='start';show('vs')
      }
    }
    vwIn();if(!me.fair||me.ready)vsWatch();vsRender();vsBar();if(mode==='over'&&S&&S.vs)vsResult()}catch(e){}
  me.fly--;if(VS===me&&!me.next){me.next=1;me.poll=setTimeout(vsPoll,fast?Math.max(100,VSGAP-(performance.now()-me.t0)):1000)}
}
async function vsLeave(){if(!VS)return;try{if(location.hash)history.replaceState(null,'',location.pathname+location.search)}catch(e){}const me=VS;VS=null;clearTimeout(me.poll);clearTimeout(me.t);clearInterval(me.ci);try{await api({a:'room',code:me.code,id:PID,leave:1})}catch(e){}
  $('vsIn').style.display='';$('vsRoom').style.display='none';$('vsbar').innerHTML=''}
const ST={lobby:'等待中',play:'對戰中',done:'完成'};
const pn=p=>p.me?'你':(p.n||'匿名');
const vsMini=p=>vMini(p.me?VS.d:p.d,p.me?'你':p.n||'匿名');
/* 內容一樣就不重畫：每秒重畫一次，小圖會閃，也點不到 */
const vsPut=(id,h)=>{const e=$(id);if(e.vsH!==h||!e.firstChild){e.vsH=h;e.innerHTML=h}};
function vsRender(){if(!VS)return;
  $('vsGo').disabled=!!(VS.fair&&!VS.ready);
  $('vsRule').textContent=!VS.fair?'自由房 · 自選技能與夥伴':VS.ready?'公平房 · 追蹤風暴，夥伴無加成':VS.players.length?'請所有玩家更新至 8.0 再加入':'正在確認公平房規則…';
  vsPut('vsList',VS.players.map(p=>`<div class="${p.me?'me':''}"><i>•</i><span>${esc(pn(p))}<small>${ST[p.st]||'等待中'}</small></span>${vsMini(p)}<b>${p.st==='lobby'?'':num(p.sc)}</b></div>`).join('')||'<p>等朋友加入…</p>')}
function vsWatch(){if(!VS)return;const now=sNow();for(const p of VS.players){const go=num(p.go,9e15);if(go>VS.go&&go>now-1500&&go<now+20000){VS.go=go;vsSchedule()}}}
function vsSchedule(){vwStop();clearTimeout(VS.t);clearInterval(VS.ci);VS.keep={};VS.sh={};VS.mine={st:'lobby',sc:0,w:0};['vs','over','start','board','achv','codex','skov','setv','logv','missv','cardv','pausev','bossv','storyv','stv','mapv','morev','cpv','cultv','cldv','savev','fbv','pracv','revv','budv','worldv','advv','coopv','vilv','rushv','invv'].forEach(i=>$(i).classList.remove('on'));mode='count';
  const cd=$('cd');cd.classList.add('on');const tick=()=>{const s=Math.ceil((VS.go-sNow())/1000);cd.textContent=s>0?s:'颳！'};tick();VS.ci=setInterval(tick,200);
  VS.t=setTimeout(()=>{clearInterval(VS.ci);cd.textContent='颳！';setTimeout(()=>cd.classList.remove('on'),500);begin('vs')},Math.max(0,VS.go-sNow()))}
/* 一場裡每個人的分數只會往上，也不會消失：舊版手機挑卡時會誤報 0 分，斷線時會整個人不見，都用上一次的。
   開打後要先看到「對戰中」才開始記，不然會拿到上一場的分數 */
function vsKeep(v,ps){if(!v.go||!v.keep)return ps;const K=v.keep,n={},out=[],seen={},on=Date.now()+v.off>=v.go;
  for(const p of ps){if(p.me){out.push(p);continue}const nm=String(p.n||''),k=nm+'#'+(n[nm]=(n[nm]||0)+1),o=K[k];seen[k]=1;
    if(on&&(o||p.st==='play'))K[k]={...p,k,sc:Math.max(num(p.sc),o?o.sc:0),w:Math.max(num(p.w,999),o?o.w:0),st:p.st==='done'||(o&&o.st==='done')?'done':'play',off:0};out.push(K[k]||{...p,k,sc:0,st:p.st==='done'?'lobby':p.st})}
  for(const k in K)if(!seen[k]){K[k].off=1;out.push(K[k])}return out}
const vf=n=>Math.round(n).toLocaleString();
/* 上方的比分：一對一用拔河條，三人以上排名次。數字會跑過去，不會一跳一跳 */
function vsBar(){const e=$('vsbar');if(!VS||!S||!S.vs||mode!=='play'){e.innerHTML='';e.dataset.k='';return}
  const sh=VS.sh||(VS.sh={}),o=VS.players.filter(p=>!p.me&&p.k).map(p=>{const v=sh[p.k]??num(p.sc),d=num(p.sc)-v;return{p,v:sh[p.k]=Math.abs(d)<2||reduced()?num(p.sc):v+d*.4}});if(!o.length){e.innerHTML='';e.dataset.k='';return}
  const nm=p=>esc(pn(p)),tag=p=>p.off?'離線':p.st==='done'?'打完了':'';
  if(o.length===1){const{p,v}=o[0],k='1'+p.k+tag(p);if(e.dataset.k!==k){e.dataset.k=k;e.innerHTML=`<div class="duel"><span class="a"><small>我</small><b></b></span><i><u></u><em></em></i><span class="z"><small>${nm(p)}${tag(p)?'・'+tag(p):''}</small><b></b></span></div>`}
    const q=e.firstChild,d=Math.round(S.score-v),all=S.score+v;q.querySelector('.a b').textContent=vf(S.score);q.querySelector('.z b').textContent=vf(v);q.querySelector('u').style.width=(all?Math.max(8,Math.min(92,S.score/all*100)):50)+'%';q.querySelector('em').textContent=d?(d>0?'領先 ':'落後 ')+vf(Math.abs(d)):'平手';return}
  const a=[...o,{me:1,v:S.score}].sort((x,y)=>y.v-x.v);e.dataset.k='n';e.innerHTML=a.slice(0,4).map((x,i)=>`<div class="rk${x.me?' me':''}"><i>${i+1}</i><span>${x.me?'我':nm(x.p)}</span><b>${vf(x.v)}</b></div>`).join('')}
function vsResult(){if(!VS)return;let ps=VS.players.map(p=>({p,s:p.me?S.score:num(p.sc),d:p.me||p.st==='done'||!!p.off}));if(!ps.some(x=>x.p.me))ps.push({p:{me:true},s:S.score,d:true});ps.sort((a,b)=>b.s-a.s);
  vsPut('vsres',ps.map((x,i)=>`<div class="${x.p.me?'me':''}"><i>${i+1}</i><span>${esc(pn(x.p))}<small>${x.p.off?'離線':x.d?'完成':`還在颳…第 ${num(x.p.w,999)||1} 關`}</small></span>${vsMini(x.p)}<b>${vf(x.s)}</b></div>`).join(''));
  {const h=VS.wv?ps.filter(x=>!x.d&&x.p.k).slice(0,3).map(x=>`<button class="pri" data-vw="${esc(x.p.k)}">看 ${esc(pn(x.p))} 打</button>`).join(''):'';if($('vwGo').dataset.h!==h){$('vwGo').dataset.h=h;$('vwGo').innerHTML=h}}
  if(ps.every(x=>x.d)&&ps.length>1)$('ot').textContent=ps[0].s===ps[1].s?(ps.some(x=>x.p.me&&x.s===ps[0].s)?'並列第一！':'第一名平手') : ps[0].p.me?(vsWin(),'你贏了！'):'輸了，再來一場？'}

