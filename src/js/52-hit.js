/* ---------- 繩子與風泡泡：要用劃的、點的才能解開 ---------- */
let strokeN=0;
/* 最近 ms 毫秒的軌跡有多直：1 = 直線，畫圈會明顯小於 0.9 */
function straight(ms){const n=performance.now(),q=pts.filter(p=>n-p.t<ms);if(q.length<2)return 1;let L=0;for(let i=1;i<q.length;i++)L+=Math.hypot(q[i].x-q[i-1].x,q[i].y-q[i-1].y);const a=q[0],b=q[q.length-1];return L<8?1:Math.hypot(b.x-a.x,b.y-a.y)/L}
function unG(t,how){t.glow=1;strokeN++;if(!S.tut){S.score+=5;if(!S.fast&&!S.rush)cutT++;S.en=Math.min(1,S.en+.02)}burst(t.x,t.y,how==='pop'?'#d8f4ff':'#f1d9a6',12);buzz(12);
  if(how==='pop'){tone(1400,.09,'sine',.1);parts.push({ring:1,x:t.x,y:t.y,vx:0,vy:0,l:.25,c:'#d8f4ff',r0:16})}else noise(.1,5000,1800,.12)}
function blade(x1,y1,x2,y2){if(!S||(mode!=='play'))return;if(S.fast&&S.fast.world)worldCut(x1,y1,x2,y2);
  for(const t of S.tg){if(t.lit||!t.rope||S.drop>.2||T-(t.rT??-9)<.25||dSeg(t.x,t.y,x1,y1,x2,y2)>(t.r||20))continue;t.rT=T;t.rope--;unG(t,'cut');
    if(t.k==='boss')texts.push({x:t.x,y:t.y-t.r-28,s:t.rope?`再砍 ${t.rope} 刀`:'掙脫不了了，快打！',l:.8,c:'#f1d9a6',big:!t.rope})}
  for(const t of S.tg)if(t.k==='bad'&&!t.lit&&S.drop<=.2&&dSeg(t.x,t.y,x1,y1,x2,y2)<=22){t.k='badgone';t.lit=1;t.hp=0;unG(t,'cut');(S.dead=S.dead||[]).push({n:'obj_bad',x:t.x,y:t.y,r:14,t0:T-.6});texts.push({x:t.x,y:t.y-20,s:'剪掉了！',l:.7,c:'#e0a0ff'})}
  if(strokeN>=3){texts.push({x:(x1+x2)/2,y:Math.max(60,y1-30),s:`一刀 ${strokeN} 斷！ +${strokeN*10}`,l:.9,c:'#ffe066',big:1});S.score+=S.tut?0:strokeN*10;S.en=Math.min(1,S.en+.05);shake=6;strokeN=-99}
  for(const c of S.cl)if(!(c.off>0)&&dSeg(c.x,c.y,x1,y1,x2,y2)<(S.es?30:24)){c.off=S.es?2.6:3;burst(c.x,c.y,'#9aa0c0',18);noise(.2,3000,600,.12);texts.push({x:c.x,y:c.y-22,s:'劃散雷雲',l:.7,c:'#cfd4ff'})}}
function pop(x,y){if(!S||S.drop>.2)return false;let b=null,bd=36;for(const t of S.tg)if(t.bub&&!t.lit){const d=Math.hypot(t.x-x,t.y-y);if(d<bd){bd=d;b=t}}if(!b)return false;b.bub=0;unG(b,'pop');return true}
function gHint(k,s1){const key='vortex_hint_'+k,n=store.get(key,0);if(n>=4||S.tut)return;store.set(key,n+1);texts.push({x:W/2,y:400,s:s1,l:3.4,c:'#ffe9b8',big:1})}
function addGuards(ro,bu){const c=S.tg.filter(t=>t.k==='n'&&!t.rope&&!t.bub&&!t.lk&&!t.key&&!t.tw);
  for(let i=0;i<ro&&c.length;i++)c.splice(Math.floor(RW()*c.length),1)[0].rope=1;
  for(let i=0;i<bu&&c.length;i++)c.splice(Math.floor(RW()*c.length),1)[0].bub=1;
  if(ro)gHint('cut','上面劃一刀砍繩子，下面畫圈颳風');if(bu)later(()=>{gHint('bub','風泡泡：用手指點一下')},ro?1800:0)}
/* 技能、爆炸造成的傷害：一次扣 n 層；繩子只會被技能震斷，泡泡會被震破 */
function dmgT(t,m,n,src,dep,group){if(t.lit||t.lk||t.k==='bad'||t.k==='boss')return;if(t.rope||t.bub){if(src==='bolt'||src==='sk'){t.rope=0;t.bub=0;unG(t,'cut')}return}
  if(t.hp>n){t.hp-=n;t.glow=.8;burst(t.x,t.y,'#ffb37a',5);return}t.hp=1;light(t,m,false,src==='sk'?null:src,false,dep,group)}
