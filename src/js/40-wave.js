function begin(kind){
  const prac=kind==='prac';if(prac)kind='tut';
  let seed=(Math.random()*1e9)|0;if(kind==='fast')seed=ticket.day*13;else if(kind==='daily')seed=today();if(kind==='vs'&&VS)seed=(parseInt(VS.code,10)*1000003)^Math.floor(VS.go/1000);if(kind==='tut')seed=7;if(kind==='world')seed=WRUN.seed;if(kind==='adv')seed=ADV.seed%1e9+ADV.at;if(kind==='story')seed=1000+STQ.ch*10+STQ.st;
  SEED=seed;NSD=kind==='vs'||kind==='free'||(kind==='daily'&&seed>=20261224)?1:0;RW=mk(seed);RL=mk(seed*7+1);RC=mk(seed*13+2);
  resetRunState();const m=statNew();lastOver=0;
  S={kind:prac?'prac':kind,prac,runId:'r'+Date.now().toString(36)+'-'+(++runNo),pend:0,paths:[],wins:0,m,day:today(),wind:prac||['free','daily','vs','fast','world','adv','rush'].includes(kind)?windStart():null,daily:kind==='daily',vs:kind==='vs',tut:kind==='tut'?{i:prac?-1:0,t:0,wait:0,hold:0}:null,time:60,score:0,wave:0,lit:0,maxFling:0,L:[],F:[],tg:[],cl:[],drop:0,streak:0,bestStreak:0,up:{},syn:{},shield:0,ov:0,miss:0,t0:Date.now(),en:kind==='tut'?0:.5,blaze:0,laser:0,fever:0,beam:null,bolts:[],frost:0,midas:0,homing:0,storm:0,mirror:0,castT:0,cast:0,ice:0,zap:null,taken:[],sp:0,bossT:0,rule:kind==='daily'?dRule().id:null,cp:kind==='free'?FCP:0,ev:null,ch:0,surge:0};if(kind==='free'||kind==='daily')S.time=TCAP();if(S.rule==='rush')S.time=45+CU('time');
  $('stat1').textContent='點亮燈籠';$('stat3').textContent='到達關數';$('share').textContent='複製文字戰績';
  $('netS').textContent='';$('netR').style.display='none';$('windResult').replaceChildren();$('goals').replaceChildren();$('ovF').replaceChildren();
  for(let i=0;i<9;i++)spawnL(true);S.fair=!!(S.vs&&VS?.fair);S.vb=vBon();budStart();if(S.fair&&S.bud)S.bud.on=false;
  $('mkCard').style.display='';
  if(kind==='rush')rushStart();else if(kind==='fast')raceStart();else if(kind==='world')worldStart();else if(kind==='adv')advStart();else if(prac)pracStep();else if(S.tut){tutStep(0);store.set('vortex_tutseen',1);if(API_URL&&SET.stat)api({a:'log',id:PID,kind:'tut_start'}).catch(()=>{})}else if(kind==='story'){S.story={...STQ};storyStage()}else{if(!S.cp)newWave();if(S.rule){const r=dRule();texts.push({x:W/2,y:220,s:'今日規則：'+r.n,l:3.2,c:'#ffe066',big:1});texts.push({x:W/2,y:246,s:r.d,l:3.2,c:'#fff3d0'})}}
  if(vb('t'))S.en=Math.min(1,S.en+.1);if(S.vb&&!S.story&&!S.cp)['擺設加成',[...S.vb].map(k=>VBON[k].s).join('、')].forEach((s,i)=>texts.push({x:W/2,y:272+i*22,s,l:2.8,c:'#d9f2c4'}));
  if(!store.get('vortex_rv',null))store.set('vortex_rv',RV);mode='play';fuUI();['start','race','over','pick','board','achv','vs','codex','skov','setv','logv','missv','cardv','pausev','bossv','storyv','stv','mapv','morev','cpv','cultv','cldv','savev','fbv','pracv','revv','budv','worldv','advv','coopv','vilv','rushv','invv'].forEach(i=>$(i).classList.remove('on'));
  if(S.cp)cpStart();$('bl').textContent=S.cp?'起點':S.story?(S.flLeft!=null?'剩餘甩數':'關卡'):S.daily?'今日最佳':S.vs?'對戰':S.tut?'教學':'最高';
  $('bs').textContent=S.cp?`${S.cp+1} 關`:S.story?(S.flLeft!=null?S.flLeft:`${S.story.ch+1}-${S.story.st+1}`):S.daily?store.get('vortex_d'+today(),0):S.vs?'':S.tut?'':store.get('vortex_best',0);
  if(S.fast){$('bl').textContent='個人最佳';$('bs').textContent=raceRows()[0]?.s||0;$('tm').textContent=60;$('slb').textContent='分數';if(S.fast.world){$('slb').textContent='我的傷害';$('bl').textContent='團隊剩餘';$('bs').textContent=S.tg[0].hp0;if(S.fast.world.co){$('slb').textContent='我打中';$('bl').textContent='王剩下';$('bs').textContent=S.tg[0].hp;$('tm').textContent=Math.ceil(S.time)}}if(S.fast.adv)advHud(1)}else $('slb').textContent='分數'
  if(S.rush)rushHud();
  ac();
}
const LN=()=>11+U('supply')+(Y('galaxy')?3:0); // 場上天燈基本數量
function spawnL(init,x,y,c){if(S.L.length>=26)return;S.L.push({x:x??30+RL()*340,y:y??(init?BAND-60+RL()*160:H+20),vx:(RL()-.5)*20,vy:init||y!=null?0:-(H+20-BAND)*1.35,ph:RL()*6,rot:0,c:S.fast?.phase===2&&S.fast.event===2?'g':c||(S.tut&&S.tut.i===3?(RL()<.7?'g':'r'):RL()<.5&&!RU('gold')?'r':'g')})}
/* ---------- 存檔點（只有自由玩） ---------- 打倒第 5、10、15… 關的王，下次可以從下一關開始；不計最高分和解鎖紀錄 */
const BT=()=>S.wave>30?15:S.wave>20?25:40; // 打倒燈籠王後，時間至少補回幾秒；越後面越少，要靠修行才走得遠
const CPICK=5; // 從存檔點開始時自己挑幾張卡，其餘隨機補到每關一張
let CPT=store.get('vortex_cp',null),FCP=0;if(CPT==null){CPT=Math.max(0,Math.floor(((rec.wave||0)-1)/5)*5);store.set('vortex_cp',CPT)}
function cpSave(){if(S.kind!=='free'||S.wave%5||S.wave<=CPT)return;CPT=S.wave;store.set('vortex_cp',CPT);setTimeout(()=>toast(`存檔點！下次自由玩可以從第 ${CPT+1} 關開始`),1600)}
function cpOpen(){let h='<button class="sec" data-cp="0">第 1 關<small>從頭開始，計入最高分</small></button>';for(let c=CPT;c>0;c-=5)h+=`<button class="${c===CPT?'pri':'sec'}" data-cp="${c}">第 ${c+1} 關<small>開局有 ${c} 張能力卡，可以啟動 ${c/5} 個組合</small></button>`;$('cplist').innerHTML=h;show('cpv')}
function cpStart(){S.wave=S.cp;S.slot=S.cp/5;for(let i=0;i<S.cp-CPICK;i++){const p=CARDS.filter(c=>!c.risk&&!(c.once&&U(c.id))&&U(c.id)<3);if(p.length)addCard(p[Math.floor(RC()*p.length)])}S.cpN=CPICK;offer()}
/* 每一組都用「日期（或對戰房號）＋第幾關第幾組」重新決定排法，前面打王快慢、拿什麼卡都不會影響，所以大家同一天拿到同一局（每日挑戰從 2026-12-24 起） */
function setSeed(w,sub){if(NSD)RW=mk((SEED%1e6)*1000+w*10+sub)}
/* 鞭炮卡多出來的鞭炮：排好之後才把先抽中的普通燈籠換掉，不動到其他燈籠 */
function moreBoom(){if(!NSD)return;const q=Math.min(.04,U('firework')*.02)*1.6;if(q)for(const t of S.tg)if(t.k==='n'&&t.xb<q&&!t.key&&!t.lk&&!t.tw&&!t.rope&&!t.bub){t.k='boom';t.hp=t.mhp=1;delete t.c}}
function newWave(){
  if(S.furyWave===S.wave)for(const l of S.L)delete l.frostTime;
  const n=S.wave++;setSeed(n,1);S.mx=pickMx(n);S.sk=0;S.kin=pickKin(n);S.fm=null;S.tg=[];S.cl=[];S.ev=null;S.drop=1;S.waveT=0;S.refill=1.2;S.mods=[];S.sway={a:Math.min(45,12+n*8),sp:(.6+n*.08)*(1+.3*(S.tier||0)),ph:RW()*6};
  $('wv').textContent=`第 ${n+1} 關`;{const tr=Math.max(0,Math.floor((n+1-21)/10));if(tr>(S.tier||0)){S.tier=tr;const TT=['','燈籠晃得更快、熱度累積更快','雷雲變多又變快','燈籠變得更硬'];texts.push({x:W/2,y:260,s:`風暴等級 ${tr}`,l:2.4,c:'#ff9a9a',big:1});texts.push({x:W/2,y:290,s:TT[tr]||'全部再加強一級',l:2.4,c:'#ffd0d0'});noise(1,80,600,.3);shake=10}}if(!S.cp){if(n>=9)ach('wave6');dm('wave',n+1,1)}
  const BE=RU('boss')?3:5,bossIndex=S.rush?S.rush.index:Math.floor(n/BE)%BORD.length;preBoss(BORD[bossIndex]);if(S.rush||n%BE===BE-1){S.mx=[];S.subN=0;
    const B=BOSS.find(b=>b.id===BORD[bossIndex]),hp=S.rush?rushHp(B.id,bossIndex,S.rush.level):Math.round((12+n*4+Math.max(0,n-9)*3)*(B.id==='ice'?.7:B.id==='horse'?.6:B.id==='mother'?.8:1));
    if(B.id==='twins')[-1,1].forEach(side=>{const h=Math.round(hp*.55);S.tg.push({k:'boss',bt:B.id,side,bx:W/2,by:150,x:W/2,y:150,r:34,hp:h,mhp:h,lit:0,glow:0,ps:150,ts:8})});
    else if(B.id==='dragon')for(let i=5;i>=0;i--){const h=Math.round(hp*(i?.22:.3));S.tg.push({k:'boss',bt:'dragon',seg:i,bx:W/2,by:150,x:W/2,y:150,r:i?24:32,hp:h,mhp:h,lit:0,glow:0,ps:i?50:100,ts:i?2:5})}
    else S.tg.push({k:'boss',bt:B.id,bx:W/2,by:140,x:W/2,y:140,r:B.id==='mother'?48:44,hp,mhp:hp,lit:0,glow:0,spT:2,roar:5});
    if(!S.rush)for(let c=0;c<6;c++)S.tg.push(mkT(n,40+c*64,270,true));
    if(B.id==='king'||B.id==='thunder')S.cl.push({x:RW()*W,y:220,s:60});S.bossT=3;
    if(S.rush?.level>=3)S.cl.push({x:W/2,y:300,s:-86});
    if(!S.rush){BST[B.id]=BST[B.id]||{k:0};if(!BST[B.id].s){BST[B.id].s=1;store.set('vortex_bst',BST)}}texts.push({x:W/2,y:320,s:B.n+'出現！',l:1.9,c:'#ffd45a',big:1});texts.push({x:W/2,y:350,s:B.tip,l:2.2,c:'#fff3d0'});noise(.6,200,60,.25);buzz(80);
  }else{
    S.subN=n<4?2:n<14?3:n<29?4:5;S.sub=1;buildSet(n);
    const tr=S.tier||0,nc=n>=3&&KN('cloud')?Math.min((n>=7?3:2)+Math.max(0,tr-1),n-2,5):0;for(let i=0;i<nc;i++)S.cl.push({x:RW()*W,y:150+RW()*150,s:(RW()<.5?-1:1)*(40+n*8)*(1+.25*tr)});
    if(n>=5){const pool=MODS.slice(),k=n>=24?2:1;for(let i=0;i<k;i++)S.mods.push(pool.splice(Math.floor(RW()*pool.length),1)[0].id)}
    if(MD('swift')){S.sway.a=Math.min(95,S.sway.a*1.9);S.sway.sp*=1.8}
    applyMods();moreBoom();if(n===0||n===1)gHint('pf','龍捲風變綠時放手：完美放手');
    if(S.mx.length){const m=MX[S.mx[0]];texts.push({x:W/2,y:300,s:'機關：'+m.n,l:2.4,c:'#ffd45a',big:1},{x:W/2,y:322,s:m.d,l:2.6,c:'#fff3d0'})}
    if(S.mods.length){const ms=S.mods.map(m=>MODS.find(x=>x.id===m));texts.push({x:W/2,y:330,s:ms.map(m=>m.n).join('＋'),l:2.4,c:'#ff9a9a',big:1});ms.forEach((m,i)=>texts.push({x:W/2,y:358+i*22,s:m.d,l:2.4,c:'#ffd0d0'}))}
    wvLabel();
    if(n>=2&&(RU('party')||RW()<.35)){const e=EVS[Math.floor(RW()*EVS.length)];S.ev={id:e.id,t:10,w:2.5}}
  }
}
/* ---------- 隊形 ---------- 每組燈籠換一種排法；pos(第幾盞, 總數, 時間) 回傳座標 */
const HEART=(()=>{const P=[],n=240;for(let i=0;i<=n;i++){const t=i/n*Math.PI*2;P.push([16*Math.sin(t)**3,-(13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t))])}const D=[0];for(let i=1;i<=n;i++)D.push(D[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));
  return u=>{const d=(u-Math.floor(u))*D[n];let i=1;while(D[i]<d)i++;return P[i]}})();
