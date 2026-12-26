/* ---------- 平溪村莊（7.0） ----------
   只是把已經有的收藏擺出來看：點房子打開原本的頁面，關掉會回到村莊。
   vortex_village 只存「擺了哪幾樣、什麼順序」，不存收藏本身；格數每次從現有進度算，舊玩家馬上就有。
   房屋和夜景在首頁就先下載（vPre）。還沒好時留空、好了再淡入，不要露出舊圖；重試 3 次都失敗才用程式畫的舊建築。 */
const VKEY='vortex_village',VART={home:'vil_home',bud:'vil_buddy',plaza:'vil_plaza'};let vBack=0,vSlot=-1;
const vBuds=()=>Object.keys(BUD).filter(id=>budLv(id)),vWhy=()=>[['收服 3 隻夥伴',vBuds().length>=3,`${Math.min(3,vBuds().length)} / 3`],['第一次走完冒險',!!aOwn().night,'']],vN=()=>1+vWhy().filter(x=>x[1]).length;
/* 可以擺的東西：編號 → {n 名字, p 圖, g 分類}。編號會存檔，不能改 */
function vItems(){const o={},add=(id,n,p,k)=>{o[id]={n,p,g:k}},me=k=>ART['me_'+k]||ART.me;
  for(const id of vBuds())add('b:'+id,BUD[id].n,`art/${BUD[id].pic}.webp`,'夥伴');
  const w=store.get('vortex_wbadge',{});if(w&&typeof w==='object'&&!Array.isArray(w))for(const k of Object.keys(w).filter(k=>/^\d{8}$/.test(k)&&w[k]).sort().reverse())for(const r of['win','top','join'])if(w[k][r])add(`w:${k}:${r}`,wTitle(+k,r,w[k].b),`art/${wPic(w[k].b,r==='win'?'d':r==='top'?'a':'n',1)}.webp`,'世界王');
  const a=aOwn();for(const k in ABAD)if(a[k])add('a:'+k,ABAD[k],k==='night'?'art/boss_dragonfull_d.webp':k==='pair'?'art/boss_king_d.webp':'art/obj_elite.webp','冒險與合力');
  const t=store.get('vortex_titles',[]);for(const x of [...TITLES,...rushTitles()])if(Array.isArray(t)&&t.includes(x.n))add('t:'+x.n,x.n,x.p?`art/${x.p}.webp`:me(x.f),'小風稱號');
  for(const x of[{sk:'def'},...ACH])if(!x.id||got[x.id])add('s:'+x.sk,SKIN[x.sk].n,skinPic(x.sk),'天燈外觀');return o}
