const PATHS={
 blast:['爆破','失控時炸開附近三盞','爆'],sniper:['狙擊','彈道收窄、打王加傷','準'],
 shower:['萬燈','每甩多兩盞散射天燈','雨'],spark:['雷電','完美命中再電兩盞','電'],
 freeze:['冰凍','冷風命中定住陣形一秒','冰'],copy:['分身','每甩多一盞鏡像天燈','雙'],
 pull:['黑洞','命中將附近普通燈拉向中央','吸'],mix:['冰火','反轉融合時引爆四盞','融']
};
const pathOn=k=>!!S?.paths?.includes(k);
function routeChoices(){
  $('redraw').replaceChildren();$('picks').classList.remove('keeping');
  mode='pick';down=false;V.s=0;S.F=[];humSet(0);S.routing=1;
  const a=Object.keys(PATHS).filter(k=>!pathOn(k)),rand=mk(SEED+S.wave*181);
  const choices=Array.from({length:3},()=>a.splice(Math.floor(rand()*a.length),1)[0]);S.m.off.push(...choices);
  $('pt').textContent='風之流派 · '+(S.paths.length+1)+'/2';
  $('pp').textContent='選一種進化，持續到本局結束。接著再選能力卡。';
  $('picks').innerHTML=choices.map(k=>{const [n,d,i]=PATHS[k];return '<button data-kind="route" data-route="'+k+'"><em style="background:#7e4bba">'+i+'</em><span><b>'+n+'流 <small class="tier t-傳說" style="display:inline">流派</small></b><small>'+d+'</small></span></button>'}).join('');
  $('owned').textContent='';$('pick').classList.add('on')
}
function routeFire(q,n,start){
  const f=S.F[start+n-1];if(!f)return;
  if(pathOn('copy')){S.F.push({...f,rb:0,x:W-f.x,vx:-f.vx,tr:[],child:1});q.alive++}
  if(pathOn('shower'))for(const sign of [-1,1]){
    const f0=S.F[S.F.indexOf(f)-Math.floor(n/2)],a=Math.atan2(f0.vy,f0.vx)+sign*.56;
    S.F.push({...f0,rb:0,vx:Math.cos(a)*980,vy:Math.sin(a)*980,m:2,tr:[],child:1});q.alive++
  }
}
function bossPhase(dt){
  for(const b of S.tg){
    if(b.k!=='boss'||b.lit||b.hp>b.mhp*(S.rush?.level>=2 ? .6 : .5)||b.seg)continue;
    if(!b.rage){b.rage=true;b.pulse=2.4;windNote(S.wind,'王發怒了 · 金圈時完美命中破防')}
    if(b.flashTime>0)b.flashTime-=dt;
    if(b.returnTime>0&&(b.returnTime-=dt)<=0)delete b.jumpFrom;
    if(b.stun>0){b.stun-=dt;b.sh=false;continue}
    furyStart(b);
    b.pulse-=dt;
    if(b.pulse<=0){
      b.pulse=5;
      if(b.furyX!=null)furyHit(b);
      else if(['king','thunder','dragon'].includes(b.bt)&&S.cl.length<4)S.cl.push({x:b.x,y:260,s:b.x>200?-100:100});
      else if(b.bt==='mother')b.hp=Math.min(b.mhp*.5,b.hp+Math.min(3,S.tg.filter(o=>o.minion&&!o.lit).length));
      else if(b.bt==='ice')S.L.slice(0,3).forEach(l=>l.vy=180);
      else if(b.bt==='rabbit')b.tk=null;
      else if(b.bt==='lion')b.roar=.7;
      else for(const l of S.L)l.vx+=l.x<200?-165:165;
      burst(b.x,b.y,'#ff7954',18)
    }
  }
}
function phaseDraw(){
  furyEffects();
  if(S.fast&&S.fast.world){worldDraw();if(S.fast.world.co)coDraw()}
  for(const b of S.tg)if(b.rage&&!b.lit&&(b.pulse<=1.8||b.stun>0)){
    if(b.furyX!=null&&mode==='play')furyDraw(b);
    g.save();g.strokeStyle=b.stun>0?'#87ffdd':'#ffdf68';g.lineWidth=4;g.beginPath();g.arc(b.x,b.y,b.r+7,0,Math.PI*2*(b.stun>0?b.stun/3:b.pulse/1.8));g.stroke();
    g.font='bold 14px sans-serif';g.fillStyle=g.strokeStyle;g.textAlign='center';g.fillText(b.stun>0?(S.fast&&S.fast.world?(S.fast.world.co?'破防':'破防 +5'):'破防 ×2'):'完美反擊',b.x,b.y+b.r+26);g.restore()
  }
  if(S.fused&&down){g.save();g.lineWidth=6;for(let i=0;i<2;i++){g.strokeStyle=i?'#60dfff':'#ff895f';g.beginPath();g.arc(V.x,V.y,V.R+34,T*4+i*Math.PI,T*4+(i+1)*Math.PI-.12);g.stroke()}g.restore()}
}

