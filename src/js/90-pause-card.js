/* ---------- pause ---------- */
function pause(){if(mode!=='play'||!S||S.vs||(S.fast&&!S.fast.adv))return;mode='paused';down=false;pts=[];V.s=0;V.heat=0;humSet(0);
  const av=S.fast&&S.fast.adv;$('pauseInfo').textContent=S.rush?`${S.rush.solo?'單王練習':'十王連戰'} · ${rushName(S.rush.index)} · 剩 ${Math.ceil(S.time)} 秒`:av?`冒險 第 ${ADV.at} 站・${av.n}・剩 ${Math.max(0,Math.ceil(S.time))} 秒`:S.prac?'練習場':S.tut?`新手教學 第 ${S.tut.i+1}/${TUT.length} 步`:S.story?`故事 ${S.story.ch+1}-${S.story.st+1}・${STORY[S.story.ch].st[S.story.st].n}・剩 ${S.flLeft!=null?S.flLeft+' 甩':Math.ceil(S.time)+' 秒'}`:`${S.daily?'每日挑戰':'自由練習'}・第 ${S.wave} 關・${S.score} 分・剩 ${Math.ceil(S.time)} 秒`;
  $('pzEnd').style.display=S.tut||av?'none':'';$('pzRe').style.display=av?'none':'';$('pzRe').textContent=S.tut&&!S.prac?'從第 1 步重來':'重新開始';$('pzHome').textContent=av?'回主選單（這一站下次重打）':S.prac?'離開練習場':S.tut?'跳過教學，回主選單':'回主選單（不計分）';
  $('pausev').classList.add('on')}
function resume(){if(mode!=='paused')return;$('pausev').classList.remove('on');mode='play';last=0}
$('pauseBtn').addEventListener('click',pause);
$('pzGo').addEventListener('click',resume);
$('pzRe').addEventListener('click',()=>{statSend('restart');$('pausev').classList.remove('on');begin(S.kind)});
$('pzEnd').addEventListener('click',()=>{$('pausev').classList.remove('on');if(S&&S.story){statSend('quit');storyOpen();return}mode='play';end()});
$('pzHome').addEventListener('click',()=>{statSend('quit');$('pausev').classList.remove('on');startMenu()});
document.addEventListener('visibilitychange',()=>{
  if(document.hidden){pause();if(mode==='play')endStroke();if(S?.fast)S.fast.away=[Date.now(),performance.now()];return}
  // 有些手機鎖定螢幕時計時器會停：用時鐘補回來，離開畫面一樣算時間
  const a=S?.fast?.away;if(a){S.fast.away=null;const d=Date.now()-a[0]-(performance.now()-a[1]);if(d>1000)S.fast.start-=d}
});
addEventListener('keydown',e=>{if(e.key==='Escape'||e.key==='p'||e.key==='P'){if(mode==='play')pause();else if(mode==='paused')resume()}});
/* ---------- result card image ---------- */
let cardCv=null;
function makeCard(){
  const W2=1080,H2=1350,c=document.createElement('canvas');c.width=W2;c.height=H2;const x=c.getContext('2d'),old=g;
  const gr=x.createLinearGradient(0,0,0,H2);gr.addColorStop(0,THM.sky[0]);gr.addColorStop(.55,THM.sky[1]);gr.addColorStop(1,THM.sky[2]);x.fillStyle=gr;x.fillRect(0,0,W2,H2);
  x.fillStyle='#fff';for(let i=0;i<70;i++){x.globalAlpha=.25+.5*((i*37)%10)/10;x.fillRect((i*157)%W2,(i*91)%700,3,3)}x.globalAlpha=1;
  x.fillStyle='rgba(50,20,60,.6)';x.beginPath();x.moveTo(0,H2);for(let X=0;X<=W2;X+=30)x.lineTo(X,1190-Math.sin(X/170)*50-Math.sin(X/60)*14);x.lineTo(W2,H2);x.fill();
  const F='"Noto Sans TC","Noto Sans CJK TC",sans-serif';x.textAlign='center';
  x.fillStyle='#fff';x.font=`900 80px ${F}`;x.fillText('風燈島 WINDORA',W2/2,150,960);
  x.font=`500 40px ${F}`;x.fillStyle='rgba(255,255,255,.85)';x.fillText(S.fast?'極速挑戰 · 60 秒':S.daily?`${mmdd()} 每日挑戰`:S.vs?'好友對戰':'自由練習',W2/2,215);
  x.fillStyle='#fff7ea';x.beginPath();if(x.roundRect)x.roundRect(90,270,900,560,40);else x.rect(90,270,900,560);x.fill();
  x.fillStyle='#d7343a';x.font=`900 190px ${F}`;x.fillText(String(S.score),W2/2,480);
  x.fillStyle='#7d5a6e';x.font=`500 40px ${F}`;x.fillText('分',W2/2,540);
  const st=[[S.fast?`${S.recordLit||0} 盞`:`第 ${S.wave} 關`,S.fast?'一甩點亮':'到達'],[`${S.maxFling} 盞`,'一甩吸入'],[`${S.bestStreak} 次`,'最長連中']];
  st.forEach(([v,l],i)=>{const cx=240+i*300;x.fillStyle='#2d1a33';x.font=`900 56px ${F}`;x.fillText(v,cx,650);x.fillStyle='#7d5a6e';x.font=`500 32px ${F}`;x.fillText(l,cx,700)});
  x.fillStyle='#3aa8a0';x.font=`900 36px ${F}`;x.fillText(S.fair?"公平房 · 追蹤風暴":S.fast?PATHS[S.fast.path][0]+'流 · '+S.title:`技能：${ACT[act].n} ${lvName(act)}`,W2/2,780);
  const syn=SYN.filter(z=>S.syn[z.id]).map(z=>z.n);
  x.fillStyle='#fff';x.font=`900 40px ${F}`;x.fillText(S.fast?'一分鐘，換你挑戰！':syn.length?`組合：${syn.slice(0,4).join('、')}${syn.length>4?'…':''}`:`能力卡 ${S.taken.length} 張`,W2/2,900);
  g=x;try{for(let i=0;i<5;i++){x.save();x.translate(220+i*160,1040+Math.sin(i*1.7)*30);x.scale(3.6,3.6);drawLantern(0,0,Math.sin(i)*.15,i%2?'g':'r','');x.restore()}}finally{g=old}
  x.fillStyle='#fff';x.font=`900 44px ${F}`;x.fillText('你能颳得比我高嗎？',W2/2,1250);
  x.fillStyle='rgba(255,255,255,.8)';x.font=`500 30px ${F}`;x.fillText('yulun0816.github.io/vortex-game',W2/2,1310);
  return c}
