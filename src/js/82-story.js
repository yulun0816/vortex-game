function storyNext(){const st=STORY[S.story.ch].st[S.story.st];S.sw++;for(const f of S.F)burst(f.x,f.y,'#ffe6b0',4);S.F=[];S.drop=1;S.refill=.6;if(st.mxw)S.mx=st.mxw[S.sw];storyRows(st);if(st.mxw&&S.mx.join()!==st.mxw[S.sw-1].join())mxTell();storyWv(st);tone(659,.3,'sine',.12);texts.push({x:W/2,y:320,s:`第 ${S.sw+1}/${st.wv} 波`+(st.mxw?'　'+S.mx.map(m=>MX[m].n).join('＋'):''),l:1.2,c:'#fff3b0',big:1})}
function storyWv(st){$('wv').textContent=`${S.story.ch+1}-${S.story.st+1}　${st.n}`+(st.wv>1?`　${S.sw+1}/${st.wv} 波`:'')}
function goalWin(){texts.push({x:W/2,y:300,s:'目標達成！',l:1.6,c:'#7dffb0',big:1});if(S.es)S.es.done=1;storyClear()}
function goalStart(){const g=S.goal;S.flLit=0;S.gT=3;S.gK=0;S.gL=0;S.es=null;if(g.t==='escort'){const v=(H-230)/26;S.L=[];S.es={x:W/2,y:H-140,v,hp:3,inv:0};for(let i=0;i<g.n;i++)S.cl.push({x:(i*151)%440-20,y:110+i*(H-390)/(g.n-1),s:(i%2?-1:1)*(80+(S.story.ch-2)*10+(i*17)%30)})}}
function goalTick(dt){const g=S.goal;let cur=0;
  if(g.t==='escort'){const e=S.es;e.inv=Math.max(0,e.inv-dt);if(S.drop===0)e.y-=e.v*dt;e.x=W/2+Math.sin(e.y*.012)*70;S.time=Math.max(1,(e.y-88)/e.v+1);
    const up=1+.25*Math.min(1,Math.max(0,1-(e.y-88)/(H-228))); // 越往上雷雲越快
    for(const c of S.cl){if(c.off>.6)c.gone=1;else{if(c.gone){c.gone=0;c.x=c.s>0?-38:W+38}if(!(c.off>0)&&!(S.frost>0))c.x+=c.s*(up-1)*dt}} // 散掉的雷雲從畫面邊緣重新飄進來，不會憑空出現在小天燈身上

    if(e.inv<=0&&!(S.frost>0))for(const c of S.cl)if(!(c.off>0)&&Math.hypot(c.x-e.x,c.y-e.y)<32){e.hp--;e.inv=1.6;c.off=2;shake=12;buzz(80);noise(.35,2500,200,.25);burst(e.x,e.y,'#cfd4ff',20);texts.push({x:e.x,y:e.y-40,s:'被雷打到了！',l:1,c:'#ffb3b3',big:1});break}
    $('bl').textContent='小天燈';$('bs').textContent='♥'.repeat(Math.max(0,e.hp))+'♡'.repeat(3-Math.max(0,e.hp));
    if(e.hp<=0)storyFail('小天燈被雷打下來了…');else if(e.y<=88)goalWin();return}
  const un=S.tg.filter(t=>!t.lit&&t.k!=='bad').length,busy=S.F.length||S.drop>0||slow>0;
  if(g.t==='keep'){const on=S.tg.filter(t=>t.lit&&(t.k==='n'||t.k==='ice'));if(S.drop===0){S.gT-=dt;if(S.gT<=1&&!S.gW){S.gW=1;if(un&&on.length>2)for(let i=0;i<g.n&&on.length;i++)on.splice(Math.floor(RW()*on.length),1)[0].wn=1} // 先閃 1 秒預告哪幾盞要熄
    if(S.gT<=0){S.gT=3;S.gW=0;let z=0;for(const t of S.tg)if(t.wn){t.wn=0;if(un&&t.lit){z=1;t.lit=0;t.out=1;t.hp=1;S.lit--;burst(t.x,t.y,'#554',6);texts.push({x:t.x,y:t.y-16,s:'熄了',l:.9,c:'#8fe9ff'})}}if(z)tone(196,.12,'triangle',.05)}}
    $('bl').textContent='還沒亮';$('bs').textContent=un;return}
  if(g.t==='pf'){$('bl').textContent='完美';$('bs').textContent=`${S.pfN||0}/${g.n}`;if((S.pfN||0)>=g.n){goalWin();return}}
  else{cur=g.t==='one'?S.flLit:(T-(S.chT??-9)<.45?S.ch:0);if(cur<g.n)S.gL=0;else if(!S.gL){S.gL=1;S.gK++;tone(1046,.3,'triangle',.12);buzz(40);texts.push({x:W/2,y:330,s:`${g.t==='one'?'一甩':'連爆'} ${g.n} 盞！ ${S.gK}/${g.x}`,l:1.4,c:'#7dffb0',big:1});if(S.gK>=g.x){goalWin();return}}
    $('bl').textContent=`${g.t==='one'?'一甩':'連爆'} ${g.n} 盞`;$('bs').textContent=`${S.gK}/${g.x}`}
  if(!busy&&un<(g.t==='pf'?1:g.n)){S.drop=1;storyRows(STORY[S.story.ch].st[S.story.st])}}
