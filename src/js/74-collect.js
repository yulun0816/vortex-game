function tab(k){fastLoad++;[['fast','tbFast'],['day','tbDay'],['week','tbWeek'],['all','tbAll']].forEach(([n,id])=>$(id).classList.toggle('on',n===k));if(k==='fast')raceBoard();else loadBoard(k)}
$('goBoard').addEventListener('click',()=>{show('board');tab('day')});
$('tbDay').addEventListener('click',()=>tab('day'));$('tbWeek').addEventListener('click',()=>tab('week'));$('tbAll').addEventListener('click',()=>tab('all'));
const SKART=new Set(['dog','cat','leo','bear','goat','horse','boba','bao','zong','chick','cake','yuan','wind','mochi','dragon','snow','lei','shi','fu','cai','xi','an','star','heart','moon','ice','gold','fire','frog','mush','owl','melon','pine','tang','cloud','whale','jelly','rainb','crown','galax','phx']);const SKP={};function skinPic(sk){if(SKP[sk])return SKP[sk];const need=sk==='def'?'sky_r':SKART.has(sk)?'skin_'+sk:null;if(need&&!['fu','cai','xi','an'].includes(sk)){IMG(need);return SKP[sk]='art/'+need+'.webp'}const c=document.createElement('canvas');c.width=c.height=112;const old=g;try{g=c.getContext('2d');g.translate(56,60);g.scale(2.2,2.2);drawLantern(0,0,0,'r',sk==='ice'?'cold':'',sk)}catch(e){}finally{g=old}let u;try{u=c.toDataURL()}catch(e){u=need?'art/'+need+'.webp':''}if(!need||IMG(need))SKP[sk]=u;else{const im=IMC[need];if(im)im.addEventListener('load',()=>{if($('achv').classList.contains('on'))achRender()},{once:true})}return u}
function achRender(){titleShelf();achScan();$('achN').textContent=`已收藏 ${ACH.filter(a=>got[a.id]).length+1} / ${ACH.length+1} 款`;$('alist').innerHTML=[{id:'',n:'經典款',d:'一開始就有',sk:'def'},...ACH].map(a=>{const own=!a.id||got[a.id];
  return`<div class="${own?'':'lock'}"><img class="skp" src="${skinPic(a.sk)}" alt=""><span><b>${a.id?a.n+'　':''}${SKIN[a.sk].n}</b><small>${a.d}${!own&&a.g?`（${Math.min(a.g(),a.k).toLocaleString()} / ${a.k.toLocaleString()}）`:''}</small></span>${own?`<button data-sk="${a.sk}" class="${skin===a.sk?'cur':''}">${skin===a.sk?'使用中':'換上'}</button>`:'<small>未解鎖</small>'}</div>`}).join('')}
const ic=id=>`<em class="ci" style="background:${CN[id].c}">${cardIcon(id)}</em>`;
function synRow(x){const ps=P3(x),f=found[x.id],ok=legOk(x),show=f||(x.leg&&ok);
  const icons=ps.map((id,i)=>show||i===0?ic(id):'<em class="ci" style="background:#9a8f99">？</em>').join('<b>+</b>');
  const desc=show?`${ps.map(id=>CN[id].n).join(' ＋ ')}：${x.d}`:x.leg?`發現 ${x.need} 個一般組合後解鎖（${fc()}/${x.need}）`:`需要：${CN[ps[0]].n} ＋ ？　湊出來就會記錄在這裡`;
  return`<div class="${x.leg&&!ok?'lock':''}"><span class="pair">${icons}</span><span><b>${show?x.n:'？？？'}</b>${x.leg?' <small class="tier t-傳說" style="display:inline">傳說</small>':''}${f?' <small class="ok">已發現</small>':''}<small>${desc}</small></span></div>`}
function codex(tab){$('cxSyn').classList.toggle('on',tab==='syn');$('cxCard').classList.toggle('on',tab!=='syn');
  $('cxList').innerHTML=tab==='syn'
    ?`<p>每打完一組燈籠王，多一格。格滿時先等待，傳說組合優先啟動。</p><p>一般組合：已發現 ${fc()} / ${NORM.length}</p>`+NORM.map(synRow).join('')+`<p>傳說組合（三張卡，要先解鎖）</p>`+SYN.filter(x=>x.leg).map(synRow).join('')
    :CARDS.map(c=>{const all=SYN.filter(x=>P3(x).includes(c.id)),kn=all.filter(x=>found[x.id]||(x.leg&&legOk(x))).map(x=>x.n),un=all.length-kn.length;
      return`<div><span class="pair">${ic(c.id)}</span><span><b>${c.n}</b>${c.once?' <small class="ok">限拿一次</small>':' <small class="ok">可升級'+(c.id==='time'||c.id==='shield'?'':'，最多 Lv3')+'</small>'}<small>${c.d}${kn.length?'｜組合：'+kn.join('、'):''}${un?`｜還有 ${un} 個未發現`:''}</small></span></div>`}).join('')}
