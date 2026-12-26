// 預警及命中共用同一條路徑，全部使用遊戲座標，避免裝置縮放影響判定。
const furyPatterns={
  king:['王冠烈焰','#ffbd82','#ff542e52','往左右兩側閃'],
  dragon:['游龍擺尾','#ffb091','#ee462c55','避開彎曲的龍身'],
  horse:['走馬雙輪','#a8fcf4','#37cdb955','移到兩道橫帶之間'],
  ingot:['金錢雨','#ffe587','#ffb12755','避開三枚金錢'],
  twins:['雙燈交錯','#ffb3db','#e658ad55','離開交叉光束'],
  mother:['守護光環','#b6eaff','#5faaff55','光環中央安全'],
  lion:['獅吼震波','#ffbe78','#ff762e55','躲到扇形兩側']
};
function furyShape(b){
  const p=new Path2D(),top=cutY(),bottom=H-72,h=bottom-top,x=b.furyX,
    clamp=(v,a,z)=>Math.max(a,Math.min(z,v)),cx=clamp(x,110,W-110),mid=top+h*.5;
  const polygon=a=>{p.moveTo(...a[0]);for(const pt of a.slice(1))p.lineTo(...pt);p.closePath()};
  const circle=(u,v,r,reverse=false)=>{p.moveTo(u+r,v);p.arc(u,v,r,0,Math.PI*2,reverse);p.closePath()};
  switch(b.bt){
    case 'king':
      polygon([[cx-109,top+12],[cx-43,top+h*.27],[cx,top],[cx+43,top+h*.27],[cx+109,top+12],
        [cx+58,bottom],[cx-58,bottom]]);break;
    case 'dragon':{
      const a=[],z=[];
      for(let i=0;i<=56;i++){
        const t=i/56,u=cx+63*Math.sin(t*Math.PI*2),v=top+t*h;
        a.push([u-44,v]);z.unshift([u+44,v])
      }
      polygon(a.concat(z).reverse());break
    }
    case 'horse':
      for(const t of [.23,.77])p.rect(0,top+h*(t-.11),W,h*.22);
      break;
    case 'ingot':{
      const r=Math.min(57,h*.24);
      for(const [u,t] of [[68,.32],[200,.68],[332,.32]])circle(u,top+h*t,r);
      break
    }
    case 'twins':
      // 兩條光束保持同一繞行方向，重疊處仍是危險區。
      for(const u of [68,332])polygon([[u-37,top],[u+37,top],[W-u+37,bottom],[W-u-37,bottom]]);
      break;
    case 'mother':{
      const r=Math.min(148,h*.48);
      circle(W/2,mid,r);circle(W/2,mid,r*.51,true);break
    }
    case 'lion':
      polygon([[cx-20,top],[cx+20,top],[Math.min(W,cx+166),bottom],[Math.max(0,cx-166),bottom]]);break
  }
  return p
}
function furyArea(b){
  const p=furyShape(b);
  if(b.combo)p.addPath(furyShape({...b,bt:'ingot'}));
  return p
}
function furyInside(b,x,y){
  g.save();g.resetTransform();
  const inside=g.isPointInPath(furyArea(b),x,y);
  g.restore();return inside
}
function drawPattern(b,ratio){
  const [name,edge,fill,hint]=furyPatterns[b.bt],path=furyArea(b);
  g.save();g.fillStyle=fill;g.strokeStyle=edge;g.lineWidth=2;
  g.fill(path);g.setLineDash([8,5]);g.stroke(path);g.setLineDash([]);
  const y=cutY()-46;
  g.fillStyle='#2c1439';g.beginPath();(g.roundRect||g.rect).call(g,40,y,W-80,42,14);g.fill();
  g.textAlign='center';g.font='bold 15px sans-serif';g.fillStyle=edge;
  g.fillText(name+(b.combo?'＋金錢雨':'')+' '+(Math.ceil(b.pulse*10)/10).toFixed(1)+' 秒 · '+hint,W/2,y+23);
  g.fillRect(56,y+31,(W-112)*ratio,4);
  g.restore()
}