/* 讀出來的不合理就當空格；格數不夠或暫時沒有的先不顯示，但不刪掉 */
const vShow=()=>{const q=store.get(VKEY,null),a=q&&Array.isArray(q.show)?q.show:[];return[0,1,2].map(i=>typeof a[i]==='string'&&a[i].length<60?a[i]:'')};
function vPut(i,id){const a=vShow();if(i<0||i>=vN()||(id&&!vItems()[id]))return false;const j=id?a.indexOf(id):-1;if(j>=0&&j!==i)a[j]=a[i];/* 已經擺在別格：兩格交換 */a[i]=id;store.set(VKEY,{v:1,show:a});return true}
const VS_='stroke="#4a1f2e" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"',vLan=(x,y,c='#e8332f')=>`<g ${VS_.replace('"4"','"2.5"')}><path d="M${x} ${y-13}v5" fill="none"/><ellipse cx="${x}" cy="${y}" rx="9" ry="8" fill="${c}"/></g><ellipse cx="${x}" cy="${y}" rx="4" ry="6" fill="#ffe08a" opacity=".85"/>`;
const VSVG={
 home:`<svg viewBox="0 0 180 150" aria-hidden="true"><ellipse cx="90" cy="139" rx="80" ry="9" fill="#120a28" opacity=".45"/><g ${VS_}><path d="M34 74h112v58q0 6-6 6H40q-6 0-6-6z" fill="#fff2d8"/><path d="M118 34q4-26 22-24 13 3 7 13-6 6-10 0" fill="none" stroke="#4a1f2e" stroke-width="13"/><path d="M118 34q4-26 22-24 13 3 7 13-6 6-10 0" fill="none" stroke="#dbe8ff" stroke-width="6"/><path d="M22 80q-16-4-12-20 4-14 20-12 4-22 28-22 10-16 32-14 24 0 30 16 22-2 28 18 20 0 20 18-2 16-18 16-8 10-20 2-10 10-22 0-12 10-24 0-12 10-24 0-14 10-22 0-10 6-16-2z" fill="#f4f7ff"/><path d="M40 58q8-12 20-6M88 40q12-10 24 2M128 58q8-6 16 2" fill="none" stroke="#b9cbf2"/><path d="M74 138v-26q16-24 32 0v26z" fill="#c8442f"/><circle cx="54" cy="106" r="12" fill="#ffd25a"/><circle cx="126" cy="106" r="12" fill="#ffd25a"/><path d="M54 94v24M42 106h24M126 94v24M114 106h24" stroke-width="3"/></g><circle cx="99" cy="124" r="2.5" fill="#ffd25a"/></svg>`,
 bud:`<svg viewBox="0 0 180 150" aria-hidden="true"><ellipse cx="90" cy="139" rx="76" ry="9" fill="#120a28" opacity=".45"/><g ${VS_}><path d="M90 14V4" fill="none"/><path d="M58 24q32-14 64 0l6 12H52z" fill="#ffc94a"/><path d="M50 36h80q36 20 34 52-4 34-34 50H50Q20 122 16 88q-2-32 34-52z" fill="#e2453a"/><path d="M66 36Q38 84 64 138M114 36q28 48 2 102" fill="none" stroke="#a5232a" stroke-width="3"/><path d="M66 138v-34q24-26 48 0v34z" fill="#5a2433"/><path d="M72 138v-31q18-19 36 0v31z" fill="#ffd98a"/><path d="M46 134h88v8H46z" fill="#ffc94a"/><path d="M34 74q8-12 18-2M128 72q10-10 18 2" stroke="#ffd25a" fill="none"/></g></svg>`,
 plaza:`<svg viewBox="0 0 380 170" aria-hidden="true"><ellipse cx="190" cy="160" rx="180" ry="9" fill="#120a28" opacity=".45"/><g ${VS_}><path d="M26 138h328v18q0 4-4 4H30q-4 0-4-4z" fill="#b98a5a"/><path d="M36 52h308v88H36z" fill="#7a2230"/><path d="M4 50Q30 46 46 16q144 16 288 0 16 30 42 34-10 12-28 8H32q-18 4-28-8z" fill="#d7343a"/><path d="M46 16q144 16 288 0-6-10-22-8-122 12-244 0-16-2-22 8z" fill="#ffc94a"/><path d="M36 58h14v82H36zM330 58h14v82h-14z" fill="#e8553f"/><path d="M176 26q14-22 28 0-14 10-28 0z" fill="#3aa8a0"/></g>${[74,120,260,306].map((x,i)=>vLan(x,42,i%2?'#f0b02e':'#e8332f')).join('')}</svg>`};
/* 擺設加成（7.9.0）：舞台上每擺一種收藏就有一個小效果，同一種只算一次。k 是 vItems() 編號的第一個字。
   有效的模式看 GROW()，和修行一樣（自由玩、每日、故事）；開局時由 vBon() 算好放在 S.vb，中途換擺設不影響 */
const VBON={b:{n:'夥伴的本事快 5%',s:'夥伴快 5%'},t:{n:'開局多 10% 風能量',s:'能量＋10%'},s:{n:'打完一局多 2 福氣，故事過關多 1',s:'福氣＋2'},w:{n:'打燈籠王第一下，多扣 1 層血',s:'打王＋1'},a:{n:'第一次甩空不扣秒',s:'首次甩空不扣'}};
const vCats=()=>{const it=vItems();return[...new Set(vShow().slice(0,vN()).filter(k=>it[k]).map(k=>k[0]))].filter(k=>VBON[k])};
function vBon(){return GROW()&&RV.cu?vCats().join(''):''}
const vb=k=>!!(S&&S.vb&&S.vb.includes(k)),vFu=n=>vb('s')?n:0;
/* 給同房的朋友看（7.10.0）：vDecor() 送出舞台上的編號（世界王徽章多帶是哪隻王），vFace() 把編號換成名字和圖。
   編號是別人的手機傳來的，只認得表裡有的，其他一律不顯示 */
