// 自由玩一局一次。保留的是選項，只有原本的選卡流程會加能力。
function canRedraw(){
  return mode==='pick'&&S?.kind==='free'&&!S.cpN&&!S.routing&&!S.redrawn&&S.hand?.length===3&&S.spares?.length>=2
}
function paintRedraw(){
  const el=$('redraw'),active=canRedraw()&&S.keepIndex!=null;
  $('picks').classList.toggle('keeping',active);
  for(const b of $('picks').querySelectorAll('button')){
    const marked=active&&S.hand[S.keepIndex]?.id===b.dataset.id;
    b.classList.toggle('kept',!!marked);
    if(active)b.setAttribute('aria-pressed',String(!!marked));else b.removeAttribute('aria-pressed')
  }
  if(!canRedraw()){
    el.innerHTML=S.held!=null?`<div class="dealt">已保留「${S.hand[S.held].n}」 · 現在選一張帶走</div>`:'';
    return
  }
  if(!active){
    el.innerHTML='<button class="swapStart" data-swap="start">留一換二 <small>每局一次</small></button>';
    return
  }
  const held=S.hand[S.keepIndex];
  el.innerHTML=`<div class="swapHead">${held?'保留「'+held.n+'」當選項':'點選下方想保留的牌'}<small>另兩張優先補已知組合，最後只拿一張</small>
    <button class="sec" data-swap="cancel">取消</button><button class="pri" data-swap="deal" ${held?'':'disabled'}>確認換牌</button></div>`
}
function redrawHand(){
  if(!canRedraw()||!S.hand[S.keepIndex])return;
  // 使用獨立亂數，不消耗後續關卡、天燈或原本抽牌的亂數。
  const rand=mk(SEED+S.wave*7919+31),pool=S.spares.slice();
  const links=pool.filter(c=>!U(c.id)&&synReady(c.id).some(x=>found[x.id]&&P3(x).includes(c.id)));
  const draw=a=>a[Math.floor(rand()*a.length)];
  const first=draw(links.length?links:pool);
  pool.splice(pool.indexOf(first),1);
  const replacements=[first,draw(pool)];
  S.held=S.keepIndex;
  S.hand=S.hand.map((c,i)=>i===S.held?c:replacements.shift());
  S.redrawn=true;S.keepIndex=null;S.spares=[];
  paintHand();tone(740,.14,'triangle',.07)
}
$('redraw').addEventListener('click',e=>{
  const action=e.target.closest('button')?.dataset.swap;
  if(!action||!canRedraw())return;
  if(action==='deal')return redrawHand();
  S.keepIndex=action==='start'?-1:null;
  paintRedraw()
});