$('goCodex').addEventListener('click',()=>{codex('syn');show('codex')});
$('cxSyn').addEventListener('click',()=>codex('syn'));$('cxCard').addEventListener('click',()=>codex('card'));
$('sklist').addEventListener('click',e=>{const sp=e.target.closest('button[data-sp]');if(sp){const[k,v]=sp.dataset.sp.split(':');SPEC[k]=SPEC[k]===v?undefined:v;store.set('vortex_spec',SPEC);skList();return}const b=e.target.closest('button[data-a]');if(!b)return;act=b.dataset.a;store.set('vortex_act',act);skList();skUI()});
/* ---------- save backup ---------- */
/* 清除全部進度：按兩次才會執行，清完檢查有沒有清乾淨 */
const vxKeys=()=>{const a=[];try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&k.startsWith('vortex_'))a.push(k)}}catch(e){}return a};
function rsReset(){const b=$('rsBtn');b.dataset.arm='';b.disabled=false;b.textContent='清除全部進度';$('rsNote').textContent=''}
$('rsBtn').addEventListener('click',()=>{const b=$('rsBtn'),n=$('rsNote');
  if(!b.dataset.arm){b.dataset.arm='1';b.textContent='確定清除，全部歸零';n.textContent=CLD&&CLD.at?`雲端還會留著舊進度，想找回來就輸入代碼 ${CLD.code}（請先截圖）。確定要清，再按一次。`:'這台的進度還沒存到雲端，清掉就救不回來。確定要清，再按一次。';return}
  b.disabled=true;const c=vxKeys().length;NOSAVE=1;SQ=[];try{vxKeys().forEach(k=>localStorage.removeItem(k))}catch(e){}const left=vxKeys().length;
  if(left){NOSAVE=0;sqLoad();b.disabled=false;n.textContent=`清除失敗，還剩 ${left} 筆，請截圖回報。`;return}
  n.textContent=`已清除 ${c} 筆，重新載入中…`;setTimeout(()=>{try{location.reload()}catch(e){n.textContent='已清除，請把遊戲完全關掉再打開'}},900)});
$('goAch').addEventListener('click',()=>{achRender();show('achv')});
const BPK={};function bossPic(id){const n='boss_'+id+'_n';IMG(n);if((IMT[n]||0)<4)return 'art/'+n+'.webp';if(BPK[id])return BPK[id];const c=document.createElement('canvas');c.width=c.height=120;const old=g,o2=S;try{g=c.getContext('2d');g.translate(60,64);const k=id==='dragon'?1.1:id==='mother'?.72:.8;g.scale(k,k);drawBoss({k:'boss',bt:id,x:0,y:0,bx:0,by:0,r:id==='dragon'?32:id==='mother'?48:44,hp:10,mhp:10,lit:0,glow:0,sh:false,seg:0,side:0,roar:5})}catch(e){}finally{g=old;S=o2}return BPK[id]=c.toDataURL()}
function bcRender(){const ks=BORD.filter(id=>BST[id]&&BST[id].k).length;$('bcnote').textContent=`每 5 關出現一隻燈籠王，已打倒 ${ks} / ${BORD.length} 種。`;
  $('bclist').innerHTML=BORD.map((id,i)=>{const B=BOSS.find(b=>b.id===id),r=BST[id]||{},seen=r.s||r.k;
    return`<div class="${r.k?'':'lock'}"><img class="skp" src="${bossPic(id)}" alt=""><span><b>${seen?B.n:'？？？'}</b><small>${seen?B.tip:'還沒遇過'}</small>${r.k?`<small>打倒 ${r.k} 次${r.f!=null?`・最快 ${r.f} 秒`:''}</small>`:''}</span><small>第 ${i*5+5} 關</small></div>`}).join('')}
$('goBossC').addEventListener('click',()=>{bcRender();show('bossv')});
