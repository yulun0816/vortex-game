function overload(){
  S.fused=false;S.turn=null;trail=[];
  if(pathOn('blast'))S.tg.filter(o=>!o.lit&&o.k==='n'&&!o.lk&&!o.rope&&!o.bub&&!hid(o)).sort((a,b)=>Math.abs(a.x-V.x)-Math.abs(b.x-V.x)).slice(0,3).forEach(o=>dmgT(o,2,2));
  if(S.wind){S.wind.combo=0;windEarn(-10)}
  const C=S.L.filter(caught);buzz(200);S.ov++;
  if(Y('coolblast')){S.tg.filter(t=>!t.lit&&t.k!=='boss').sort((a,b)=>Math.hypot(a.x-V.x,a.y-V.y)-Math.hypot(b.x-V.x,b.y-V.y)).slice(0,3).forEach(t=>dmgT(t,2,1));texts.push({x:W/2,y:220,s:'冷卻爆破！',l:1.1,c:'#bfe8ff',big:1})}
  if(U('blast')&&C.length){const grp={hits:0,alive:C.length};C.forEach(l=>{const dx=l.x-V.x,dy=l.y-V.y,d=Math.hypot(dx,dy)||1;S.F.push({x:l.x,y:l.y,vx:dx/d*750,vy:dy/d*750,m:Math.min(C.length,8),c:l.c,cold:V.dir<0,pure:0,life:2,rot:0,tr:[],grp})});S.L=S.L.filter(l=>!C.includes(l));
    texts.push({x:V.x,y:V.y,s:'失控爆破！',l:1.2,c:'#ffd45a',big:1});
    if(Y('chain')){for(const t of S.tg)if(t.k==='boom'&&!t.lit)light(t,3);texts.push({x:W/2,y:200,s:'連環爆！',l:1.3,c:'#ff9a4a',big:1})}}
  else{for(const l of C){const dx=l.x-V.x,dy=l.y-V.y,d=Math.hypot(dx,dy)||1;l.vx=dx/d*500;l.vy=dy/d*500}
    if(!S.fast&&!S.tut&&!(Y('eternal')&&S.time<10)){S.time=Math.max(0,S.time-PEN());S.streak=0}texts.push({x:V.x,y:V.y,s:S.fast?'過熱了！':S.tut?'失控了！早一點放手':'颱風失控！ -'+PEN()+' 秒',l:1.3,c:'#ff9a9a',big:1})}
  V.s=0;V.heat=0;V.cool=Y('coolblast')?.25:.9;pts=[];shake=10;noise(.5,1500,100,.3);
}
function cast(x,y){
  if(mode==='play'&&(S?.fast||S?.fair))return raceLive()&&raceCast();
  if(mode!=='play'||!S||S.tut)return;if(S.en<1){texts.push({x,y:y-20,s:'風能量還沒滿',l:.7,c:'#cfd4ff'});return}
  S.en=0;S.cast=0;if(SPEC[act]==='b'&&L()>=5)S.surge=4;buzz([30,30,70]);dm('cast',1);skXP(10);const L3=L()>=3,L5=L()>=5,P=PW();shake=6;if(P&&AFT[act])after(P);
  if(act==='eye'){S.eye=(L3?5.5:4)+P*.25;S.castT=S.eye+.5;texts.push({x:W/2,y:300,s:'颱風眼！時間變慢',l:1.3,c:'#bfe8ff',big:1});noise(.9,2000,150,.2)}
  else if(act==='bolt'){S.castT=1.2;const wd=(L3?44:30)+P,bd=6+P,strike=(x,nl=2+Math.floor(P/6))=>{S.zap={x,l:.6};noise(.6,3500,80,.35);shake=12;
      for(const t of S.tg){if(t.lit||Math.abs(t.x-x)>wd)continue;if(t.k==='boss'){if(t.rope){t.rope--;continue}t.hp=Math.max(1,t.hp-bd);t.glow=1;texts.push({x:t.x,y:t.y,s:'落雷 -'+bd,l:.9,c:'#ffe08a'})}else dmgT(t,2,nl,'bolt')}};
    strike(x);if(L5)later(()=>{strike(x<W/2?x+wd*2:x-wd*2,1)},350);
    texts.push({x,y:340,s:L5?'落雷・雙擊！':'落雷！',l:1.1,c:'#ffe08a',big:1})}
  else if(act==='fire'){S.castT=3;const c=S.tg.filter(t=>!t.lit&&!t.rope&&!t.bub&&t.k!=='bad'&&t.k!=='boss'&&t.k!=='boom').sort((a,b)=>Math.hypot(a.x-x,a.y-y)-Math.hypot(b.x-x,b.y-y)).slice(0,(L3?4:3)+(P?Math.floor((P+1)/3):0));c.forEach(t=>{t.k='boom';t.hp=1;t.mhp=1;t.glow=1;burst(t.x,t.y,'#ffd2a0',10)});if(L5)later(()=>{c.slice(0,1).forEach(t=>{if(!t.lit)light(t,2)})},400);texts.push({x:W/2,y:300,s:'鞭炮連發！',l:1.2,c:'#ff9a4a',big:1});noise(.5,600,2400,.2)}
  else if(act==='frost'){S.frost=(L3?9:7)+P*.35;S.castT=S.frost;texts.push({x:W/2,y:300,s:'冰封！',l:1.2,c:'#bfe8ff',big:1});noise(.8,4000,800,.15)}
  else if(act==='rain'){S.castT=4;for(let i=0;i<(L3?8:6)+Math.ceil(P/2);i++)spawnL(false,Math.max(20,Math.min(380,x+(Math.random()-.5)*120)),Math.max(320,Math.min(BAND+120,y+(Math.random()-.5)*80)),L5?'g':undefined);texts.push({x,y:y-40,s:'天燈雨！',l:1.2,c:'#fff3b0',big:1});tone(660,.4,'triangle',.12)}
  else if(act==='mirror'){S.mirror=1+(P?Math.floor((P+4)/5):0);texts.push({x:W/2,y:300,s:'鏡像風：下一甩有分身',l:1.3,c:'#d9c2ff',big:1});tone(880,.3,'sine',.12)}
  else if(act==='midas'){S.midas=(L3?5.5:4)+P*.3;S.castT=S.midas;texts.push({x:W/2,y:300,s:'金手指！全部算同色',l:1.3,c:'#ffe066',big:1});tone(1046,.4,'triangle',.12)}
  else if(act==='rewind'){const rs=+((L3?8:6)+P*.4).toFixed(1);S.time+=rs;V.heat=0;if(L5)S.cl.forEach(c=>{c.off=6});texts.push({x:W/2,y:300,s:`時光倒流 +${rs} 秒`,l:1.3,c:'#bfe8ff',big:1});noise(.6,2500,300,.15)}
  else if(act==='magnet'){S.homing=(L3?3:2.2)+P*.15;S.castT=S.homing+1;texts.push({x:W/2,y:300,s:'追蹤磁暴！',l:1.2,c:'#d9c2ff',big:1});noise(.6,300,900,.2)}
  else if(act==='storm'){S.storm=(L3?6.5:5)+P*.35;S.castT=S.storm;V.heat=0;texts.push({x:W/2,y:300,s:'超級颶風！',l:1.2,c:'#fff3b0',big:1});noise(1,100,1200,.25)}
  else if(act==='chain'){S.castT=1.5;let n=(L3?6:4)+Math.ceil(P/2),cx=x,cy=y;const cb=3+Math.floor(P/2);const hitN=[];
    while(n-->0){let best=null,bd=1e9;for(const t of S.tg){if(t.lit||hitN.includes(t))continue;if(t.k==='boss'&&!L5)continue;const d=Math.hypot(t.x-cx,t.y-cy);if(d<bd){bd=d;best=t}}if(!best||(hitN.length&&bd>170))break;
      hitN.push(best);S.bolts.push({x1:cx,y1:cy,x2:best.x,y2:best.y,l:.5});cx=best.x;cy=best.y;
      if(best.k==='boss'){best.hp=Math.max(1,best.hp-cb);best.glow=1;texts.push({x:best.x,y:best.y,s:'-'+cb,l:.6,c:'#bfe8ff'})}else dmgT(best,2,L5?2:1,'bolt')}
    noise(.5,4000,1500,.25);texts.push({x,y:y-30,s:`連鎖閃電 ×${hitN.length}`,l:1.1,c:'#bfe8ff',big:1})}
  else if(act==='blaze'){S.blaze=(L3?7:5)+P*.35;S.castT=S.blaze;texts.push({x:W/2,y:300,s:'烈焰天燈！',l:1.2,c:'#ff9a4a',big:1});noise(.8,200,1200,.2)}
  else if(act==='scis'){S.castT=1.5;let c=0;strokeN=-99;for(const t of S.tg){if(t.lit)continue;if(t.k==='bad'){t.k='badgone';t.lit=1;t.hp=0;unG(t,'cut');c++}else if(t.rope||t.bub){t.rope=0;t.bub=0;unG(t,'cut');c++}}
    if(L5)S.cl.forEach(k=>{k.off=6});const n=(L3?5:3)+Math.ceil(P/3),d=1+Math.floor(P/8);S.tg.filter(t=>!t.lit&&!t.lk&&t.k!=='bad'&&t.k!=='boss').sort((a,b)=>Math.hypot(a.x-x,a.y-y)-Math.hypot(b.x-x,b.y-y)).slice(0,n).forEach(t=>dmgT(t,2,d,'sk'));
    for(let i=0;i<30;i++)parts.push({x:Math.random()*W,y:TOP+Math.random()*320,vx:380,vy:-160,l:.35,c:'#d8fff0',r:1.6});texts.push({x:W/2,y:300,s:c?`剪刀風！剪開 ${c} 個`:'剪刀風！',l:1.2,c:'#c8ffe6',big:1});noise(.5,6000,1500,.25)}
  else if(act==='ward'){S.castT=3;const ts=L5?2:1,n=(L3?3:2)+Math.floor(P/5);S.time+=ts;S.shield=Math.max(S.shield,Math.min(9,S.shield+n));parts.push({ring:1,x:W/2,y:H*.6,vx:0,vy:0,l:.7,c:'#d9c2ff',r0:40});texts.push({x:W/2,y:300,s:`風盾！+${ts} 秒，護符 ${S.shield}`,l:1.3,c:'#d9c2ff',big:1});tone(660,.5,'sine',.13)}
  else if(act==='meteor'){S.castT=2.5;meteorGo();texts.push({x:W/2,y:300,s:'流星雨！',l:1.2,c:'#ffd2a0',big:1});noise(.9,2600,200,.2)}
  else if(act==='swarm'){S.castT=3;swarmGo();texts.push({x:W/2,y:300,s:'萬燈齊飛！',l:1.2,c:'#ffe08a',big:1});noise(.6,300,2600,.22)}
  else if(act==='phoenix'){S.castT=2.6;const w=(L3?42:32)+P*.3,d=x<W/2?1:-1;S.phx={x:d>0?-50:W+50,y:Math.max(TOP+30,Math.min(360,y)),d,w,n:3+Math.floor(P/4),bd:14+P*2,back:L5?1:0,hit:[]};texts.push({x:W/2,y:330,s:'火鳳凰！',l:1.2,c:'#ffb04a',big:1});noise(.9,500,2600,.25);tone(880,.5,'sawtooth',.05)}
  else if(act==='hole'){const t=(L3?3.2:2.4)+P*.08;S.castT=t+.5;S.hole={x:Math.max(60,Math.min(W-60,x)),y:Math.max(TOP+50,Math.min(340,y)),t,t0:t,k:.1,r:L5?108:86,bd:3+Math.floor(P/3)};texts.push({x:W/2,y:380,s:'黑洞！',l:1.2,c:'#c9a6ff',big:1});noise(1.6,900,60,.3)}
  else if(act==='laser'){S.laser=L5?2:1;texts.push({x:W/2,y:300,s:'雷射充能：下一甩多一道雷射',l:1.3,c:'#ff7ad9',big:1});tone(1500,.3,'sawtooth',.06)}
  else{if(P)for(let i=0;i<2+Math.floor(P/2);i++)spawnL(false,40+Math.random()*320,BAND-60+Math.random()*160);S.vac=L3?2:1.5;S.castT=4.5;V.x=x;V.y=Math.max(300,Math.min(BAND+80,y));V.R=70;V.dir=1;V.heat=0;texts.push({x:V.x,y:V.y-100,s:'吸塵龍捲！',l:1.3,c:'#fff3b0',big:1});noise(1.4,150,1800,.25)}
}
/* 雷射：從龍捲風射出，碰到左右牆或天花板會反彈；天燈照樣甩出去 */
function beamGo(n){S.laser--;S.castT=1.5;const L3=L()>=3,L5=L()>=5,lp=PW(),lb=(L5?24:12)+lp*2,wd=(L3?32:24)+lp*.5,seg=[];
  let x=V.x,y=V.y,dx=vx0.x,dy=vx0.y,b=L3?2:1;const l0=Math.hypot(dx,dy)||1;dx/=l0;dy/=l0;
  while(b-->=0){const kx=dx>1e-3?(W-x)/dx:dx<-1e-3?-x/dx:1e9,ky=dy>1e-3?(H-y)/dy:dy<-1e-3?(TOP-y)/dy:1e9,side=kx<ky,k=Math.max(0,Math.min(kx,ky)),nx=x+dx*k,ny=y+dy*k;seg.push([x,y,nx,ny]);if(!side&&dy>0)break;x=nx;y=ny;if(side)dx=-dx;else dy=-dy}
  S.beam={seg,w:wd,l:.6};let hits=0;const on=(t,q)=>seg.some(e=>dSeg(t.x,t.y,...e)<=wd+q);
  for(const t of S.tg){if(t.lit||!on(t,t.r||14))continue;if(t.k==='boss'){if(t.sh)continue;hits++;if(t.rope){t.rope--;continue}t.hp=Math.max(1,t.hp-lb);t.glow=1;texts.push({x:t.x,y:t.y,s:`-${lb}`,l:.8,c:'#ff7ad9'})}else{if(t.k==='bad'||t.lk)continue;hits++;if(t.rope||t.bub){t.rope=0;t.bub=0;unG(t,'cut')}dmgT(t,Math.min(n,8),3+Math.floor(lp/4),'bolt')}}
  for(const c of S.cl)if(on(c,20))c.off=4;
  noise(.6,5000,300,.3);shake=10;buzz(60);texts.push({x:W/2,y:330,s:`雷射命中 ${hits}！`,l:1.2,c:'#ff7ad9',big:1})}