function updVortex(dt){
  if(S.vac>0){S.vac-=dt;V.s=1;V.heat=0;V.cool=0;V.dir=1;humSet(1);if(S.vac<=0){vx0={x:0,y:-1};fling(true)}return}
  const now=performance.now();pts=pts.filter(p=>now-p.t<550);V.cool=Math.max(0,V.cool-dt);
  if(down&&cutS&&strokeN===0&&pts.length>5&&T-cutHint>5){ // 在上面一直畫圈：告訴他要到下面
    const cx=pts.reduce((s,p)=>s+p.x,0)/pts.length,cy=pts.reduce((s,p)=>s+p.y,0)/pts.length;let a=0;for(let i=1;i<pts.length;i++){const d=Math.atan2(pts[i].y-cy,pts[i].x-cx)-Math.atan2(pts[i-1].y-cy,pts[i-1].x-cx);a+=Math.atan2(Math.sin(d),Math.cos(d))}
    if(Math.abs(a)>3.6&&straight(550)<.55&&!cutOnly()){cutHint=T;texts.push({x:W/2,y:cutY()+34,s:'到線下面畫圈，才會起風',l:2,c:'#ffe9b8',big:1})}}
  if(!down||cutS||pts.length<5||V.cool>0){V.s=Math.max(0,V.s-dt*3);V.heat=Math.max(0,V.heat-dt*1.5);humSet(V.s);return}
  let cx=0,cy=0;for(const p of pts){cx+=p.x;cy+=p.y}cx/=pts.length;cy/=pts.length;
  let ang=0,R=0;for(let i=1;i<pts.length;i++){const a1=Math.atan2(pts[i-1].y-cy,pts[i-1].x-cx),a2=Math.atan2(pts[i].y-cy,pts[i].x-cx);let d=a2-a1;if(d>Math.PI)d-=2*Math.PI;if(d<-Math.PI)d+=2*Math.PI;ang+=d}
  for(const p of pts)R+=Math.hypot(p.x-cx,p.y-cy);R/=pts.length;
  const span=(pts[pts.length-1].t-pts[0].t)/1000||.01,w=ang/span;
  const tgt=S.fused ? .78 : R>18&&straight(550)<.9?Math.max(0,Math.min(1,(Math.abs(w)*SENS()-3.5)/10)):0;
  V.s+=(tgt-V.s)*Math.min(1,dt*6);V.x+=(cx-V.x)*Math.min(1,dt*10);V.y+=(cy-V.y)*Math.min(1,dt*10);
  V.R+=(Math.max(40,Math.min(120,R))-V.R)*Math.min(1,dt*6);
  if(Math.abs(w)>3){const nd=w>=0?1:-1;if(nd!==V.dir&&V.s>.12&&Y('cycle')&&V.heat>.2){V.heat=0;texts.push({x:V.x,y:V.y-V.R-10,s:'冰火循環！熱度歸零',l:.9,c:'#d9c2ff'})}V.dir=nd}V.w=w;
  const a=pts[pts.length-1],b=pts.find(p=>a.t-p.t<70)||pts[0],dx=a.x-b.x,dy=a.y-b.y,m=Math.hypot(dx,dy);if(m>2)vx0={x:dx/m,y:dy/m};
  if(V.s>.12&&(S.storm>0||(S.eye>0&&L()>=5)))V.heat=0;else if(V.s>.12){V.heat+=dt*HR(V.s);if(V.heat>=1)overload()}else V.heat=Math.max(0,V.heat-dt);
  humSet(V.s);
}
/* 熱度每秒升多少（s＝轉速 0～1）；越後面的關卡越快 */
const HR=s=>(S.fast?.phase===2&&S.fast.event===0 ? .5 : 1)*(.22+s*.2)*(1+Math.max(0,S.wave-1)*.05)*(1+.2*(S.tier||0))*Math.pow(.7,U('cool'))*(Y('super')?.8:1)*(U('greed')?1.4:1);
/* 完美放手的熱度區間：後期熱度升得快，綠色區自動變寬，至少停留 0.3 秒，讓人按得到 */
const PZ=()=>S&&S.tut&&!S.prac?[.36,.62]:[.38,.38+Math.max(.16,Math.min(.42,S?HR(1)*.3:0))],inPZ=()=>{const z=PZ();return V.heat>=z[0]&&V.heat<=z[1]};
/* 「不錯」：綠色區前後約 0.12 秒，多穿 1 盞、不中斷完美連續，但沒有加秒數和破甲 */
const nearPZ=()=>{if(!S||S.tut||inPZ())return false;const z=PZ(),m=Math.max(.05,HR(1)*.12);return V.heat>=z[0]-m&&V.heat<=z[1]+m};
const capR=()=>V.R+40+advCap()+(S&&S.wind&&S.wind.lv?10:0)+CU('range')*1.5+(S&&!S.tut&&!S.story&&V.s>.12&&inPZ()?35:0)/* 變綠時吸得更遠；故事的時間是照原本手感訂的，不套用 */-(S&&S.up.glass?25:0)+U('big')*25+Y('super')*30+(S&&S.storm>0?60:0)+(S&&Y('galaxy')?30:0);
function caught(l){return V.s>.12&&!(l.frostTime>0)&&!l.held&&Math.hypot(l.x-V.x,l.y-V.y)<capR()}
// 風力與天燈只活在當局，使用遊戲時間，不推進關卡、選卡或天燈的亂數。
const WIND_NAMES=['小旋風','輕颱','中颱','強颱','超級颱風'];
const WIND_COLORS=['#c2f6ff','#64eaff','#b6a2ff','#ffd068','#ff9bc9'];
const CHARMS=[['爆','#ff9a70','炸開附近兩盞'],['雷','#81eaff','跳電三盞'],['冠','#ffe07b','命中加 300 分']];
function windStart(){
  return {power:0,lv:0,peak:0,natural:0/* 靠操作累積到的最高階，極速最後十秒送的不算 */,rush:0,wait:4,index:0,combo:0,best:0,used:0,msg:'',ttl:0};
}
function windNote(w,msg){
  w.msg=msg;w.ttl=2.1;
}
function windEarn(n){
  const w=S.wind;if(!w||w.rush>0)return;
  w.power=Math.min(100,Math.max(0,w.power+n));
  const lv=Math.floor(w.power/25);
  if(lv>w.lv){
    w.peak=Math.max(lv,w.peak);w.natural=Math.max(lv,w.natural);
    if(lv===4){w.rush=7;S.cheer=T+1;if(!reduced())parts.push({ring:1,x:V.x,y:V.y,vx:0,vy:0,l:.85,c:'#ffe09f',r0:25});tone(1320,.42,'sine',.09)}
    windNote(w,WIND_NAMES[lv]+' · '+['','吸力範圍提升','多穿一盞','完美附帶衝擊波','七秒風暴'][lv]);
    tone(440+lv*110,.24,'triangle',.09);buzz(28);
  }
  w.lv=lv;
}
function windTick(dt){
  const w=S.wind;w.ttl-=dt;
  if(w.rush>0&&(w.rush-=dt)<=0){w.lv=1;w.power=25;w.rush=0}
  for(const l of S.L)if(l.charm&&!l.held&&(l.ttl-=dt)<=0)l.charm=0;
  w.wait-=dt;
  if(w.wait>0||S.drop>0||S.L.filter(l=>l.charm).length>=2)return;
  const pool=S.L.filter(l=>!l.charm&&l.y<H-88&&l.y>130);
  if(!pool.length)return;
  const l=pool[w.index%pool.length];l.charm=w.index<3?w.index+1:[1,1,1,2,2,3][Math.floor(mk(SEED+w.index*73)()*6)];l.ttl=5;
  const [name,,hint]=CHARMS[l.charm-1];
  if(w.index<3)windNote(w,name+'燈 · '+hint);
  w.index++;w.wait=S.fast?.phase===1?2.6:S.fast?6:11;
}
function windThrow(grp,C,tz,nr,auto){
  const w=S.wind;
  const l=C.find(l=>l.charm);
  grp.charm=l?l.charm:0;grp.precise=tz;grp.manual=!auto;
  if(auto)return;
  grp.fusion=S.fused;S.fused=false;S.turn=null;grp.cold=V.dir<0;
  if(grp.fusion)S.fusions=(S.fusions||0)+1;
  if(tz)w.combo++;else if(!nr)w.combo=0;
  w.best=Math.max(w.best,w.combo);
  if(tz&&w.combo%3===0){
    grp.arc=w.combo%6===0?4:2;
    windNote(w,'連續完美 ×'+w.combo+' · '+(grp.arc===4?'強雷':'閃電'));
  }
  grp.wave=w.lv===4||(w.lv>=3&&tz);
  grp.extra=w.lv>=2?1:0;
}
// 將效果綁定整甩，分身、穿透與碎片共用一次命中獎勵。
function windHit(t,q){
  const w=S.wind;
  if(q.manual)windEarn(q.precise?9:3);
  const k=q.charm;
  if(k)w.used++;
  if(k===3){
    S.score+=300;texts.push({x:t.x,y:t.y-38,s:'皇冠 +300',l:1,c:'#ffe07b'});
  }
  if(q.cold&&pathOn('freeze'))S.frost=Math.max(S.frost,1);
  if(pathOn('pull'))S.pull=1.6;
  const arc=Math.max(q.arc||0,k===2?3:0,pathOn('spark')&&q.precise?2:0),wave=q.fusion?(pathOn('mix')?4:3):k===1?2:q.wave?1:0;
  if(!arc&&!wave)return;
  if(wave)parts.push({ring:1,x:t.x,y:t.y,vx:0,vy:0,l:.42,c:'#ffb175',r0:8});
  const d=o=>Math.hypot(o.x-t.x,o.y-t.y);
  let a=t,count=0;
  const targets=S.tg.filter(o=>o!==t&&!o.lit&&!o.lk&&!o.rope&&!o.bub&&!hid(o)&&['n','elite'].includes(o.k)).sort((a,b)=>d(a)-d(b));
  for(const o of targets){
    if(count>=Math.max(wave,arc)||(!arc&&d(o)>100))break;
    if(arc)S.bolts.push({x1:a.x,y1:a.y,x2:o.x,y2:o.y,l:.5});
    dmgT(o,1,1,'bolt',0,q);a=o;count++;
  }
}
function windBadge(l){
  const [name,c]=CHARMS[l.charm-1];
  g.save();g.translate(l.x,l.y);g.strokeStyle=c;g.lineWidth=3;
  g.beginPath();g.arc(0,0,23,-Math.PI/2,Math.PI*(.4*l.ttl-.5));g.stroke();
  g.translate(l.x>W-34?-15:15,-16);const ci=IMG('charm_'+['blast','bolt','crown'][l.charm-1]);if(ci){g.drawImage(ci,-14,-14,28,28);g.restore();return}
  g.fillStyle='#1a1236';g.beginPath();g.arc(0,0,11,0,7);g.fill();g.lineWidth=1.6;g.stroke();
  g.fillStyle=c;
  if(l.charm===1){g.beginPath();g.arc(-1,1,6,0,7);g.fill();g.beginPath();g.moveTo(1,-4);g.lineTo(4,-8);g.lineTo(7,-6);g.stroke()}
  else{const points=l.charm===2?[-1,-9,-7,2,-1,2,-3,9,7,-2,1,-2,4,-9]:[-8,-5,-4,0,0,-7,4,0,8,-5,6,5,-6,5];g.beginPath();for(let i=0;i<points.length;i+=2)g.lineTo(points[i],points[i+1]);g.closePath();g.fill()}
  g.restore();
}
const reduceQuery=matchMedia('(prefers-reduced-motion: reduce)'),reduced=()=>SET.lite||reduceQuery.matches;
function bravo(q){
  if(!q||!S.wind)return;
  const n=q.lights=(q.lights||0)+1;
  S.recordLit=Math.max(S.recordLit||0,n);
  const j=BRAVO.findIndex(b=>b[0]===n);if(j<0)return;
  const c=['#ffe083','#87ffe4','#ffa0ca','#c6aeff','#ffce60'][j];
  if(!q.badge||!texts.includes(q.badge)){q.badge={x:W/2,y:Math.min(360,BAND-135),big:1};texts.push(q.badge)}
  Object.assign(q.badge,{s:BRAVO[j][1]+' × '+n,c,l:.86});
  tone(550+j*110,.19,'triangle',.08);buzz(12+6*j);
  if(!reduced()){
    for(let i=0;i<=j;i++)burst(W*(i+1)/(j+2),155+65*(i%2),i%2?'#82f4ff':c,14);
    if(j>=2)parts.push({ring:1,x:200,y:220,vx:0,vy:0,l:.6,c,r0:24});
    if(j>=3&&!S.fast)slow=Math.max(slow,.23);
    if(j===4)S.cheer=T+1;
  }
}
function tempest(){
  if(reduced()||!S.wind)return;
  const v=S.wind.lv;
  if(v===4){
    g.save();g.fillStyle='rgba(21,5,59,.22)';g.fillRect(0,0,W,H);
    for(const x of [18,W-18]){g.strokeStyle='rgba(159,232,255,.68)';g.lineWidth=2;g.beginPath();g.moveTo(x,58);for(let i=1;i<13;i++)g.lineTo(x+Math.sin(i*14+T*6)*14,58+i*22);g.stroke()}
    g.restore()
  }
}
function windTrails(){
  const lv=S.wind?.lv;if(!lv||reduced())return;
  g.save();g.translate(V.x,V.y);g.rotate(T*V.dir*2);
  for(let i=0;i<lv*3;i++){
    g.rotate(2*Math.PI/(lv*3));const r=V.R+28+5*Math.sin(T*5+i);
    g.fillStyle=lv===4?'hsl('+i*30+',96%,77%)':WIND_COLORS[lv];
    g.beginPath();g.moveTo(r,-7);g.lineTo(r+lv,1);g.lineTo(r,6);g.lineTo(r-lv,1);g.fill()
  }g.restore()
}
function windFace(){
  const w=S.wind;if(w.rush>0&&!reduced()){const k=7-w.rush,im=k<1.8&&IMG('wind_awake');if(im){const u=Math.min(1,k/.25),z=104*(.6+.4*u+.15*Math.sin(Math.min(1,k/.4)*Math.PI));g.save();g.globalAlpha=Math.min(u,(1.8-k)/.35);g.drawImage(im,62-z/2,BAND-150-z/2,z,z);g.restore();return}}
  if(!(S.cheer>T)||reduced())return;
  const img=windFace.img||(windFace.img=Object.assign(new Image(),{src:ART.me_shock}));
  if(img.naturalWidth)g.drawImage(img,8,222,68,68)
}
function windPanel(){
  const w=S.wind,c=WIND_COLORS[w.lv];
  g.save();g.textAlign='center';g.font='bold 13px sans-serif';g.fillStyle='#180f35e8';
  g.beginPath();(g.roundRect||g.rect).call(g,8,H-69,99,40,13);g.fill();g.fillStyle=c;
  g.fillText(WIND_NAMES[w.lv]+(w.rush?' '+Math.ceil(w.rush)+'s':' '+w.power),57,H-50);
  g.save();g.font='bold 11px sans-serif';g.lineWidth=3;g.strokeStyle='#180f35';g.strokeText('整局風力',57,H-74);g.fillStyle='#e9ddff';g.fillText('整局風力',57,H-74);g.restore();
  g.fillStyle='#473b61';g.fillRect(19,H-43,77,5);g.fillStyle=c;g.fillRect(19,H-43,77*(w.rush?w.rush/7:w.power/100),5);
  g.fillStyle='#180f35e8';g.beginPath();(g.roundRect||g.rect).call(g,W-105,H-69,97,40,13);g.fill();
  g.fillStyle='#87ffce';g.fillText('完美 ×'+w.combo,W-56,H-52);
  g.fillStyle='#fff0bc';g.font='bold 11px sans-serif';g.fillText('再 '+(3-w.combo%3)+' 次放電',W-56,H-37);
  if(w.ttl>0){g.globalAlpha=Math.min(1,w.ttl*3);g.fillStyle='#130e32ed';g.beginPath();(g.roundRect||g.rect).call(g,98,H-121,204,28,14);g.fill();g.fillStyle='#fff2ad';g.font='bold 14px sans-serif';g.fillText(w.msg,W/2,H-102)}
  g.restore();
}
/* 還沒打中過任何燈籠的新玩家：吸住天燈時，用短弧標出「手指往上」的那一段。
   連續兩甩落空，放開手指時改播慢動作示範。只是疊在畫面上，不會停住遊戲 */