const ell=(i,m,rx,ry,a)=>[200+Math.cos(i/m*Math.PI*2+a)*rx,194+Math.sin(i/m*Math.PI*2+a)*ry];
const FORM={
 ring:{n:'雙圓環',pos:(i,m,t)=>{const o=m>12?Math.ceil(m*.62):m;return i<o?ell(i,o,150,108,t*.35):ell(i-o,m-o,82,54,-t*.5)}},
 heart:{n:'愛心',pos:(i,m,t)=>{const o=m>16?Math.ceil(m*.68):m,k=1+.05*Math.sin(t*2.6),q=i<o?HEART(i/o):HEART((i-o)/(m-o)+.03),z=(i<o?8.8:4.2)*k;return[200+q[0]*z+Math.sin(t*.6)*18,(i<o?188:180)+q[1]*z*.86]}},
 belt:{n:'輸送帶',pos:(i,m,t)=>{const r=Math.floor(i/6),n=Math.ceil(m/6),d=r%2?-1:1;let x=(i%6*75+r*30+d*t*36)%450;if(x<0)x+=450;return[x-25,90+r*Math.min(58,220/Math.max(1,n-1))]}},
 snake:{n:'蛇行',pos:(i,m,t)=>{const l=m>18?3:2,w=Math.ceil(m/l),r=Math.floor(i/w),c=i%w;return[32+c*336/Math.max(1,w-1),(l===3?112:140)+r*(l===3?80:110)+Math.sin(t*1.5+c*.85+r*1.6)*28]}},
 mill:{n:'風車',pos:(i,m,t)=>{const k=m>12?6:4,a=i%k,j=Math.floor(i/k),n=Math.ceil(m/k),r=44+j*Math.min(36,106/Math.max(1,n-1)),A=a/k*Math.PI*2+t*.42+j*.13;return[200+Math.cos(A)*r*1.12,194+Math.sin(A)*r*.8]}},
 tower:{n:'燈塔',pos:(i,m,t)=>{let r=0,k=i;while(k>r){k-=r+1;r++}let h=1;while(h*(h+1)/2<m)h++;const c=Math.min(r+1,m-r*(r+1)/2);return[200+(k-(c-1)/2)*54+Math.sin(t*.9)*(26-h*2)*(.4+r*.18),84+r*Math.min(46,226/Math.max(1,h-1))]}}};
