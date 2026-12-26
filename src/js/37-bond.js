// 好感度只改村莊互動。每隻每天可摸摸、同行各一次，使用裝置的遊戲日。
const BOND_KEY='vortex_bonds',bondSteps=[[0,'初識'],[3,'熟悉'],[8,'好友'],[16,'知心']];
const bondWords={
  king:'我把最亮的燈留給你了！',rabbit:'今晚一起去屋頂看月亮吧！',dragon:'跟著我的尾巴，一起跳舞！',
  ice:'幫你留了一朵不會融化的雪花。',horse:'跑慢一點，我想跟你並肩走。',ingot:'今天的好運，分你一半！',
  twins:'我倆都想坐在你肩上！',mother:'你的心願，我送上天空了。',thunder:'別怕，這是我在替你打鼓！',lion:'你一拍手，我就跳上梅花樁！'
};
function bondData(){
  const d=store.get(BOND_KEY,null);
  return d&&typeof d==='object'&&!Array.isArray(d)?d:{}
}
function bondInfo(id,d=bondData()){
  const r=d[id],points=Number.isInteger(r?.points)?Math.max(0,Math.min(16,r.points)):0;
  const tier=bondSteps.filter(([n])=>n<=points).length-1;
  return {points,tier,name:bondSteps[tier][1],next:bondSteps[tier+1],pet:r?.pet===today(),run:r?.run===today()}
}
function bondAdd(id,kind){
  if(!Object.prototype.hasOwnProperty.call(BUD,id)||!budLv(id)||!['pet','run'].includes(kind)||isGuest)return false;
  const d=bondData(),b=bondInfo(id,d);
  if(!b.next||b[kind])return false;
  d[id]={points:b.points+1,pet:b.pet?today():0,run:b.run?today():0,[kind]:today()};
  store.set(BOND_KEY,d);
  return bondInfo(id).points===b.points+1
}
function bondPet(id){
  const added=bondAdd(id,'pet'),b=bondInfo(id);
  const msg=b.tier>=2?bondWords[id]:b.tier?'牠開心地靠過來了！':'牠輕輕蹭了蹭你的手。';
  return (added?'好感 +1 · ':'')+BUD[id].n+'　'+msg
}
function bondList(){
  const ids=vBuds(),d=bondData();
  return '<h3>夥伴好感度</h3><p>每隻每天摸摸、帶上完賽各 +1。好感不會下降，與戰力無關。</p>'+
    (ids.length?ids.map(id=>{
      const b=bondInfo(id,d),pet=BUD[id];
      return `<article class="bondRow">
        <img src="art/${pet.pic}.webp" alt=""><div><b>${pet.n}</b> <em>♥ ${b.name}</em>
        <progress aria-label="${pet.n}好感度" max="${b.next?.[0]||16}" value="${b.points}"></progress>
        <small>${b.next?b.points+' / '+b.next[0]+' · 下一階 '+b.next[1]:'16 / 16 · 金心已解鎖'}</small></div>
        <button data-bond="${id}" class="${b.pet||!b.next?'sec':'pri'}">${!b.next?'說說話':b.pet?'已摸摸':'摸摸'}</button>
        <footer>${b.next?(b.run?'✓ 今日已同行完賽':budEq()===id?'已帶上，完賽一次 +1':'到「夥伴小屋」帶上，完賽 +1'):'♥ 知心夥伴'}${b.tier>=2?'　「'+bondWords[id]+'」':''}</footer>${taleButton(id,b)}</article>`
    }).join(''):'<p>打倒同一種燈籠王 5 次，就能收服第一隻夥伴。</p>')+
    '<p>成為好友可解鎖專屬對話，知心夥伴在村莊會帶著金心。</p>'
}
function bondTouch(id){
  if(isGuest||isTab!=='bonds'||!vBuds().includes(id))return;
  const y=$('isSheet').scrollTop,msg=bondPet(id);
  isScene(isModel(isData()));isMenu('bonds');$('isSheet').scrollTop=y;
  $('vSay').textContent=msg;toast(msg)
}