let ESI={};function drawEsc(){const e=S.es;if(!e)return;const k=e.inv>1?'lan_shock':'lan_happy',src=ART[k]||ART.lan_happy;if(!src)return drawLantern(e.x,e.y,0,'g','in');const im=ESI[k]||(ESI[k]=Object.assign(new Image(),{src}));
  g.save();g.globalAlpha=e.inv>0&&Math.sin(T*30)>0?.45:1;const gl=g.createRadialGradient(e.x,e.y,4,e.x,e.y,52);gl.addColorStop(0,'rgba(255,220,130,.6)');gl.addColorStop(1,'rgba(255,200,90,0)');g.fillStyle=gl;g.beginPath();g.arc(e.x,e.y,52,0,7);g.fill();
  if(im.complete&&im.naturalWidth)g.drawImage(im,e.x-37,e.y-37+Math.sin(T*3)*2,74,74);g.restore()}

const CHN=[];
let SDATA=store.get('vortex_story2',null),STQ={ch:0,st:0},MAPC=0;
if(!SDATA){const o=store.get('vortex_story',{});SDATA={};for(const k in o)if(k[0]==='d')SDATA[k]=1;store.set('vortex_story2',SDATA)}
const NDATA=store.get('vortex_story4',{}),nStar=(c,i)=>NDATA[c+'-'+i]||0,nStars=c=>STORY[c].st.reduce((b,_,i)=>b+nStar(c,i),0);
const stStar=(c,i)=>SDATA[c+'-'+i]||0,chDone=c=>!!SDATA['d'+c],chOpen=c=>c<STORY.length&&(c===0||chDone(c-1)),stOpen=(c,i)=>i===0||stStar(c,i-1)>0||chDone(c);
const chStars=c=>STORY[c].st.reduce((b,_,i)=>b+stStar(c,i),0);
function storyOpen(){S=null;mode='start';$('dlgw').classList.remove('on');
  $('chlist').innerHTML=STORY.map((ch,c)=>{const o=chOpen(c),n=nStars(c),cl=ch.st.filter((_,i)=>nStar(c,i)).length;
    return`<div class="${o?'':'lock'}"><img class="skp" src="${bossPic(ch.boss)}" alt=""><span><b>第 ${c+1} 章　${o?ch.t:'？？？'}</b><small>${SCN[ch.sc].n}・${ch.st.length} 關・過了 ${cl} 關<br>★ ${n} / ${ch.st.length*3}${chDone(c)?(n?'　✓ 已通關':'　✓ 舊版已通關'):''}<br>${got[ch.rw]?'已獲得':'通關且 20 顆星送'}「${SKIN[ACH.find(a=>a.id===ch.rw).sk].n}」</small></span>${o?`<button data-ch="${c}">選關</button>`:'<small>先通關上一章</small>'}</div>`}).join('')+
    CHN.map((n,i)=>`<div class="lock"><img class="skp" src="${bossPic(BORD[i+2])}" alt=""><span><b>第 ${i+3} 章　？？？</b><small>製作中，敬請期待</small></span><small>即將推出</small></div>`).join('');
  show('storyv')}
