/* ---------- 首頁 ----------
   最大的按鈕只有一顆：新手學畫圈、收到挑戰就超越好友，其他人直接極速。 */
const HOME_BG='home_twilight';// 首頁夜景；沒填或還沒載好就用 bg_pingxi
const fmt=n=>num(n).toLocaleString('en-US');
let INV=null;// 好友挑戰：關掉選流派的視窗後，首頁還找得到
/* 故事停在哪：上次玩的那關；已經過關就指到下一關。沒玩過回傳 null */
function storyAt(){
  const m=/^(\d+)-(\d+)$/.exec(store.get('vortex_stlast',''));let c,i;
  if(m&&STORY[+m[1]]?.st[+m[2]]){c=+m[1];i=+m[2];if(nStar(c,i)||stStar(c,i)){if(i+1<STORY[c].st.length)i++;else if(chOpen(c+1)){c++;i=0}}}
  else{c=STORY.findIndex((ch,k)=>chOpen(k)&&!chDone(k));if(c<0)c=STORY.length-1;i=STORY[c].st.findIndex((_,k)=>!stStar(c,k));if(i<0)i=0;if(!c&&!i)return null}
  return stOpen(c,i)?{c,i}:null
}
function homeUI(){
  const first=!got.tut&&!store.get('vortex_tutseen',0),b=store.get('vortex_d'+today(),0),best=raceRows()[0]?.s,at=storyAt(),vis=(i,o)=>{$(i).style.display=o?'':'none'};
  vis('goTut',first);$('goTut').className=INV?'thin':'main';vis('goRace',!first||INV);vis('goSkip',first);vis('hMore',!first);vis('goAch',!first);vis('goGrow',!first&&(RV.cu||RV.sk));vis('goAdv',RV.cu);vis('goVil',!first&&RV.cu);$('goVil').classList.toggle('gift',!first&&!!RV.cu&&vGiftN()>0);$('hMore').classList.toggle('three',!!RV.cu);advHome();
  $('raceT').textContent=INV?`超越 ${fmt(INV.goal)} 分`:'極速挑戰 · 60 秒';
  $('raceI').textContent=INV?'好友向你下戰帖 · 極速 60 秒':best?`個人最佳 ${fmt(best)} 分`:'每十秒換一種玩法';
  $('dInfo').textContent=b?`今日最佳 ${fmt(b)}`:`${mmdd()} · ${dRule().n}`;
  $('stT0').textContent=at?'故事續玩':'故事模式';$('stInfo').textContent=at?`${at.c+1}-${at.i+1} ${STORY[at.c].st[at.i].n}`:'把燈籠一盞盞點回來';
  $('goMore').innerHTML='更多'+(store.get('vortex_seenver','')!==CUR&&!first?'<span class="dot"></span>':'')+(DM.done.length<3&&!first?`<small>任務 ${DM.done.length}/3</small>`:'');
  $('themeTag').textContent=THM.n.replace('主題：','・');
  $('start').classList.toggle('still',reduced());$('start').scrollTop=0;sndUI();worldPaint();if(!first)worldLoad();
  windSet('me',INV?'有人下戰帖，追上去！':budNew().length?'有燈籠王想跟你回家！去「變強」看看':first?'嗨，我是小風！畫個圈給我看看？':!RV.cu?`再玩 ${RVC-RV.n} 局就能進村莊，極速也算！`:!store.get('vortex_island',null)?.visited?'去村莊領紅包，一起點亮風燈島！':!b?'今天的每日挑戰還沒玩喔！':'今天想颳多大的風？')
}
/* 小風：慢慢漂浮、每 4～7 秒眨眼，點一下換表情說句話。省電或減少動態時不動，但還是會回話 */
const WSAY=[['happy','嘿嘿，好癢！'],['smug','看我的，一甩十六盞！'],['shock','哇！你嚇到我了！'],['happy','手指往上的時候放開最準！'],['smug','變綠再放手，威力最強！'],['meh','再不颳風，我要睡著囉…'],['happy','天燈仔說他準備好了！'],['shock','畫一圈再反轉半圈，會融合喔！']];
let wsN=0,wsAt=-9999,wsT=0,blT=0;
function windSet(f,s){const i=$('windImg'),u=ART[f]||windPic();if(i.src!==u)i.src=u;i.dataset.f=f;$('lids').classList.remove('shut');$('lids').style.display=f==='me'&&ART.me?'':'none';if(s)$('windSay').textContent=s;const l=$('lanImg'),v=f==='shock'?ART.lan_shock:f==='me'||f==='meh'?ART.lan:ART.lan_happy;if(l.src!==v)l.src=v}
$('windy').addEventListener('click',()=>{const n=performance.now();if(n-wsAt<3000)return;wsAt=n;const[f,s]=WSAY[wsN++%WSAY.length];windSet('me_'+f,s);tone(f==='meh'?330:760,.16,'sine',.08);buzz(10);
  const w=$('windy');w.classList.remove('hop');void w.offsetWidth;w.classList.add('hop');clearTimeout(wsT);wsT=setTimeout(()=>windSet('me'),2600)});