/* 熄燈提示：快熄的燈籠閃爍倒數；熄掉的用亮圈標出來；剩 3 盞以內全部標出來 */
const FADE=()=>S&&(MD('fade')||(S.goal&&S.goal.t==='keep'));
function fadeUI(){if(!MD('fade')||!S.tg.length)return;const n=S.tg.filter(t=>!t.lit&&t.k!=='bad').length;if(n===S.fdN&&S.fdW===S.wave+'/'+S.sub)return;S.fdN=n;S.fdW=S.wave+'/'+S.sub;wvLabel();$('wv').textContent+=`・剩 ${n} 盞`}
function drawFade(t,few){if(t.k==='bad'||t.k==='badgone'||t.k==='boss')return;const r=21;
  if(t.lit){const left=t.wn?Math.max(0,S.gT):MD('fade')&&t.k==='n'?8-(T-(t.litT||T)):9,mx=t.wn?1:3;if(left>mx)return;const u=Math.max(0,left/mx);
    g.save();g.translate(t.x,t.y);g.lineCap='round';if(Math.sin(T*(u<.4?26:14))>0){g.fillStyle='rgba(20,10,40,.5)';g.beginPath();g.arc(0,0,16,0,7);g.fill()}
    g.strokeStyle=u<.4?'#ff6a5a':'#ffd45a';g.lineWidth=3.5;g.beginPath();g.arc(0,0,r,-Math.PI/2,-Math.PI/2+Math.PI*2*u);g.stroke();g.restore()}
  else if(t.out||few){const p=.5+.5*Math.sin(T*6);g.save();g.translate(t.x,t.y);g.strokeStyle=`rgba(143,233,255,${.55+p*.45})`;g.lineWidth=3;g.setLineDash([7,5]);g.lineDashOffset=-T*18;g.beginPath();g.arc(0,0,r+2+p*3,0,7);g.stroke();g.restore()}}
function drawGuard(t){if(t.lit)return;if(t.rope){const r=t.r?t.r*1.05:19;g.save();g.translate(t.x,t.y);g.lineCap='round';for(const [w,c]of[[7,'#4a2a12'],[4.5,'#e2b878']]){g.strokeStyle=c;g.lineWidth=t.r?w*1.6:w;g.beginPath();g.moveTo(-r,-r*.7);g.quadraticCurveTo(0,r*.25,r,r*.7);g.moveTo(r,-r*.7);g.quadraticCurveTo(0,r*.25,-r,r*.7);g.stroke()}g.fillStyle='#e2b878';g.strokeStyle='#4a2a12';g.lineWidth=1.5;g.beginPath();g.arc(0,r*.05,t.r?8:4.5,0,7);g.fill();g.stroke();
    if(t.r){g.fillStyle='#fff';g.strokeStyle='#4a2a12';g.lineWidth=4;g.font='900 15px "Noto Sans TC",sans-serif';g.textAlign='center';g.strokeText('劃 '+t.rope+' 刀',0,r+20);g.fillText('劃 '+t.rope+' 刀',0,r+20)}g.restore()}
  if(t.bub){const r=25+Math.sin(T*4+t.bx)*1.5;g.save();g.translate(t.x,t.y);g.fillStyle='rgba(170,225,255,.22)';g.strokeStyle='rgba(225,248,255,.95)';g.lineWidth=2.5;g.beginPath();g.arc(0,0,r,0,7);g.fill();g.stroke();g.strokeStyle='#fff';g.lineWidth=3;g.lineCap='round';g.beginPath();g.arc(0,0,r-6,-2.7,-1.9);g.stroke();g.restore()}}