/* 流星雨：隨機砸燈籠 */
function meteorGo(){const P=PW(),n=(L()>=3?5:4)+Math.floor(P/4),d=2,bd=(L()>=5?6:3)+Math.floor(P/3);
  for(let i=0;i<n;i++)later(()=>{const c=S.tg.filter(t=>!t.lit&&!t.lk&&t.k!=='bad'&&!t.sh);if(!c.length)return;const t=c[(Math.random()*c.length)|0];
    for(let j=0;j<16;j++)parts.push({x:t.x-80+j*5,y:t.y-120+j*7.5,vx:0,vy:0,l:.2+j*.02,c:j%2?'#ffb04a':'#fff3b0',r:1.5+j*.2});burst(t.x,t.y,'#ffd2a0',18);noise(.25,1500,150,.18);shake=6;
    const x=t.x,y=t.y;if(t.k==='boss'){t.hp=Math.max(1,t.hp-bd);t.glow=1;texts.push({x,y,s:'-'+bd,l:.7,c:'#ffd2a0'})}else dmgT(t,2,d,'sk');for(const o of S.tg)if(o!==t&&!o.lit&&o.k!=='boss'&&Math.hypot(o.x-x,o.y-y)<44)dmgT(o,2,1,'sk')},120+i*170)}
/* 萬燈齊飛：場上的天燈自己飛去打燈籠 */
function swarmGo(){const P=PW(),want=(L()>=3?8:6)+Math.ceil(P/4);while(S.L.length<want&&S.L.length<26)spawnL(false,30+Math.random()*340,BAND-30+Math.random()*80);
  const q=S.L.slice().sort((a,b)=>a.y-b.y).slice(0,want),grp={grd:1,hits:0,alive:q.length};
  for(const l of q){const a=-Math.PI/2+(Math.random()-.5)*.9;S.F.push({x:l.x,y:l.y,vx:Math.cos(a)*620,vy:Math.sin(a)*620,m:3,c:l.c,cold:false,ice:1,pure:false,life:2.6,rot:0,tr:[],grp,hm:1,pen:L()>=5?2:1})}
  S.L=S.L.filter(l=>!q.includes(l))}
