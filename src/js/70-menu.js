/* ---------- menus ---------- */
// 只記錄從更多、設定進入的子頁。從首頁、局內開啟仍走原本的返回流程。
const menuBack=new Map();
function show(id){
  const from=document.querySelector('.ov.on')?.id;
  if(id==='start')menuBack.clear();
  if(id==='fbv')$('fbWind').src=ART.me_happy;
  if((from==='morev'||from==='setv')&&['savev','board','codex','bossv','pracv','setv','logv','fbv','missv'].includes(id)){
    menuBack.set(id,from);$(id).scrollTop=0
  }else if(id!=='morev'&&id!=='setv')menuBack.delete(id);
  ['start','race','over','board','achv','vs','codex','skov','setv','logv','missv','cardv','pausev','bossv','storyv','stv','mapv','morev','cpv','cultv','cldv','savev','fbv','pracv','revv','budv','worldv','advv','coopv','vilv','rushv','invv'].forEach(i=>$(i).classList.toggle('on',i===id))}
document.querySelectorAll('[data-close]').forEach(b=>b.addEventListener('click',()=>{const id=b.closest('.ov')?.id,back=menuBack.get(id);
  if(back){menuBack.delete(id);show(back);return}
  if(!['cuX','skX','bdX'].includes(b.id)||cuBack==='start')vBack?villOpen():startMenu()}));
$('goDaily').addEventListener('click',()=>begin('daily'));$('goGrow').addEventListener('click',grOpen);document.querySelectorAll('[data-gt]').forEach(b=>b.addEventListener('click',()=>grTab(b.dataset.gt)));document.addEventListener('click',e=>{if(e.target.closest('[data-cu]'))cuOpen();if(e.target.closest('[data-bd]'))cuOpen('bd')});for(const i of['cuX','skX','bdX'])$(i).addEventListener('click',()=>{if(cuBack!=='start')show(cuBack)});
$('culist').addEventListener('click',e=>{const b=e.target.closest('button[data-c]');if(!b)return;const k=b.dataset.c,c=cuCost(k),r=cuRank();if(cuLv(k)>=CUM||CUL.f<c)return;CUL.f-=c;CUL.lv[k]=cuLv(k)+1;store.set('vortex_cult',CUL);tone(660,.15,'triangle',.1);setTimeout(()=>tone(990,.25,'triangle',.1),90);cuUI();if(cuRank()!==r)toast(`境界提升：${cuRank()}！`)});
$('goFree').addEventListener('click',()=>{if(CPT>0)cpOpen();else freeGo(0)});$('cplist').addEventListener('click',e=>{const b=e.target.closest('button');if(b)freeGo(+b.dataset.cp)});
$('goTut').addEventListener('click',()=>begin('tut'));$('goTut2').addEventListener('click',()=>{sensUI();show('pracv');revPlay()});$('goTut3').addEventListener('click',()=>begin('tut'));$('goPrac').addEventListener('click',()=>begin('prac'));
const sensUI=()=>document.querySelectorAll('#sens button').forEach(b=>b.classList.toggle('on',+b.dataset.s===pracSens));
$('sens').addEventListener('click',e=>{const b=e.target.closest('button');if(b){pracSens=+b.dataset.s;sensUI()}});$('sensR').addEventListener('click',()=>{pracSens=1;sensUI()});
/* 第一次進自由玩：先看一眼反轉示範，按了就開始，不強迫學會 */
function freeGo(cp){FCP=cp;if(store.get('vortex_hint_rev',0)){begin('free');return}store.set('vortex_hint_rev',1);show('revv');revPlay()}
$('revGo').addEventListener('click',()=>begin('free'));$('revPrac').addEventListener('click',()=>begin('prac'));
/* 反轉示範：小風先畫橘色整圈，再沿原路畫藍色半圈，融合後往上放手 */
let revT=0;
function revPlay(){const c=document.querySelector('.ov.on .revc');if(!c)return;const id=++revT,t0=performance.now(),img=Object.assign(new Image(),{src:ART.me_happy});
  const draw=n=>{if(id!==revT||!c.closest('.ov').classList.contains('on'))return;revDraw(c,reduced()?.93:((n-t0)/4600)%1,img);requestAnimationFrame(draw)};draw(t0)}
