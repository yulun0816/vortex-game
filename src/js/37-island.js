// 風燈島。每日委託依遊戲日輪替，舊存檔的星數、夥伴和成就直接計入。
const ISKEY='vortex_island',isLevels=[
  [0,'山間小村','暴風帶走了風燈島的光。小風和天燈仔沿著山路，尋找散落的燈火。'],
  [15,'燈火初現','第一排路燈亮了！山路那頭傳來了夥伴的腳步聲。'],
  [45,'熱鬧村莊','小販回來了，天燈仔在攤前掛起第一串祈願燈。'],
  [100,'天燈小鎮','山坡又有了人家。小風捲起一陣暖風，送天燈飛越屋頂。'],
  [200,'風燈盛典','萬家燈火連成星河。夥伴們在煙火下約定，每年都要回家相聚。']
],isQuests=[['山路迷霧','點亮 12 盞燈籠',12],['夜市缺人手','完成 2 局',2],['天燈大放送','一甩帶出 4 盞天燈',4],['風暴來襲','一局連擊達 5',5]];
let isGuest=null,isTab='',isSpot=0,isPet=0;
function isData(){
  const raw=store.get(ISKEY,null),d=raw&&typeof raw==='object'&&!Array.isArray(raw)?raw:{};
  for(const k of ['jobs','lights','count'])if(!Number.isSafeInteger(d[k])||d[k]<0)d[k]=0;
  if(!Number.isInteger(d.q)||!isQuests[d.q]){d.day=0;d.q=null}
  if(!Number.isInteger(d.theme)||!isThemes[d.theme])d.theme=0;
  if(!Array.isArray(d.spots)||d.spots.length!==6||!d.spots.every(x=>Number.isInteger(x)&&isThings[x]))d.spots=[0,0,0,0,0,0];
  if(typeof d.key!=='string'||!/^[a-f0-9]{24}$/.test(d.key)){d.key=Array.from(crypto.getRandomValues(new Uint32Array(3)),n=>n.toString(16).padStart(8,'0')).join('');store.set(ISKEY,d)}
  return d
}
// 首頁只讀取領獎狀態，不替未開放村莊的玩家建立資料。
function isDue(d=store.get(ISKEY,null)){
  return d?.day===today()&&!d.paid&&Number.isInteger(d.q)&&d.count>=isQuests[d.q]?.[2]
}
let isHomeDay=0;
function isHomeBadge(){
  isHomeDay=today();
  const b=$('goVil'),active=RV.cu&&b.style.display!=='none',gift=active&&vGiftN()>0,due=active&&isDue();
  b.classList.toggle('gift',!!(gift||due));
  b.setAttribute('aria-label',['平溪村莊',gift?'紅包可領':'',due?'委託可領':''].filter(Boolean).join('，'))
}
function isDay(d){
  if(d.day===today())return;
  const last=d.q;
  d.day=today();d.count=0;d.paid=false;
  d.q=last==null?Math.floor(Math.random()*4):(last+1+Math.floor(Math.random()*3))%4;
  store.set(ISKEY,d)
}
function isRun(){
  if(!RV.cu||S.tut)return;
  const d=isData();isDay(d);
  const target=isQuests[d.q][2],prev=d.count;
  d.count=Math.min(target,[prev+Math.max(0,S.lit-(S.kind==='fast'&&S.fast?.beat?1:0)),prev+1,Math.max(prev,S.maxFling),Math.max(prev,S.bestStreak)][d.q]||0);
  if(d.count!==prev){store.set(ISKEY,d);if(d.count===target)toast('村莊委託完成，回村領獎吧！')}
}
function isStats(d){
  const stars=STORY.reduce((n,c,j)=>n+c.st.reduce((s,_,i)=>s+Math.max(nStar(j,i),stStar(j,i)),0),0);
  const parts=[['完賽',RV.n||0],['對戰勝利',store.get('vortex_vsw',0)*2],['故事',stars*2],['成就',Object.keys(got).length*2],['夥伴',vBuds().length*5],['委託',(d.jobs||0)*3],['好友',d.lights||0]];
  const score=parts.reduce((s,a)=>s+a[1],0),lv=isLevels.filter(a=>score>=a[0]).length;
  return {parts,score,lv,next:isLevels[lv]}
}
const isThemes=['暖瓦','青瓷','紫藤','琥珀','流金'],isThings=['空位','紅燈','金燈','天燈','星芒','煙花'];
function isModel(d){
  const {lv}=isStats(d);
  return {lv,glow:!!(d.pairBest&&d.glow),name:NAME||'小風',pets:vBuds(),theme:d.theme||0,spots:d.spots||[0,0,0,0,0,0],stage:vDecor(),key:d.key}
}
function isReset(){isGuest=null;isTab='';$('vilv').classList.remove('designing');$('isSheet').style.display='none';$('vilv').classList.remove('visiting')}
function isLighting(){
  const h=new Date().getHours();
  $('vilv').dataset.hour=h>=6&&h<16?'day':h>=16&&h<19?'dusk':'night'
}
function isScene(m){
  const sky=$('isDecor'),v=$('vilv');isLighting();
  v.dataset.lv=m.lv;v.style.setProperty('--roof',[0,156,277,24,44][m.theme]+'deg');
  const lantern=(c)=>`<svg viewBox="0 0 40 44">${vLan(20,18,c)}</svg>`;
  const icons=['',lantern(),lantern('#ffc136'),'<img src="art/sky_r.webp" alt="">','✦','<i class="isFire"></i>'];
  let html=m.spots.map((x,i)=>`<span style="left:${6+i*17}%;top:${i%2?32:15}%">${icons[x]}</span>`).join('');
  if(m.lv>=2)html+=`<div class="isRoad">${lantern()}${lantern()}</div>`;
  if(m.lv>=3)html+='<div class="isStall"><b>茶</b></div>';
  if(m.lv>=4)html+='<img class="isHut" alt="" src="art/vil_home.webp">'+Array.from({length:m.lv===5?13:4},(_,i)=>`<img alt="" class="isFloat" src="art/sky_r.webp" style="left:${i*37%96}%;animation-delay:-${i*1.7}s;top:${(i*19)%60}%">`).join('');
  if(m.lv===5)html+='<i class="isFire"></i><i class="isFire"></i>';
  if(m.glow===true)html+=Array.from({length:17},(_,i)=>`<i class="pairGlow" style="left:${(i*37)%94+2}%;top:${(i*23)%85+7}%;animation-delay:-${i*.7}s"></i>`).join('');
  sky.innerHTML=html;
  $('isPets').innerHTML=m.pets.slice(0,3).map((id,i)=>`<button data-pet="${id}" aria-label="摸摸${BUD[id].n}" style="left:${12+i*27}%;animation-delay:-${i*3}s"><img alt="" src="art/${BUD[id].pic}.webp"><b></b>${!isGuest&&bondInfo(id).tier===3?'<i class="bondGold">♥</i>':''}</button>`).join('')
}
let isPaintDay=0;
function isPaint(){
  isPaintDay=today();
  const d=isData();isDay(d);
  if(!d.visited&&!isGuest){d.visited=1;store.set(ISKEY,d)}
  const m=isGuest||isModel(d),v=$('vilv');
  v.classList.toggle('visiting',!!isGuest);
  $('isOpen').innerHTML=`Lv.${m.lv} · ${isLevels[m.lv-1][1]}<small>${isGuest?(RV.cu?'回自己村莊':'回主選單'):'復興進度 · 布置 ›'}</small>`;
  $('isQuest').classList.toggle('isReady',!isGuest&&isDue(d));
  $('isQuest').textContent=isGuest?'送禮':d.paid?'已領取':d.count>=isQuests[d.q][2]?'領獎！':'委託';
  isScene(m);
  v.querySelectorAll('.vB').forEach(b=>b.disabled=!!isGuest);
  if(isGuest){
    $('vGift').style.display='none';$('vSay').textContent=m.name+' 的村莊 · 明信片';
    v.querySelectorAll('.vB .in,.vB .env').forEach(e=>e.remove());
    v.querySelectorAll('.vB span').forEach((e,i)=>e.textContent=['小風之家','夥伴小屋','燈會廣場'][i]);
    $('vSt').innerHTML=vFaces(m.stage).map(f=>`<span><img src="${f.p}" alt="">${esc(f.n)}</span>`).join('')
  }
}
$('isPets').onclick=e=>{
  const b=e.target.closest('button');if(!b)return;
  const id=b.dataset.pet,i=isPet++%3;
  b.querySelector('b').textContent=['♥','♪','！'][i];
  $('vSay').textContent=BUD[id].n+['蹭了蹭你的手！','哼起了燈會小曲。','發現了一道流星！'][i];
  if(!isGuest){
    const msg=bondPet(id);
    if(msg.startsWith('好感')||bondInfo(id).tier>=2)$('vSay').textContent=msg;
    if(bondInfo(id).tier===3&&!b.querySelector('.bondGold'))b.insertAdjacentHTML('beforeend','<i class="bondGold">♥</i>')
  }
  if(!reduced())b.firstChild.animate([{transform:'rotate(-12deg)'},{transform:'translateY(-9px) scale(1.15)'},{transform:'rotate(9deg)'}],450);
  tone(660+i*110,.14,'triangle',.09);setTimeout(()=>b.querySelector('b').textContent='',1500)
};
function isBtn(k,t,on=false){return `<button class="${on?'pri':'sec'}" data-is="${k}">${t}</button>`}
const isViews=['山間小屋','山路燈籠','夜市茶攤','新屋與天燈','煙火與天燈海'];
function isProgress(d,stats){
  const {lv,score,next,parts}=stats,base=isLevels[lv-1][0];
  const pct=next?100*(score-base)/(next[0]-base):100;
  const [name,goal,n]=isQuests[d.q];
  return `<h3>風燈島復興計畫</h3>
    <div class="isLevel">
      <div><b>Lv.${lv}　${isLevels[lv-1][1]}</b><strong>繁榮度 ${score}</strong></div>
      <progress aria-label="本階段復興進度" value="${pct}" max="100"></progress>
      ${next?`<b>再 ${next[0]-score} 點 · ${next[1]}</b><small>解鎖${isViews[lv]}、${isThemes[lv]}屋瓦與${isThings[lv+1]}擺飾</small>`:'<b>全島復興！所有村景與擺飾都已解鎖</b>'}
    </div>
    <p>${isLevels[lv-1][2]}</p>
    <button class="isTask" data-is="quest"><span>今日委託 · ${name}<small>${goal}　${d.count} / ${n}</small></span><b>${d.paid?'已領取':isDue(d)?'領獎 ›':'查看 ›'}</b></button>
    <details><summary>繁榮度從哪裡來？</summary><div class="isParts">${parts.map(([k,n],i)=>`<div>${k}<small>每${['局 +1','勝 +2','星 +2','項 +2','隻 +5','次 +3','盞燈火 +1'][i]}</small><b>+${n}</b></div>`).join('')}</div></details>`+
    isBtn('bonds','夥伴好感度')+isBtn('design','布置村莊')+isBtn('share','拜訪與送禮',true)
}
function isMenu(tab){
  if(vSlot>=0){vSlot=-1;villPaint()}
  $('vilv').classList.toggle('designing',tab==='design');isTab=tab;$('vPick').style.display='none';
  const el=$('isSheet'),d=isData();isDay(d);
  const stats=isStats(d),{lv}=stats,m=isModel(d);
  let html='';
  if(tab==='tale'&&!isGuest){html=taleView()}else if(tab==='bonds'&&!isGuest){html=bondList()}else if(tab==='pairs'&&!isGuest){html=pairBoard(d)}else if(tab==='home'){
    html=isProgress(d,stats)
  }else if(tab==='quest'){
    const [name,goal,n]=isQuests[d.q];
    html=`<h3>今日委託 · ${name}</h3><p>${goal}　${d.count} / ${n}</p><progress value="${d.count}" max="${n}"></progress>
      <p>自由玩、每日挑戰、故事、好友對戰或極速完賽都能累計。每天更新一次。</p>
      <b>福氣 +2　繁榮度 +3</b><br>${d.paid?'今天已領取':d.count>=n?isBtn('claim','領取獎勵',true):'回去玩一局吧！'}`
  }else if(tab==='design'){
    $('vilv').scrollTop=0;
    [...$('isDecor').querySelectorAll(':scope > span')].forEach((e,i)=>e.classList.toggle('spotFocus',i===isSpot));
    const choices=(prefix,list,current)=>list.map((x,i)=>isBtn(prefix+i,x,i===current)).join('');
    el.innerHTML=`<div class="designHead"><b>布置村莊</b>${d.pairBest?isBtn('glow',d.glow?'螢火蟲開':'螢火蟲關',d.glow):''}${isBtn('close','完成',true)}</div>
      <div><b>屋瓦</b>${choices('theme',isThemes.slice(0,lv),m.theme)}</div>
      <div><b>位置</b>${choices('spot',m.spots.map((_,i)=>i+1),isSpot)}</div>
      <div><b>擺飾</b>${choices('item',['移除',...isThings.slice(1,lv+1)],m.spots[isSpot])}</div>`;
    el.style.display='';return
  }else html=isSocial(d);
  el.innerHTML=html+'<div class="row">'+(tab==='tale'?'<button class="sec" data-book="back">回夥伴名冊</button>':tab!=='home'&&!isGuest?isBtn('home','復興進度'):'')+isBtn('close','關閉')+'</div>';
  el.style.display='';el.scrollTop=0
}
$('isOpen').onclick=()=>isGuest?isLeave():isMenu('home');
$('isQuest').onclick=()=>isMenu(isGuest?'share':'quest');
$('isSheet').onclick=e=>{
  e.stopPropagation();const book=e.target.closest('[data-book]');if(book)return taleClick(book);const buddy=e.target.closest('[data-bond]');if(buddy)return bondTouch(buddy.dataset.bond);const k=e.target.closest('button')?.dataset.is;if(!k)return;
  if(k==='close'){$('vilv').classList.remove('designing');isTab='';$('isSheet').style.display='none';return}
  if(k==='copy'||k==='paste'||k==='receive')return isCardAction(k);
  if(isGuest)return;
  if(isTab==='pairs'){
    if(/^flip[0-7]$/.test(k))return pairFlip(+k.slice(-1));
    if(k==='againPairs'){pairRound=pairDeal();return isMenu('pairs')}
  }
  if(['home','design','share','quest','bonds'].includes(k))return isMenu(k);
  const d=isData();isDay(d);const {lv}=isStats(d),i=Number(k.slice(-1));
  if(k==='glow'&&d.pairBest)d.glow=!d.glow;
  else if(k==='claim'){
    if(isDue(d)){
      d.paid=true;d.jobs++;store.set(ISKEY,d);cuGain(2);tone(880,.2,'triangle',.1);
      const after=isStats(d);
      isPaint();isMenu('home');
      toast(after.lv>lv?'村莊升級！'+isLevels[after.lv-1][1]:'福氣 +2，繁榮度 +3（共 '+after.score+'）');
      return
    }
  }else if(k.startsWith('spot'))isSpot=i;
  else if(k.startsWith('theme')&&i<lv)d.theme=i;
  else if(k.startsWith('item')&&i<=lv){d.spots=isModel(d).spots;d.spots[isSpot]=i}
  store.set(ISKEY,d);isPaint();isMenu(isTab)
};

