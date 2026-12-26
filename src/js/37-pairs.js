// 村莊翻翻樂。牌局只保留在本次遊戲，存檔只記最佳翻牌次數及村景開關。
let pairRound=null;
function pairDeal(){
  const shuffle=a=>{
    for(let i=a.length-1;i>0;i--){
      const j=Math.floor(Math.random()*(i+1));
      [a[i],a[j]]=[a[j],a[i]]
    }
    return a
  };
  const ids=shuffle(Object.keys(BUD)).slice(0,4);
  return {deck:shuffle([...ids,...ids]),open:[],found:new Set(),turns:0,first:false,record:false}
}
function pairFlip(i){
  const r=pairRound;
  if(!r||isGuest||isTab!=='pairs'||!r.deck[i]||r.found.has(i))return;
  if(r.open.length===2)r.open=[];
  if(r.open.includes(i))return;
  r.open.push(i);
  if(r.open.length===2){
    r.turns++;
    if(r.deck[r.open[0]]===r.deck[i]){
      r.open.forEach(j=>r.found.add(j));r.open=[];
      tone(880,.15,'triangle',.08);
      if(r.found.size===8){
        const d=isData();
        r.first=!d.pairBest;r.record=r.first||r.turns<d.pairBest;
        if(r.first)d.glow=true;
        if(r.record){d.pairBest=r.turns;store.set(ISKEY,d);isScene(isModel(d))}
      }
    }
  }
  isMenu('pairs');
  const el=$('isSheet').querySelector('[data-is="flip'+i+'"]');
  if(el&&!el.disabled)el.focus({preventScroll:true})
}
function pairBoard(d){
  const r=pairRound||(pairRound=pairDeal()),won=r.found.size===8;
  const cards=r.deck.map((id,i)=>{
    const done=r.found.has(i),seen=done||r.open.includes(i),b=BUD[id];
    return `<button data-is="flip${i}" aria-label="第 ${i+1} 張，${seen?b.n:'未翻開'}${done?'，已配對':''}" class="${seen?'face':''}" ${done?'disabled':''}>${seen?`<img src="art/${b.pic}.webp" alt="">`:'✦'}</button>`
  }).join('');
  const msg=won?(r.first?'解鎖螢火蟲！回村看看，或到「布置村莊」切換。':r.record?'新紀錄！':'四對都找到了！'):r.open.length===2?'記住牠們的位置，點下一張繼續。':r.open.length?'再翻一張，找出相同的夥伴。':d.pairBest?'找出四對夥伴，挑戰自己的紀錄！':'找出四對夥伴，解鎖螢火蟲村景。';
  return `<h3>夥伴翻翻樂</h3><div class="pairPlay"><div aria-live="polite">配對 ${r.found.size/2} / 4　翻了 ${r.turns} 回　最佳 ${d.pairBest||'—'}</div><div class="pairGrid">${cards}</div></div><p role="status">${msg}</p>`+(won?isBtn('againPairs','再玩一次',true):'')
}
$('pairStart').onclick=()=>{if(!isGuest)isMenu('pairs')};
