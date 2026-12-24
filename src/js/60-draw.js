/* ---------- render ---------- */
const IMC={},IMT={};function IMG(n){let i=IMC[n];if(!i){i=IMC[n]=new Image();i.decoding='async';i.onerror=()=>{IMT[n]=(IMT[n]||0)+1;if(IMT[n]<4)setTimeout(()=>{i.src='art/'+n+'.webp?r='+IMT[n]},1200*IMT[n])};i.src='art/'+n+'.webp'}return i.complete&&i.naturalWidth?i:null}
/* 王的圖要提早下載：先抓下一隻，開場後再慢慢把全部抓好，才不會換表情時露出舊圖 */
const bossImgs=id=>(id==='twins'?['twinsL','twinsR']:[id]).flatMap(b=>['_n','_a','_d'].map(x=>'boss_'+b+x)).concat(id==='dragon'?['dragon_body','dragon_tail']:[]);
const preBoss=id=>bossImgs(id).forEach(IMG);
/* 世界王有自己的圖（目前只有燈籠王），別的王沿用一般的圖。s 是 n 平常／a 生氣／d 被打敗；_p 是縮圖用的頭像 */
const WART={king:'world_king'},WSF={n:'',a:'_rage',d:'_break'},wPic=(id,s,p)=>WART[id]?WART[id]+WSF[s]+(p?'_p':''):'boss_'+(BKN[id]?id:'king')+'_'+s;
{const q=BORD.flatMap(bossImgs),go=()=>{const n=q.shift();if(!n)return;IMG(n);const i=IMC[n],nx=()=>setTimeout(go,120);if(i.complete)nx();else{i.addEventListener('load',nx,{once:true});i.addEventListener('error',nx,{once:true})}};setTimeout(go,2500)}
['bg_pingxi','bg_temple','bg_moon','bg_parade','bg_snow','bg_oldstreet','bg_market','bg_sakura','bg_storm','bg_festival','sky_r','sky_g','sky_b','lan_r0','lan_r1','lan_g0','lan_g1','obj_ice','obj_elite','obj_bad','obj_boom','obj_cloud'].forEach(IMG);
function bg(){
  const SC=S&&S.story?SCN[STORY[S.story.ch].sc]:null,TQ=SC||THM,ab=S&&S.fast&&S.fast.adv;
  {const bk=SC?IMG('bg_'+STORY[S.story.ch].sc):ab?IMG('bg_'+S.fast.adv.bg)||IMG('bg_pingxi'):(!S&&HOME_BG&&IMG(HOME_BG))||IMG('bg_pingxi');if(bk){const k=Math.max(W/bk.naturalWidth,H/bk.naturalHeight),w=bk.naturalWidth*k,h=bk.naturalHeight*k;g.drawImage(bk,(W-w)/2,H-h,w,h);
    const sh=g.createLinearGradient(0,0,0,H);const dk=SC&&STORY[S.story.ch].sc==='temple'?1.6:1;sh.addColorStop(0,`rgba(10,5,30,${.1*dk})`);sh.addColorStop(.55,`rgba(10,5,30,${.3*dk})`);sh.addColorStop(1,`rgba(10,5,30,${.45*dk})`);g.fillStyle=sh;g.fillRect(0,0,W,H);if(ab&&S.fast.adv.fx==='dark'&&!IMG('bg_forest'))advWood();
    if(!SC&&THM.deco==='yuan'){for(let i=0;i<10;i++){const x=(i*71+T*6)%(W+40)-20,y=360+Math.sin(T*.6+i)*30+(i%3)*60;g.globalAlpha=.18;g.fillStyle=i%2?'#ffd1dc':'#fff';g.beginPath();g.arc(x,y,6+(i%3)*3,0,7);g.fill()}g.globalAlpha=1}
    return}}
  const gr=g.createLinearGradient(0,0,0,H);gr.addColorStop(0,TQ.sky[0]);gr.addColorStop(.5,TQ.sky[1]);gr.addColorStop(1,TQ.sky[2]);g.fillStyle=gr;g.fillRect(0,0,W,H);
  g.fillStyle='#fff';for(let i=0;i<40;i++){g.globalAlpha=.25+.5*Math.abs(Math.sin(T*.8+i));g.fillRect((i*97)%W,(i*53)%300,1.6,1.6)}g.globalAlpha=1;
  if(SC){SC.draw();return}
  if(THM.deco==='moon'){g.fillStyle='rgba(255,236,190,.85)';g.beginPath();g.arc(320,330,46,0,7);g.fill();g.fillStyle='rgba(255,236,190,.15)';g.beginPath();g.arc(320,330,80,0,7);g.fill()}
  if(THM.deco==='yuan'){for(let i=0;i<10;i++){const x=(i*71+T*6)%(W+40)-20,y=360+Math.sin(T*.6+i)*30+(i%3)*60;g.globalAlpha=.18;g.fillStyle=i%2?'#ffd1dc':'#fff';g.beginPath();g.arc(x,y,6+(i%3)*3,0,7);g.fill()}g.globalAlpha=1}
  if(THM.deco==='fire'&&Math.random()<.025){const x=40+Math.random()*320,y=320+Math.random()*120,c=['#ff6a6a','#ffe066','#8fe3ff','#c79bff'][(Math.random()*4)|0];for(let i=0;i<24;i++){const a=i/24*7;parts.push({x,y,vx:Math.cos(a)*110,vy:Math.sin(a)*110,l:.8,c,r:1.5,bg:1})}}
  g.fillStyle='rgba(50,20,60,.6)';g.beginPath();g.moveTo(0,H);for(let x=0;x<=W;x+=20)g.lineTo(x,590-Math.sin(x/70)*22-Math.sin(x/23)*6);g.lineTo(W,H);g.fill();
  if(THM.deco==='hill'){g.strokeStyle='rgba(255,200,150,.3)';g.lineWidth=2;g.beginPath();g.moveTo(0,622);g.lineTo(W,622);g.moveTo(0,630);g.lineTo(W,630);g.stroke()}
}
function drawTarget(t){
  g.save();g.translate(t.x,t.y);
  if(t.k==='boss'){if(!t.lit)drawBoss(t);g.restore();return}
  if(t.k==='badgone'){g.restore();return}
  if(hid(t))g.globalAlpha=.13;else if(EV('dark')&&!t.lit)g.globalAlpha=.16;else if(S.fast&&S.fast.adv)g.globalAlpha=advDim(t);
  if(t.k==='elite'&&!IMG(t.lit?'lan_g1':'obj_elite')){const rr=20;if(!SET.lite&&!t.lit){const gl=g.createRadialGradient(0,0,4,0,0,44);gl.addColorStop(0,'rgba(200,120,255,.5)');gl.addColorStop(1,'rgba(160,80,255,0)');g.fillStyle=gl;g.beginPath();g.arc(0,0,44,0,7);g.fill()}
    g.strokeStyle='rgba(30,10,30,.6)';g.lineWidth=1;g.beginPath();g.moveTo(0,-20);g.lineTo(0,t.fi!=null&&S&&S.fm?-20:-t.y);g.stroke();g.scale(1+t.glow*.15,1+t.glow*.15);
    g.fillStyle=t.lit?'#ffe9a8':'#2a1420';g.fillRect(-12,-20,24,5);g.fillRect(-12,15,24,5);
    const bd=g.createRadialGradient(-5,-5,2,0,0,rr);bd.addColorStop(0,t.lit?'#fff6d0':'#f1dcff');bd.addColorStop(.55,t.lit?'#ffd84a':'#9a5ad8');bd.addColorStop(1,t.lit?'#c98a00':'#3a1660');g.fillStyle=bd;g.beginPath();g.ellipse(0,0,rr,rr*.8,0,0,7);g.fill();
    g.strokeStyle='rgba(0,0,0,.3)';g.lineWidth=1;for(const k of[-9,0,9]){g.beginPath();g.ellipse(0,0,Math.abs(k)?12:1,rr*.8,0,0,7);g.stroke()}
    if(!t.lit){g.fillStyle='#ffd45a';g.beginPath();g.moveTo(-9,-20);g.lineTo(-9,-29);g.lineTo(-4.5,-24);g.lineTo(0,-31);g.lineTo(4.5,-24);g.lineTo(9,-29);g.lineTo(9,-20);g.closePath();g.fill();
      g.fillStyle='#fff';g.font='900 12px "Noto Sans TC",sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(String(t.hp),0,1);g.textBaseline='alphabetic';
      g.strokeStyle='#ffd0ff';g.lineWidth=2;for(let i=0;i<t.hp;i++){g.beginPath();g.arc(0,0,rr+4+i*4,-Math.PI*.85,-Math.PI*.15);g.stroke()}}
    g.strokeStyle=t.lit?'#ffd45a':'#3a1c28';g.lineWidth=2;g.beginPath();g.moveTo(0,20);g.lineTo(0,28);g.stroke();g.restore();return}
  g.strokeStyle='rgba(30,10,30,.6)';g.lineWidth=1;g.beginPath();g.moveTo(0,-(t.r||14));g.lineTo(0,t.fi!=null&&S&&S.fm?-20:-t.y);g.stroke();
  if(!SET.lite&&(t.lit||t.glow>0)){const gr=(t.r||16)*2+t.glow*20,gl=g.createRadialGradient(0,0,2,0,0,gr);gl.addColorStop(0,t.k==='ice'?'rgba(150,210,255,.55)':'rgba(255,160,60,.55)');gl.addColorStop(1,'rgba(255,120,40,0)');g.fillStyle=gl;g.beginPath();g.arc(0,0,gr,0,7);g.fill()}
  {const on=t.k==='n'&&t.lit,nm=t.k==='boom'?(t.lit?null:'obj_boom'):t.k==='bad'?'obj_bad':t.k==='elite'?(t.lit?'lan_g1':'obj_elite'):t.k==='ice'?(t.lit?null:'obj_ice'):t.k==='n'?'lan_'+t.c+(on?'1':'0'):null,im=nm&&IMG(nm);
    if(im){const z=t.k==='elite'?48:t.k==='boom'?36:t.k==='bad'?40:40;
      if(!SET.lite&&t.k==='elite'&&!t.lit){const gr=26+t.glow*20,gl=g.createRadialGradient(0,0,2,0,0,gr);gl.addColorStop(0,t.k==='elite'&&!t.lit?'rgba(200,120,255,.5)':'rgba(255,170,60,.55)');gl.addColorStop(1,'rgba(255,120,40,0)');g.fillStyle=gl;g.beginPath();g.arc(0,0,gr,0,7);g.fill()}
      g.strokeStyle='rgba(30,10,30,.6)';g.lineWidth=1;g.beginPath();g.moveTo(0,-z*.45);g.lineTo(0,t.fi!=null&&S&&S.fm?-20:-t.y);g.stroke();
      const sc0=1+t.glow*.15;g.scale(sc0,sc0);if(t.k==='elite')g.translate(0,Math.sin(T*4+t.bx)*1.5);g.drawImage(im,-z/2,-z/2,z,z);
      if(t.k==='elite'&&!t.lit){g.fillStyle='#fff';g.strokeStyle='#3a1660';g.lineWidth=3;g.font='900 14px "Noto Sans TC",sans-serif';g.textAlign='center';g.textBaseline='middle';g.strokeText(String(t.hp),0,3);g.fillText(String(t.hp),0,3);g.textBaseline='alphabetic'}
      if(!t.lit&&t.mhp>1&&t.k==='n'){g.strokeStyle='#ffd0a0';g.lineWidth=2;for(let i=0;i<t.hp;i++){g.beginPath();g.ellipse(0,1,15+i*3.5,15+i*3.5,0,0,7);g.stroke()}}
      if(SET.cb&&t.k==='n'&&t.c==='g'){g.fillStyle='#fff';g.strokeStyle='#3a2418';g.lineWidth=1.2;g.beginPath();g.moveTo(0,-5);g.lineTo(4,0);g.lineTo(0,5);g.lineTo(-4,0);g.closePath();g.fill();g.stroke()}
      g.restore();return}}
  if(t.k==='boom'){g.fillStyle=t.lit?'#3a1a1a':'#c8282e';g.fillRect(-7,-13,14,26);g.fillStyle=t.lit?'#555':'#ffd45a';g.fillRect(-7,-4,14,3);g.fillRect(-7,4,14,3);g.strokeStyle='#ffd45a';g.lineWidth=1.5;g.beginPath();g.moveTo(0,-13);g.quadraticCurveTo(5,-18,2,-22);g.stroke();
    if(!t.lit){g.fillStyle='#ffef9a';g.beginPath();g.arc(2,-22,2+Math.random()*1.5,0,7);g.fill()}g.restore();return}
  if(t.k==='bad'){if(!SET.lite){const gl=g.createRadialGradient(0,0,2,0,0,30);gl.addColorStop(0,'rgba(150,60,200,.45)');gl.addColorStop(1,'rgba(120,40,180,0)');g.fillStyle=gl;g.beginPath();g.arc(0,0,30,0,7);g.fill()}
    g.fillStyle='#120814';g.fillRect(-9,-15,18,4);g.fillRect(-9,11,18,4);g.fillStyle=t.glow>0?'#5a2a6a':'#1e0f24';g.beginPath();g.ellipse(0,0,15,12,0,0,7);g.fill();g.strokeStyle='#9a4ad0';g.lineWidth=1.5;g.stroke();
    g.strokeStyle='#ff5a8a';g.lineWidth=2.2;g.beginPath();g.moveTo(-5,-5);g.lineTo(5,5);g.moveTo(5,-5);g.lineTo(-5,5);g.stroke();g.strokeStyle='#3a1c48';g.lineWidth=2;g.beginPath();g.moveTo(0,15);g.lineTo(0,24);g.stroke();g.restore();return}
  const ice=t.k==='ice',gold=t.c==='g';
  const base=ice?(t.lit?'#bfe8ff':'#2d4a6a'):gold?(t.lit?'#ffd84a':'#6b5420'):(t.lit?'#e8332f':'#5a2433');
  g.fillStyle=t.lit?'#ffe9a8':'#2a1420';g.fillRect(-9,-15,18,4);g.fillRect(-9,11,18,4);
  const bd=g.createRadialGradient(-4,-4,2,0,0,16);bd.addColorStop(0,t.lit?'#fff2c0':base);bd.addColorStop(.5,base);bd.addColorStop(1,t.lit?(ice?'#4a90d0':gold?'#c98a00':'#9c1a1f'):'#1e1018');
  g.fillStyle=bd;g.beginPath();g.ellipse(0,0,15,12,0,0,7);g.fill();
  g.strokeStyle='rgba(0,0,0,.3)';g.lineWidth=1;for(const k of[-7,0,7]){g.beginPath();g.ellipse(0,0,Math.abs(k)?9:1,12,0,0,7);g.stroke()}
  if(ice&&!t.lit){g.strokeStyle='#cfe9ff';g.lineWidth=1.5;for(let i=0;i<3;i++){const a=i*Math.PI/3;g.beginPath();g.moveTo(Math.cos(a)*6,Math.sin(a)*6);g.lineTo(-Math.cos(a)*6,-Math.sin(a)*6);g.stroke()}}
  if(SET.cb&&gold&&!ice){g.fillStyle='#fff';g.strokeStyle='#3a2418';g.lineWidth=1.2;g.beginPath();g.moveTo(0,-6);g.lineTo(5,0);g.lineTo(0,6);g.lineTo(-5,0);g.closePath();g.fill();g.stroke()}
  if(!t.lit&&t.mhp>1){g.strokeStyle='#ffd0a0';g.lineWidth=2;for(let i=0;i<t.hp;i++){g.beginPath();g.ellipse(0,0,18+i*4,15+i*4,0,0,7);g.stroke()}}
  g.strokeStyle=t.lit?'#ffd45a':'#3a1c28';g.lineWidth=2;g.beginPath();g.moveTo(0,15);g.lineTo(0,24);g.stroke();
  g.restore();
}