/* ---------- hits ---------- */
const ENG=.04; // 每點亮一盞累積的風能量
const sMul=()=>1+Math.min(S.streak,4)*.25;
function dSeg(px,py,x1,y1,x2,y2){const dx=x2-x1,dy=y2-y1,l=dx*dx+dy*dy||1;let k=((px-x1)*dx+(py-y1)*dy)/l;k=Math.max(0,Math.min(1,k));return Math.hypot(px-x1-k*dx,py-y1-k*dy)}
function hit(t,f){
  if(t.lk){f.grp.grd=1;burst(f.x,f.y,'#f0c14a',5);tone(420,.05,'square',.03);if(T-(t.gT??-9)>.6){t.gT=T;texts.push({x:t.x,y:t.y-22,s:'先打拿鑰匙的',l:.8,c:'#ffe08a'})}return'block'}
  if(t.rope||t.bub){f.grp.grd=f.grp.locked=1;burst(f.x,f.y,'#f1d9a6',6);tone(300,.07,'square',.04);if(T-(t.gT??-9)>.4){t.gT=T;texts.push({x:t.x,y:t.y-(t.r||18)-6,s:t.rope?'劃一下砍斷繩子':'點一下戳破',l:.8,c:'#ffe9b8'})}return'block'}
  if(t.k==='bad'){burst(t.x,t.y,'#7a2a9a',22);tone(120,.35,'sawtooth',.1);buzz(60);t.k='badgone';t.lit=1;t.hp=0;parts.push({ring:1,x:t.x,y:t.y,vx:0,vy:0,l:.4,c:'#c080ff',r0:10});if(!f.grp.bad){f.grp.bad=1;const pn=PEN()/2;S.time=Math.max(0,S.time-pn);texts.push({x:t.x,y:t.y-20,s:'黑燈籠！ -'+pn+' 秒',l:1,c:'#e0a0ff',big:1})}else texts.push({x:t.x,y:t.y-20,s:'破！',l:.6,c:'#e0a0ff'});return'block'}
  if(t.k==='ice'&&!f.rb&&!f.grp.fusion&&!f.cold&&!f.ice&&!U('dual')&&!(S.frost>0&&act==='frost'&&L()>=5)){burst(f.x,f.y,'#cfe9ff',8);tone(1200,.08,'square',.04);texts.push({x:t.x,y:t.y-18,s:'要冷風',l:.6,c:'#cfe9ff'});return'block'}
  if(t.k==='boss'&&t.bt==='ice'&&!f.grp.fusion&&!f.cold&&!U('dual')){burst(f.x,f.y,'#cfe9ff',10);tone(1200,.08,'square',.04);texts.push({x:t.x,y:t.y-30,s:'冰燈后只怕冷風',l:.7,c:'#cfe9ff'});return'block'}
  if(t.k==='boss'&&t.rage&&t.pulse<=1.8&&f.grp.precise){furyCancel(t);t.stun=3;t.sh=false;t.pulse=5;windNote(S.wind,S.fast&&S.fast.world?'反擊成功 · 三秒破防':'反擊成功 · 三秒雙倍傷害！');tone(990,.3,'triangle',.1);if(S.fast&&S.fast.world)worldCounter()}
  if(t.k==='boss'&&t.sh){burst(f.x,f.y,'#d9c2ff',10);tone(900,.08,'square',.04);texts.push({x:t.x,y:t.y-30,s:t.bt==='horse'?'等縫隙露出來':t.bt==='mother'?'先清掉小天燈':'護盾中',l:.6,c:'#d9c2ff'});return'block'}
  f.grp.hits++;if(S.m.hit<0)S.m.hit=S.m.pt;if(S.wind&&f.grp.hits===1)windHit(t,f.grp);if(f.grp.hits===1)budFirst(t,f);if(f.grp.hits===1&&f.pf&&!S.fast&&!S.tut&&!S.story&&PFB()){S.time+=PFB();texts.push({x:t.x,y:t.y+34,s:`完美命中 +${PFB()} 秒`,l:1,c:'#7dffb0'})} // 有打中才加秒，否則一直空甩完美就能拖時間
  if(S.tut&&S.tut.i===4&&f.grp.hot)S.tut.hot=1;
  if(t.k==='boss'&&S.fast&&S.fast.world)return worldHit(t,f);
  if(t.k==='boss'&&S.fast&&S.fast.adv)return advHit(t,f);
  if(t.k==='boss'){const brk=1+(S.streak>=4?1:0)+(S.streak>=8?1:0),dmg=(t.stun>0?2:1)*(pathOn('sniper')?1.25:1)*(t.bt==='ingot'&&f.c==='g'?2:1)*brk*(f.pf&&Math.random()<.5?2:1);t.hp-=Math.ceil(dmg)+(q=>Math.floor(q)+(Math.random()<q%1?1:0))(dmg*CU('boss')*.05);if(vb('w')&&!t.vb){for(const o of S.tg)if(o.k==='boss')o.vb=1;t.hp--;texts.push({x:t.x,y:t.y-t.r-46,s:'徽章助威 -1',l:.9,c:'#ffe08a'})}t.glow=.5;if(brk>1&&Math.random()<.35)texts.push({x:t.x,y:t.y-t.r-30,s:`破甲 ×${brk}`,l:.6,c:'#ffb3b3'});if(S.story&&S.story.ch>0&&!S.gd&&t.hp>0&&t.hp<=t.mhp*.55&&t.bt!=='mother'){S.gd=1;for(let i=0;i<6;i++)S.tg.push({k:'n',c:i%2?'g':'r',bx:50+i*60,by:236+(i%2)*26,hp:S.story.ch>4?2:1,mhp:S.story.ch>4?2:1,lit:0,glow:1});texts.push({x:W/2,y:330,s:'召喚護衛！',l:1.4,c:'#ffb3b3',big:1})}if(!S.fast&&!t.tied&&t.hp>0&&t.hp<=t.mhp/2&&['king','rabbit','ingot','lion','ice'].includes(t.bt)&&!(S.story&&S.story.ch<2)){t.tied=1;t.rope=3;t.burn=0;shake=10;noise(.4,300,1200,.2);texts.push({x:W/2,y:300,s:'燈籠王纏上繩子了！劃 3 刀砍斷',l:1.8,c:'#f1d9a6',big:1})}if(U('burn')&&!t.rope)t.burn=3;if(!S.tut)S.en=Math.min(1,S.en+.03*gm());const p=Math.round(5*f.m*sMul()*gM());S.score+=p;burst(f.x,f.y,'#ffb37a',8);tone(180+(t.mhp-t.hp)*12,.1,'square',.05);buzz(8);texts.push({x:f.x,y:f.y-12,s:'+'+p,l:.5,c:'#fff3d0'});
    if(t.hp<=0&&S.fast){t.lit=1;S.fast.beat=true;S.score+=800;S.lit++;S.cl=[];windNote(S.wind,'迷你王擊破 · +800');burst(t.x,t.y,'#ffcb62',36);return 'block'}
    if(t.hp<=0){const B=BOSS.find(b=>b.id===t.bt)||BOSS[0],ps=t.ps||300,ts=t.ts||(S.wave>30?8:S.wave>20?12:15);t.lit=1;S.lit++;S.score+=ps;if(!S.story&&!S.rush)S.time+=ts;if(!(t.bt==='dragon'&&t.seg)){(S.dead=S.dead||[]).push({n:'boss_'+t.bt+(t.bt==='twins'?(t.side>0?'R':'L'):'')+'_d',x:t.x,y:t.y,r:t.r,t0:T})}shake=16;slow=1.3;burst(t.x,t.y,B.c[0],60);burst(t.x,t.y,B.c[1],40);noise(.8,900,80,.35);buzz([60,40,140]);
      parts.push({ring:1,x:t.x,y:t.y,vx:0,vy:0,l:.8,c:B.c[0],r0:t.r},{ring:1,x:t.x,y:t.y,vx:0,vy:0,l:.6,c:B.c[1],r0:t.r*.5});
      if(S.rush){rushDefeat();return 'block'}
      texts.push({x:t.x,y:t.y,s:S.story?`打倒${B.n}！`:`打倒${B.n}！ +${ps}  +${ts} 秒`,l:2.4,c:'#ffe066',big:1});if(!S.tg.some(o=>o.k==='boss'&&!o.lit)){if(S.wind)S.wins++;S.cl=[];S.fever=S.story?0:6;if(!S.story){S.slot=(S.slot||0)+1;synCheck();if(S.time<BT()){S.time=BT();S.btT=1}else S.btT=0;cpSave()}if(!S.tut){const bs=BST[t.bt]||(BST[t.bt]={k:0}),w=Math.round((S.waveT||0)*10)/10;bs.s=1;bs.k++;budKill(t.bt);if(!bs.f||w<bs.f){if(bs.f)later(()=>texts.push({x:W/2,y:410,s:`最快擊殺紀錄 ${w} 秒！`,l:2,c:'#bfe8ff',big:1}),900);bs.f=w}store.set('vortex_bst',BST)}if(!S.story)later(()=>texts.push({x:W/2,y:380,s:S.btT?`福星時間！時間補回 ${BT()} 秒`:'福星時間！天燈大放送',l:2,c:'#ffe066',big:1}),500)}if(bossK>=9)ach('boss1');if(!S.tut){bossK++;store.set('vortex_bossk',bossK);dm('boss',1)}if(f.cold)ach('coldboss')}return'block'}
  if(t.hp>1){t.hp-=Math.min((f.pf?2:1)+(CU('armor')&&Math.random()<CU('armor')*.04?1:0)+(S.midas>0&&act==='midas'&&PW()?1+Math.floor(PW()/10):0),t.hp-1);t.glow=.6;if(Y('warhead')&&U('pierce')){burst(t.x,t.y,'#ffd2a0',24);noise(.3,900,150,.2);for(const o of S.tg)if(o!==t&&!o.lit&&o.k!=='boss'&&Math.hypot(o.x-t.x,o.y-t.y)<75)later(()=>{if(!o.lit)dmgT(o,f.m,1,null,0,f.grp)},80)}burst(t.x,t.y,'#ffb37a',6);tone(220,.12,'square',.05);texts.push({x:t.x,y:t.y-18,s:'還要 '+t.hp+' 下',l:.6,c:'#ffd0b0'});return U('pierce')||(S.homing>0&&act==='magnet'&&L()>=5)?null:'block'}
  const rb=f.rb;f.rb=0;const match=(t.k==='n'||t.k==='elite')&&(rb||S.midas>0||f.c===t.c&&(!f.cold||U('dual'))||(f.cold&&Y('aurora')));if(match&&S.tut&&S.tut.i===3)S.tut.match=1;
  light(t,f.m,match,null,f.pure,0,f.grp);
  if(f.fire||S.blaze>0){const k=act==='blaze'&&L()>=5?2+Math.floor(PW()/8):1;S.tg.filter(o=>!o.lit&&o!==t&&o.k!=='boss').sort((a,b)=>Math.hypot(a.x-t.x,a.y-t.y)-Math.hypot(b.x-t.x,b.y-t.y)).slice(0,k).forEach(o=>{if(Math.hypot(o.x-t.x,o.y-t.y)<110){burst(o.x,o.y,'#ff8a3a',10);later(()=>{if(!o.lit)dmgT(o,f.m,1,null,0,f.grp)},120)}})}
  if(U('frag')&&!f.child&&!f.split){f.split=1;const sp=Math.hypot(f.vx,f.vy)*.8||400,a=Math.atan2(f.vy,f.vx);for(const d of[Math.random()<.5?-.5:.5]){f.grp.alive++;S.F.push({x:f.x,y:f.y,vx:Math.cos(a+d)*sp,vy:Math.sin(a+d)*sp,m:f.m,c:f.c,cold:f.cold,pure:f.pure,life:1.2,rot:0,tr:[],grp:f.grp,child:1,hitT:t})}}
}
function light(t,m,match,src,pure,dep=0,group){
  if(t.lit||t.lk||t.k==='bad'||t.rope||t.bub)return;if(t.key||t.tw){t.lit=1;mxLit(t)}t.litT=T;t.lit=1;t.glow=1;S.lit++;if(S.fast&&S.fast.adv)advLit(t);bravo(group);S.flLit=(S.flLit||0)+1;
  if(!S.tut){if(t.k==='ice'&&++S.ice>=40)ach('ice15');if(S.castT>0&&src!=='bud'){skXP(1);if(++S.cast>=15)ach('cast10')}if(src!=='bolt'&&src!=='bud')S.en=Math.min(1,S.en+ENG*gm())}
  if(!S.tut&&src!=='bud'&&Y('gale')&&S.streak>=5)S.time+=.05;
  if(!S.tut&&src!=='bud'&&Y('eternal')&&S.time<10)S.time+=.1;
  if(!S.tut&&!S.fast&&!S.rush){total++;if(t.k==='boom')boomT++;if(t.k==='ice'){iceT++;dm('ice',1)}dm('lit',1)}
  const p=Math.round(10*m*(sMul()+(match?.5:0)+(pure?.25:0))*gM());S.score+=p;
  const col=t.k==='ice'?'#bfe8ff':t.c==='g'?'#ffe066':'#ff9a4a';burst(t.x,t.y,col,match?20:12);
  texts.push({x:t.x,y:t.y-18,s:(match?'同色 ':'')+'+'+p,l:.8,c:match?'#ffe066':'#fff3d0'});
  if(T-(S.chT??-9)<.45)S.ch=(S.ch||0)+1;else S.ch=1;S.chT=T;
  {const PS=[0,2,4,7,9,12,14,16,19,21,24,26,28];tone(392*Math.pow(2,(Math.min(m,8)/2+PS[Math.min(S.ch-1,12)])/12)*(1+Math.random()*.02),.25,'triangle',.08)}
  if(S.ch>=5)shake=Math.max(shake,3);
  if(!S.tut&&(S.ch===8||S.ch===15||S.ch===25||S.ch===40)){const bg=S.ch>=15;texts.push({x:W/2,y:228,s:`${S.ch} 連爆！`,l:1.2,c:bg?'#ff9a4a':'#ffe066',big:1});shake=Math.max(shake,bg?14:9);slow=Math.max(slow,bg?.3:.18);buzz(bg?[30,20,60]:30);parts.push({ring:1,x:t.x,y:t.y,vx:0,vy:0,l:.5,c:bg?'#ff9a4a':'#ffe066',r0:10})}
  if(t.k==='elite'&&!S.tut){S.score+=80;const et=S.story||S.fast?0:ELT();S.time+=et;S.en=Math.min(1,S.en+.15);texts.push({x:t.x,y:t.y-40,s:et?`精英燈籠！ +80  +${et} 秒`:'精英燈籠！ +80',l:1.4,c:'#e9c8ff',big:1});parts.push({ring:1,x:t.x,y:t.y,vx:0,vy:0,l:.6,c:'#c79bff',r0:16});shake=Math.max(shake,8);burst(t.x,t.y,'#d9b0ff',24)}
  if(!S.tut&&src!=='bud'&&EV('lucky'))S.time+=.3;
  const capL=LN()+3;if(!S.tut&&src!=='bud'&&S.L.length<capL&&t.k!=='bad'&&RW()<Math.min(.2,U('split')*.07)+Y('rain')*.06){spawnL(false,t.x,t.y+20);if(Y('twin')){S.time+=.2;texts.push({x:t.x,y:t.y+30,s:'+0.2 秒',l:.6,c:'#bfe8ff'})}if(U('dual')&&S.L.length<capL)spawnL(false,t.x+10,t.y+24,'g')}
  if(t.k==='boom'&&dep<2){shake=8;buzz(40);noise(.4,800,120,.25);burst(t.x,t.y,'#ffd2a0',30);const rr=70+Math.min(3,U('firework'))*14;
    for(const o of S.tg)if(!o.lit&&o.k!=='boss'&&Math.hypot(o.x-t.x,o.y-t.y)<rr)later(()=>{if(!o.lit)dmgT(o,m,1,src,dep+1,group)},90)}
}