/* 火鳳凰橫掃、黑洞持續吸：每一格畫面更新 */
function skTick(dt){const b=S.phx;if(b){const x0=b.x;b.x+=b.d*560*dt;for(const t of S.tg){if(t.lit||b.hit.includes(t)||Math.abs(t.y-b.y)>b.w+(t.r?t.r*.6:0)||(t.x-x0)*(t.x-b.x)>0)continue;b.hit.push(t);if(t.k==='boss'){if(t.sh)continue;if(t.rope){t.rope--;continue}t.hp=Math.max(1,t.hp-b.bd);t.glow=1;texts.push({x:t.x,y:t.y,s:'-'+b.bd,l:.8,c:'#ffb04a'})}else dmgT(t,3,b.n,'sk')}
    for(const c of S.cl)if(!(c.off>0)&&Math.abs(c.y-b.y)<b.w+20&&Math.abs(c.x-b.x)<40)c.off=4;
    for(let i=0;i<2;i++)parts.push({x:b.x-b.d*20,y:b.y+(Math.random()-.5)*b.w,vx:-b.d*60,vy:30,l:.5,c:Math.random()<.5?'#ff8a3a':'#ffd24a',r:2+Math.random()*2.5});
    if(b.d>0?b.x>W+60:b.x<-60){if(b.back){b.back=0;b.d=-b.d;b.hit=[];const ys=S.tg.filter(t=>!t.lit&&t.k!=='bad').map(t=>t.y).filter(y=>Math.abs(y-b.y)>b.w);if(ys.length)b.y=ys.sort((p,q)=>Math.abs(p-b.y)-Math.abs(q-b.y))[0]}else S.phx=null}}
  const h=S.hole;if(h){h.t-=dt;h.k-=dt;for(const c of S.cl)if(Math.hypot(c.x-h.x,c.y-h.y)<h.r+30)c.off=4;if(h.k<=0){h.k=.4;for(const t of S.tg){if(t.lit||Math.hypot(t.x-h.x,t.y-h.y)>h.r+(t.r||0)*.6)continue;if(t.k==='boss'){if(t.sh)continue;if(t.rope){t.rope--;continue}t.hp=Math.max(1,t.hp-h.bd);t.glow=1;texts.push({x:t.x+(Math.random()-.5)*30,y:t.y,s:'-'+h.bd,l:.5,c:'#c9a6ff'})}else dmgT(t,3,1,'sk')}}
    const a=Math.random()*7;parts.push({x:h.x+Math.cos(a)*h.r,y:h.y+Math.sin(a)*h.r,vx:-Math.cos(a)*h.r*1.6,vy:-Math.sin(a)*h.r*1.6,l:.5,c:'#c9a6ff',r:2});if(h.t<=0)S.hole=null}}