const vDecor=()=>{const it=vItems(),w=store.get('vortex_wbadge',{});return vShow().slice(0,vN()).filter(k=>it[k]).map(k=>k[0]==='w'?k+':'+(w[k.split(':')[1]]?.b||'king'):k).join('|')};
function vFace(id){const[k,a,r,b]=String(id).split(':'),has=(o,x)=>Object.prototype.hasOwnProperty.call(o,x);
  if(k==='b'&&has(BUD,a))return{n:BUD[a].n,p:`art/${BUD[a].pic}.webp`};
  if(k==='a'&&has(ABAD,a))return{n:ABAD[a],p:a==='night'?'art/boss_dragonfull_d.webp':a==='pair'?'art/boss_king_d.webp':'art/obj_elite.webp'};
  if(k==='s'&&has(SKIN,a))return{n:SKIN[a].n,p:skinPic(a)};
  if(k==='t'){const x=[...TITLES,...rushTitles()].find(x=>x.n===a);return x?{n:x.n,p:x.p?`art/${x.p}.webp`:ART['me_'+x.f]||ART.me}:null}
  if(k==='w'&&/^\d{8}$/.test(a)&&['win','top','join'].includes(r)&&has(BKN,b))return{n:wTitle(+a,r,b),p:`art/${wPic(b,r==='win'?'d':r==='top'?'a':'n',1)}.webp`};
  return null}
const vFaces=d=>typeof d==='string'?d.split('|').slice(0,3).map(vFace).filter(Boolean):[];
/* 名字旁邊的小圖，點一下說是什麼 */
const vMini=(d,who)=>{const f=vFaces(d);return f.length?`<button class="vMini" data-vm="${esc(who+'的收藏：'+f.map(x=>x.n).join('、'))}" aria-label="${esc(who+'的收藏：'+f.map(x=>x.n).join('、'))}">${f.map(x=>`<img src="${x.p}" alt="" decoding="sync">`).join('')}</button>`:''};
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-vm]');if(b)toast(b.dataset.vm)});
/* 每天的紅包（7.8.0）：夥伴 1／2／3 福氣（一般／進化／覺醒），還小風固定另送 2。
   vortex_vgift 記 {d 哪一天, got 今天誰送過}。沒來就是沒拿，不做連續簽到。今天才收服的夥伴當天也能送 */
const GKEY='vortex_vgift',VGME=2,vGot=()=>{const q=store.get(GKEY,null);return q&&q.d===today()&&Array.isArray(q.got)?q.got:[]};
function vGift(){
  const got=vGot(),due=vBuds().filter(id=>!got.includes(id)).map(id=>[id,budLv(id)]);
  if(!got.includes('me'))due.unshift(['me',VGME]);
  return due
}
const vGiftN=()=>vGift().reduce((n,x)=>n+x[1],0);
function vTake(){const l=vGift(),n=vGiftN();if(!n)return 0;store.set(GKEY,{d:today(),got:[...vGot(),...l.map(x=>x[0])]});cuGain(n);
  [784,988,1175,1568].forEach((f,i)=>setTimeout(()=>tone(f,.2,'triangle',.09),i*80));buzz(15);villPaint();$('vSay').textContent=`收到 ${n} 福氣，明天再來找我們玩！`;toast(`＋${n} 福氣（共 ${CUL.f}）${cuCan()?'，可以升級修行了！':''}`);
  if(!reduced()){const e=$('vPop');e.textContent='+'+n;e.classList.remove('go');void e.offsetWidth;e.classList.add('go')}return n}
