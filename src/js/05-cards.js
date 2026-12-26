/* ---------- cards, synergies, achievements, skins ---------- */
const CARDS=[
 {id:'big',n:'大颱風',d:'吸入範圍變大一圈',c:'#5b8def',i:'大'},
 {id:'mag',n:'強力磁吸',d:'遠處的天燈也會被拉過來',c:'#5b8def',i:'吸'},
 {id:'cool',n:'散熱',d:'失控的速度慢三成',c:'#3aa8a0',i:'涼'},
 {id:'pierce',n:'穿甲',d:'打厚燈籠時天燈不會碎，而且每盞天燈多穿 1 盞燈籠',c:'#d7343a',i:'穿',once:1},
 {id:'blast',n:'失控爆破',d:'失控不扣時間，改成把天燈往四周炸出去',c:'#d7343a',i:'爆',once:1},
 {id:'split',n:'分燈',d:'每點亮一盞燈籠，有機率再掉下一盞天燈（畫面上天燈太多時不會掉）',c:'#e0a313',i:'分'},
 {id:'wind',n:'強風',d:'甩得更快、散得更窄，更好瞄準',c:'#3aa8a0',i:'風'},
 {id:'shield',n:'護符',d:'下兩次落空不扣時間，也不斷連中',c:'#8a5cc4',i:'符'},
 {id:'dual',n:'冰火同源',d:'冷風也吃顏色加倍，暖風也能打冰燈籠和冰燈后',c:'#8a5cc4',i:'雙',once:1},
 {id:'supply',n:'天燈補給',d:'畫面上同時多 1 盞天燈',c:'#e0a313',i:'補'},
 {id:'firework',n:'鞭炮大師',d:'鞭炮爆炸範圍更大，鞭炮也稍微變多（有上限）',c:'#d7343a',i:'炮'},
 {id:'time',n:'加時',d:'立刻多 5 秒',c:'#3aa8a0',i:'時'},
 {id:'frag',n:'分裂彈',d:'天燈點亮燈籠後多分出 1 盞（每盞只分一次）',c:'#e0a313',i:'裂',once:1},
 {id:'burn',n:'燃燒彈',d:'打中燈籠王會灼燒 3 秒，每 0.5 秒扣 1 血（不會直接燒死）',c:'#d7343a',i:'燃',once:1},
 {id:'gamble',n:'孤注一擲',d:'所有分數 ×1.4。代價：落空、失控扣 4 秒，黑燈籠扣 2 秒',c:'#4a2a5a',i:'賭',once:1,risk:1},
 {id:'glass',n:'玻璃大砲',d:'每盞天燈多穿 1 盞燈籠。代價：龍捲風吸入範圍變小',c:'#4a2a5a',i:'砲',once:1,risk:1},
 {id:'greed',n:'貪心',d:'每清完一組多 +3 秒（第 19 關起慢慢變少）。代價：熱度累積快 40%，更容易失控',c:'#4a2a5a',i:'貪',once:1,risk:1}];
