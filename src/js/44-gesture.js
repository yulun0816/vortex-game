/* ---------- vortex from circling gesture ---------- */
const toW=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left)/sc,(e.clientY-r.top)/sc]};
let tapA=null,lastTap=null;
/* 一次只認一根手指。換手時，另一根先碰到螢幕也沒關係：第一根放開後，由它接著畫 */
function startStroke(e){spareId=null;strokeId=e.pointerId;down=true;trail=[];if(S.m.down<0){S.m.down=S.m.pt;S.m.by=e.pointerType||''}S.turn=null;S.fused=false;strokeN=0;pts=[];const[x,y]=toW(e),t=performance.now();pts.push({x,y,t});tapA={x,y,t,m:0};try{cv.setPointerCapture(e.pointerId)}catch(er){}}
cv.addEventListener('pointerdown',e=>{ac();if(mode!=='play')return;if(down&&strokeId!=null&&e.pointerId!==strokeId&&!e.isPrimary){spareId=e.pointerId;return}startStroke(e)});
cv.addEventListener('pointermove',e=>{if(!down&&mode==='play'&&spareId!=null&&e.pointerId===spareId)startStroke(e);if(!down||(strokeId!=null&&e.pointerId!==strokeId))return;const[x,y]=toW(e);{const q=pts[pts.length-1];if(q&&straight(150)>.93&&(!S.tut||S.tut.i===5))blade(q.x,q.y,x,y)}pts.push({x,y,t:performance.now()});reverseArc(x,y);if(tapA)tapA.m=Math.max(tapA.m,Math.hypot(x-tapA.x,y-tapA.y))});
const up=e=>{if(e.pointerId===spareId)spareId=null;if(!down||(strokeId!=null&&e.pointerId!==strokeId))return;strokeId=null;down=false;fling();pts=[];
  const now=performance.now();if(tapA&&now-tapA.t<280&&tapA.m<14&&pop(tapA.x,tapA.y))lastTap=null;else if(tapA&&now-tapA.t<280&&tapA.m<14){if(lastTap&&now-lastTap.t<380&&Math.hypot(tapA.x-lastTap.x,tapA.y-lastTap.y)<70){cast(tapA.x,tapA.y);lastTap=null}else lastTap={x:tapA.x,y:tapA.y,t:now}}else lastTap=null;tapA=null};
cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',e=>{if(e.pointerId===spareId)spareId=null;else if(down&&(strokeId==null||e.pointerId===strokeId))endStroke()});
// 按住畫一圈後，鎖定圓心測量反轉角度。短距離抖動不計。
// trail 記最近 1.5 秒：pts 只留 0.55 秒，畫得不快的人永遠湊不滿一圈。
let trail=[];
function reverseArc(x,y){
  if(!S?.wind||S.fused||V.cool>0)return;
  const r=S.turn;
  if(!r){
    const t=performance.now();trail.push({x,y,t});while(t-trail[0].t>1500)trail.shift();
    if(trail.length<8||V.s<.24)return;
    const a=trail,cx=a.reduce((s,p)=>s+p.x,0)/a.length,cy=a.reduce((s,p)=>s+p.y,0)/a.length;
    let sum=0;
    for(let i=1;i<a.length;i++){
      const u=a[i-1],v=a[i],d=Math.atan2(v.y-cy,v.x-cx)-Math.atan2(u.y-cy,u.x-cx);
      sum+=Math.atan2(Math.sin(d),Math.cos(d));
    }
    if(Math.abs(sum)>5.8&&Math.hypot(x-cx,y-cy)>20)S.turn={cx,cy,dir:Math.sign(sum),angle:Math.atan2(y-cy,x-cx),back:0};
    return
  }
  const ang=Math.atan2(y-r.cy,x-r.cx),d=ang-r.angle;
  r.angle=ang;if(Math.hypot(x-r.cx,y-r.cy)<18)return;
  const delta=Math.atan2(Math.sin(d),Math.cos(d));
  if(Math.abs(delta)>1.3)return;
  r.back=Math.max(0,r.back-r.dir*delta);
  if(!r.try&&r.back>Math.PI/4){r.try=1;S.m.ra++}
  if(r.back>=Math.PI){
    S.fused=true;S.m.rf++;V.s=Math.max(V.s,.64);V.heat=Math.min(.52,V.heat);
    windNote(S.wind,'冰火融合 · 往上放手！');tone(880,.2,'triangle',.1);buzz(24)
  }
}