const FKEY=Object.keys(FORM);
function setForm(id){const c=S.tg.filter(t=>t.k!=='boss'&&t.k!=='elite');S.fm=id&&c.length>=6?id:null;S.fT=S.fm&&!S.story?RW()*20:0;c.forEach((t,i)=>{if(S.fm){t.fi=i;t.fn=c.length}})}
/* 每關的主角：從已出現過的障礙挑 2～3 種，不會全部一起來 */
const KINS=[['ice',1],['armor',2],['rope',3],['cloud',4],['bub',6]];
function pickKin(n){const a=KINS.filter(k=>k[1]<=n).map(k=>k[0]),out=[],nw=KINS.find(k=>k[1]===n);if(nw)out.push(nw[0]);else if(RU('cold')&&n)out.push('ice');
  const k=(n<4?Math.min(n,2):n<9?2:3)-(S.mx&&S.mx.length?1:0),q=a.filter(x=>!out.includes(x));while(out.length<k&&q.length)out.push(q.splice(Math.floor(RW()*q.length),1)[0]);return out}
const MXF=[['lock',5],['ghost',7],['door',10],['twin',11],['spin',12],['strike',15]];
function pickMx(n){const nw=MXF.find(k=>k[1]===n);if(nw)return[nw[0]];const a=MXF.filter(k=>k[1]<=n).map(k=>k[0]);if(!a.length||RW()>.65)return[];return[a[Math.floor(RW()*a.length)]]}
const KN=k=>!S.kin||S.kin.includes(k);
/* ---------- 機關 ---------- 每種都會改變打法；n 名稱、d 說明。freeze 技能可以讓機關停住 */
const MX={
 ghost:{n:'隱現',d:'看得見的時候才打得到'},
 sink:{n:'下沉',d:'碰到紅線就失敗，先打低的'},
 door:{n:'冰牆',d:'冰牆會擋住天燈，等空隙再甩'},
 spin:{n:'轉盾',d:'瞄準缺口甩進去'},
 lock:{n:'鑰匙',d:'先點亮拿鑰匙的，天燈會穿過鎖'},
 twin:{n:'情侶',d:'紅線兩端要在 3 秒內都點亮'},
 strike:{n:'落雷',d:'紅光柱出現就快移開或放手'}};