const VENV='<svg viewBox="0 0 34 40" aria-hidden="true"><rect x="3" y="2" width="28" height="36" rx="4" fill="#e0332f" stroke="#4a1f2e" stroke-width="2.5"/><path d="M4 5q13 15 26 0" fill="#c1242a" stroke="#4a1f2e" stroke-width="2"/><circle cx="17" cy="18" r="6" fill="#ffd25a" stroke="#4a1f2e" stroke-width="2"/><path d="M10 31h14" stroke="#ffd25a" stroke-width="2.5" stroke-linecap="round"/></svg>';
const VBG='vil_night',vBad=n=>(IMT[n]||0)>=4;
function vPre(){for(const n of[VBG,...Object.values(VART)]){IMG(n);const i=IMC[n];if(i.vOn)continue;i.vOn=1;i.addEventListener('load',()=>vImg(n));i.addEventListener('error',()=>{if(vBad(n))vImg(n)})}}
function vImg(n){if(n===VBG){$('vilv').classList.toggle('nite',!!IMG(n));$('vilv').classList.toggle('oldbg',vBad(n));return}
  const e=document.querySelector(`.housePic[data-n=${n}]`);if(!e)return;if(vBad(n))e.parentNode.classList.add('old');else if(IMG(n)){if(e.src!==IMC[n].src)e.src=IMC[n].src;e.classList.add('loaded')}}
setTimeout(()=>{if(RV.cu)vPre()},1500);
function villOpen(guest){isReset();if(guest?.key)isGuest=guest;ac();mode='start';endStroke();S=null;vBack=0;vSlot=-1;vPre();vImg(VBG);show('vilv');$('vilv').scrollTop=0;villPaint();
  const d=today();if(API_URL&&SET.stat&&villOpen.d!==d){villOpen.d=d;api({a:'log',id:PID,kind:'village'}).catch(()=>{})}} // 每天最多記一次有沒有人來，用來決定要不要擴建
