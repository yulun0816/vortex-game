function fling(auto){
  if(mode!=='play'||(S.vac>0&&!auto))return;const held=S.fast?.fire;
  if(S.fast&&S.fast.adv&&(S.fast.done||S.time<=0)){V.s=0;V.heat=0;return}
  if(S.fast&&!held){raceClock(performance.now());if(mode!=='play')return}
  const C=held?held.C:S.L.filter(caught);if(!C.length||S.fast?.hold){V.s=0;V.heat=0;return}
  if(S.fast?.settle){raceHold(C);return}
  if(S.flLeft!=null&&!auto){if(S.flLeft<=0){V.s=0;V.heat=0;return}S.flLeft--;if(S.flLeft<=2)texts.push({x:W/2,y:380,s:S.flLeft?`剩 ${S.flLeft} 甩`:'最後一甩！',l:1,c:'#ffb3b3',big:1})}
  if(S.laser>0&&!auto)beamGo(C.length);
  if(S.bud&&!auto)S.bud.n++;
  S.flLit=0;const n=C.length,far=(BAND-180)/310,/* 螢幕長、天燈離得遠：飛快一點、散得集中一點，難度才會一樣 */sp=(650+V.s*450)*(1+.2*U('wind'))*advSp()*far,spread=(pathOn('sniper')?.035:.11)*Math.pow(.7,U('wind'))/far;S.maxFling=Math.max(S.maxFling,n);
  const pure=n>=2&&(S.fever>0||EV('gold')||C.every(l=>l.c===C[0].c)||(Y('swirl')&&n>=8)||(auto&&act==='vac'&&L()>=5)),cold=V.dir<0,tz=!auto&&(held?held.tz:inPZ()),pf=tz||(!auto&&S.storm>0&&act==='storm'),nr=!auto&&(held?held.nr:nearPZ()),grp={grd:pf&&!S.story?1:0,/* 完美放手落空不扣秒：綠色區來得早、吸到的天燈少，要有保障才划算 */hits:0,alive:n,man:!auto,hot:pf||!!(S.tut&&S.tut.i===4&&(S.tut.tr=(S.tut.tr||0)+1)>4)};if(pf){S.pf=(S.pf||0)+1;if(tz)S.pfN=(S.pfN||0)+1;S.pfM=Math.max(S.pfM||0,S.pf);parts.push({ring:1,x:V.x,y:V.y,vx:0,vy:0,l:.6,c:'#7dffb0',r0:V.R});tone(1046,.12,'triangle',.12);setTimeout(()=>tone(1568,.25,'triangle',.12),70);buzz([15,20,30]);texts.push({x:V.x,y:V.y-V.R-38,s:'完美放手！'+(S.pf>1?` ×${S.pf}`:'')+'',l:1.2,c:'#7dffb0',big:1})}else if(nr){tone(784,.1,'triangle',.08);texts.push({x:V.x,y:V.y-V.R-38,s:'不錯！',l:.8,c:'#ffe08a'})}else if(!auto)S.pf=0;
  if(S.wind)windThrow(grp,C,tz,nr,auto);
  if(far>1.02&&!S.tut){ // 距離變遠，同樣的手抖會歪得更多：往最接近的燈籠修正一點點，剛好抵銷變遠的部分
    const A=Math.atan2(vx0.y,vx0.x);let bd=.35;for(const t of S.tg){if(t.lit||t.k==='bad'||t.lk||hid(t))continue;let d=Math.atan2(t.y-V.y,t.x-V.x)-A;d=Math.atan2(Math.sin(d),Math.cos(d));if(Math.abs(d)<Math.abs(bd))bd=d}
    if(Math.abs(bd)<.35){const q=A+bd*(1-1/far);vx0={x:Math.cos(q),y:Math.sin(q)}}}
  C.forEach((l,i)=>{const a=(i-(n-1)/2)*spread,c=Math.cos(a),s=Math.sin(a),dx=vx0.x*c-vx0.y*s,dy=vx0.x*s+vx0.y*c,k=.9+Math.random()*.2;
    S.F.push({x:l.x,y:l.y,vx:dx*sp*k*(pf?1.15:1),vy:dy*sp*k*(pf?1.15:1),m:Math.min(n,8)+(pf?1+Math.min(S.pf,3):0),pf,nr,c:l.c,cold,pure,life:2.2,rot:0,tr:[],grp,rb:l.rb,fire:S.blaze>0})});
  const firstVolley=S.F.length-n;
  if(S.mirror){S.mirror--;S.castT=4;const add=S.F.slice(-n).filter((f,i)=>i%2===0).map(f=>({...f,rb:0,x:W-f.x,vx:-f.vx,tr:[],grp,pen:(L()>=3?2:1)+Math.floor(PW()/8),m:L()>=5?f.m:Math.max(1,Math.round(f.m/2))}));grp.alive+=add.length;S.F.push(...add);texts.push({x:W/2,y:V.y-V.R-40,s:'鏡像！',l:.9,c:'#d9c2ff'})}
  if(!auto){budTwin(grp,firstVolley,n);routeFire(grp,n,firstVolley)}
  S.L=S.L.filter(l=>!C.includes(l));
  noise(.35,cold?600:300,cold?4000:2500,.12+n*.02);buzz(Math.min(60,10+n*5));
  const lab=(cold?'冷風 ':'')+(pure?(C[0].c==='g'?'純金 ':'純紅 '):'');
  if(n>=3||pure)texts.push({x:V.x,y:V.y-V.R-14,s:`${lab}${n} 盞 x${Math.min(n,8)}`,l:1.1,c:cold?'#bfe8ff':'#fff3b0',big:n>=6});
  if(n>=6)shake=6;if(n>=6&&Y('meteor')&&T-(S.metT??-9)>3&&(S.metT=T,1))for(let i=0;i<2;i++)later(()=>{const c=S.tg.filter(t=>!t.lit&&t.k!=='boss');if(!c.length)return;const t=c[(Math.random()*c.length)|0];for(let j=0;j<14;j++)parts.push({x:t.x-60+j*4,y:t.y-90+j*6,vx:0,vy:0,l:.35,c:'#fff3b0',r:2.5});dmgT(t,2,2);texts.push({x:t.x,y:t.y-24,s:'流星！',l:.7,c:'#fff3b0'})},350+i*280);dm('fling',n,1);if(pure){if(S.kind==='fast')S.fast.pureN=(S.fast.pureN||0)+1;else dm('pure',1)}if(n>=12)ach('fling10');if(pure&&n>=9)ach('pure8');V.s=0;V.heat=0;
}

