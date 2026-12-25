/* ---------- 迷你王夥伴 ----------
   階級直接從打王紀錄 vortex_bst 推算（5／15／30 次），不另存次數，換裝置、還原後都對得上。
   x 是「從存檔點開始」打倒的次數：技能解鎖照算，收服不算。
   vortex_buddy 只存帶誰、看過哪一階、要不要顯示。能力只在自由玩；故事只有外觀。
   p 是三階的冷卻：秒，或甩幾次；有 u 的不是冷卻，u 是升階時顯示的說法。再加夥伴時先在這裡加一筆，
   效果寫在 budTick（看時間）／budFirst（一甩第一次命中）／budHit（舞龍）／budGuard（落空）／budGold（結算）。
   圖是 art/buddy_id.webp（256）；冰后、走馬燈、元寶先用王的原圖縮小，有新圖就換同名檔。 */
const BUD={
 king:{n:'迷你燈籠王',pic:'buddy_king',d:p=>`有雷雲時，每 ${p} 秒吹散最近的一朵`,p:[28,25,22]},
 rabbit:{n:'小月兔',pic:'buddy_rabbit',d:p=>`每 ${p} 秒把一盞天燈變成彩虹，什麼顏色都算同色，還能打破冰燈籠`,p:[30,27,24]},
 dragon:{n:'小舞龍',pic:'buddy_dragon',d:p=>`每甩 ${p} 次，下一次命中時多點一盞旁邊的燈籠`,p:[7,6,5]},
 ice:{n:'小冰后',pic:'buddy_ice',d:p=>`每 ${p} 秒一次，冷風打中時讓所有燈籠停住 1 秒（王不會停）`,p:[25,22,20]},
 horse:{n:'小走馬燈',pic:'buddy_horse',d:p=>`每 ${p} 秒一次，甩空時幫你擋掉扣秒（有護符會先用護符）`,p:[80,70,60]},
 ingot:{n:'小元寶',pic:'buddy_ingot',d:p=>`一局點亮 ${BGN} 盞以上，玩到時間結束，多帶回 ${p} 福氣`,p:[3,6,10],u:'福氣'}};
const BGN=30; // 小元寶要點亮幾盞
const BTH=[5,15,30],BLV=['','夥伴','進化','覺醒'];
let BUDS=(()=>{const q=store.get('vortex_buddy',null),o=q&&typeof q==='object'&&!Array.isArray(q)?q:{};
  return{v:num0(o.v)||1,equipped:typeof o.equipped==='string'?o.equipped:'',seen:o.seen&&typeof o.seen==='object'&&!Array.isArray(o.seen)?o.seen:{},visible:o.visible!==false}})();
function num0(x){return Number.isFinite(+x)?Math.max(0,Math.floor(+x)):0}
const budSave=()=>{if(BUDS.v<=1)store.set('vortex_buddy',BUDS)};// 比較新的格式不覆寫
const budK=id=>{const r=BST[id]||{};return Math.max(0,num0(r.k)-num0(r.x))},budLv=id=>BUD[id]?BTH.filter(n=>budK(id)>=n).length:0;
const budEq=()=>budLv(BUDS.equipped)?BUDS.equipped:'';// 帶著的如果不存在或還沒收服，就當作沒帶
const budWhere=id=>{const r=BORD.indexOf(id)+1;return`自由玩第 ${r*5} 關，或故事第 ${r} 章最後一關`};
const budOpen=()=>Object.keys(BUD).some(id=>budK(id)>0),budNew=()=>Object.keys(BUD).filter(id=>budLv(id)>num0(BUDS.seen[id]));
const budNext=id=>{const k=budK(id),n=BTH.find(t=>t>k);return n?`再打倒 ${n-k} 次就${n===5?'能帶回家':n===15?'會進化':'會覺醒'}`:'已經覺醒'};
function budUI(){const eq=budEq(),nw=budNew();
  $('budlist').innerHTML=Object.keys(BUD).map(id=>{const B=BUD[id],k=budK(id),l=budLv(id),n=BTH.find(t=>t>k)||30,c=BORD.indexOf(id),go=chOpen(c);
    return`<div class="${id===eq?'on':''}"><img src="art/${B.pic}.webp" alt="" class="${l?'':'sil'}"><span><b>${k?B.n:'？？？'}</b>${l?` <small class="tier t-${['','普通','強力','傳說'][l]}" style="display:inline">${BLV[l]}</small>`:''}${nw.includes(id)?' <small class="ok" style="display:inline">新！</small>':''}<small>${l?B.d(B.p[l-1]):k?BKN[id]+'好像對你有點興趣…':`先打倒「${BKN[id]}」`}</small>${l<3?`<small class="bWh">哪裡找：${budWhere(id)}</small>`:''}${k?`<div class="bar"><i style="width:${Math.min(100,k/n*100)}%"></i></div><small>${Math.min(k,n)}/${n}　${budNext(id)}${l&&l<3?`（${B.u||'冷卻'} ${B.p[l-1]} → ${B.p[l]}）`:''}</small>`:''}</span>${l?`<button data-b="${id}" class="${id===eq?'cur':''}">${id===eq?'換下':'帶上'}</button>`:go?`<button data-b="go:${c}">去找他</button>`:'<small>還沒收服</small>'}</div>`}).join('')
    +(eq?`<div style="grid-template-columns:minmax(0,1fr) auto"><span><b>遊戲中顯示夥伴</b><small>關掉只是看不到，照樣會幫忙</small></span><button data-b="vis" class="${BUDS.visible?'cur':''}">${BUDS.visible?'開':'關'}</button></div>`:'')
    +'<div style="grid-template-columns:1fr"><small>故事打倒的也算，同一關可以重複打。自由玩從存檔點開始的局不算。其他燈籠王之後也會加入。</small></div>';
  if(nw.length){nw.forEach(id=>{BUDS.seen[id]=budLv(id)});budSave()}}