function mapArt(c,w,h,pos,done){const ch=STORY[c],sc=ch.sc,cv2=document.createElement('canvas'),dp=Math.min(2,devicePixelRatio||1);cv2.width=w*dp;cv2.height=h*dp;const x=cv2.getContext('2d');x.scale(dp,dp);
  const R=mk(77+c),gr=x.createLinearGradient(0,0,0,h),sk=SCN[sc].sky;gr.addColorStop(0,sk[0]);gr.addColorStop(.55,sk[1]);gr.addColorStop(1,sk[2]);x.fillStyle=gr;x.fillRect(0,0,w,h);
  for(let i=0;i<90;i++){x.globalAlpha=.25+R()*.6;x.fillStyle='#fff';const r=R()*1.6+.4;x.beginPath();x.arc(R()*w,R()*h,r,0,7);x.fill()}x.globalAlpha=1;
  if(sc==='temple'){
    for(let i=0;i<7;i++){const y=140+i*h/7,side=i%2,bw=90+R()*40,bx=side?w-bw+20:-20;x.fillStyle='rgba(40,8,24,.55)';x.fillRect(bx+12,y,bw-24,70);x.beginPath();x.moveTo(bx-6,y+4);x.quadraticCurveTo(bx+bw/2,y-26,bx+bw+6,y+4);x.lineTo(bx+bw-8,y+12);x.lineTo(bx+8,y+12);x.closePath();x.fill();
      x.fillStyle='rgba(255,190,90,.55)';for(let k=0;k<3;k++){x.fillRect(bx+22+k*(bw-44)/2.4,y+28,10,14)}}
    for(let i=0;i<5;i++){const y=60+i*h/5+R()*40,a=R()*w*.3,b=w-R()*w*.3;x.strokeStyle='rgba(255,220,170,.35)';x.lineWidth=1;x.beginPath();x.moveTo(a,y);x.quadraticCurveTo(w/2,y+40,b,y);x.stroke();
      for(let k=0;k<=8;k++){const t=k/8,px=a+(b-a)*t,py=y+40*2*t*(1-t)*1;x.fillStyle=k%2?'rgba(255,200,80,.85)':'rgba(255,90,70,.85)';x.beginPath();x.ellipse(px,py+6,5,4.5,0,0,7);x.fill();x.fillStyle='rgba(255,180,90,.18)';x.beginPath();x.arc(px,py+6,12,0,7);x.fill()}}}
  else if(sc==='moon'){
    x.fillStyle='rgba(255,246,214,.9)';x.beginPath();x.arc(w*.78,80,46,0,7);x.fill();x.fillStyle='rgba(255,246,214,.12)';x.beginPath();x.arc(w*.78,80,80,0,7);x.fill();x.fillStyle='rgba(215,200,165,.6)';for(const[a,b,r]of[[-14,-10,9],[12,14,7],[16,-14,5]]){x.beginPath();x.arc(w*.78+a,80+b,r,0,7);x.fill()}
    x.fillStyle='rgba(170,150,255,.5)';x.beginPath();x.arc(w*.16,h*.42,16,0,7);x.fill();x.strokeStyle='rgba(220,200,255,.6)';x.lineWidth=2;x.beginPath();x.ellipse(w*.16,h*.42,28,7,-.3,0,7);x.stroke();
    for(let i=0;i<16;i++){const cx=R()*w,cy=200+R()*(h-220),r=8+R()*22;x.fillStyle='rgba(20,30,70,.35)';x.beginPath();x.ellipse(cx,cy,r,r*.4,0,0,7);x.fill();x.strokeStyle='rgba(200,210,255,.18)';x.lineWidth=1.5;x.beginPath();x.ellipse(cx,cy-1,r,r*.4,0,Math.PI,0);x.stroke()}}
  const P=pos.map(p=>[p[0]/100*w,p[1]]),path=()=>{x.beginPath();x.moveTo(P[0][0],P[0][1]);for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i],my=(a[1]+b[1])/2;x.bezierCurveTo(a[0],my,b[0],my,b[0],b[1])}};
  x.lineCap='round';x.lineJoin='round';path();x.strokeStyle='rgba(0,0,0,.35)';x.lineWidth=26;x.stroke();path();x.strokeStyle=sc==='temple'?'#e8c9a0':'#b9c2e0';x.lineWidth=20;x.stroke();path();x.strokeStyle=sc==='temple'?'#c9a27a':'#8f9ac0';x.lineWidth=14;x.stroke();
  if(done>0){x.save();x.beginPath();x.rect(0,P[Math.max(0,P.length-1-done)][1]-4,w,h);x.clip();path();x.strokeStyle='#ffd45a';x.lineWidth=6;x.setLineDash([2,10]);x.stroke();x.restore()}
  path();x.strokeStyle='rgba(255,255,255,.35)';x.lineWidth=2;x.setLineDash([6,9]);x.stroke();x.setLineDash([]);
  return cv2.toDataURL('image/jpeg',.88)}