function revDraw(c,k,img){const x=c.getContext('2d'),X=300,Y=205,R=98,P=Math.PI,a=Math.min(1,k/.46),b=Math.max(0,Math.min(1,(k-.5)/.24)),f=Math.max(0,Math.min(1,(k-.77)/.1));
  x.clearRect(0,0,600,360);x.fillStyle='#1d1240';x.fillRect(0,0,600,360);x.lineCap='round';
  const arc=(r,s,e,ccw,col,w)=>{x.strokeStyle=col;x.lineWidth=w;x.beginPath();x.arc(X,Y,r,s,e,ccw);x.stroke()},tip=(r,t,dir,col)=>{x.save();x.translate(X+r*Math.cos(t),Y+r*Math.sin(t));x.rotate(t+dir*P/2);x.fillStyle=col;x.beginPath();x.moveTo(20,0);x.lineTo(-8,-15);x.lineTo(-8,15);x.fill();x.restore()};
  arc(R,0,P*2,false,'rgba(255,255,255,.12)',10);
  if(a>0){arc(R,P,P+P*2*a,false,'#ff8f4a',14);if(a<1)tip(R,P+P*2*a,1,'#ff8f4a')}
  if(b>0){arc(R+20,P,P-P*b,true,'#62dcff',14);if(b<1)tip(R+20,P-P*b,-1,'#62dcff')}
  const an=b>0?P-P*b:P+P*2*a,fr=b>0?R+20:R,fx=X+fr*Math.cos(an),fy=Y+fr*Math.sin(an)-f*46;
  if(f>0){x.globalAlpha=f;x.strokeStyle='#ffe08a';x.lineWidth=12;x.beginPath();x.moveTo(X+R+20,Y-52);x.lineTo(X+R+20,Y-128);x.stroke();x.fillStyle='#ffe08a';x.beginPath();x.moveTo(X+R+20,Y-172);x.lineTo(X+R-10,Y-122);x.lineTo(X+R+50,Y-122);x.fill();x.globalAlpha=1}
  if(img.naturalWidth)x.drawImage(img,fx-44,fy-44,88,88);
  x.textAlign='center';x.font='900 30px "Noto Sans TC",sans-serif';x.fillStyle=f>0?'#ffe08a':b>0?'#a9edff':'#ffc9a3';
  x.fillText(f>0?'融合！':b>0?'反轉':'畫圈',X,Y+(f>0||b>0?-4:10));if(!f)return;x.font='900 24px "Noto Sans TC",sans-serif';x.fillText('往上放手',X,Y+30)}

function saveSet(){if(NOSAVE)return;try{localStorage.setItem('vortex_set',JSON.stringify(SET))}catch(e){}}
const SETS=[['vib','震動','命中及進化時震動提示'],['sfx','音效','畫圈、甩燈、點亮的聲音'],['bgm','背景音樂','五聲音階的輕快配樂'],['cb','色盲輔助','金色天燈和金燈籠加上 ◆ 記號，紅金好分辨'],['lite','省電模式','降低特效與解析度，舊手機比較順'],['stat','協助改進遊戲','每局送一筆遊玩摘要（玩多久、哪裡卡關），不含暱稱。關掉就不再送']];
let instEv=null;addEventListener('beforeinstallprompt',e=>{e.preventDefault();instEv=e});
const standalone=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone;
function setUI(){
  const headings={vib:'聲音與震動',cb:'遊戲體驗',stat:'帳號與資料'};
  $('setlist').innerHTML=SETS.map(([k,n,d])=>
    (headings[k]?`<h3>${headings[k]}</h3>`:'')+`<div><span><b>${n}</b><small>${d}</small></span><button role="switch" aria-checked="${!!SET[k]}" aria-label="${n}" data-k="${k}" class="${SET[k]?'cur':''}">${SET[k]?'開':'關'}</button></div>`+
    (k==='lite'?'<button data-x="sens">手勢靈敏度 · 僅練習場</button>':k==='stat'?'<button data-x="cloud">雲端存檔</button>':'')).join('')
  +(standalone()?'':`<div><span><b>加到主畫面</b><small>${instEv?'像 App 一樣全螢幕開啟':/iP(hone|ad|od)/.test(navigator.userAgent)?'iPhone：用 Safari 打開，按下方「分享」→「加入主畫面」':'用 Chrome 打開，選單裡按「安裝應用程式」或「加到主畫面」'}</small></span>${instEv?'<button data-x="inst">安裝</button>':''}</div>`)
  +`<h3>其他</h3><button data-x="log">更新紀錄 · v${CUR}</button><div><span><b>意見回饋</b><small>直接告訴開發者你的想法</small></span><button data-x="fb">寫意見</button></div>`}
$('goSet').addEventListener('click',()=>{setUI();rsReset();$('setv').querySelector('details').open=false;show('setv');$('setv').scrollTop=0});
