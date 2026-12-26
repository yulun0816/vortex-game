/* ---------- 迷你王夥伴 ----------
   階級直接從打王紀錄 vortex_bst 推算（5／15／30 次），不另存次數，換裝置、還原後都對得上。
   x 是「從存檔點開始」打倒的次數：技能解鎖照算，收服不算。
   vortex_buddy 只存帶誰、看過哪一階、要不要顯示。7.4 起除了教學和練習場，每個模式都有能力。
   p 是三階的冷卻：秒，或甩幾次；有 u 的不是冷卻，u 是升階時顯示的說法。再加夥伴時先在這裡加一筆，
   效果寫在 budTick（看時間）／budFirst（一甩第一次命中）／budHit（舞龍）／budGuard（落空）／budGold（結算）。
   小雙子在 fling（budTwin）。圖是 art/buddy_id.webp（256）；要換圖就換同名檔。 */
const BUD={
 king:{n:'迷你燈籠王',pic:'buddy_king',d:p=>`有雷雲時，每 ${p} 秒吹散最近的一朵`,p:[28,25,22]},
 rabbit:{n:'小月兔',pic:'buddy_rabbit',d:p=>`每 ${p} 秒把一盞天燈變成彩虹，什麼顏色都算同色，還能打破冰燈籠`,p:[30,27,24]},
 dragon:{n:'小舞龍',pic:'buddy_dragon',d:p=>`每甩 ${p} 次，下一次命中時多點一盞旁邊的燈籠`,p:[7,6,5]},
 ice:{n:'小冰后',pic:'buddy_ice',d:p=>`每 ${p} 秒一次，冷風打中時讓所有燈籠停住 1 秒（王不會停）`,p:[25,22,20]},
 horse:{n:'小走馬燈',pic:'buddy_horse',d:p=>`每 ${p} 秒一次，甩空時幫你擋掉扣秒（有護符會先用護符）`,p:[80,70,60]},
 ingot:{n:'小元寶',pic:'buddy_ingot',d:p=>`一局點亮 ${BGN} 盞以上，玩到時間結束，多帶回 ${p} 福氣；故事過關多 ${BGS[p]}`,p:[3,6,10],u:'福氣'},
 twins:{n:'小雙子',pic:'buddy_twins',d:p=>`每甩 ${p} 次，那一甩多一盞從對面飛出去的天燈`,p:[12,11,10]},
 mother:{n:'小天燈母',pic:'buddy_mother',d:p=>`場上天燈變少時，馬上補 ${BMN} 盞給你（每 ${p} 秒一次）`,p:[30,27,25]},
 thunder:{n:'小雷公',pic:'buddy_thunder',d:p=>`每 ${p} 次完美命中，電亮旁邊一盞燈籠`,p:[7,6,5]},
 lion:{n:'小舞獅',pic:'buddy_lion',d:p=>`每 ${p} 秒吼破一個風泡泡`,p:[24,21,18]}};