const MAPPTS={"temple": [[40.7, 0.903], [59.1, 0.79], [41.6, 0.681], [60.9, 0.558], [40.7, 0.494], [60.9, 0.375], [40.7, 0.331], [56.5, 0.262], [35.4, 0.192], [56.5, 0.099]], "moon": [[44.2, 0.906], [56.5, 0.805], [39.0, 0.711], [62.6, 0.597], [38.1, 0.513], [60.9, 0.424], [42.5, 0.346], [61.7, 0.271], [36.3, 0.188], [55.1, 0.099]], "festival": [[38.1, 0.888], [59.1, 0.765], [34.6, 0.713], [38.1, 0.612], [62.6, 0.565], [57.4, 0.464], [47.7, 0.365], [67.3, 0.286], [49.1, 0.222], [68.7, 0.089]], "storm": [[40.7, 0.893], [62.6, 0.772], [55.6, 0.671], [44.2, 0.568], [63.2, 0.484], [44.2, 0.415], [49.5, 0.316], [67.9, 0.252], [46.8, 0.192], [67.9, 0.089]], "pingxi": [[57.4, 0.893], [38.1, 0.79], [43.3, 0.683], [63.5, 0.612], [60.0, 0.513], [41.6, 0.429], [50.4, 0.331], [68.8, 0.259], [41.6, 0.192], [62.6, 0.089]], "sakura": [[36.3, 0.905], [54.7, 0.781], [56.5, 0.651], [40.3, 0.556], [62.7, 0.473], [31.2, 0.388], [49.8, 0.322], [63.2, 0.255], [44.2, 0.188], [66.7, 0.121]], "market": [[47.7, 0.907], [39.0, 0.794], [59.1, 0.69], [39.0, 0.619], [39.8, 0.515], [59.6, 0.424], [41.6, 0.33], [64.4, 0.281], [45.6, 0.207], [65.3, 0.089]], "oldstreet": [[67.9, 0.912], [49.5, 0.838], [56.5, 0.74], [35.4, 0.671], [54.7, 0.58], [65.3, 0.481], [46.0, 0.39], [64.4, 0.301], [45.6, 0.202], [64.0, 0.089]], "snow": [[49.5, 0.912], [34.6, 0.799], [56.5, 0.725], [59.1, 0.623], [39.8, 0.498], [60.9, 0.419], [42.5, 0.34], [62.6, 0.286], [53.0, 0.187], [62.6, 0.067]], "parade": [[49.5, 0.912], [56.5, 0.814], [39.0, 0.754], [41.6, 0.653], [62.6, 0.577], [58.2, 0.473], [38.1, 0.39], [56.1, 0.271], [39.0, 0.192], [58.2, 0.099]]};
function mapOpen(c){S=null;mode='start';MAPC=c;const ch=STORY[c],n=ch.st.length,cur=ch.st.findIndex((_,i)=>stOpen(c,i)&&!nStar(c,i)),cs=nStars(c);
  $('mapT').textContent=`第 ${c+1} 章　${ch.t}`;$('mapP').innerHTML=`<span>${SCN[ch.sc].n}</span><span class="mbar"><i style="width:${cs/(n*3)*100}%"></i></span><b>★ ${cs} / ${n*3}</b>`;
  show('mapv');const box=$('mapbox'),w=box.clientWidth||340,mi=IMG('map_'+ch.sc),mp=MAPPTS[ch.sc];let h,pos;
  let done=0;for(let i=0;i<n;i++)if(stStar(c,i))done=i+1;
  if(mi&&mp&&mp.length>=n){h=Math.round(w*mi.naturalHeight/mi.naturalWidth*1.75);const iw=h*mi.naturalWidth/mi.naturalHeight,ox=(w-iw)/2;pos=Array.from({length:n},(_,j)=>{const q=mp[n-1-j];return[(ox+q[0]/100*iw)/w*100,q[1]*h]});
    box.style.height=h+'px';box.style.backgroundImage=`url(art/map_${ch.sc}.webp)`;box.style.backgroundSize='auto 100%';box.style.backgroundPosition='center';box.classList.add('pic')}
  else{h=110+n*104;pos=Array.from({length:n},(_,j)=>{const i=n-1-j;return[50+Math.sin(i*1.15+.4)*30,70+j*104]});box.style.height=h+'px';box.style.backgroundImage=`url(${mapArt(c,w,h,pos,done)})`;box.style.backgroundSize='100% 100%';box.classList.remove('pic');
    const ld=IMC['map_'+ch.sc];if(ld&&!ld.complete)ld.onload=()=>{if($('mapv').classList.contains('on')&&MAPC===c)mapOpen(c)}}
  box.innerHTML=pos.map((p,j)=>{const i=n-1-j,st=ch.st[i],o=stOpen(c,i),s=nStar(c,i),bs=!!st.boss;
      return`<button class="node${bs?' boss':''}${o?'':' lk'}${s?' ok':''}${i===cur?' cur':''}" data-st="${i}" style="left:${p[0]}%;top:${p[1]}px" ${o?'':'disabled'} aria-label="第 ${i+1} 關 ${st.n}">${bs?`<img src="${bossPic(st.boss)}" alt="">`:`<b>${i+1}</b>`}${o?`<span class="ns">${'★'.repeat(s)}<i>${'★'.repeat(3-s)}</i></span><span class="nn">${st.fl?'<em>限'+st.fl+'甩</em>':st.goal?'<em>'+({one:'一甩',pf:'完美',chain:'連爆',keep:'防熄',escort:'護送'})[st.goal.t]+'</em>':st.mx&&st.mx.length&&!bs?'<em>'+(st.mxw&&new Set(st.mxw.flat()).size>1?'混合':MX[st.mx[0]].n)+'</em>':''}${st.n}</span>`:''}${i===cur?`<img class="me" src="${windPic()}" alt="">`:''}</button>`}).join('');
  setTimeout(()=>{const el=box.querySelector('.cur')||box.querySelector('.node:not(.lk)');const ov=$('mapv');if(el)ov.scrollTop=Math.max(0,el.offsetTop+box.offsetTop-ov.clientHeight/2)},30)}