function drawSk(){const h=S.hole;if(h){const o=Math.min(1,h.t*3,(h.t0-h.t)*5+.2);g.save();g.translate(h.x,h.y);g.globalAlpha=o;const gd=g.createRadialGradient(0,0,6,0,0,h.r);gd.addColorStop(0,'rgba(8,2,24,1)');gd.addColorStop(.35,'rgba(40,10,90,.85)');gd.addColorStop(1,'rgba(120,70,220,0)');g.fillStyle=gd;g.beginPath();g.arc(0,0,h.r,0,7);g.fill();
    g.lineCap='round';for(let k=0;k<5;k++){g.strokeStyle=`rgba(${k%2?'255,200,120':'201,166,255'},.75)`;g.lineWidth=3-k*.35;g.beginPath();for(let i=0;i<=24;i++){const a=i/24*2.4-T*5+k*1.257,q=h.r*(.22+i/24*.72);i?g.lineTo(Math.cos(a)*q,Math.sin(a)*q):g.moveTo(Math.cos(a)*q,Math.sin(a)*q)}g.stroke()}
    g.fillStyle='#05010f';g.beginPath();g.arc(0,0,h.r*.2,0,7);g.fill();g.strokeStyle='#ffe0a8';g.lineWidth=2.5;g.stroke();g.restore()}
  const b=S.phx;if(b){const f=Math.sin(T*16),w=b.w;g.save();g.translate(b.x,b.y);g.scale(b.d,1);g.lineJoin='round';
    if(!SET.lite){const gl=g.createRadialGradient(0,0,6,0,0,w*2);gl.addColorStop(0,'rgba(255,210,110,.7)');gl.addColorStop(1,'rgba(255,110,40,0)');g.fillStyle=gl;g.beginPath();g.arc(0,0,w*2,0,7);g.fill()}
    g.strokeStyle='#8a2412';g.lineWidth=2;for(const[c,q]of[['#ff6a2a',0],['#ffa53a',-7],['#ffd45a',7]]){g.fillStyle=c;g.beginPath();g.moveTo(-10,q*.4);g.quadraticCurveTo(-40,q*2+f*6,-72,q*3.2-f*8);g.quadraticCurveTo(-42,q*3+f*4+7,-10,q*.4+5);g.closePath();g.fill();g.stroke()}
    for(const u of[-1,1]){g.fillStyle=u<0?'#ff8a3a':'#ffb84a';g.beginPath();g.moveTo(10,0);g.quadraticCurveTo(4,u*w*.9,-22,u*w*(1.05+f*.2));g.quadraticCurveTo(-14,u*w*.7,-26,u*w*.6);g.quadraticCurveTo(-14,u*w*.35,-16,0);g.closePath();g.fill();g.stroke()}
    g.fillStyle='#ffce5a';g.beginPath();g.ellipse(2,0,20,9,0,0,7);g.fill();g.stroke();g.beginPath();g.arc(22,-5,8,0,7);g.fill();g.stroke();g.fillStyle='#c8321e';g.beginPath();g.moveTo(29,-7);g.lineTo(39,-3);g.lineTo(29,-1);g.closePath();g.fill();g.beginPath();g.moveTo(18,-12);g.lineTo(12,-24);g.lineTo(23,-14);g.lineTo(23,-26);g.lineTo(27,-12);g.closePath();g.fill();g.fillStyle='#3a1410';g.beginPath();g.arc(24,-6,1.8,0,7);g.fill();g.restore()}}