$('budlist').addEventListener('click',e=>{const b=e.target.closest('button[data-b]');if(!b)return;const k=b.dataset.b;if(k.startsWith('go:')){vBack=0;mapOpen(+k.slice(3));return}
  if(k==='vis')BUDS.visible=!BUDS.visible;else{BUDS.equipped=budEq()===k?'':k;if(BUDS.equipped){tone(660,.15,'triangle',.1);setTimeout(()=>tone(990,.2,'triangle',.1),90)}}budSave();budUI()});
/* 打倒一組王之後呼叫：記排除數、當場提示還差幾次 */
function budKill(id){
  if(!BUD[id])return;if(S.cp){BST[id].x=num0(BST[id].x)+1;return}
  const k=budK(id),l=BTH.indexOf(k)+1;(S.budK=S.budK||{})[id]=l;
  const s=l?(l===1?`${BKN[id]}想跟你回家！`:`${BUD[id].n}${l===2?'進化':'覺醒'}了！`):budNext(id);
  later(()=>texts.push({x:W/2,y:440,s,l:2.4,c:l?'#ffe08a':'#ffd9ec',big:!!l}),700)
}
/* 結算：這一局有進度的王才列 */
const budHtml=()=>Object.entries(S&&S.budK||{}).map(([id,l])=>`<div class="cug"><img src="art/${BUD[id].pic}.webp" alt=""${budLv(id)?'':' style="filter:brightness(0) opacity(.55)"'}><span>${l?(l===1?`<b>${BUD[id].n}</b>願意跟你回家了！`:`<b>${BUD[id].n}</b>${l===2?'進化':'覺醒'}了！`):`${BKN[id]} ${budK(id)}/${BTH.find(t=>t>budK(id))||30}<br>${budNext(id)}`}</span><button data-bd="1">看夥伴</button></div>`).join('');
/* 每局重新開始算冷卻；局中升階，下一局才生效 */
function budStart(){const id=budEq();S.bud=id&&(S.kind==='free'||S.kind==='story')?{id,lv:budLv(id),p:BUD[id].p[budLv(id)-1],on:S.kind==='free',cd:BUD[id].p[budLv(id)-1],n:0,at:null,act:0,fz:0}:null}
function budSay(x,y,s,c){S.bud.act=.9;texts.push({x,y,s,l:1,c});tone(880,.12,'triangle',.06)}
function budTick(dt){ // dt 是真正在玩的秒數；沒有目標就先等著，不浪費
  const b=S.bud;if(!b)return;if(b.act>0)b.act-=dt;if(!b.on||b.id==='dragon')return;
  if(b.id==='ingot'){if(!b.n&&S.lit>=BGN){b.n=1;budSay(BUDX-46,H-150,'福氣到手！','#ffe08a')}return}
  b.cd=Math.max(0,b.cd-dt);if(b.cd>0||S.drop>0)return;
  if(b.id==='king'){const c=S.cl.filter(c=>!(c.off>0)&&c.x>0&&c.x<W).sort((p,q)=>Math.hypot(p.x-V.x,p.y-V.y)-Math.hypot(q.x-V.x,q.y-V.y))[0];if(!c)return;
    c.off=4;b.cd=b.p;burst(c.x,c.y,'#cfd4ff',14);S.bolts.push({x1:BUDX,y1:H-104,x2:c.x,y2:c.y,l:.35});budSay(c.x,c.y-20,'吹散了！','#ffe0a8')}
  else if(b.id==='rabbit'){if(S.L.some(l=>l.rb)||S.F.some(f=>f.rb))return;const l=S.L.find(l=>!l.charm&&!l.held&&l.y<H-80&&l.y>TOP);if(!l)return;
    l.rb=1;b.cd=b.p;burst(l.x,l.y,'#ffc4ec',10);budSay(l.x,l.y-26,'彩虹天燈！','#ffd0f0')}
}
/* 一甩的第一次命中。小冰后：冷風打中，燈籠停 1 秒（step 會讓隊形和左右晃的時間一起停，解凍才不會跳）；沒有會動的燈籠就留著 */
function budFirst(t,f){const b=S.bud;if(!b||!b.on)return;
  if(b.id==='dragon'){if(b.n>=b.p)b.at=t;return}
  if(b.id!=='ice'||!f.cold||b.cd>0||S.frost>0||!S.tg.some(o=>o!==t&&!o.lit&&o.k!=='boss'&&(o.k==='elite'||S.fm&&o.fi!=null||(S.sway||{}).a>0)))return;
  b.fz=1;b.cd=b.p;noise(.25,6000,2500,.08);budSay(W/2,300,'小冰后：停住！','#cfefff')}
