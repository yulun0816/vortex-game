// 普通沿用舊鍵；各難度獨立存檔，練習不寫紀錄。
const RUSH_KEY='vortex_bossrush',rushName=i=>BKN[BORD[i]];
const rushRanks=[
  ['普通',1,12,'十王征服者','剩三成血狂暴'],
  ['困難',1.5,10,'疾風獵手','王移動加快'],
  ['噩夢',2,8,'破夢使者','六成、三成血各狂暴一次'],
  ['地獄',2.5,6,'烈焰守衛','額外雷雲，預警縮至 1.35 秒'],
  ['傳說',3,5,'風燈傳奇','燈籠王、舞龍燈與舞獅燈追加金錢雨']
];
let rushSolo=-1,rushLevel=0,rushView=0,rushFace=0;
const rushKey=i=>i?RUSH_KEY+'_'+i:RUSH_KEY;
function rushRecord(i=0){
  const d=store.get(rushKey(i),null),num=n=>Number.isSafeInteger(n)&&n>=0?n:0;
  return {best:Math.min(10,num(d?.best)),clears:num(d?.clears),ms:num(d?.ms),
    legacy:!!d?.legacy||(!Array.isArray(d?.kills)&&num(d?.best)>0),
    kills:BORD.map((_,j)=>Math.max(num(d?.kills?.[j]),num(d?.clears),num(d?.best)>j?1:0))}
}
function rushUnlocked(){
  let i=0;while(i<4&&rushRecord(i).clears)i++;return i
}
function rushHp(id,i,lv){
  const base=Math.round((14+i*3)*({ice:.7,horse:.6,mother:.8}[id]||1));
  return Math.round(base*rushRanks[lv][1])
}
function rushTitles(){return rushRanks.map((a,i)=>({n:a[3],p:'boss_'+BORD[5+i]+'_n',h:a[0]+'十王全通'}))}
function rushCombo(id){return ['king','dragon','lion'].includes(id)}
function rushPrize(i){
  const name=rushRanks[i][3],owned=store.get('vortex_titles',[]),list=Array.isArray(owned)?owned:[];
  if(list.includes(name))return false;
  store.set('vortex_titles',[...list,name]);cuGain((i+1)*10);return true
}
function rushPreview(){
  const record=rushRecord(rushLevel),i=rushView,id=BORD[i],b=BOSS.find(x=>x.id===id),hp=rushHp(id,i,rushLevel);
  const life=id==='dragon'?Math.round(hp*.3)+' ＋ '+Math.round(hp*.22)+' × 5':id==='twins'?Math.round(hp*.55)+' × 2':hp;
  const move=furyPatterns[id]?.[0]||({rabbit:'月兔飛撲',ice:'冰封天燈',thunder:'雙重落雷'})[id];
  const hint=furyPatterns[id]?.[3]||({rabbit:'移出粉圈',ice:'逆時針畫圈',thunder:'留意第二道雷'})[id];
  const face=rushFace?'art/boss_'+(id==='twins'?'twinsL':id)+(rushFace===1?'_a':'_d')+'.webp':bossPic(id);
  $('rushPreview').innerHTML=`<div class="rushHero">
    <button data-preview="-1" aria-label="上一位">‹</button>
    <img alt="${b.n}" src="${face}">
    <div><b>${i+1} / 10　${b.n}</b><small>血量 ${life} · 討伐 ${record.legacy&&record.kills[i]?'至少':''}${record.kills[i]} 次</small>
    <small>${move} · ${hint}</small></div>
    <button data-preview="1" aria-label="下一位">›</button></div>
    <div class="rushFaces">${['平常','生氣','落敗'].map((n,j)=>`<button data-face="${j}" aria-pressed="${rushFace===j}">${n}</button>`).join('')}</div>
    <p>${b.tip}${rushLevel===4&&rushCombo(id)?' · 當心金錢雨':''}</p>
    <button class="sec" id="rushPractice">練習${b.n} · 不計連勝</button>`;
  $('rushPreview').querySelector('img').onerror=function(){this.onerror=null;this.src=bossPic(id)};
  for(const btn of $('rushGrid').children)btn.setAttribute('aria-pressed',+btn.dataset.rush===i)
}
function rushRoom(done=false,chosen){
  const r=done?S.rush:null,solo=r?.solo,won=r&&r.count===(solo?1:10),max=rushUnlocked();
  rushLevel=r?r.level:chosen??max;
  const d=rushRecord(rushLevel),[name,mul,bonus,title,rule]=rushRanks[rushLevel];
  if(r){rushView=r.index;rushFace=won?2:0}
  const gifts=[];
  for(let i=0;i<=4;i++)if(rushRecord(i).clears&&rushPrize(i))gifts.push('「'+rushRanks[i][3]+'」＋'+(i+1)*10+' 福氣');
  $('rushTitle').textContent=!r?'十王連戰':won?(solo?'練習成功！':'十王全數討伐！'):solo?'練習結束':'連戰結束';
  $('rushLevels').innerHTML=r?'':rushRanks.map(([n],i)=>`<button data-rank="${i}" aria-pressed="${i===rushLevel}" ${i>max?'disabled':''}>${n}${i>max?' 🔒':''}</button>`).join('');
  $('rushInfo').innerHTML=`<div class="rushBanner"><div><strong>${name} · ${solo?rushName(r.index):r?'本局討伐 '+r.count+' / 10':'血量 ×'+mul+'　60 秒起跑，每王補 '+bonus+' 秒'}</strong>
    <small>${solo?'單王練習不計連勝':'最高連勝 '+d.best+' / 10　全通 '+d.clears+' 次　最快 '+(d.ms?(d.ms/1000).toFixed(2)+' 秒':'—')}</small>
    ${r?`<small>${won?'用時 '+Math.max(S.m.pt,r.elapsed).toFixed(2)+' 秒':'止步於 '+rushName(r.index)}${r.nb?' · 新紀錄！':''}</small>`:''}</div></div>
    <p>${r&&!won?BOSS.find(b=>b.id===BORD[r.index]).tip:rule}${!r&&rushLevel<4?' · 全通解鎖'+rushRanks[rushLevel+1][0]:''}</p>
    ${gifts.length?'<p class="rushGift">獲得稱號'+gifts.join('、')+'</p>':''}`;
  const next=won&&!solo&&rushLevel<4?rushLevel+1:rushLevel;
  $('rushGo').textContent=solo?'再練一次':next>rushLevel?'挑戰'+rushRanks[next][0]:r?'再戰十王':'開始連戰';
  $('rushGo').dataset.solo=solo?String(r.index):'-1';
  $('rushGo').dataset.level=next;
  $('rushGrid').innerHTML=BORD.map((id,i)=>`<button data-rush="${i}" class="${r&&!solo&&i<r.count?'cleared':''}"><img src="${bossPic(id)}" alt="">${rushName(i)}</button>`).join('');
  $('rushAwards').innerHTML=`<details><summary>討伐成就與稱號　${max+(rushRecord(4).clears?1:0)} / 5</summary>${rushRanks.map(([n,,,t],i)=>`<p>${rushRecord(i).clears?'★':'☆'} ${n}首通 · ${t} · ＋${10*(i+1)} 福氣</p>`).join('')}<p>稱號可在村莊廣場展示。每次補時最多回到 60 秒。</p></details>`;
  $('rushAll').style.display=solo?'':'none';$('rushMenu').style.display=r?'':'none';
  $('rushBack').textContent=r?'回主選單':'返回';
  rushPreview();show('rushv');$('rushv').scrollTop=0
}
function rushSelect(i){rushView=(i+10)%10;rushFace=0;rushPreview()}
$('rushLevels').onclick=e=>{const b=e.target.closest('[data-rank]');if(b&&!b.disabled)rushRoom(false,+b.dataset.rank)};
$('rushPreview').onclick=e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.id==='rushPractice')return rushBegin(rushView);
  if(b.dataset.face!=null){rushFace=+b.dataset.face;rushPreview()}
  else rushSelect(rushView+Number(b.dataset.preview))
};
let rushTouch;
$('rushPreview').ontouchstart=e=>{rushTouch=e.touches[0]};
$('rushPreview').ontouchend=e=>{
  if(!rushTouch)return;
  const dx=e.changedTouches[0].clientX-rushTouch.clientX,dy=e.changedTouches[0].clientY-rushTouch.clientY;
  rushTouch=null;
  if(Math.abs(dx)>Math.max(38,Math.abs(dy)*1.5)){
    if(e.cancelable)e.preventDefault();
    rushSelect(rushView-Math.sign(dx))
  }
};
function rushBegin(i){
  if(i!==-1&&(!Number.isInteger(i)||!BORD[i]))return;
  rushSolo=i;begin('rush')
}
function rushStart(){
  S.rush={level:rushLevel,elapsed:0,solo:rushSolo>=0,index:Math.max(0,rushSolo),count:0};
  S.bud=null;newWave()
}
function rushHud(){
  const r=S.rush;
  $('bl').textContent=r.solo?'練習':'已討伐';
  $('bs').textContent=r.solo?r.index+1:r.count+'/10';
  $('wv').textContent=rushRanks[r.level][0]+' · '+rushName(r.index)
}
function rushDefeat(){
  const r=S.rush;
  if(r.pending||S.ended||S.tg.some(t=>t.k==='boss'&&!t.lit))return;
  r.pending=true;r.count++;
  if(!r.solo){
    const d=rushRecord(r.level);d.kills[r.index]++;
    if(r.count>d.best){d.best=r.count;r.nb=1}if(r.count===BORD.length){
      d.clears++;
      const ms=Math.max(1,Math.round(Math.max(S.m.pt,r.elapsed)*1000));
      if(!d.ms||ms<d.ms){d.ms=ms;r.nb=1}
    }
    store.set(rushKey(r.level),d)
  }
}
function rushAdvance(){
  const r=S.rush;
  if(!r.pending)return;
  if(r.solo||r.count===BORD.length){end();return}
  const bonus=Math.min(rushRanks[r.level][2],Math.max(0,60-S.time));
  S.time=Math.min(60,S.time+bonus);
  r.index++;r.pending=false;
  clearGridEffects();S.dead=[];S.streak=0;slow=0;shake=0;texts=[];
  newWave();rushHud();
  windNote(S.wind,'第 '+r.count+' 王擊破 · 補 '+Number(bonus.toFixed(1))+' 秒')
}
function rushEnd(){
  mode='over';down=false;V.s=0;humSet(0);slow=0;shake=0;
  rushRoom(true)
}
$('goRush').onclick=()=>{rushView=rushFace=0;rushRoom()};
$('rushGo').onclick=()=>{rushLevel=+$('rushGo').dataset.level;rushBegin(Number($('rushGo').dataset.solo))};
$('rushAll').onclick=()=>rushBegin(-1);
$('rushGrid').onclick=e=>{const b=e.target.closest('[data-rush]');if(b){rushSelect(Number(b.dataset.rush));$('rushPreview').scrollIntoView({block:'nearest'})}};
$('rushMenu').onclick=()=>{startMenu();rushRoom()};
$('rushBack').onclick=()=>{if(S?.rush)startMenu();else show('morev')};