const gM=()=>(U('gamble')?1.4:1)*(EV('meteor')?2:1)*(S&&S.surge>0?1.5:1),PEN=()=>U('gamble')?4:2;
const CN=Object.fromEntries(CARDS.map(c=>[c.id,c]));
const SYN=[
 {id:'chain',a:'blast',b:'firework',n:'連環爆',d:'失控爆破時，畫面上的鞭炮全部引爆'},
 {id:'super',a:'big',b:'mag',n:'超級颱風',d:'吸力範圍再加大，失控再慢一點'},
 {id:'arrow',a:'pierce',b:'wind',n:'穿雲箭',d:'甩出去的天燈直接穿過雷雲，還順便把雲打散'},
 {id:'chrono',a:'shield',b:'time',n:'時光護符',d:'護符擋下落空時，再送 2 秒'},
 {id:'rain',a:'supply',b:'split',n:'天燈雨',d:'分燈機率提高'},
 {id:'cycle',a:'dual',b:'cool',n:'冰火循環',d:'暖風冷風一切換，熱度直接歸零'},
 {id:'swirl',a:'big',b:'supply',n:'天燈漩渦',d:'一次吸到 8 盞以上，甩出去全部算純色'},
 {id:'warhead',a:'pierce',b:'firework',n:'爆破彈頭',d:'打中厚燈籠時直接爆開，炸亮周圍的燈籠'},
 {id:'gale',a:'wind',b:'shield',n:'疾風護盾',d:'連中 5 次以上時，每點亮一盞 +0.05 秒'},
 {id:'aurora',a:'mag',b:'dual',n:'極光',d:'冷風打紅、金燈籠也算同色'},
 {id:'coolblast',a:'cool',b:'blast',n:'冷卻爆破',d:'失控時放出衝擊波，點亮最近的 3 盞燈籠，而且很快就能再轉'},
 {id:'twin',a:'time',b:'split',n:'時光分身',d:'每次分燈掉下天燈就 +0.2 秒'},
 {id:'galaxy',a:'big',b:'mag',c:'supply',leg:1,need:4,n:'天燈銀河',d:'畫面天燈上限 +3，龍捲風範圍再大一圈'},
 {id:'meteor',a:'pierce',b:'wind',c:'firework',leg:1,need:8,n:'流星雨',d:'甩出 6 盞以上時，天上落下 2 顆流星隨機點亮燈籠（3 秒一次）'},
 {id:'eternal',a:'shield',b:'time',c:'cool',leg:1,need:12,n:'永恆之風',d:'剩不到 10 秒時，落空和失控都不扣時間，每次命中再 +0.1 秒'}];
const BOSS=[
 {id:'king',n:'燈籠王',ch:'王',tip:'會吐出雷雲',c:['#ffcf7a','#c8282e','#5a0f18']},
 {id:'rabbit',n:'月兔燈',ch:'',tip:'會瞬間移動，看準落點',c:['#ffffff','#f1e4ef','#a58cb3']},
 {id:'ice',n:'冰燈后',ch:'后',tip:'只怕冷風（逆時針畫圈）',c:['#eef9ff','#6cb8ff','#1f4f86']},
 {id:'ingot',n:'金元寶',ch:'財',tip:'飛得很快，金色天燈傷害加倍',c:['#fff3b0','#e0a313','#7a4a00']},
 {id:'twins',n:'雙子燈',ch:'雙',tip:'兩隻一起打倒',c:['#ffd6e0','#e05a7a','#6a1830']},
 {id:'thunder',n:'雷公燈',ch:'雷',tip:'護盾亮起時打不動，雷雲更多',c:['#ece0ff','#7a4ad0','#2a1450']},
 {id:'dragon',n:'舞龍燈',ch:'',tip:'整條龍有 6 節，每一節都要打掉',c:['#fff0b0','#e8332f','#6a0f18']},
 {id:'horse',n:'走馬燈',ch:'',tip:'外殼一直在轉，露出發光的縫隙時才打得到',c:['#fff6dc','#f0a040','#6a3a10']},
 {id:'mother',n:'天燈母',ch:'',tip:'會放出小天燈保護自己，先清掉小的才打得到',c:['#fffbe8','#ffd27a','#b0702a']},
 {id:'lion',n:'舞獅燈',ch:'',tip:'每隔幾秒大吼一聲，把你吸住的天燈全部吹散',c:['#fff0a0','#e8332f','#5a0f10']}];
