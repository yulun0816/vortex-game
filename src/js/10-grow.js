/* ---------- 小風修行 ---------- 用福氣升級的永久成長。每日挑戰、自由玩和故事都生效，只有對戰不套用；只幫忙走更遠，不加分數倍率 */
const CUM=20,CUD={ // n 名稱、d 說明、t 說明（v 級時的效果）
 time:{n:'長氣',i:'息',c:'#3aa8a0',d:'時間更多；故事限甩關每 4 級多 1 甩',t:v=>`+${v} 秒`},
 armor:{n:'剛風',i:'剛',c:'#d9732b',d:'打厚燈籠時，有機會多打掉 1 層',t:v=>`${v*4}%`},
 boss:{n:'鎮王',i:'王',c:'#c8343a',d:'打燈籠王更痛',t:v=>`+${v*5}%`},
 range:{n:'廣袖',i:'袖',c:'#5b8def',d:'龍捲風吸得更遠',t:v=>`+${+(v*1.5).toFixed(1)}`},
 en:{n:'聚氣',i:'氣',c:'#8a5cc4',d:'主動技能更快集滿',t:v=>`+${v*3}%`},
 rest:{n:'回風',i:'回',c:'#4a9a4a',d:'每清一組多補一點時間（故事除外）',t:v=>`+${+(v*.15).toFixed(2)} 秒`}};
const CUR_=[[0,'微風'],[10,'涼風'],[25,'強風'],[45,'旋風'],[70,'颶風'],[95,'颱風'],[120,'超級颱風']];
let CUL=store.get('vortex_cult',null);if(!CUL){ // 第一次開放：依以前的紀錄送一筆福氣
  CUL={f:Math.min(300,(rec.wave||0)*8+bossK*2+Object.values(store.get('vortex_story4',{})).reduce((a,b)=>a+(+b||0),0)),lv:{}};CUL.gift=CUL.f;store.set('vortex_cult',CUL)}
const cuLv=k=>CUL.lv[k]||0,CU=k=>GROW()?cuLv(k):0,cuCost=k=>Math.round(30*Math.pow(1.28,cuLv(k))),cuSum=()=>Object.keys(CUD).reduce((a,k)=>a+cuLv(k),0),
  cuRank=()=>CUR_.filter(r=>cuSum()>=r[0]).pop()[1],cuCan=()=>Object.keys(CUD).some(k=>cuLv(k)<CUM&&CUL.f>=cuCost(k)),TCAP=()=>60+CU('time');
