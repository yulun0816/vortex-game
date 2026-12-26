// 自由玩每個王關只鎖定一次，雙子共用次數，舞龍只由頭部發動。
// 使用既有金圈計時及反擊判定。倒數期間攻擊位置固定，放手即安全。
const FURY_WAIT=1.8,FURY_HALF=68;
function furyStart(b){
  if(S.kind!=='free'||S.furyWave===S.wave||b.rope||b.bub||b.hp<=0||b.hp>b.mhp*.3)return;
  S.furyWave=S.wave;
  b.furyX=Math.min(W-FURY_HALF,Math.max(FURY_HALF,down&&!cutS&&V.s>.12?V.x:W/2));
  b.pulse=FURY_WAIT;
  windNote(S.wind,'金圈完美命中可打斷');
  tone(330,.18,'triangle',.08)
}
function furyHit(b){
  const x=b.furyX;delete b.furyX;
  const hit=down&&!cutS&&V.s>.12&&!(S.vac>0)&&V.y>=cutY()&&V.y<=H-72&&Math.abs(V.x-x)<=FURY_HALF;
  if(hit){
    V.s=V.heat=0;V.cool=Math.max(.6,V.cool||0);pts=[];S.fused=false;S.turn=null;humSet(0);
    if(!reduced())buzz(50)
  }
  windNote(S.wind,hit?'風被震散了 · 再畫圈！':'閃過衝擊波！');
  tone(hit?180:720,.18,'triangle',.08)
}
function furyDraw(b){
  const x=b.furyX,left=x-FURY_HALF,right=x+FURY_HALF,top=cutY(),bottom=H-72;
  const ratio=Math.min(1,Math.max(0,b.pulse/FURY_WAIT));
  g.save();
  g.fillStyle='rgba(224,55,46,.23)';g.fillRect(left,top,2*FURY_HALF,bottom-top);
  g.strokeStyle='#ffab81';g.lineWidth=2;g.setLineDash([8,6]);g.strokeRect(left+1,top,2*FURY_HALF-2,bottom-top);
  g.setLineDash([]);
  g.strokeStyle='#ffd59b';g.lineWidth=3;
  for(let y=top+27;y<bottom-5;y+=38){
    g.beginPath();g.moveTo(x-10,y-6);g.lineTo(x,y);g.lineTo(x+10,y-6);g.stroke()
  }
  const y=top-42;
  g.fillStyle='#541530';g.beginPath();(g.roundRect||g.rect).call(g,64,y,W-128,38,13);g.fill();
  g.fillStyle='#ffe7ae';g.font='bold 15px sans-serif';g.textAlign='center';
  g.fillText('狂暴 '+(Math.ceil(b.pulse*10)/10).toFixed(1)+' 秒 · 放手或移出紅區',W/2,y+22);
  g.fillStyle='#ff9369';g.fillRect(78,y+29,(W-156)*ratio,4);
  g.restore()
}