// 明信片只帶展示資料及隨機公開代號。燈火僅增加繁榮度，不是可兌換的貨幣。
const isPack=m=>btoa(Array.from(new TextEncoder().encode(JSON.stringify(m)),x=>String.fromCharCode(x)).join('')).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'');
function isLink(){
  const m=isModel(isData());m.pets=m.pets.slice(0,3);m.name=String(m.name).slice(0,16);
  m.to=isGuest?.key||'';m.day=today();
  return location.origin+location.pathname+'#island-'+isPack(m)
}
function isRead(s){
  const raw=String(s).split('#island-')[1];
  if(!raw||raw.length>1800||!/^[\w-]+$/.test(raw))return null;
  let m;try{m=JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(raw.replaceAll('-','+').replaceAll('_','/')),c=>c.charCodeAt(0))))}catch(e){return null}
  const key=k=>typeof k==='string'&&/^[0-9a-f]{24}$/.test(k),int=(n,max)=>Number.isInteger(n)&&n>=0&&n<=max;
  if(!m||!key(m.key)||!(m.to===''||key(m.to))||typeof m.name!=='string'||m.name.length>16||!int(m.lv,5)||!m.lv||!int(m.theme,m.lv-1)||typeof m.stage!=='string'||m.stage.length>256||!int(m.day,99999999))return null;
  if(!Array.isArray(m.pets)||m.pets.length>3||!m.pets.every(x=>typeof x==='string'&&Object.keys(BUD).includes(x))||!Array.isArray(m.spots)||m.spots.length!==6||!m.spots.every(x=>int(x,m.lv)))return null;
  return m
}
function isVisit(s){
  const m=isRead(s);
  if(!m||m.key===isData().key){toast(m?'這是你自己的村莊！':'明信片格式不正確');return}
  villOpen(m);isMenu('share')
}
function isClearHash(){if(location.hash.startsWith('#island-'))history.replaceState(null,'',location.pathname+location.search)}
function isLeave(){isClearHash();if(RV.cu)villOpen();else{isReset();startMenu()}}
function isCan(d){return isGuest&&isGuest.key!==d.key&&(!isGuest.to||isGuest.to===d.key)&&isGuest.day===today()&&d.received!==today()}
function isSocial(d){
  const m=isGuest;
  return (m?`<h3>來自 ${esc(m.name)} 的燈火</h3>${isCan(d)?isBtn('receive','收下燈火 · 繁榮度 +1',true):m.to&&m.to!==d.key?'這份回禮指定給另一位島主':m.day!==today()?'燈火已過期，仍可參觀':'今天已收過燈火'}`:'<h3>好友村莊 · 燈火明信片</h3>')+
    '<p>明信片會分享暱稱與村莊外觀。燈火限當日，每份存檔每天可收一次。'+(m?'複製回禮連結傳給對方即可。':'請把連結傳給好友。主畫面版可直接貼上好友連結。')+'</p>'+
    '<textarea id="isLink" aria-label="分享連結" readonly>'+esc(isLink())+'</textarea>'+isBtn('copy',m?'複製回禮連結':'複製村莊與燈火連結',true)+
    (m?'':'<br><input maxlength="2200" id="isPaste" aria-label="好友連結" placeholder="貼上好友連結">'+isBtn('paste','拜訪'))
}
async function isCardAction(k){
  if(k==='paste'&&!isGuest)return isVisit($('isPaste').value.trim());
  if(k==='copy'){
    const el=$('isLink');el.select();
    try{await navigator.clipboard.writeText(el.value);toast('已複製，貼給好友吧！')}catch(e){toast('請長按上方連結複製')}
  }
  if(k==='receive'){
    const d=isData();if(!isCan(d))return isMenu('share');
    d.received=today();d.lights=(d.lights||0)+1;store.set(ISKEY,d);isMenu('share');toast('收到燈火，繁榮度 +1！')
  }
}
$('vilv').querySelector('[data-close]').addEventListener('click',()=>{isClearHash();isReset()});
function isBoot(){if(mode==='start'&&!VS&&location.hash.startsWith('#island-'))isVisit(location.hash)}
window.addEventListener('hashchange',isBoot);

// 主畫面版可能在背景停留一整夜。只更新可見頁面，保留輸入中的明信片。
function isRefresh(){
  if(document.hidden)return;
  if($('start').classList.contains('on')){
    if(isHomeDay!==today()){DM=dmLoad();$('goMiss').textContent='今日任務 '+DM.done.length+'/3';homeUI()}
    else isHomeBadge()
  }
  if(!$('vilv').classList.contains('on'))return;
  isLighting();
  if(isPaintDay===today())return;
  const paste=$('isPaste')?.value,tab=isTab;
  villPaint();
  if(tab){
    isMenu(tab);
    if(paste&&$('isPaste'))$('isPaste').value=paste
  }
}
document.addEventListener('visibilitychange',isRefresh);
window.addEventListener('pageshow',isRefresh);
setInterval(isRefresh,60000);