let HREL=store.get('vortex_hint_rel',0)||(rec.wave||total?1:0);
function coachThrow(q){
  if(!q.man)return;
  if(q.hits){S.missRow=0;if(!HREL){HREL=1;store.set('vortex_hint_rel',1)}}
  else if(!q.locked)S.missRow=(S.missRow||0)+1
}
const coachOn=()=>S&&!S.prac&&(S.tut?S.tut.i>=1&&S.tut.i<=4:!HREL);
function coachArc(){
  if(!coachOn()||(S.tut&&S.tut.i!==1))return;
  const d=V.dir,m=d>0?Math.PI:0,r=V.R+44,e=m+d*.55;
  g.save();g.lineCap='round';g.strokeStyle=g.fillStyle='#ffe08a';g.lineWidth=6;
  g.beginPath();g.arc(V.x,V.y,r,m-d*.55,e,d<0);g.stroke();
  g.save();g.translate(V.x+r*Math.cos(e),V.y+r*Math.sin(e));g.rotate(e+d*Math.PI/2);g.beginPath();g.moveTo(15,0);g.lineTo(-5,-10);g.lineTo(-5,10);g.fill();g.restore();
  g.textAlign='center';g.font='900 17px "Noto Sans TC",sans-serif';g.lineWidth=5;g.strokeStyle='#241533';
  const x=Math.max(82,Math.min(W-82,V.x)),y=Math.min(H-92,V.y+V.R+72);g.strokeText('手指往上時放開',x,y);g.fillText('手指往上時放開',x,y);g.restore()
}
function coachDemo(){
  if(down||!coachOn()||(S.missRow||0)<2||mode!=='play')return;
  const d=S.tut&&S.tut.i===2?-1:1,k=reduced()?.8:(performance.now()/3600)%1,a0=d>0?0:Math.PI,q=Math.min(1,k/.72),an=a0+d*q*Math.PI*3,go=Math.max(0,(k-.72)/.28),R=62,x=W/2+R*Math.cos(an),y=BAND+R*Math.sin(an)-go*70;
  g.save();g.lineCap='round';g.strokeStyle='rgba(255,255,255,.35)';g.lineWidth=5;g.setLineDash([4,10]);g.beginPath();g.arc(W/2,BAND,R,0,7);g.stroke();g.setLineDash([]);
  g.strokeStyle='rgba(255,224,138,.9)';g.lineWidth=7;g.beginPath();g.arc(W/2,BAND,R,an-d*Math.min(1.1,q*9),an,d<0);g.stroke();
  g.globalAlpha=1-go*.7;g.fillStyle='#fff';g.strokeStyle='#241533';g.lineWidth=4;g.beginPath();g.arc(x,y,go?12:15,0,7);g.fill();g.stroke();g.globalAlpha=1;
  g.textAlign='center';g.font='900 18px "Noto Sans TC",sans-serif';g.lineWidth=5;const s=go?'往上放開！':'慢慢畫圈…';g.fillStyle=go?'#8affbc':'#ffe08a';g.strokeText(s,W/2,BAND+6);g.fillText(s,W/2,BAND+6);g.restore()
}
function aimGuide(){
  const ok=vx0.y<-.35,green=inPZ(),c=green?'#8affbc':ok?'#ffebaa':'#ffb39a';
  g.save();g.translate(V.x,V.y);g.rotate(Math.atan2(vx0.y,vx0.x));
  const r=V.R+32,len=r+(ok?59:14);
  g.strokeStyle=c;g.fillStyle=c;g.lineWidth=3;g.setLineDash([5,7]);g.beginPath();g.moveTo(r,0);g.lineTo(len,0);g.stroke();
  g.beginPath();g.moveTo(len+10,0);g.lineTo(len-4,-7);g.lineTo(len-4,7);g.fill();g.restore();
  if(S.tut&&[1,4].includes(S.tut.i)){
    const msg=!ok?'往上甩 ↑':S.tut.i===4&&!green?(V.heat<PZ()[0]?'等變綠':'過了，重轉一次'):'放手！';
    g.save();g.textAlign='center';g.font='900 17px sans-serif';g.lineWidth=5;g.strokeStyle='#241533';g.fillStyle=c;
    const x=Math.max(64,Math.min(W-64,V.x)),y=V.y-V.R-29;g.strokeText(msg,x,y);g.fillText(msg,x,y);g.restore();
  }
}
function windResult(){
  const w=S.wind;if(!w)return;
  const got1=TITLES.filter(t=>t.ok(S)),top=got1[0],have=store.get('vortex_titles',[]),fresh=S.cp?[]:got1.filter(t=>!have.includes(t.n));S.title=top.n;
  if(fresh.length)store.set('vortex_titles',have.concat(fresh.map(t=>t.n)));
  const n=S.recordLit||0,b=BRAVO.filter(q=>q[0]<=n).pop();
  $('windResult').innerHTML='<img alt="小風" src="'+(top.p?'art/'+top.p+'.webp':ART['me_'+top.f])+'"><div><b>'+top.n+'</b><br>'+top.t+(fresh.length?'<br><span style="color:#8affbc">新收藏 '+fresh.length+' 個稱號</span>':'')+'<br><small>'+(b?'最高評價：'+b[1]+'，':'最佳一甩：')+'一甩點亮 '+n+' 盞<br>最高連續完美 '+w.best+' 次　特殊燈命中 '+w.used+' 次</small></div>';
}