function step(dt){
  const s=S;
  if(s.rush){
    if(s.rush.pending){rushAdvance();return}
    s.rush.elapsed+=Math.min(dt,s.time)
  }
  if(!s.tut&&!s.fast){if(!s.story&&s.time>TCAP())s.time=TCAP();s.time-=dt;s.waveT=(s.waveT||0)+dt;if(s.time<=0){s.time=0;s.story?storyFail():end();return}}
  if(s.ev){if(s.ev.w>0){s.ev.w-=dt;if(s.ev.w<=0){const e=EVS.find(x=>x.id===s.ev.id);texts.push({x:W/2,y:250,s:'事件：'+e.n+'！',l:2,c:e.c,big:1});texts.push({x:W/2,y:276,s:e.d,l:2,c:'#fff3d0'});tone(784,.25,'triangle',.12);setTimeout(()=>tone(1046,.3,'triangle',.12),120)}}else if(s.ev.t>0)s.ev.t-=dt}
  if(s.drop>0)s.drop=Math.max(0,s.drop-dt*1.6);const fz=s.bud&&s.bud.fz>0;if(fz){s.bud.fz-=dt;s.tOff=(s.tOff||0)+dt}if(s.fm&&!(s.frost>0)&&!fz)s.fT+=dt*(MD('swift')?1.9:1)*(.45+.55*(s.calm??1))*(1+Math.min(.5,s.wave*.02));placeTargets();
  if(s.wind){windTick(dt);if(s.pull>0)s.pull-=dt;if(s.drop===0&&!(s.fast&&s.fast.adv))s.fast&&s.fast.world?worldTick(dt):bossPhase(dt)}
  updVortex(dt);if(s.phx||s.hole)skTick(dt);
  const cr=capR(),pr=S.vac>0||(S.storm>0&&act==='storm'&&L()>=5)?2000:V.R+180+U('mag')*70+Y('super')*80,pf=S.vac>0?1600:520*(1+.4*U('mag'));
  for(const l of s.L){
    if(l.held)continue;
    if(l.frostTime>0){l.frostTime=Math.max(0,l.frostTime-dt);continue}
    const d0=Math.hypot(l.x-V.x,l.y-V.y);
    if(V.s>.12&&d0<cr){const dx=l.x-V.x,dy=l.y-V.y,d=d0||1,nx=dx/d,ny=dy/d,want=V.R*.55,
      tv=V.dir*(180+V.s*420),tx=-ny*tv,ty=nx*tv,rad=-(d-want)*6;
      l.vx+=(tx+nx*rad-l.vx)*Math.min(1,dt*5);l.vy+=(ty+ny*rad-l.vy)*Math.min(1,dt*5)}
    else{
      if(V.s>.12&&d0<pr){const f=V.s*pf*(1-d0/pr);l.vx+=(V.x-l.x)/d0*f*dt*4;l.vy+=(V.y-l.y)/d0*f*dt*4}
      l.vx+=Math.sin(T*1.1+l.ph)*16*dt;if(MD('gust'))l.vx+=(Math.sin(T*.5)>0?1:-1)*140*dt;l.vy+=(BAND+Math.sin(l.ph+T*.5)*50-l.y)*.8*dt;
      l.vx*=Math.exp(-1.2*dt);l.vy*=Math.exp(-1.2*dt);if(l.y<300)l.vy+=200*dt}
    l.x+=l.vx*dt;l.y+=l.vy*dt;l.rot+=((l.vx/400)-l.rot)*dt*5;
    if(l.x<LR){l.x=LR;l.vx=Math.abs(l.vx)*.5}if(l.x>W-LR){l.x=W-LR;l.vx=-Math.abs(l.vx)*.5}
    if(l.y>H-LR&&l.vy>0)l.vy*=-.5;
  }
  s.sp-=dt;if(s.L.length<LN()+(s.fever>0?7:0)&&s.sp<=0&&!s.es){spawnL(false);s.sp=s.fever>0||s.refill>0?.08:.2}
  if(s.refill>0)s.refill-=dt;
  for(const f of s.F){
    if(s.homing>0||f.hm){if(!(f.pen<=2))f.pen=Math.min(f.pen??2,2);let best=null,bd=1e9;for(const t of s.tg){if(t.lit||t.lk||t.rope||t.bub||t.k==='bad'||f.hitT===t||(t.k==='ice'&&!f.cold&&!f.ice&&!U('dual'))||(t.k==='boss'&&(t.sh||(t.bt==='ice'&&!f.cold&&!U('dual')))))continue;const d=Math.hypot(t.x-f.x,t.y-f.y);if(d<bd){bd=d;best=t}}
      if(best&&(bd<200||f.hm)){const sp=Math.hypot(f.vx,f.vy)||1,tx=(best.x-f.x)/bd,ty=(best.y-f.y)/bd,k=Math.min(1,dt*6);let nx=f.vx/sp*(1-k)+tx*k,ny=f.vy/sp*(1-k)+ty*k;const m=Math.hypot(nx,ny)||1;f.vx=nx/m*Math.max(sp,380);f.vy=ny/m*Math.max(sp,380)}}
    f.vx*=Math.exp(-.35*dt);f.vy*=Math.exp(-.35*dt);const ox=f.x,oy=f.y;f.x+=f.vx*dt;f.y+=f.vy*dt;f.life-=dt;if(s.mx&&s.mx.length&&mxBlock(f,ox,oy)){f.life=0;continue}f.rot+=dt*8;
    if((s.homing>0||f.hm)&&f.pen>0){if(f.y<12){f.y=12;f.vy=Math.abs(f.vy)}if(f.y>H-30){f.y=H-30;f.vy=-Math.abs(f.vy)}if(!f.hm)f.life=Math.max(f.life,.4)}
    if(f.x<LR){f.x=LR;f.vx=Math.abs(f.vx)}if(f.x>W-LR){f.x=W-LR;f.vx=-Math.abs(f.vx)}
    if(f.y>H+30)f.life=0;
    f.tr.push([f.x,f.y]);if(f.tr.length>7)f.tr.shift();
    if(skin==='fire'&&Math.random()<.5)parts.push({x:f.x,y:f.y,vx:(Math.random()-.5)*80,vy:(Math.random()-.5)*80,l:.4,c:['#ff6a6a','#ffe066','#8fe3ff','#c79bff'][(Math.random()*4)|0],r:1.5+Math.random()*1.5});
    if(f.pen==null)f.pen=f.child?1:3+(f.grp.extra||0)+U('pierce')+U('glass')+(f.pf||f.nr?1:0);
    if(s.drop<.2&&f.pen>0)for(const t of s.tg){if(t.lit||f.hitT===t)continue;if(hid(t)){if(!s.story&&Math.hypot(t.x-f.x,t.y-f.y)<24)f.grp.grd=1;/* 自由玩：穿過隱形的燈籠不算落空 */continue}if(Math.hypot(t.x-f.x,t.y-f.y)<(t.r?t.r+10:24)*advR()){if(t.lk){/* 天燈會穿過鎖，鑰匙才不會被擋死 */f.grp.grd=1;if(T-(t.gT??-9)>.6){t.gT=T;burst(t.x,t.y,'#f0c14a',4);tone(420,.05,'square',.02)}continue}f.hitT=t;if(hit(t,f)==='block'){f.life=0;break}if(--f.pen<=0){f.life=Math.min(f.life,.12);burst(f.x,f.y,'#ffe6b0',6);break}}}
    for(const c of s.cl){if(s.frost>0||c.off>0||f.life<=0||Math.hypot(c.x-f.x,c.y-f.y)>=30)continue;c.off=4;burst(c.x,c.y,'#9aa0c0',18);noise(.2,3000,600,.15);
      if(Y('arrow'))texts.push({x:c.x,y:c.y-22,s:'穿雲！',l:.8,c:'#ffe08a'});else{f.life=0;texts.push({x:c.x,y:c.y-22,s:'雷雲吃掉一盞，散了',l:.9,c:'#cfd4ff'})}}
  }
  for(const f of s.F)if(f.life<=0||f.y<=-40){const gp=f.grp;if(--gp.alive===0)coachThrow(gp);if(gp.alive===0&&!s.tut){
    if(gp.hits){s.streak++;if(s.midas>0&&L()>=5)s.streak++;dm('streak',s.streak,1);s.bestStreak=Math.max(s.bestStreak,s.streak);if(s.streak>=20)ach('streak8');if(s.streak>=2)texts.push({x:W/2,y:340,s:`連續命中 ${s.streak}`,l:1,c:'#bfe8ff'})}
    else if(gp.grd){}
    else if(s.shield>0){s.shield--;if(Y('chrono'))s.time+=2;texts.push({x:W/2,y:340,s:`護符擋下（剩 ${s.shield}）`+(Y('chrono')?' +2 秒':''),l:1.1,c:'#d9c2ff'})}
    else if(Y('eternal')&&s.time<10)texts.push({x:W/2,y:340,s:'永恆之風擋下',l:1,c:'#ffe08a'});
    else{if(s.wind)windEarn(-5);s.miss++;s.streak=0;const fr=vb('a')&&!s.vfree&&!(s.drop>0)&&PEN()>0?s.vfree=1:0,sv=fr||!s.fast&&budGuard();if(!s.fast&&!sv)s.time=Math.max(0,s.time-PEN());texts.push({x:W/2,y:340,s:s.fast?'再瞄高一點！':fr?'第一次甩空，不扣秒！':sv?'小走馬燈擋下，不扣秒！':'落空 -'+PEN()+' 秒',l:1.1,c:sv?'#ffe08a':'#ff9a9a',big:1});tone(150,.3,'sawtooth',.08);buzz(30)}}}
  s.F=s.F.filter(f=>f.life>0&&f.y>-40);if(s.bud&&s.bud.at)budHit();
  for(const c of s.cl){if(c.off>0)c.off-=dt;c.x+=c.s*dt;if(c.x<-40)c.x=W+40;if(c.x>W+40)c.x=-40}
  for(const t of s.tg){if(t.k!=='boss'||t.lit||s.drop>0)continue;
    if(t.bt==='mother'&&(t.spT-=dt)<=0){t.spT=5;const alive=s.tg.filter(o=>o.minion&&!o.lit).length;for(let i=0;i<Math.min(3,5-alive);i++)s.tg.push({k:'n',c:RW()<.5?'r':'g',minion:1,bx:Math.max(30,Math.min(370,t.x+(i-1)*60)),by:t.by+90+(i%2)*28,hp:1,mhp:1,lit:0,glow:1});texts.push({x:t.x,y:t.y+70,s:'放出小天燈！',l:1,c:'#fff3d0'});tone(700,.2,'triangle',.08)}
    if(t.bt==='lion'&&(t.roar-=dt)<=0){t.roar=6;shake=12;buzz([40,30,80]);noise(.7,80,400,.35);texts.push({x:t.x,y:t.y+70,s:'吼！',l:1.1,c:'#ffb3b3',big:1});
      for(const l of s.L){const dx=l.x-V.x,dy=l.y-V.y,d=Math.hypot(dx,dy)||1;if(d<V.R+120){l.vx=dx/d*520;l.vy=dy/d*520}}V.s=0;V.heat=0;V.cool=.6;pts=[];parts.push({ring:1,x:t.x,y:t.y,vx:0,vy:0,l:.7,c:'#ffb3b3',r0:t.r})}
    if(t.bt==='lion'&&t.roar<1.2&&Math.random()<.2)texts.push({x:t.x+(Math.random()-.5)*40,y:t.y-t.r-20,s:'！',l:.3,c:'#ff6a6a'})}
  const boss=s.tg.find(t=>t.k==='boss'&&!t.lit&&(t.bt==='king'||t.bt==='thunder'||!t.bt));
  if(boss&&s.drop===0){s.bossT-=dt;if(s.bossT<=0&&s.cl.length<(boss.bt==='thunder'?3:2)){s.cl.push({x:boss.x,y:boss.y+50+RW()*60,s:(RW()<.5?-1:1)*(50+RW()*40)});s.bossT=boss.bt==='thunder'?3.5:5;noise(.3,400,1500,.1)}}
  if(mxTick(dt))return;
  if(MD('fade'))for(const t of s.tg)if(t.lit&&t.k==='n'&&T-(t.litT||T)>8&&!s.tg.every(o=>o.lit||o.k==='bad')){t.lit=0;t.out=1;t.hp=1;S.lit--;tone(196,.12,'triangle',.05);burst(t.x,t.y,'#554',6);texts.push({x:t.x,y:t.y-16,s:'熄了',l:.9,c:'#8fe9ff'})}
  fadeUI();
  for(const t of s.tg){t.glow=Math.max(0,t.glow-dt*1.5);if(t.k==='boss'&&!t.lit&&t.burn>0){t.burn-=dt;t.bt0=(t.bt0||0)+dt;if(t.bt0>=.5){t.bt0=0;if(t.hp>1){t.hp--;texts.push({x:t.x+(Math.random()-.5)*30,y:t.y-t.r,s:'灼燒 -1',l:.5,c:'#ff9a4a'})}}if(Math.random()<.3)parts.push({x:t.x+(Math.random()-.5)*t.r,y:t.y+t.r*.3,vx:0,vy:-60,l:.4,c:'#ff8a3a',r:2.5})}}
  if(s.tut){tutTick(dt);$('sc').textContent=s.score;return}
  if(s.goal){goalTick(dt);if(mode!=='play')return}
  if(s.fast&&s.fast.adv)return advTick(dt);
  if(s.rush){rushAdvance();if(s.ended)return}
  else if(s.fast){
    if(!s.drop&&s.tg.every(t=>t.lit)){s.score+=100;if(s.fast.settle)raceNext(s.fast.phase+1);else raceGrid()}
  }else if(s.subN&&s.sub<s.subN&&s.tg.length&&s.tg.every(t=>t.lit||t.k==='bad')&&s.drop===0&&slow<=0)nextSet();
  else if((!s.goal||s.goal.t==='keep')&&s.tg.length&&s.tg.every(t=>t.lit||t.k==='bad')&&s.drop===0&&slow<=0){const w=s.waveT||0;s.clearB=+((Math.max(2,Math.round((w<12?7:w<20?5:w<30?4:3)*(RU('rush')?1.5:1))-LT()+(s.mx&&s.mx.length?2:0))+(U('greed')?3:0))*DEC()).toFixed(1);s.clearW=w;if(s.story){const st=STORY[s.story.ch].st[s.story.st];if((s.sw||0)+1<(st.wv||1)){if(s.flLeft===0){storyFail('甩的次數用完了');return}storyNext();return}storyClear();return}s.score+=100;s.time+=s.clearB;tone(523,.5,'sine',.15);setTimeout(()=>tone(784,.6,'sine',.15),120);offer()}
  if(s.story&&s.flLeft!=null){$('bs').textContent=s.flLeft;if(s.flLeft<=0&&!s.F.length&&slow<=0&&s.drop===0&&mode==='play'&&!s.tg.every(t=>t.lit||t.k==='bad')){storyFail('甩的次數用完了');return}}
  if(s.fuK!==s.wave+'/'+(s.lit>=10)){s.fuK=s.wave+'/'+(s.lit>=10);fuUI()}
  $('sc').textContent=s.score;const tm=$('tm');tm.textContent=Math.ceil(s.time);tm.className=s.time<10?'low':'';
  if(s.vs&&VS){if(T-(s.pT||0)>.1){s.pT=T;vsBar()}vwRec()}
}
function burst(x,y,c,n){if(SET.lite)n=Math.ceil(n*.3);for(let i=0;i<n;i++){const a=Math.random()*7,v=60+Math.random()*240;parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:.4+Math.random()*.5,c,r:1.5+Math.random()*3})}}