/* 小走馬燈：落空要扣秒時擋一次。連續命中照樣中斷，只省時間 */
function budGuard(){const b=S.bud;if(!b||!b.on||b.id!=='horse'||b.cd>0||S.drop>0||PEN()<=0)return false;b.cd=b.p;b.act=.9;tone(880,.12,'triangle',.06);return true}
/* 小元寶：自由玩點亮夠多盞、玩到時間結束才有；按暫停結束的不算 */
const budGold=()=>S.bud&&S.bud.on&&S.bud.id==='ingot'&&S.lit>=BGN&&S.time<=0?S.bud.p:0;
const budGoldHtml=()=>budGold()?`<div class="cug"><img src="art/buddy_ingot.webp" alt=""><span><b>小元寶</b>多帶回 <b>${budGold()}</b> 福氣</span></div>`:'';
/* 小舞龍：玩家這一甩的命中先算完，再多點一盞。只碰沒有鎖、繩、泡泡、隱形的普通燈，不碰王，也不補秒 */
function budHit(){
  const b=S.bud,t=b.at;b.at=null;
  const o=S.tg.filter(o=>o!==t&&!o.lit&&o.k==='n'&&!o.lk&&!o.rope&&!o.bub&&!hid(o)).sort((p,q)=>Math.hypot(p.x-t.x,p.y-t.y)-Math.hypot(q.x-t.x,q.y-t.y))[0];
  if(!o)return;b.n=0;S.bolts.push({x1:t.x,y1:t.y,x2:o.x,y2:o.y,l:.4});dmgT(o,1,1,'bud');budSay(o.x,o.y-30,'舞龍助陣','#ffb98a')
}
const BUDX=W-32;
function budDraw(){
  const b=S.bud;if(b&&b.fz>0){g.save();g.lineWidth=2.5;g.strokeStyle=`rgba(207,239,255,${Math.min(1,b.fz*2)})`;g.fillStyle='rgba(170,225,255,.18)';for(const t of S.tg)if(!t.lit&&t.k!=='boss'&&t.k!=='badgone'){g.beginPath();for(let i=0;i<6;i++)g.lineTo(t.x+Math.cos(i*Math.PI/3)*21,t.y+Math.sin(i*Math.PI/3)*21);g.closePath();g.fill();g.stroke()}g.restore()}
  if(!b||!BUDS.visible||(mode!=='play'&&mode!=='pick'))return;
  const y=H-104,still=reduced(),r=21,im=IMG(BUD[b.id].pic),rdy=b.on?(b.id==='dragon'?Math.min(1,b.n/b.p):b.id==='ingot'?Math.min(1,S.lit/BGN):1-b.cd/b.p):0;
  g.save();g.translate(BUDX,y+(still?0:Math.sin(T*2.2)*2.5));
  if(b.lv>1){const c=b.lv===3?'255,205,90':'150,225,255',q=g.createRadialGradient(0,0,6,0,0,34);q.addColorStop(0,`rgba(${c},.6)`);q.addColorStop(1,`rgba(${c},0)`);g.fillStyle=q;g.beginPath();g.arc(0,0,34,0,7);g.fill()}
  if(b.on){g.lineWidth=3.5;g.strokeStyle='rgba(20,10,40,.6)';g.beginPath();g.arc(0,0,r+4,0,7);g.stroke();g.strokeStyle=rdy>=1?'#ffe08a':'#b9a4e8';g.beginPath();g.arc(0,0,r+4,-Math.PI/2,-Math.PI/2+Math.PI*2*rdy);g.stroke()}
  const k=still?1:1+Math.max(0,b.act)*.35;g.scale(k,k);
  if(im)g.drawImage(im,-r-2,-r-2,r*2+4,r*2+4);else{g.fillStyle='#ffb84a';g.beginPath();g.arc(0,0,r-4,0,7);g.fill();g.fillStyle='#4a1f2e';g.font='900 15px sans-serif';g.textAlign='center';g.fillText(BKN[b.id][0],0,5)}
  g.restore()
}