const HM=k=>!!(S&&S.mx&&S.mx.includes(k));
const hid=t=>HM('ghost')&&t.gh!=null&&!t.lit&&!(S.frost>0)&&((S.mT||0)+t.gh*1.8)%3.6<1.35;
const DOORY=374,SINKY=424,doorX=k=>200+Math.sin((S.mT||0)*(S.story?.9+S.story.ch*.05:1)+k*Math.PI)*132;
function applyMx(){S.mT=0;S.sk=0;S.bo=null;S.boT=2.5;if(!S.mx||!S.mx.length)return;const c=S.tg.filter(t=>t.k==='n');
  if(HM('ghost'))S.tg.forEach((t,i)=>{if(t.k==='n'||t.k==='ice'||t.k==='boom')t.gh=i%2});
  if(HM('lock')&&c.length>5){const q=c.slice();placeTargets();const lo=q.slice().sort((a,b)=>b.y-a.y).slice(0,Math.max(4,Math.ceil(q.length/3)));/* 鑰匙放在靠下面的燈籠、鎖最多占四成 */
    for(const k of[0,1]){const t=lo[Math.floor(RW()*lo.length)];lo.splice(lo.indexOf(t),1);q.splice(q.indexOf(t),1);t.key=k+1;t.hp=t.mhp=1}
    const m=Math.min(q.length,Math.floor(S.tg.length*.4));for(let i=0;i<m;i++)q.splice(Math.floor(RW()*q.length),1)[0].lk=1+i%2}
  if(HM('twin')){const q=c.filter(t=>!t.key&&!t.lk);for(let i=0;i<5&&q.length>1;i++){const a=q.splice(Math.floor(RW()*q.length),1)[0],b=q.splice(Math.floor(RW()*q.length),1)[0];a.tw=b;b.tw=a;a.hp=b.hp=a.mhp=b.mhp=1}}}