$('chlist').addEventListener('click',e=>{const b=e.target.closest('button[data-ch]');if(!b)return;mapOpen(+b.dataset.ch)});
$('mapbox').addEventListener('click',e=>{const b=e.target.closest('button[data-st]');if(!b||b.disabled)return;storyGo(MAPC,+b.dataset.st)});
$('mapBack').addEventListener('click',storyOpen);
$('goStory').addEventListener('click',()=>{ac();const a=storyAt();if(a)mapOpen(a.c);else storyOpen()});
const SFAIL={};
function storyGo(c,st,help){store.set('vortex_stlast',c+'-'+st);STQ={ch:c,st,help};const ch=STORY[c],s0=ch.st[st],lines=st===0?ch.intro:s0.boss?ch.pre:s0.dlg;
  const dk=c+'-'+st;if(lines&&!stStar(c,st)&&!DSEEN[dk]){DSEEN[dk]=1;playDlg(lines,()=>begin('story'))}else begin('story')}
const DSEEN={};
function storyRows(st){S.tg=[];const y0=st.boss?270:80;st.rows.forEach((row,r)=>{for(let c=0;c<6;c++){const m=SMAP[row[c]];if(m)S.tg.push(sT(m[0],m[1],40+c*64+(r%2?16:0),y0+r*46,m[2]))}});
  S.kin=null;S.fm=null;{const c=S.story.ch,i=S.story.st;S.fm=null;const w=S.sw||0;if(!st.boss&&(i%3||w)&&(c||i>3)&&!(st.goal&&st.goal.t==='chain'))setForm(FKEY[(c*4+i+w*2+(w>1?1:0))%6]);if(HM('spin')&&!st.boss)setForm(['ring','mill','heart'][(i+w)%3])}
  if(MD('iron'))for(const t of S.tg)if(t.k==='n'){t.hp++;t.mhp++}
  applyMx();S.skV=4.5+S.story.ch*.25;
  {const c=S.story.ch,i=S.story.st;if(!st.boss&&!(st.goal&&st.goal.t!=='pf'))addGuards(c>=2&&i>=1?2+Math.floor((c-2)/2):0,c>=4&&i>=1?1+Math.floor((c-4)/3):0)}}
