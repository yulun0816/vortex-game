/* ---------- vortex from circling gesture ---------- */
const toW=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left)/sc,(e.clientY-r.top)/sc]};
let tapA=null,lastTap=null;
/* 上面砍、下面颳（7.1.3）：玩家反映砍繩子時手一彎就起風、變成失誤。
   從線上面（燈籠那一區）下手是「刀」：怎麼劃都不起風、不會甩出去；從線下面下手是「風」，和以前一樣。
   刀移到下面繼續畫圈，會自動變成風；在下面還沒起風就直直往上劃，會變成刀。已經起風的，畫到線上面也不會斷。
   cutS 只在這裡改。線的位置 cutY() 一定要比最低的燈籠（365）低。 */
let cutS=false,cutHint=-99;const cutY=()=>Math.max(385,BAND-130);
const cutOnly=()=>!!(S&&(S.es||(S.tut&&S.tut.i===5&&!S.prac)));// 護送關、教學砍繩子：整個畫面都是刀
function cutMode(x,y){
  if(cutOnly()){cutS=true;return}
  if(cutS){if(y<=cutY())return;const n=performance.now(),q=pts.filter(p=>n-p.t<400);if(q.length>4&&q.reduce((s,p)=>s+p.y,0)/q.length>cutY()+8){cutS=false;pts=q.filter(p=>p.y>cutY());trail=[]}}
  else if(V.s<.12&&!S.fused&&y<cutY()-20&&straight(300)>.9){cutS=true;V.s=0;V.heat=0}
}
/* 有東西要砍，或剛提醒過「到線下面畫圈」時，畫一條淡淡的分界線 */
function cutLine(){
  if(mode!=='play'||cutOnly()||S.drop>.2)return;const hint=T-cutHint<2.4;if(!hint&&!S.tg.some(t=>!t.lit&&(t.rope||t.k==='bad')))return;
  const y=cutY();g.save();g.strokeStyle=`rgba(255,233,184,${hint||(down&&cutS)?.75:.3})`;g.lineWidth=2;g.lineCap='round';g.setLineDash([2,9]);g.beginPath();g.moveTo(10,y);g.lineTo(W-10,y);g.stroke();
  g.setLineDash([]);g.font='700 12px "Noto Sans TC",sans-serif';g.textAlign='left';g.fillStyle=g.strokeStyle;g.fillText('↑ 砍',12,y-7);g.fillText('↓ 畫圈',12,y+17);g.restore()}
/* 一次只認一根手指。換手時，另一根先碰到螢幕也沒關係：第一根放開後，由它接著畫 */
function startStroke(e){spareId=null;strokeId=e.pointerId;down=true;trail=[];if(S.m.down<0){S.m.down=S.m.pt;S.m.by=e.pointerType||''}S.turn=null;S.fused=false;strokeN=0;pts=[];const[x,y]=toW(e),t=performance.now();pts.push({x,y,t});cutS=cutOnly()||y<cutY();if(cutS){V.s=0;V.heat=0}tapA={x,y,t,m:0};try{cv.setPointerCapture(e.pointerId)}catch(er){}}
cv.addEventListener('pointerdown',e=>{ac();if(mode!=='play')return;if(down&&strokeId!=null&&e.pointerId!==strokeId&&!e.isPrimary){spareId=e.pointerId;return}startStroke(e)});
// 畫面比較寬時左右會空出細細的邊：從那裡下手也算，不然砍最旁邊的繩子會沒反應
document.addEventListener('pointerdown',e=>{if(mode==='play'&&!down&&(e.target===document.body||e.target===document.documentElement)){ac();startStroke(e)}});
/* 遊戲不需要捲動整個網頁：只有視窗裡真的捲得動的內容、輸入框可以滑，其他一律擋掉（iPhone 只能這樣擋） */
document.addEventListener('touchmove',e=>{
  if(!e.cancelable||/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName||''))return;
  for(let n=e.target;n&&n.nodeType===1&&n!==document.body;n=n.parentElement){if(n.matches('input,textarea,select'))return;if(n.scrollHeight>n.clientHeight+1&&/auto|scroll/.test(getComputedStyle(n).overflowY))return}
  e.preventDefault()},{passive:false});
cv.addEventListener('pointermove',e=>{if(!down&&mode==='play'&&spareId!=null&&e.pointerId===spareId)startStroke(e);if(!down||(strokeId!=null&&e.pointerId!==strokeId))return;const[x,y]=toW(e);{const q=pts[pts.length-1];if(q&&(cutS||straight(150)>.93)&&(!S.tut||S.tut.i===5))blade(q.x,q.y,x,y)}pts.push({x,y,t:performance.now()});cutMode(x,y);if(!cutS)reverseArc(x,y);if(tapA)tapA.m=Math.max(tapA.m,Math.hypot(x-tapA.x,y-tapA.y))});
const up=e=>{if(e.pointerId===spareId)spareId=null;if(!down||(strokeId!=null&&e.pointerId!==strokeId))return;strokeId=null;down=false;if(cutS){V.s=0;V.heat=0}else fling();pts=[];cutS=false;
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