function mxLit(t){if(t.key){let n=0;for(const o of S.tg)if(o.lk===t.key){o.lk=0;o.glow=1;n++;burst(o.x,o.y,'#ffe08a',5)}if(n){tone(880,.15,'square',.05);setTimeout(()=>tone(1320,.25,'square',.05),90);texts.push({x:t.x,y:t.y-40,s:`開鎖！${n} 盞`,l:1.1,c:'#ffe08a',big:1})}}
  if(t.tw&&t.tw.lit){texts.push({x:t.x,y:t.y-36,s:'牽手成功',l:.8,c:'#ffb3cf'});t.tw.tw=null;t.tw=null}else if(t.tw)t.twT=2.8}
function mxBlock(f,ox,oy){let hitB=false;
  if(HM('door')&&(oy-DOORY)*(f.y-DOORY)<=0&&oy!==f.y)for(const k of[0,1])if(Math.abs(f.x-doorX(k))<50)hitB=true;
  if(HM('spin')){const e=(x,y)=>((x-200)/182)**2+((y-222)/142)**2;if(e(ox,oy)>1&&e(f.x,f.y)<=1){const a=Math.atan2((f.y-222)/142,(f.x-200)/182)-(S.mT||0)*.85,q=Math.PI*2/3,m=((a%q)+q)%q;if(m<1.12)hitB=true}}
  if(hitB){f.grp.grd=1;burst(f.x,f.y,'#cfe9ff',6);if(T-(S.clT??-9)>.12){S.clT=T;tone(1500,.05,'square',.03)}}return hitB}
function mxTick(dt){if(!S.mx||!S.mx.length||S.drop>0||S.frost>0)return false;S.mT+=dt;
  if(HM('sink')){S.sk+=dt*(S.skV||5);if(S.tg.some(t=>!t.lit&&t.k!=='bad'&&t.y>SINKY)){storyFail('燈籠掉到地上了…');return true}}
  if(HM('twin'))for(const t of S.tg)if(t.lit&&t.tw&&!t.tw.lit&&(t.twT-=dt)<=0){t.lit=0;t.out=1;t.hp=1;S.lit--;burst(t.x,t.y,'#554',6);texts.push({x:t.x,y:t.y-16,s:'太孤單，熄了',l:.8,c:'#ffb3cf'})}
  if(HM('strike')){if(!S.bo){if((S.boT-=dt)<=0){S.bo={x:V.s>.1?V.x:60+Math.random()*280,t:.95};tone(220,.5,'sawtooth',.05)}}
    else if((S.bo.t-=dt)<=0){const b=S.bo;S.bo=null;S.boT=Math.max(1.7,3.3-(S.story?S.story.ch*.12:S.wave*.03));S.boF={x:b.x,t:.25};shake=10;noise(.35,3000,150,.28);
      if(V.s>.12&&Math.abs(V.x-b.x)<52){for(const l of S.L)if(Math.hypot(l.x-V.x,l.y-V.y)<V.R+70){l.vx=(Math.random()-.5)*700;l.vy=(Math.random()-.5)*500}V.s=0;V.heat=0;V.cool=.9;down=false;pts=[];humSet(0);S.time=Math.max(0,S.time-2);buzz([60,40,60]);texts.push({x:W/2,y:330,s:'被雷打到！ -2 秒',l:1.2,c:'#ff9a9a',big:1})}}}
  if(S.boF&&(S.boF.t-=dt)<=0)S.boF=null;return false}
