// 自由玩每個王關只發動一輪，雙子共用次數，舞龍只由頭部發動。
// 使用既有金圈計時及反擊判定。倒數期間攻擊位置固定，放手即安全。
const FURY_WAIT=1.8,FURY_HALF=68;
function furyStart(b){
  if((S.kind!=='free'&&!S.rush)||b.rope||b.bub||b.hp<=0)return;
  const twice=S.rush?.level>=2,first=S.furyWave!==S.wave;
  if(!first&&(!twice||S.secondWave===S.wave||S.tg.some(o=>!o.lit&&(o.furyX!=null||o.returnTime>0))))return;
  if(b.hp>b.mhp*(twice&&first ? .6 : .3))return;
  if(!first)S.secondWave=S.wave;
  b.warn=S.rush?.level>=3?1.35:FURY_WAIT;
  b.combo=S.rush?.level===4&&rushCombo(b.bt);
  S.furyWave=S.wave;
  // 避免獅吼與召喚在警戒中途打斷玩家，或剛閃過又被舊招命中。
  if(b.bt==='lion')b.roar=FURY_WAIT+3;
  if(b.bt==='mother')b.spT=FURY_WAIT+2;
  b.furyX=Math.min(W-FURY_HALF,Math.max(FURY_HALF,down&&!cutS&&V.s>.12?V.x:W/2));
  if(b.bt==='rabbit'){
    b.furyX=Math.max(90,Math.min(W-90,b.furyX));
    b.furyY=Math.max(cutY()+74,Math.min(H-138,down&&V.s>.12?V.y:BAND));
    b.jumpFrom={x:b.x,y:b.y}
  }
  if(b.bt==='thunder')b.boltNo=1;
  b.pulse=b.warn||FURY_WAIT;
  windNote(S.wind,b.bt==='ice'?'冷風完美命中可打斷':furyPatterns[b.bt]?'放手閃避 · 完美命中打斷':'金圈完美命中可打斷');
  tone(330,.18,'triangle',.08)
}
// 月兔的落點和碰撞使用同一個橢圓。最後 0.7 秒起跳，回跳時仍可被擊中。
function rabbitPosition(b){
  const a=b.jumpFrom;if(!a)return false;
  const k=b.returnTime>0?b.returnTime/.45:Math.max(0,1-b.pulse/.7);
  const t=Math.min(1,k),x=b.furyX??b.landingX;
  b.x=a.x+(x-a.x)*t;b.y=a.y+(b.furyY-a.y)*t*t-60*4*t*(1-t);
  return true
}
function furyCancel(b){
  if(b.jumpFrom){
    b.landingX=b.furyX;
    b.returnTime=.45*Math.max(0,Math.min(1,1-b.pulse/.7));
    if(!b.returnTime)delete b.jumpFrom
  }
  delete b.furyX
}
function frostLamps(){
  const lamps=S.L.filter(l=>!l.held&&l.y<H-30&&l.y>50).sort((a,b)=>Math.hypot(a.x-V.x,a.y-V.y)-Math.hypot(b.x-V.x,b.y-V.y));
  const n=Math.min(3,Math.max(0,lamps.length-1));
  for(const l of lamps.slice(0,n)){l.frostTime=1.6;l.vx=l.vy=0}
  return n
}
function furyHit(b){
  const x=b.furyX,rabbit=b.bt==='rabbit',ice=b.bt==='ice',thunder=b.bt==='thunder';
  const inside=furyPatterns[b.bt]?furyInside(b,V.x,V.y):rabbit?((V.x-x)/90)**2+((V.y-b.furyY)/66)**2<=1:
    V.y>=cutY()&&V.y<=H-72&&Math.abs(V.x-x)<=(thunder?46:FURY_HALF);
  const hit=down&&!cutS&&V.s>.12&&!(S.vac>0)&&inside;
  if(rabbit)b.pulse=0;
  furyCancel(b);
  b.pulse=5;
  let msg='閃過攻擊！';
  if(hit&&ice){
    const n=frostLamps();msg=n?'冰封 '+n+' 盞 · 1.6 秒後解凍':'天燈保住了！'
  }else if(hit&&b.bt==='lion'){
    for(const l of S.L)if(caught(l)){
      const dx=l.x-V.x,dy=l.y-V.y,d=Math.hypot(dx,dy)||1;
      l.vx=(dx||dy)?dx/d*440:440;l.vy=dy/d*440
    }
    V.s=V.heat=0;V.cool=.6;pts=[];S.fused=false;S.turn=null;humSet(0);
    msg='獅吼吹散天燈！'
  }else if(hit){
    V.s=V.heat=0;V.cool=Math.max(.6,V.cool||0);pts=[];S.fused=false;S.turn=null;humSet(0);
    if(!reduced())buzz(50);
    msg='風被震散了 · 再畫圈！'
  }
  if(thunder){
    b.flashX=x;b.flashTime=.22;
    if(b.boltNo===1){
      b.boltNo=2;b.furyX=x<W/2?W-86:86;b.pulse=b.warn||FURY_WAIT;
      msg='第二道雷 · 放手或換邊！'
    }
  }
  windNote(S.wind,msg);tone(hit?180:720,.18,'triangle',.08)
}
function boltPath(x){
  const y=cutY(),span=H-72-y;
  g.beginPath();g.moveTo(x,y);
  for(let i=1;i<=8;i++)g.lineTo(x+(i%2? -13:13),y+i*span/9);
  g.lineTo(x,H-72);g.stroke()
}
function furyEffects(){
  if((S.kind!=='free'&&!S.rush)||S.furyWave!==S.wave)return;
  g.save();
  for(const b of S.tg)if(b.flashTime>0&&!b.lit){
    g.strokeStyle='#fff2ae';g.lineWidth=reduced()?3:6;boltPath(b.flashX)
  }
  for(const l of S.L)if(l.frostTime>0){
    g.strokeStyle='#bdffff';g.fillStyle='#54dfff70';g.lineWidth=2;
    g.beginPath();for(let i=0;i<6;i++)g.lineTo(l.x+19*Math.cos(i*Math.PI/3),l.y+19*Math.sin(i*Math.PI/3));
    g.closePath();g.fill();g.stroke();
    g.beginPath();g.strokeStyle='white';g.arc(l.x,l.y,22,-Math.PI/2,-Math.PI/2+Math.PI*2*l.frostTime/1.6);g.stroke()
  }
  g.restore()
}
function furyDraw(b){
  const x=b.furyX,top=cutY(),bottom=H-72,ratio=Math.min(1,Math.max(0,b.pulse/(b.warn||FURY_WAIT)));
  if(furyPatterns[b.bt])return drawPattern(b,ratio);
  const rabbit=b.bt==='rabbit',ice=b.bt==='ice',thunder=b.bt==='thunder',r=thunder?46:FURY_HALF;
  const [name,edge,fill]=rabbit?['月兔飛撲','#ffdaec','#fb82bc44']:ice?['冰封天燈','#aefaff','#41c9ff44']:thunder?['落雷 '+b.boltNo+'/2','#ffe896','#ffb32844']:['狂暴','#ffab81','#e0372e3b'];
  g.save();g.fillStyle=fill;g.strokeStyle=edge;g.lineWidth=2;g.setLineDash([8,6]);
  g.beginPath();
  if(rabbit)g.ellipse(x,b.furyY,90,66,0,0,Math.PI*2);
  else g.rect(x-r,top,2*r,bottom-top);
  g.fill();g.stroke();g.setLineDash([]);
  if(rabbit){
    g.beginPath();g.ellipse(x,b.furyY,90*ratio,66*ratio,0,0,Math.PI*2);g.stroke()
  }else if(thunder)boltPath(x);
  else for(let y=top+27;y<bottom-5;y+=38){
    g.beginPath();
    if(ice)for(let j=0;j<3;j++){
      const dx=Math.sin(j*Math.PI/3)*11,dy=Math.cos(j*Math.PI/3)*11;
      g.moveTo(x-dx,y-dy);g.lineTo(x+dx,y+dy)
    }else{g.moveTo(x-10,y-6);g.lineTo(x,y);g.lineTo(x+10,y-6)}
    g.stroke()
  }
  const y=rabbit?78:top-42;
  g.fillStyle='#321634';g.beginPath();(g.roundRect||g.rect).call(g,50,y,W-100,38,13);g.fill();
  g.fillStyle=edge;g.font='bold 15px sans-serif';g.textAlign='center';
  g.fillText(name+' '+(Math.ceil(b.pulse*10)/10).toFixed(1)+' 秒 · 放手或移出'+(rabbit?'粉圈':'警戒區'),W/2,y+22);
  g.fillRect(64,y+29,(W-128)*ratio,4);g.restore()
}