function storyStage(){const ch=STORY[S.story.ch],st=ch.st[S.story.st];
  S.tg=[];S.cl=[];S.F=[];S.drop=1;S.waveT=0;S.refill=1.2;S.mods=(st.mods||[]).slice();S.subN=0;S.ev=null;S.wave=st.w;S.sway={a:12+st.w*6,sp:.6+st.w*.08,ph:0};
  if(MD('swift')){S.sway.a=Math.min(95,S.sway.a*1.9);S.sway.sp*=1.8}
  S.help=STQ.help?1:0;STQ.help=0;S.time=st.fl?60:st.time;if(st.fl)S.time=90;if(S.help)S.time=Math.round(S.time*1.35);S.t0=S.time;S.time*=1+CU('time')*.01;S.flLeft=st.fl?Math.round(st.fl*(S.help?1.35:1))+Math.floor(CU('time')/4):null;S.fl0=st.fl||0;S.en=.5;
  S.goal=st.goal||null;S.sw=0;S.mx=st.mx;storyRows(st);
  if(st.boss)sBoss(st.boss,st.hp);for(let i=0;i<(st.cl||0);i++)S.cl.push({x:60+i*150,y:240+i*30,s:(i%2?-1:1)*(40+st.w*8)});
  if(S.goal)goalStart();storyWv(st);
  if(!st.boss){texts.push({x:W/2,y:300,s:(st.fl?`限 ${st.fl} 甩・`:'')+st.n,l:2,c:'#ffe066',big:1});if(st.say)texts.push({x:W/2,y:328,s:st.say,l:2.6,c:'#fff3d0'});if((st.mx||[]).length>1||st.goal)mxTell()}}