function drawMxBack(){if(!S||!S.mx||!S.mx.length)return;g.save();
  if(HM('sink')){const lo=Math.max(0,...S.tg.filter(t=>!t.lit&&t.k!=='bad').map(t=>t.y)),w=lo>SINKY-45;g.strokeStyle=w&&Math.sin(T*14)>0?'#ff5a5a':'rgba(255,90,90,.6)';g.lineWidth=w?4:2.5;g.setLineDash([12,8]);g.beginPath();g.moveTo(0,SINKY+14);g.lineTo(W,SINKY+14);g.stroke();g.setLineDash([])}
  if(HM('twin'))for(const t of S.tg)if(t.tw&&t.bx+t.by*999+(t.fi||0)<=t.tw.bx+t.tw.by*999+(t.tw.fi||0)&&!(t.lit&&t.tw.lit)){const u=t.tw,hot=t.lit||u.lit;g.strokeStyle=hot&&Math.sin(T*18)>0?'#fff':'#ff6f9f';g.lineWidth=hot?4:2.5;g.beginPath();g.moveTo(t.x,t.y);g.quadraticCurveTo((t.x+u.x)/2,(t.y+u.y)/2+26,u.x,u.y);g.stroke()}
  if(HM('spin')){for(let k=0;k<3;k++){const a=(S.mT||0)*.85+k*Math.PI*2/3;for(const[w,c]of[[13,'rgba(60,30,10,.75)'],[8,'#ffb84a'],[2.5,'#fff0c0']]){g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.beginPath();g.ellipse(200,222,182,142,0,a+.04,a+1.08);g.stroke()}}}
  if(HM('door'))for(const k of[0,1]){const x=doorX(k);g.fillStyle='rgba(20,50,90,.6)';g.beginPath();g.roundRect(x-49,DOORY-10,98,20,8);g.fill();const q=g.createLinearGradient(0,DOORY-9,0,DOORY+9);q.addColorStop(0,'#f2fbff');q.addColorStop(1,'#7cc6f2');g.fillStyle=q;g.beginPath();g.roundRect(x-47,DOORY-8,94,16,7);g.fill();g.strokeStyle='rgba(255,255,255,.8)';g.lineWidth=2;g.beginPath();g.moveTo(x-30,DOORY-4);g.lineTo(x-12,DOORY+3);g.moveTo(x+8,DOORY-4);g.lineTo(x+28,DOORY+2);g.stroke()}
  if(S.bo){const k=1-S.bo.t/.95;g.fillStyle=`rgba(255,70,90,${.14+.2*k+(Math.sin(T*30)>0?.1:0)})`;g.fillRect(S.bo.x-48,0,96,H);g.strokeStyle='#ff8a9a';g.lineWidth=2;g.strokeRect(S.bo.x-48,-4,96,H+8);g.fillStyle='#fff';g.strokeStyle='#5a0a1a';g.lineWidth=4;g.font='900 17px "Noto Sans TC",sans-serif';g.textAlign='center';g.strokeText('快閃！',S.bo.x,H-215);g.fillText('快閃！',S.bo.x,H-215)}
  if(S.boF){g.fillStyle='rgba(255,255,255,.35)';g.fillRect(S.boF.x-30,0,60,H);g.lineJoin='round';for(const[w,c]of[[14,'rgba(255,240,140,.6)'],[5,'#fff']]){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(S.boF.x,0);for(let y=0,i=0;y<=H;y+=60,i++)g.lineTo(S.boF.x+(i%2?14:-14),y);g.stroke()}}
  g.restore()}
function drawMxOn(t){if(t.lit||!(t.lk||t.key)||hid(t))return;g.save();g.translate(t.x,t.y);
  if(t.lk){g.fillStyle='rgba(15,10,30,.5)';g.beginPath();g.arc(0,0,19,0,7);g.fill();g.strokeStyle='#d5dbe8';g.lineWidth=3.5;g.beginPath();g.arc(0,-3,6,Math.PI,0);g.stroke();g.fillStyle='#f0c14a';g.strokeStyle='#5a3a08';g.lineWidth=1.5;g.beginPath();g.roundRect(-9,-3,18,14,3);g.fill();g.stroke();g.fillStyle='#5a3a08';g.beginPath();g.arc(0,3,2.4,0,7);g.fill();g.fillRect(-1,3,2,5)}
  else{const r=25+Math.sin(T*5)*3;g.strokeStyle='#ffe066';g.lineWidth=3;g.beginPath();g.arc(0,0,r,0,7);g.stroke();g.translate(13,-15);g.rotate(-.6);g.strokeStyle='#5a3a08';g.lineCap='round';for(const[w,c]of[[7,'#5a3a08'],[3.6,'#ffe066']]){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.arc(0,0,5.5,0,7);g.moveTo(5.5,0);g.lineTo(18,0);g.moveTo(17,0);g.lineTo(17,5);g.moveTo(12,0);g.lineTo(12,4);g.stroke()}}g.restore()}