const BORD=['king','rabbit','dragon','ice','horse','ingot','twins','mother','thunder','lion'];
const EVS=[{id:'meteor',n:'流星雨',d:'10 秒內點亮燈籠分數加倍',c:'#fff3b0'},{id:'gather',n:'燈籠大集合',d:'10 秒內燈籠往中間擠',c:'#bfe8ff'},{id:'dark',n:'停電',d:'10 秒內燈籠變得很暗，憑印象打',c:'#cfc8d8'},{id:'lucky',n:'福袋',d:'10 秒內每點亮一盞 +0.3 秒',c:'#ffe066'},{id:'gold',n:'黃金時刻',d:'10 秒內甩出去全部算純色',c:'#ffd45a'}];
const EV=k=>!!(S&&S.ev&&S.ev.w<=0&&S.ev.t>0&&S.ev.id===k);
const DRULES=[{id:'boss',n:'王者日',d:'每 3 關就出一隻燈籠王'},{id:'gold',n:'黃金日',d:'天燈和燈籠全是金色，同色很好湊'},{id:'party',n:'狂歡日',d:'每一關都有隨機事件'},{id:'elite',n:'精英日',d:'每組燈籠都有 2 盞精英燈籠'},{id:'cold',n:'寒流日',d:'冰燈籠多一倍，記得逆時針畫圈'},{id:'rush',n:'急速日',d:'只有 45 秒，但過關加的時間多一半'}];
const dRule=()=>DRULES[today()%DRULES.length],RU=k=>!!(S&&S.rule===k);
let SPEC=store.get('vortex_spec',{}),BST=store.get('vortex_bst',{});
const NORM=SYN.filter(x=>!x.leg),P3=x=>[x.a,x.b,x.c].filter(Boolean);
let found=store.get('vortex_syn',{});const fc=()=>NORM.filter(x=>found[x.id]).length,legOk=x=>!x.leg||fc()>=x.need;
const ACT={
 eye:{n:'颱風眼',d:'時間變慢 4 秒，慢慢瞄準',l3:'慢動作延長到 5.5 秒',l5:'慢動作期間熱度完全不累積',up:p=>`慢動作 ${(5.5+p*.25).toFixed(2).replace(/0$/,'')} 秒`},
 vac:{n:'吸塵龍捲',d:'在點的位置把全場天燈吸過來，再往上甩',l3:'吸取時間延長',l5:'甩出去的天燈全部算純色',up:p=>`多召來 ${2+Math.floor(p/2)} 盞天燈一起吸`},
 bolt:{n:'落雷',d:'點哪一直排，那排燈籠扣 2 層、震斷繩子（燈籠王扣 6 格血）',l3:'雷擊範圍變寬',l5:'再劈出一道雷，打旁邊那一排（只扣 1 層）',up:p=>`燈籠扣 ${2+Math.floor(p/6)} 層、燈籠王扣 ${6+p} 血，範圍更寬`},
 fire:{n:'鞭炮連發',d:'把點的位置附近 3 盞燈籠變成鞭炮，打一個炸一片',l3:'變成鞭炮的燈籠增加到 4 盞',l5:'其中 1 個立刻引爆',up:p=>`變出 ${4+Math.floor((p+1)/3)} 個鞭炮`},
 frost:{n:'冰封',d:'7 秒內雷雲消失、燈籠停止晃動',l3:'冰封延長到 9 秒',l5:'冰封期間暖風也能打冰燈籠',up:p=>`冰封 ${(9+p*.35).toFixed(2).replace(/0$/,'')} 秒`},
 rain:{n:'天燈雨',d:'在點的位置一口氣落下 6 盞天燈',l3:'落下 8 盞天燈',l5:'落下的天燈全是金色',up:p=>`落下 ${8+Math.ceil(p/2)} 盞天燈`},
 mirror:{n:'鏡像風',d:'下一次甩出時，一半的天燈在左右對稱的位置多出分身（分身分數減半、只能點亮 1 盞）',l3:'分身可以點亮 2 盞',l5:'分身分數不再減半',up:p=>`連續 ${1+Math.floor((p+4)/5)} 甩有分身，分身點亮 ${2+Math.floor(p/8)} 盞`},
 midas:{n:'金手指',d:'4 秒內每一次命中都算同色',l3:'持續 5.5 秒',l5:'期間連中數加倍累積',up:p=>`持續 ${(5.5+p*.3).toFixed(1)} 秒，厚燈籠多扣 ${1+Math.floor(p/10)} 層`},
 rewind:{n:'時光倒流',d:'立刻 +6 秒，熱度歸零',l3:'改成 +8 秒',l5:'同時把雷雲全部吹散',up:p=>`+${(8+p*.4).toFixed(1).replace('.0','')} 秒`},
 magnet:{n:'追蹤磁暴',d:'2.2 秒內甩出去的天燈會自己轉彎追燈籠（每盞最多點亮 2 盞）',l3:'持續 3 秒',l5:'追蹤的天燈打厚燈籠不會碎',up:p=>`持續 ${(3+p*.15).toFixed(2).replace(/0$/,'')} 秒`},
 storm:{n:'超級颶風',d:'5 秒內龍捲風不會失控、吸入範圍變大，而且每一甩都有完美放手的威力',l3:'持續 6.5 秒',l5:'期間全場天燈都會被吸過來',up:p=>`持續 ${(6.5+p*.35).toFixed(2).replace(/0$/,'')} 秒`},
 chain:{n:'連鎖閃電',d:'從點的位置放電，跳到最近的 4 盞燈籠點亮（厚燈籠扣 1 層，可以震斷繩子）',l3:'跳躍增加到 6 盞',l5:'厚燈籠改扣 2 層，碰到燈籠王每跳扣 3 血',up:p=>`跳 ${6+Math.ceil(p/2)} 盞、燈籠王扣 ${3+Math.floor(p/2)} 血`},
 blaze:{n:'烈焰天燈',d:'5 秒內甩出的天燈帶火，點亮時順便點燃旁邊 1 盞',l3:'持續 7 秒',l5:'每次順便點燃 2 盞',up:p=>`持續 ${(7+p*.35).toFixed(2).replace(/0$/,'')} 秒，每次點燃 ${2+Math.floor(p/8)} 盞`},
 laser:{n:'雷射光束',d:'下一次甩出時多射一道雷射，碰到牆會反彈 1 次，整條線扣 3 層、震斷繩子、打散雷雲，燈籠王扣 12 血。天燈照樣甩出去',l3:'光束變粗，反彈 2 次',l5:'連續 2 甩都有雷射，燈籠王改扣 24 血',up:p=>`連續 2 甩，燈籠扣 ${3+Math.floor(p/4)} 層、燈籠王扣 ${24+p*2} 血`},
 scis:{n:'剪刀風',d:'一口氣剪斷全場繩子、戳破風泡泡、剪掉黑燈籠，再打附近 3 盞燈籠',l3:'改打附近 5 盞燈籠',l5:'同時把雷雲吹散 6 秒',up:p=>`再打附近 ${5+Math.ceil(p/3)} 盞，各扣 ${1+Math.floor(p/8)} 層`},
 ward:{n:'風盾',d:'立刻 +1 秒，再給 2 個護符，落空時不扣時間、不斷連中',l3:'給 3 個護符',l5:'改成 +2 秒',up:p=>`+2 秒、${3+Math.floor(p/5)} 個護符（最多存 9 個）`},
 meteor:{n:'流星雨',d:'落下 4 顆流星，砸中的燈籠扣 2 層，旁邊的扣 1 層，燈籠王每顆扣 3 血',l3:'落下 5 顆',l5:'燈籠王每顆改扣 6 血',up:p=>`落下 ${5+Math.floor(p/4)} 顆，燈籠王每顆扣 ${6+Math.floor(p/3)} 血`},
 swarm:{n:'萬燈齊飛',d:'不用畫圈，場上 6 盞天燈自己飛去打燈籠',l3:'一次飛出 8 盞',l5:'每盞可以連續打 2 盞燈籠',up:p=>`一次飛出 ${8+Math.ceil(p/4)} 盞`},
 phoenix:{n:'火鳳凰',d:'點哪一排，火鳳凰就橫飛過那一排，經過的燈籠扣 3 層，燈籠王扣 14 血',l3:'翅膀變大，掃過的範圍更寬',l5:'飛到底再飛回來，掃過另一排',up:p=>`燈籠扣 ${3+Math.floor(p/4)} 層、燈籠王扣 ${14+p*2} 血`},
 hole:{n:'黑洞',d:'在點的位置打開黑洞 2.4 秒，範圍內的燈籠每 0.4 秒扣 1 層，雷雲也會被吸走',l3:'持續 3.2 秒',l5:'範圍變大',up:p=>`持續 ${(3.2+p*.08).toFixed(2).replace(/\.?0+$/,'')} 秒，燈籠王每次扣 ${3+Math.floor(p/3)} 血`}};