$('mkCard').addEventListener('click',()=>{if(!S)return;cardCv=makeCard();$('cardImg').src=cardCv.toDataURL('image/png');
  $('cardTip').textContent=navigator.canShare?'按「分享圖片」傳到 LINE、IG；或長按圖片存到相簿':'長按（手機）或按右鍵（電腦）把圖片存下來，再貼到群組或限動';
  $('cardShare').style.display=navigator.canShare?'':'none';show('cardv')});
$('cardBack').addEventListener('click',()=>show('over'));
$('cardShare').addEventListener('click',()=>{if(!cardCv)return;cardCv.toBlob(async b=>{try{const f=new File([b],'vortex-score.png',{type:'image/png'});
  if(navigator.canShare&&navigator.canShare({files:[f]}))await navigator.share({files:[f],title:'風燈島',text:S?.fast?raceUrl():`我在風燈島拿到 ${S?S.score:''} 分，你能超越我嗎？`});else toast('這個瀏覽器不支援直接分享，請長按圖片存下來')}catch(e){if(!e||e.name!=='AbortError')toast('分享失敗，請長按圖片存下來')}},'image/png')});
$('share').addEventListener('click',async()=>{if(!S)return;
  const cards=S.taken.map(id=>CN[id].n).join('、')||'無',syn=SYN.filter(x=>S.syn[x.id]).map(x=>x.n).join('、');
  const t=S.fast&&S.fast.world?`風燈島 · 每週世界王\n我對${wName(S.fast.world.boss)}造成 ${fmt(S.score)} 傷害，一起來打！\nhttps://yulun0816.github.io/vortex-game/`:S.fast?`風燈島 · 60 秒 ${S.score} 分！你能超越我嗎？\n${raceUrl()}`:S.tut?'我剛學會在「風燈島」甩天燈，來比一場？':`風燈島 ${S.daily?mmdd()+' 每日挑戰':S.vs?'好友對戰':'自由練習'}：${S.score} 分\n打到第 ${S.wave} 關｜一次甩 ${S.maxFling} 盞｜最長連中 ${S.bestStreak}\n技能：${ACT[act].n} ${lvName(act)}｜能力：${cards}${syn?'\n隱藏組合：'+syn:''}\n${S.daily?'同一天大家都是同一局，換你來颳！':''}`;
  try{await navigator.clipboard.writeText(t);toast('戰績已複製，貼給朋友挑戰！')}catch(e){toast('複製失敗，可以直接截圖分享')}});
$('vsNick').addEventListener('input',e=>{NAME=e.target.value.trim().slice(0,16);store.set('vortex_name',NAME);$('nick').value=NAME});
$('nick').value=NAME;$('nick').addEventListener('input',e=>{NAME=e.target.value.trim().slice(0,16);store.set('vortex_name',NAME)});
if('serviceWorker' in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js').catch(()=>{});