let BMN=2; // 小天燈母一次補幾盞；照樣受場上 26 盞的上限
const BGN=30; // 小元寶要點亮幾盞
const BGS={3:1,6:2,10:3}; // 小元寶：故事過關多給的福氣（故事一關很短，不能給太多）
const BAC=[14,13,12]; // 助攻的間隔秒數（夥伴／進化／覺醒）：打王、點燈、護送吹雲共用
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
/* 去找他：還沒覺醒的都有。那一章還沒開，就帶去目前打到的那一章 */
const budGo=id=>{const c=BORD.indexOf(id);if(chOpen(c))return`<button class="bGo" data-b="go:${c}">去找他</button>`;let q=c;while(q>0&&!chOpen(q))q--;return`<button class="bGo" data-b="go:${q}">去故事，先過第 ${q+1} 章</button>`};
function budUI(){
  const eq=budEq(),nw=budNew(),ids=Object.keys(BUD);
  $('bdTop').innerHTML=`<header><b>${eq?'同行 · '+BUD[eq].n:'尚未帶上夥伴'}</b><strong>收服 ${ids.filter(id=>budLv(id)).length} / ${ids.length}</strong></header>`;
  $('budlist').innerHTML=(eq?`<article><header><section><b>遊戲中顯示夥伴</b><small>隱藏後仍會幫忙</small></section><button data-b="vis" class="${BUDS.visible?'cur':''}">${BUDS.visible?'開':'關'}</button></header></article>`:'')
    +ids.map(id=>{
      const B=BUD[id],k=budK(id),l=budLv(id),n=BTH.find(t=>t>k)||30;
      return `<article class="${id===eq?'chosen':''}">
        <header><img src="art/${B.pic}.webp" alt="" class="${l?'':'sil'}">
        <section><b>${k?B.n:'？？？'}</b>${l?`<span class="tier t-${['','普通','強力','傳說'][l]}">${BLV[l]}</span>`:''}${nw.includes(id)?'<strong>新！</strong>':''}</section>
        ${l?`<button data-b="${id}" class="${id===eq?'cur':''}">${id===eq?'換下':'帶上'}</button>`:'<strong>未收服</strong>'}</header>
        <small>${l?B.d(B.p[l-1]):`打倒「${BKN[id]}」`}</small>
        ${l?`<small class="bondTag">♥ ${bondInfo(id).name} · 好感 ${bondInfo(id).points} / 16</small>`:''}
        ${growBar(k/n*100)}<small><strong>${Math.min(k,n)} / ${n}</strong>　${budNext(id)}${l&&l<3?`（${B.u||'冷卻'} ${B.p[l-1]} → ${B.p[l]}）`:''}</small>
        ${l<3?`<small class="bWh growWhere">${budWhere(id)}</small>${budGo(id)}`:''}</article>`
    }).join('')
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
/* 擺設加成：本事快 5%。看秒數的直接快轉；看次數的把零頭存起來，滿 1 次就少等一次 */
function budN0(b){b.n=0;if(vb('b')){b.fr=(b.fr||0)+b.p*.05;if(b.fr>=1){b.fr--;b.n=1}}}
function budStart(){const id=budEq();S.bud=id&&S.kind!=='tut'&&S.kind!=='prac'?{id,lv:budLv(id),p:BUD[id].p[budLv(id)-1],on:true,ap:BAC[budLv(id)-1],ac:BAC[budLv(id)-1],cd:BUD[id].p[budLv(id)-1],n:0,at:null,act:0,fz:0}:null}
function budSay(x,y,s,c){S.bud.act=.9;texts.push({x:Math.max(58,Math.min(W-58,x)),y:Math.max(100,y),s,l:1,c});tone(880,.12,'triangle',.06)}
const BTHROW=['dragon','twins','thunder'];// 看次數、不看秒數的
/* 助攻：原本的能力在這裡派不上用場時，改做別的，帶誰都不會白帶。
   boss 只有王的場（世界王、合力、冒險的王）；cloud 護送關；help 沒有雷雲／泡泡／扣秒可以處理。自由玩、每日、對戰沒有，和原本一樣 */
function budAlt(){const b=S.bud,f=S.fast,id=b.id;if(f?f.world||f.adv&&f.adv.t==='boss':0)return'boss';if(S.es)return id==='king'?'':'cloud';
  if(!f&&!S.story||S.goal)return'';
  return id==='king'&&!S.cl.length||id==='lion'&&!S.tg.some(t=>t.bub&&!t.lit)||f&&(id==='horse'||id==='ingot')?'help':''}
/* 最近一盞可以幫忙點的普通燈：不碰王、鎖、繩、泡泡、隱形的，另一半還沒亮的情侶燈也不碰（單獨亮會熄掉） */
const budPick=(t,x,y)=>S.tg.filter(o=>o!==t&&!o.lit&&o.k==='n'&&!o.lk&&!o.rope&&!o.bub&&!(o.tw&&!o.tw.lit)&&!hid(o)&&!(S.fast?.adv?.fx==='gold'&&o.c!=='g')).sort((p,q)=>Math.hypot(p.x-x,p.y-y)-Math.hypot(q.x-x,q.y-y))[0];
const budCloud=(x,y)=>S.cl.filter(c=>!(c.off>0)&&!c.gone&&c.x>0&&c.x<W).sort((p,q)=>Math.hypot(p.x-x,p.y-y)-Math.hypot(q.x-x,q.y-y))[0];
function budAssist(k){const b=S.bud,f=S.fast,from=t=>S.bolts.push({x1:BUDX,y1:H-104,x2:t.x,y2:t.y,l:.35});
  if(k==='boss'){const t=S.tg.find(t=>t.k==='boss'&&!t.lit);if(!t||S.time<=0||f.adv&&f.done)return;b.ac=b.ap;from(t);const h={x:t.x,y:t.y+t.r*.4,grp:{bud:1}};f.adv?advHit(t,h):worldHit(t,h);budSay(t.x+(t.x>200?-84:84),t.y+t.r,BUD[b.id].n+'助攻！','#ffe08a')}
  else if(k==='cloud'){const c=budCloud(S.es.x,S.es.y);if(!c)return;b.ac=b.ap;c.off=2.6;from(c);burst(c.x,c.y,'#cfd4ff',14);budSay(c.x,c.y-20,'吹散了！','#ffe0a8')}
  else{const o=budPick(null,V.x,V.y);if(!o)return;b.ac=b.ap;from(o);dmgT(o,1,1,'bud');budSay(o.x,o.y-30,BUD[b.id].n+'助陣','#ffe08a')}}
function budTick(dt){ // dt 是真正在玩的秒數；沒有目標就先等著，不浪費
  const b=S.bud;if(!b)return;if(b.act>0)b.act-=dt;if(!b.on)return;if(vb('b'))dt*=1.05;
  const alt=b.alt=budAlt();if(alt){b.ac=Math.max(0,b.ac-dt);if(b.ac<=0&&!(S.drop>0))budAssist(alt);if(alt==='cloud')return}
  if(BTHROW.includes(b.id))return;
  if(b.id==='ingot'){if(!b.n&&S.lit>=BGN){b.n=1;budSay(BUDX-46,H-150,'福氣到手！','#ffe08a')}return}
  b.cd=Math.max(0,b.cd-dt);if(b.cd>0||S.drop>0)return;
  if(b.id==='king'){const c=S.es?budCloud(S.es.x,S.es.y):budCloud(V.x,V.y);if(!c)return;
    c.off=S.es?2.6:4;b.cd=b.p;burst(c.x,c.y,'#cfd4ff',14);S.bolts.push({x1:BUDX,y1:H-104,x2:c.x,y2:c.y,l:.35});budSay(c.x,c.y-20,'吹散了！','#ffe0a8')}
  else if(b.id==='rabbit'){if(S.L.some(l=>l.rb)||S.F.some(f=>f.rb))return;const l=S.L.find(l=>!l.charm&&!l.held&&l.y<H-80&&l.y>TOP);if(!l)return;
    l.rb=1;b.cd=b.p;burst(l.x,l.y,'#ffc4ec',10);budSay(l.x,l.y-26,'彩虹天燈！','#ffd0f0')}
  else if(b.id==='mother'){if(S.L.length>LN()-4||S.vac>0)return;b.cd=b.p;const x=Math.max(90,Math.min(W-90,V.x)); // 剛甩完、場上空空的才補，補在手指附近
    for(let i=0;i<BMN;i++){const n=S.L.length;spawnL(true,x+(i-(BMN-1)/2)*44,BAND+(i%2)*26);if(S.L.length>n)burst(x+(i-(BMN-1)/2)*44,BAND,'#fff3d0',8)}budSay(x,BAND-46,'天燈來了！','#fff3d0')}
  else if(b.id==='lion'){const t=S.tg.filter(t=>t.bub&&!t.lit&&!t.lk&&!hid(t)).sort((p,q)=>q.y-p.y)[0];if(!t)return; // 只破泡泡，不點亮；最下面的最擋路
    t.bub=0;t.glow=1;b.cd=b.p;burst(t.x,t.y,'#d8f4ff',14);parts.push({ring:1,x:BUDX,y:H-104,vx:0,vy:0,l:.5,c:'#ffb3b3',r0:20},{ring:1,x:t.x,y:t.y,vx:0,vy:0,l:.3,c:'#d8f4ff',r0:18});noise(.25,200,700,.12);budSay(t.x,t.y-26,'吼！','#ffb3b3')}
}
/* 一甩的第一次命中。小冰后：冷風打中，燈籠停 1 秒（step 會讓隊形和左右晃的時間一起停，解凍才不會跳）；沒有會動的燈籠就留著 */
function budFirst(t,f){const b=S.bud;if(!b||!b.on)return;
  if(b.id==='dragon'){if(b.n>=b.p)b.at=t;return}
  if(b.id==='thunder'){if(f.grp.precise&&++b.n>=b.p)b.at=t;return}// 只算自己抓到綠色區的完美
  if(b.id!=='ice'||!f.cold||b.cd>0||S.frost>0||!S.tg.some(o=>o!==t&&!o.lit&&o.k!=='boss'&&(o.k==='elite'||S.fm&&o.fi!=null||(S.sway||{}).a>0)))return;
  b.fz=1;b.cd=b.p;noise(.25,6000,2500,.08);budSay(W/2,300,'小冰后：停住！','#cfefff')}
/* 小走馬燈：落空要扣秒時擋一次。連續命中照樣中斷，只省時間 */
function budGuard(){const b=S.bud;if(!b||!b.on||b.id!=='horse'||b.cd>0||S.drop>0||PEN()<=0)return false;b.cd=b.p;b.act=.9;tone(880,.12,'triangle',.06);return true}
/* 小元寶：自由玩、每日、對戰點亮夠多盞、玩到時間結束才有；按暫停結束的不算 */
const budGold=()=>S.bud&&S.bud.on&&S.bud.id==='ingot'&&S.lit>=BGN&&S.time<=0?S.bud.p+(vb('b')?1:0):0;
const budGoldHtml=()=>budGold()?`<div class="cug"><img src="art/buddy_ingot.webp" alt=""><span><b>小元寶</b>多帶回 <b>${budGold()}</b> 福氣</span></div>`:'';
/* 小舞龍、小雷公：玩家這一甩的命中先算完，再多點一盞。只碰沒有鎖、繩、泡泡、隱形的普通燈，不碰王，也不補秒 */
function budHit(){
  const b=S.bud,t=b.at;b.at=null;
  const o=budPick(t,t.x,t.y);
  if(!o)return;budN0(b);S.bolts.push({x1:t.x,y1:t.y,x2:o.x,y2:o.y,l:.4});dmgT(o,1,1,'bud');budSay(o.x,o.y-30,b.id==='thunder'?'雷公助陣':'舞龍助陣',b.id==='thunder'?'#ffe08a':'#ffb98a')
}
/* 小雙子：這一甩多一盞左右相反的天燈。和其他分身一樣共用整甩的獎勵，彩虹和皇冠不會變兩份 */
function budTwin(grp,first,n){const b=S.bud;if(!b||!b.on||b.id!=='twins'||b.n<b.p||!n)return;const f=S.F[first+(n>>1)];if(!f)return;budN0(b);
  S.F.push({...f,rb:0,x:W-f.x,vx:-f.vx,tr:[],grp,pen:2});grp.alive++;budSay(W-f.x,f.y-30,'雙子助陣！','#ffd0f0')}
const BUDX=W-32;
function budDraw(){
  const b=S.bud;if(b&&b.fz>0){g.save();g.lineWidth=2.5;g.strokeStyle=`rgba(207,239,255,${Math.min(1,b.fz*2)})`;g.fillStyle='rgba(170,225,255,.18)';for(const t of S.tg)if(!t.lit&&t.k!=='boss'&&t.k!=='badgone'){g.beginPath();for(let i=0;i<6;i++)g.lineTo(t.x+Math.cos(i*Math.PI/3)*21,t.y+Math.sin(i*Math.PI/3)*21);g.closePath();g.fill();g.stroke()}g.restore()}
  if(!b||!BUDS.visible||(mode!=='play'&&mode!=='pick'&&mode!=='watch'))return;
  const y=H-104-vwUp(),still=reduced(),r=21,im=IMG(BUD[b.id].pic),rdy=b.on?(b.alt?1-b.ac/b.ap:BTHROW.includes(b.id)?Math.min(1,b.n/b.p):b.id==='ingot'?Math.min(1,S.lit/BGN):1-b.cd/b.p):0;
  g.save();g.translate(BUDX,y+(still?0:Math.sin(T*2.2)*2.5));
  if(b.lv>1){const c=b.lv===3?'255,205,90':'150,225,255',q=g.createRadialGradient(0,0,6,0,0,34);q.addColorStop(0,`rgba(${c},.6)`);q.addColorStop(1,`rgba(${c},0)`);g.fillStyle=q;g.beginPath();g.arc(0,0,34,0,7);g.fill()}
  if(b.on){g.lineWidth=3.5;g.strokeStyle='rgba(20,10,40,.6)';g.beginPath();g.arc(0,0,r+4,0,7);g.stroke();g.strokeStyle=rdy>=1?'#ffe08a':'#b9a4e8';g.beginPath();g.arc(0,0,r+4,-Math.PI/2,-Math.PI/2+Math.PI*2*rdy);g.stroke()}
  const k=still?1:1+Math.max(0,b.act)*.35;g.scale(k,k);
  if(im)g.drawImage(im,-r-2,-r-2,r*2+4,r*2+4);else{g.fillStyle='#ffb84a';g.beginPath();g.arc(0,0,r-4,0,7);g.fill();g.fillStyle='#4a1f2e';g.font='900 15px sans-serif';g.textAlign='center';g.fillText(BKN[b.id][0],0,5)}
  g.restore()
}