let SKX=store.get('vortex_skx',{});
const SKM=26; // 技能最高等級
const LVO=[0,100,300,700,1500,2500,4000,6000,8500,11500]; // 4.3 以前的門檻，只用來換算舊經驗
const LVX=Array.from({length:SKM},(_,i)=>i<5?[0,150,500,1200,2500][i]:Math.round((2500+900*Math.pow(i-4,1.8))/100)*100);
if(!store.get('vortex_mig43',0)){ // 4.3 門檻拉高：舊經驗換算成新門檻，等級和升級進度都不變
  for(const k in SKX){const x=SKX[k]||0,th=i=>i<LVO.length?LVO[i]:LVO[9]+(i-9)*4000;let l=0;while(l<SKM-1&&x>=th(l+1))l++;const p=l<SKM-1?(x-th(l))/(th(l+1)-th(l)):0;SKX[k]=Math.round(LVX[l]+(l<SKM-1?p*(LVX[l+1]-LVX[l]):0))}
  store.set('vortex_skx',SKX);store.set('vortex_mig43',1)}
function skLv(k){const x=SKX[k]||0;let l=1;while(l<SKM&&x>=LVX[l])l++;return l}
/* 修行和技能 Lv6 以後的加成，在哪些模式有效：對戰和教學以外都有 */
const GROW=()=>S&&(S.kind==='free'||S.kind==='daily'||S.kind==='story');
/* Lv6 以後每級的加成級數 */
const PW=()=>GROW()?Math.max(0,skLv(act)-5):0;
const L=()=>S&&(S.fast||S.fair)?1:Math.min(5,skLv(act))/* 極速、世界王、冒險大家一樣，不看自己的技能等級 */,gm=()=>S.fast||S.fair?1:(1+CU('en')*.03+PW()*.03)*(SPEC[act]==='a'&&L()>=5?1.2:1)/(1-.1*(L()>=2)-.1*(L()>=4));
/* 餘波：輔助型技能 Lv6 起，施放時順便打掉幾盞燈籠的外層 */
const AFT={eye:1,frost:1,storm:1,vac:1,midas:1,rewind:1,ward:1},aftN=p=>[2+Math.floor(p/3),1+Math.floor(p/7)];
function after(P){const[n,h]=aftN(P),c=S.tg.filter(t=>!t.lit&&!t.lk&&!t.rope&&!t.bub&&t.k!=='bad'&&t.k!=='boss');for(let i=0;i<n&&c.length;i++){const t=c.splice(Math.floor(Math.random()*c.length),1)[0];later(()=>{if(!t.lit){parts.push({ring:1,x:t.x,y:t.y,vx:0,vy:0,l:.4,c:'#bfe8ff',r0:12});dmgT(t,2,h,'sk')}},200+i*70)}
  for(const t of S.tg)if(t.k==='boss'&&!t.lit&&!t.sh){const d=Math.ceil(P/2);t.hp=Math.max(1,t.hp-d);t.glow=1;texts.push({x:t.x,y:t.y,s:'餘波 -'+d,l:.8,c:'#bfe8ff'})}}