function stStars(){if(S.help)return 1;if(S.es)return Math.max(1,S.es.hp);if(S.flLeft!=null){const r=S.flLeft/S.fl0;return r>=.25?3:r>=.1?2:1}const r=S.time/S.t0;return r>=.3?3:r>=.12?2:1}
function storyClear(){$('stW').textContent='';statSend('clear');rvTick();mode='story';down=false;V.s=0;V.heat=0;humSet(0);S.F=[];const c=S.story.ch,i=S.story.st,ch=STORY[c],n=stStars(),k=c+'-'+i,last=i===ch.st.length-1,firstDone=last&&!SDATA['d'+c];
  {const o=NDATA[k]||0;S.fu=(o?2+Math.floor(c/2):8+c*2)+Math.max(0,n-o)*2+(S.bud&&S.bud.id==='ingot'?BGS[S.bud.p]:0)+vFu(1)}NDATA[k]=Math.max(NDATA[k]||0,n);store.set('vortex_story4',NDATA);SDATA[k]=Math.max(SDATA[k]||0,n);store.set('vortex_story2',SDATA);if(last&&!SDATA['d'+c]){SDATA['d'+c]=1;store.set('vortex_story2',SDATA)}const newRw=chDone(c)&&chStars(c)>=20&&!got[ch.rw];if(newRw)ach(ch.rw);tone(523,.5,'sine',.15);setTimeout(()=>tone(784,.6,'sine',.15),120);setTimeout(()=>tone(1046,.6,'sine',.12),260);
  const fin=()=>{$('stT').textContent=last?`第 ${c+1} 章通關！`:`第 ${i+1} 關過關！`;$('stS').innerHTML='★'.repeat(n)+'<i>'+'★'.repeat(3-n)+'</i>';
    $('stF').innerHTML=budHtml()+cuGain(S.fu);fuUI();store.set('vortex_cutt',cutT);skNewTell(skNew(),700);achScan();$('stP').innerHTML=(S.es?(S.es.hp===3?'小天燈毫髮無傷回到天上了！':`小天燈平安升空，被雷打到 ${3-S.es.hp} 次`):S.flLeft!=null?`還剩 ${S.flLeft} 甩（剩四分之一以上 3 星）`:`剩 ${Math.ceil(S.time)} 秒（剩三成以上 3 星，一成多 2 星）`)+(newRw?`<br>獲得天燈外觀：<b>${SKIN[ACH.find(a=>a.id===ch.rw).sk].n}</b>（在收藏換上）`:last&&!got[ch.rw]?`<br>本章 ${chStars(c)} 顆星，拿到 20 顆就送「${SKIN[ACH.find(a=>a.id===ch.rw).sk].n}」天燈`:'')+(last&&!chOpen(c+1)?'<br>下一章製作中，敬請期待！':'');
    $('stB').innerHTML=(last?(chOpen(c+1)?`<button class="pri" data-sg="${c+1}:0">下一章</button>`:''):`<button class="pri" data-sg="${c}:${i+1}">下一關</button>`)+`<button class="sec" data-sg="${c}:${i}">重玩這關</button><button class="sec" data-sg="map:${c}">關卡地圖</button>`;
    show('stv')};
  if(last){if(firstDone){SDATA['d'+c]=1;store.set('vortex_story2',SDATA)}setTimeout(()=>firstDone?playDlg(ch.outro,fin):fin(),900)}else setTimeout(fin,600)}
function storyFail(why){statSend('fail');rvTick();mode='story';down=false;V.s=0;humSet(0);const c=S.story.ch,i=S.story.st;buzz(80);
  $('stT').textContent=why||'時間到…';$('stS').innerHTML='<i>★★★</i>';{const y=why?'':whyEnd();$('stW').textContent=y}$('stP').textContent=S.es?'天燈仔：先看哪朵雷雲快撞到他，就先劃那一朵！':['天燈仔：沒關係，再轉一次！','天燈仔：我相信你，你是最會轉的風！','天燈仔：轉慢一點，看準了再放手！','天燈仔：吸多一點再甩，比較划算喔！'][Math.floor(Math.random()*4)];
  const fk=c+'-'+i;SFAIL[fk]=(SFAIL[fk]||0)+1;store.set('vortex_skx',SKX);$('stF').innerHTML=budHtml()+(S.lit>=10?cuGain(1):'');const hp=SFAIL[fk]>=4&&!S.es;$('stB').innerHTML=`<button class="pri" data-sg="${c}:${i}">再試一次</button>${hp?`<button class="sec" data-sg="help:${c}:${i}">請天燈仔幫忙<small style="display:block;font-size:12px">${STORY[c].st[i].fl?'甩數':'時間'}多三成，最多 1 顆星</small></button>`:''}<button class="sec" data-sg="map:${c}">關卡地圖</button>`;show('stv')}
$('stB').addEventListener('click',e=>{const b=e.target.closest('button[data-sg]');if(!b)return;const[a,v,v2]=b.dataset.sg.split(':');if(a==='help'){storyGo(+v,+v2,1);return}if(a==='map'){mapOpen(+v);return}storyGo(+a,+v)});
