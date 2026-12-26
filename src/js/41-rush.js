// 十王連戰使用獨立紀錄。單王練習不寫紀錄，雙子與舞龍以整組計算。
const RUSH_KEY='vortex_bossrush',rushName=i=>BKN[BORD[i]];
let rushSolo=-1;
function rushRecord(){
  const d=store.get(RUSH_KEY,null),valid=n=>Number.isSafeInteger(n)&&n>=0;
  return {best:valid(d?.best)?Math.min(BORD.length,d.best):0,clears:valid(d?.clears)?d.clears:0}
}
function rushRoom(done=false){
  const d=rushRecord(),r=done?S.rush:null,solo=r&&r.solo,won=r&&r.count===(solo?1:BORD.length);
  $('rushTitle').textContent=!r?'十王連戰':won?(solo?'練習成功！':'十王全數討伐！'):solo?'練習結束':'連戰結束';
  $('rushInfo').innerHTML=`<div class="rushBanner">
    <img src="${bossPic(BORD[r?r.index:0])}" alt="">
    <div><strong>${solo?rushName(r.index):r?'本局討伐 '+r.count+' / 10':'挑戰十位燈籠王'}</strong>
    <small>${r?(won?'勝利 · 剩 '+Math.ceil(S.time)+' 秒':'止步於 '+rushName(r.index)):'不必先打普通關卡'}</small>
    <small>${solo?'單王練習不計連勝':'最高連勝 '+d.best+' / 10　全通 '+d.clears+' 次'}</small>${r&&r.nb?'<small class="rushNew">新紀錄！</small>':''}</div></div>
    <p>${r?(won?'再來一次，試試不同的打法。':BOSS.find(b=>b.id===BORD[r.index]).tip):'60 秒起跑，擊敗一王補 12 秒，最多 60 秒。剩三成血時小心狂暴！'}</p>`;
  $('rushGo').textContent=solo?'再練一次':r?'再戰十王':'開始連戰';
  $('rushGo').dataset.solo=solo?String(r.index):'-1';
  $('rushGrid').innerHTML=BORD.map((id,i)=>`<button data-rush="${i}" class="${r&&!solo&&i<r.count?'cleared':''}"><img src="${bossPic(id)}" alt="">${rushName(i)}</button>`).join('');
  $('rushAll').style.display=solo?'':'none'; // 練習完直接去打連戰，才會有連勝紀錄
  $('rushMenu').style.display=r?'':'none';
  $('rushBack').textContent=r?'回主選單':'返回';
  show('rushv');$('rushv').scrollTop=0
}
function rushBegin(i){
  if(i!==-1&&(!Number.isInteger(i)||!BORD[i]))return;
  rushSolo=i;begin('rush')
}
function rushStart(){
  S.rush={solo:rushSolo>=0,index:Math.max(0,rushSolo),count:0};
  S.bud=null;newWave()
}
function rushHud(){
  const r=S.rush;
  $('bl').textContent=r.solo?'練習':'已討伐';
  $('bs').textContent=r.solo?r.index+1:r.count+'/10';
  $('wv').textContent=rushName(r.index)
}
function rushDefeat(){
  const r=S.rush;
  if(r.pending||S.ended||S.tg.some(t=>t.k==='boss'&&!t.lit))return;
  r.pending=true;r.count++;
  if(!r.solo){
    const d=rushRecord();
    if(r.count>d.best){d.best=r.count;r.nb=1}if(r.count===BORD.length)d.clears++;
    store.set(RUSH_KEY,d)
  }
}
function rushAdvance(){
  const r=S.rush;
  if(!r.pending)return;
  if(r.solo||r.count===BORD.length){end();return}
  const bonus=Math.min(12,Math.max(0,60-S.time));
  S.time=Math.min(60,S.time+12);
  r.index++;r.pending=false;
  clearGridEffects();S.dead=[];S.streak=0;slow=0;shake=0;texts=[];
  newWave();rushHud();
  windNote(S.wind,'第 '+r.count+' 王擊破 · 補 '+Number(bonus.toFixed(1))+' 秒')
}
function rushEnd(){
  mode='over';down=false;V.s=0;humSet(0);slow=0;shake=0;
  rushRoom(true)
}
$('goRush').onclick=()=>rushRoom();
$('rushGo').onclick=()=>rushBegin(Number($('rushGo').dataset.solo));
$('rushAll').onclick=()=>rushBegin(-1);
$('rushGrid').onclick=e=>{const b=e.target.closest('[data-rush]');if(b)rushBegin(Number(b.dataset.rush))};
$('rushMenu').onclick=()=>{startMenu();rushRoom()};
$('rushBack').onclick=()=>{if(S?.rush)startMenu();else show('morev')};