function buildSet(n){const rows=Math.min(2+Math.floor(n/2),n>=15?6:5);let fm=null;if(n>=1){const q=['grid',...FKEY].filter(k=>k!==S.fmL&&!(n<3&&k==='mill'));fm=q[Math.floor(RW()*q.length)];if(HM('spin'))fm=['ring','heart','mill'][Math.floor(RW()*3)];S.fmL=fm;if(fm==='grid')fm=null}
  if(fm){const m=Math.min(30,Math.round(rows*6*.95));for(let i=0;i<m;i++)S.tg.push(mkT(n,60+RW()*280,120))}
  else for(let r=0;r<rows;r++)for(let c=0;c<6;c++)S.tg.push(mkT(n,40+c*64+(r%2?16:0),80+r*46));
  const ne=RU('elite')?2:n>=2&&RW()<.5?1:0,cand=S.tg.filter(t=>t.k==='n');for(let i=0;i<ne&&cand.length;i++){const t=cand.splice(Math.floor(RW()*cand.length),1)[0];t.k='elite';t.hp=t.mhp=3+(n>=15?1:0);t.c='g'}
  setForm(fm);applyMx()}
function applyMods(){const n=S.wave-1;
  if(MD('iron'))for(const t of S.tg)if(t.k==='n'&&!t.key){t.hp++;t.mhp++}
  if(MD('bad')){const c=S.tg.filter(t=>t.k==='n'&&!t.key&&!t.lk);for(let i=0;i<3&&c.length;i++){const t=c.splice(Math.floor(RW()*c.length),1)[0];t.k='bad';t.hp=1;t.mhp=1}}
  addGuards(n>=3&&KN('rope')?Math.min(3+Math.floor((n-3)/3),8):0,n>=6&&KN('bub')?Math.min(3+Math.floor((n-6)/4),6):0)}
function wvLabel(){const ms=(S.mods||[]).map(m=>MODS.find(x=>x.id===m).n);$('wv').textContent=`第 ${S.wave} 關`+(S.subN?` ${S.sub}/${S.subN}`:'')+(ms.length?`・${ms.join('＋')}`:'')}
const PFB=()=>S.wave>30?0:S.wave>20?.25:S.wave>5?.5:1; // 有機關的關卡多補幾秒、完美放手補幾秒
const ELT=()=>S.wave>30?0:S.wave>20?1:RU('elite')?2:3; // 打掉一盞精英補幾秒：精英日每組 2 盞，所以少一點；曾是後期打不完的主因
const DEC=()=>Math.max(0,Math.min(1,1-(S.wave-18)*.08)); // 第 18 關以後補時逐關遞減，形成後期的牆；修行「回風」不打折，練越高推越遠
const SETB=()=>((S.wave<6?3:6)+(S.mx&&S.mx.length?2:0)+(U('greed')?3:0))*DEC(); // 每清一組補的秒數；第 6 關起組數變多、有機關的關卡更花時間，所以多補
const LT=()=>S.wave>18?2:S.wave>12?1:0;
function nextSet(){S.sub++;setSeed(S.wave-1,S.sub);for(const f of S.F)burst(f.x,f.y,'#ffe6b0',4);S.F=[];S.tg=[];S.drop=1;S.refill=.8;const w=S.waveT||0,b=+(SETB()*(RU('rush')?1.5:1)).toFixed(1)+CU('rest')*.15;S.waveT=0;S.score+=50;S.time+=b;buildSet(S.wave-1);applyMods();moreBoom();wvLabel();
  texts.push({x:W/2,y:330,s:`第 ${S.sub}/${S.subN} 組${S.fm?'・'+FORM[S.fm].n:''}${b>0?`　+${+b.toFixed(1)} 秒`:''}`,l:1.4,c:'#fff3b0',big:1});tone(659,.3,'triangle',.12);
}
const MODS=[
 {id:'swift',n:'疾風列',d:'燈籠左右晃得又快又遠'},
 {id:'iron',n:'鐵甲',d:'所有燈籠多一層外框'},
 {id:'bad',n:'黑燈籠',d:'先用手指劃一下剪掉，不然打到會扣 1 秒'},
 {id:'fade',n:'熄燈',d:'點亮的燈籠 8 秒後會熄掉，要快點清完'},
 {id:'gust',n:'側風',d:'下方的天燈會被風吹著跑，比較難吸'}];