function villPaint(){$('vMe').src=ART.me_happy||ART.me;$('vilv').classList.toggle('still',reduced());const it=vItems(),sh=vShow(),n=vN(),bs=vBuds(),nw=budNew().length,gf=vGift(),art=k=>{const n=VART[k],ok=IMG(n);return`<i class="vilArt${vBad(n)?' old':''}" aria-hidden="true">${VSVG[k]}<img class="housePic${ok?' loaded':''}" data-n="${n}" decoding="sync" alt="" src="${IMC[n].src}"></i>`},B=k=>document.querySelector(`[data-vb=${k}]`);
  B('home').innerHTML=art('home')+`<img class="in" src="${skinPic(skin)}" alt="" style="width:22%;left:3%;bottom:27%"><span>小風之家<small>${SKIN[skin].n}・${Object.keys(it).filter(k=>k[0]==='s').length} / ${ACH.length+1}</small></span>`;
  B('bud').innerHTML=art('bud')+Object.keys(BUD).map((id,i)=>[id,i]).sort((a,b)=>budLv(b[0])-budLv(a[0])||a[1]-b[1]).slice(0,6)/* 小屋門口站得下六隻：收服的先站 */.map(([id],i)=>`<img class="in${budLv(id)?'':' sil'}" src="art/${BUD[id].pic}.webp" alt="" style="width:${i<3?21:25}%;left:${i<3?[15,40,64][i]:[3,38,72][i-3]}%;bottom:${i<3?[56,60,56][i]:[29,33,29][i-3]}%">`).join('')+(gf.length&&bs.length?`<i class="env" aria-hidden="true">${VENV}</i>`:'')+`<span>夥伴小屋<small>${nw?'有新夥伴！':`住了 ${bs.length} / ${Object.keys(BUD).length} 隻`}</small></span>`;
  B('plaza').innerHTML=art('plaza')+`<span>燈會廣場<small>${vCats().length?'加成 · '+vCats().map(k=>VBON[k].s).join('、'):'擺上收藏，就有小加成'}</small></span>`;
  $('vSt').innerHTML=[0,1,2].map(i=>{const x=it[sh[i]];return i>=n?`<button class="no" data-vs="${i}"><i>鎖</i>還沒開放</button>`:x?`<button data-vs="${i}"><img src="${x.p}" alt="">${esc(x.n)}</button>`:`<button data-vs="${i}"><i>＋</i>擺一樣</button>`}).join('');
  const nx=vWhy().find(x=>!x[1]),em=sh.slice(0,n).some(k=>!it[k]),dup=!em&&n>1&&vCats().length<n;$('vSay').textContent=nw?'夥伴小屋有新朋友，去看看！':em?'廣場上有空位，挑一樣最得意的擺出來吧！':dup?'擺不同種類的收藏，加成才會變多喔！':nx?`${nx[0]}${nx[2]?`（${nx[2]}）`:''}，就能多擺一樣！`:'哇，這裡擺滿了我們的回憶！';
  {const n=vGiftN(),me=gf.length===1&&gf[0][0]==='me',e=$('vGift');e.style.display=n&&vSlot<0?'':'none';if(n){e.innerHTML=`${VENV}<b>領紅包</b><small>${me?'小風送你':gf[0][0]==='me'?'合計':'夥伴送你'} ${n} 福氣</small>`;if(vSlot<0)$('vSay').textContent=me?'嘿，今天的紅包給你！':'大家準備了紅包，快來拿！'}}
  isPaint();
  $('vilv').classList.toggle('placing',vSlot>=0);if(vSlot>=0){$('vilv').scrollTop=0;$('vSt').children[vSlot].classList.add('slotFocus')}const p=$('vPick');p.style.display=vSlot<0?'none':'';if(vSlot<0)return;
  const gs=[...new Set(Object.values(it).map(x=>x.g))];const oth=sh.slice(0,n).filter((k,i)=>i!==vSlot&&it[k]).map(k=>k[0]);p.innerHTML=`<h3>第 ${vSlot+1} 格要擺什麼？</h3><p class="vTip">自由玩、每日挑戰和故事有效，同一種只算一次</p>`+gs.map(k=>{const c=Object.keys(it).find(id=>it[id].g===k)[0],v=VBON[c];return`<p><b>${k}</b>${v?`<small class="vBon${oth.includes(c)?' had':''}">${oth.includes(c)?'已經有了：':'加成：'}${v.n}</small>`:''}</p><div class="gr">`+Object.keys(it).filter(id=>it[id].g===k).map(id=>`<button data-vi="${esc(id)}" class="${sh[vSlot]===id?'on':''}"><img src="${it[id].p}" alt="">${esc(it[id].n)}</button>`).join('')+'</div>'}).join('')+`<div class="row">${it[sh[vSlot]]?'<button class="sec" data-vi="">收起來</button>':''}<button class="sec" data-vx>關閉</button></div>`}
$('goVil').addEventListener('click',villOpen);
$('vilv').addEventListener('click',e=>{const b=e.target.closest('button');if(!b){if(vSlot>=0&&!e.target.closest('#vPick')){vSlot=-1;villPaint()}return}const d=b.dataset;
  if(d.vx!=null){vSlot=-1;return villPaint()}
  if(d.vi!=null){const c0=vCats();vPut(vSlot,d.vi);vSlot=-1;const nw=vCats().find(k=>!c0.includes(k));if(nw)toast('加成開啟：'+VBON[nw].n);tone(d.vi?784:440,.18,'triangle',.09);return villPaint()}
  if(d.vs!=null){const i=+d.vs;if(i>=vN()){toast('多擺一樣的方法：'+vWhy().filter(x=>!x[1]).map(x=>x[0]+(x[2]?`（${x[2]}）`:'')).join('，或 '));return}vSlot=i;villPaint();$('vPick').scrollTop=0;return}
  if(b.id==='vGift'){vTake();return}
  if(!d.vb)return;if(vSlot>=0){vSlot=-1;return villPaint()}
  if(d.vb==='bud'){cuBack='start';grTab('bd');vBack=1;return}
  achRender();$('shelf').open=d.vb==='plaza';show('achv');$('achv').scrollTop=0;vBack=1});