const lvText=(k,l)=>l===2||l===4?'能量需求 -10%':l===3?ACT[k].l3:l===5?'覺醒：'+ACT[k].l5:ACT[k].up(l-5)+(AFT[k]?`，餘波打 ${aftN(l-5)[0]} 盞各 ${aftN(l-5)[1]} 層`:'')+'，能量累積 +'+(l-5)*3+'%';
const lvName=k=>{const l=skLv(k);return'Lv'+l};
function skXP(n){if(!S||S.tut||S.fast||S.fair||S.rush)return;const b=skLv(act);SKX[act]=(SKX[act]||0)+n;const a=skLv(act);if(a>b){store.set('vortex_skx',SKX);
  texts.push({x:W/2,y:240,s:`${ACT[act].n} 升到 ${lvName(act)}！`,l:1.9,c:'#ffe08a',big:1});toast(`${ACT[act].n} 升級：${lvText(act,a)}`);tone(988,.3,'triangle',.12);setTimeout(()=>tone(1318,.35,'triangle',.12),130)}}
function skTag(c){const r=c.slice(1),k=Object.keys(ACT).find(k=>r.startsWith(k));if(!k)return'';const l=r.length>k.length?r.charCodeAt(k.length)-96:0;return'【'+ACT[k].n+(l?' Lv'+l:'')+'】'}
let total=store.get('vortex_total',0),boomT=store.get('vortex_boomt',0),iceT=store.get('vortex_icet',0);
let rec=store.get('vortex_rec',{}),bossK=store.get('vortex_bossk',0);