function blink(){clearTimeout(blT);blT=setTimeout(()=>{if($('start').classList.contains('on')&&!document.hidden&&!reduced()&&$('windImg').dataset.f==='me'){const l=$('lids');l.classList.add('shut');setTimeout(()=>l.classList.remove('shut'),140)}blink()},4000+performance.now()*7919%3000)}// 間隔不用 Math.random，才不會動到關卡
blink();
const sndUI=()=>{const o=SET.sfx||SET.bgm,b=$('hSnd');b.classList.toggle('mute',!o);b.setAttribute('aria-label',o?'關掉聲音':'打開聲音')};
$('hSnd').addEventListener('click',()=>{if(SET.sfx||SET.bgm){SET.snd=[SET.sfx,SET.bgm];SET.sfx=SET.bgm=0}else[SET.sfx,SET.bgm]=Array.isArray(SET.snd)&&(SET.snd[0]||SET.snd[1])?SET.snd:[1,1];
  muted=!SET.sfx;humSet(0);if(SET.bgm){ac();bgmStart()}else bgmStop();saveSet();sndUI()});
$('hSet').addEventListener('click',()=>$('goSet').click());$('goSkip').addEventListener('click',()=>{store.set('vortex_tutseen',1);startMenu()});
$('goFb').addEventListener('click',()=>{$('fbNote').textContent='';show('fbv')});
/* 時間到時，看場上剩什麼，直接講下次先做什麼 */
function whyEnd(){
  if(!S||S.vs||S.fast||S.tut||S.es||(S.goal&&S.goal.t!=='keep'))return'';
  const un=S.tg.filter(t=>!t.lit&&t.k!=='bad'),n=un.length;if(!n)return'';
  const side=a=>{const x=a.reduce((s,t)=>s+(t.x??t.bx),0)/a.length;return x<150?'左側':x>250?'右側':'中間'},of=f=>un.filter(f);
  const k=un.find(t=>t.k==='boss');
  if(k)return`王只剩 ${Math.max(1,Math.ceil(k.hp/k.mhp*100))}%，`+(k.rope?'先劃斷他身上的繩子':k.bt==='ice'?'他只怕逆時針的冷風':k.bt==='mother'?'先清掉旁邊的小天燈':'變綠再放手，打得更痛');
  const ro=of(t=>t.rope),bu=of(t=>t.bub),ic=of(t=>t.k==='ice');
  return`還差 ${n} 盞，`+(of(t=>t.lk).length?'先打拿鑰匙的那盞':ro.length?`先劃斷${side(ro)}的繩子`:bu.length?`先點破${side(bu)}的泡泡`:ic.length*2>=n?'冰燈籠要用逆時針的冷風':of(t=>t.hp>1).length*2>=n?'有外框的用完美放手比較快':`剩下的在${side(un)}`)
}
// 極速模式與每日挑戰各自記分。挑戰連結只帶日期種子及目標分數。