function cuGain(n){n=Math.round(n);if(n<=0)return'';CUL.f+=n;store.set('vortex_cult',CUL);return`<div class="cug"><span>獲得 <b>${n}</b> 福氣（共 ${CUL.f}）${!RV.cu?`<br><small>再玩 ${RVC-RV.n} 局開放「小風修行」，也能開村莊和冒險</small>`:RV.nw?'<br><small>開放「小風修行」！村莊有紅包，冒險也開放了</small>':''}</span><button data-cu ${RV.cu?'':'style="display:none"'}>${cuCan()?'可以升級！':'小風修行'}</button></div>`}
const cuW=w=>w%5?1+Math.floor(w/5):5+w; // 過第 w 關給多少福氣
function cuRun(){let n=0;for(let w=(S.cp||0)+1;w<S.wave;w++)n+=cuW(w);return n||(S.lit>=10?1:0)} // 越後面的關卡、打倒越多王，福氣越多
/* 遊戲中左上角的福氣：目前總共有多少、這局賺了多少（結束時才入帳） */
function fuUI(){const e=$('fuq'),on=S&&!S.rush&&!S.fast&&!S.tut&&!S.vs&&RV.cu;e.style.display=on?'flex':'none';if(!on)return;const r=S.story?0:cuRun();e.innerHTML=`<i>福</i><b>${CUL.f}</b>${r?`<em>+${r}</em>`:''}`}
let cuBack='start';
/* 分批開放：新玩家玩完 RVC 局才開修行，打倒第一隻王（或玩完 RVK 局）才開技能頁；以前玩過的人直接全開。福氣從第一局就開始存 */
const RVC=3,RVK=10;let RV=store.get('vortex_rv',null),rvNew='';
if(!RV){const o=rec.wave||bossK||cuSum()||CUL.f||store.get('vortex_total',0)||Object.keys(store.get('vortex_story4',{})).length||Object.keys(store.get('vortex_story2',{})).length;RV={n:0,cu:o?1:0,sk:o?1:0};if(o)store.set('vortex_rv',RV)}
function rvTick(){if(S.tut)return;if(S.bud&&bondAdd(S.bud.id,"run"))toast(BUD[S.bud.id].n+" 同行 · 好感 +1");RV.n++;RV.nw=0;if(!RV.cu&&RV.n>=RVC)RV.cu=RV.nw=1;isRun();if(!RV.sk&&(bossK>0||RV.n>=RVK)){RV.sk=1;rvNew='開放「主動技能」！'}store.set('vortex_rv',RV)}
function grUI(){const b=$('goGrow'),n=Object.keys(ACT).filter(open).length,nk=RV.sk&&store.get('vortex_sknew',0),up=RV.cu&&cuCan(),nb=budNew().length;b.innerHTML=`變強${up||nk||nb?'<span class="dot"></span>':''}<small>${nb?'有新夥伴':nk?'有新技能':up?'可以升級':RV.cu?'修行 '+cuRank():ACT[act].n}</small>`}
function grTab(k){if(k==='sk'){store.set('vortex_sknew',0);skList();show('skov')}else if(k==='bd'){budUI();show('budv')}else{cuUI();show('cultv')}
  const ok={cu:RV.cu,sk:RV.sk,bd:budOpen()},two=Object.values(ok).filter(Boolean).length>1;document.querySelectorAll('.gtab').forEach(e=>{e.style.display=two?'':'none';e.parentNode.querySelector('h2').textContent=two?'變強':{cu:'小風修行',sk:'主動技能',bd:'夥伴'}[k]});document.querySelectorAll('[data-gt]').forEach(b=>{b.classList.toggle('on',b.dataset.gt===k);b.style.display=ok[b.dataset.gt]?'':'none'})}
function grOpen(){cuBack='start';grTab(budNew().length?'bd':!RV.cu||(RV.sk&&store.get('vortex_sknew',0))?'sk':'cu')}
const growBar=p=>`<span class="bar"><i style="width:${Math.min(100,Math.max(0,p))}%"></i></span>`;
function cuUI(){
  const s=cuSum(),nx=CUR_.find(r=>r[0]>s);
  $('cuTop').innerHTML=`<header><b>境界 · ${cuRank()}</b><strong>福氣 ${CUL.f}</strong></header>
    ${growBar(nx?s/nx[0]*100:100)}<small>${nx?`再升 ${nx[0]-s} 級成為「${nx[1]}」`:'已達最高境界'} · 累計 ${s} 級</small>`;
  $('culist').innerHTML=Object.keys(CUD).map(k=>{
    const v=CUD[k],l=cuLv(k),mx=l>=CUM,c=cuCost(k),gap=c-CUL.f;
    return `<article><header><em class="cui" style="background:${v.c}">${v.i}</em>
      <section><b>${v.n} <i>Lv${l}</i></b><small class="cue">${l?v.t(l):'0'}${mx?'':` → <b>${v.t(l+1)}</b>`}</small></section>
      ${mx?'<strong>滿級</strong>':`<button data-c="${k}" ${gap>0?'disabled':'class="cur"'}>${gap>0?`差 ${gap}`:'升級'}<br><small>${c} 福氣</small></button>`}</header>
      <small>${v.d}</small></article>`
  }).join('')
}
function cuOpen(k='cu'){cuBack=['over','stv'].find(i=>$(i).classList.contains('on'))||'start';grTab(k)}