const MD=k=>S.mods&&S.mods.includes(k);
function mkT(n,bx,by,simple){
  const r=RW(),xb=NSD?RW():1,boomP=NSD?.06:Math.min(.1,.06+U('firework')*.02);
  if(!simple&&r<boomP)return{k:'boom',bx,by,hp:1,mhp:1,lit:0,glow:0};
  if(n>=1&&KN('ice')&&r<boomP+(RU('cold')?.44:.28))return{k:'ice',bx,by,hp:1,mhp:1,lit:0,glow:0};
  const hp=!simple&&n>=1&&RW()<(KN('armor')?Math.min(n>=7?.7:.5,.2+n*.07):n>=5?Math.min(.45,.2+n*.015):0)?(n>=3&&RW()<Math.min(.8,.35+n*.025)?3:2)+(n>=14&&RW()<.4?1:0)+((S.tier||0)>=3?1:0):1;
  return{k:'n',c:RW()<.5&&!RU('gold')?'r':'g',bx,by,hp,mhp:hp,lit:0,glow:0,xb};
}
function placeTargets(){const s0=S.sway||{a:0,sp:0,ph:0},s=S.frost>0?{...s0,a:0}:s0,off=S.drop*-260+TOP+(S.vs?36:0)+(S.sk||0);{const nl=S.tg.filter(t=>!t.lit&&t.k!=='bad').length;if(S.calm==null||!(S.bud&&S.bud.fz>0))S.calm=(S.calm??1)+((nl<=3?.25:1)-(S.calm??1))*.02}for(const t of S.tg){
  if(t.k==='boss'){const clock=S.rush?T*(1+.1*S.rush.level):T;if(t.bt==='rabbit'&&t.jumpFrom&&rabbitPosition(t))continue;t.sh=t.bt==='thunder'&&(clock%5)<1.4;if(S.frost>0){t.y=t.by+off;continue}
    if(t.bt==='rabbit'){const k=Math.floor(clock/2.6);if(t.tk!==k){t.tk=k;if(t.tx!=null)burst(t.x,t.y,'#ffffff',10);t.tx=70+Math.random()*260;t.ty=110+Math.random()*90}t.x+=(t.tx-t.x)*.25;t.y=t.ty+off}
    else if(t.bt==='ingot'){t.x=W/2+Math.sin(clock*1.3)*140;t.y=t.by+off+Math.sin(clock*2.6)*45}
    else if(t.bt==='twins'){t.x=W/2+t.side*(70+Math.abs(Math.sin(clock*.8))*80);t.y=t.by+off+Math.sin(clock*1.6+t.side)*15}
    else if(t.bt==='dragon'){const q=clock*.9+(S.dgX||0)-t.seg*.32;t.x=W/2+Math.sin(q)*145;t.y=t.by+off+Math.sin(q*2)*55}
    else if(t.bt==='horse'){const was=t.sh;t.sh=(clock%3.2)>2.1;if(was&&!t.sh&&mode==='play'){texts.push({x:t.x,y:t.y-t.r-36,s:'露出縫隙！快打',l:.9,c:'#ffe066',big:1});parts.push({ring:1,x:t.x,y:t.y,vx:0,vy:0,l:.5,c:'#ffe066',r0:t.r});tone(880,.15,'triangle',.1)}t.x=W/2+Math.sin(clock*.6)*100;t.y=t.by+off+Math.sin(clock*1.1)*8}
    else if(t.bt==='mother'){t.sh=S.tg.some(o=>o.minion&&!o.lit);t.x=W/2+Math.sin(clock*.5)*80;t.y=t.by+off+Math.sin(clock*1.4)*10}
    else if(t.bt==='lion'){t.x=W/2+Math.sin(clock*1.1)*120+Math.sin(clock*2.7)*30;t.y=t.by+off+Math.abs(Math.sin(clock*2.2))*-18}
    else if(t.bt==='ice'){t.x=W/2+Math.sin(clock*.45)*90;t.y=t.by+off}
    else{t.x=W/2+Math.sin(clock*.7)*Math.min(130,60+S.wave*8);t.y=t.by+off+Math.sin(clock*1.3)*10}continue}
  if(t.k==='elite'&&!t.lit&&S.frost<=0){t.x=Math.max(26,Math.min(W-26,t.bx+Math.sin((T-(S.tOff||0))*1.7+t.bx)*90));t.y=t.by+off+Math.sin((T-(S.tOff||0))*2.3+t.bx)*14}
  else if(S.fm&&t.fi!=null&&t.k!=='elite'){const q=FORM[S.fm].pos(t.fi,t.fn,S.fT);t.x=q[0];t.y=q[1]+off}
  else{t.x=Math.max(22,Math.min(W-22,t.bx+Math.sin((T-(S.tOff||0))*s.sp+s.ph+t.by*.01)*s.a*S.calm));t.y=t.by+off}
  if(EV('gather')||(S.pull>0&&t.k==='n'))t.x=W/2+(t.x-W/2)*.55}}

