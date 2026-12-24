/* ---------- bosses: characters with faces, props and idle animation ---------- */
function bFace(r,t,o){
  const hpF=t.hp/t.mhp,angry=o.angry||hpF<.5,hurt=t.glow>.25,ph=t.bx*.37+(t.side||0),blink=((T*0.9+ph)%3.2)<.12;
  const lx=Math.max(-1,Math.min(1,(V.x-t.x)/150))*r*.05,ly=Math.max(-1,Math.min(1,(V.y-t.y)/300))*r*.05,ey=o.ey??-r*.1,ex=o.ex??r*.32,er=o.er??r*.17;
  for(const sx of[-1,1]){g.save();g.translate(sx*ex,ey);
    if(blink||hurt){g.strokeStyle=o.ink||'#2a1218';g.lineWidth=r*.06;g.lineCap='round';g.beginPath();hurt?(g.moveTo(-er*.7,-er*.5),g.lineTo(er*.7,er*.5),g.moveTo(er*.7,-er*.5),g.lineTo(-er*.7,er*.5)):(g.moveTo(-er,0),g.quadraticCurveTo(0,er*.6,er,0));g.stroke()}
    else{g.fillStyle='#fff';g.beginPath();g.ellipse(0,0,er,er*1.15,0,0,7);g.fill();g.fillStyle=o.pupil||'#2a1218';g.beginPath();g.arc(lx,ly+er*.15,er*.58,0,7);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(lx-er*.2,ly-er*.12,er*.2,0,7);g.fill();
      if(o.lash){g.strokeStyle=o.ink||'#2a1218';g.lineWidth=r*.03;for(const k of[-.6,0,.6]){g.beginPath();g.moveTo(sx*k*er,-er*1.1);g.lineTo(sx*k*er*1.3,-er*1.45);g.stroke()}}}
    if(angry&&!o.noBrow){g.strokeStyle=o.ink||'#2a1218';g.lineWidth=r*.07;g.lineCap='round';g.beginPath();g.moveTo(-sx*er*1.1,-er*1.55);g.lineTo(sx*er*1.0,-er*1.15);g.stroke()}
    g.restore()}
  if(o.blush!==false){g.fillStyle='rgba(255,120,140,.45)';for(const sx of[-1,1]){g.beginPath();g.ellipse(sx*r*.55,ey+r*.28,r*.13,r*.08,0,0,7);g.fill()}}
  const my=o.my??r*.28;g.strokeStyle=o.ink||'#2a1218';g.fillStyle='#5a1020';g.lineWidth=r*.055;g.lineCap='round';g.beginPath();
  if(hurt){g.ellipse(0,my,r*.09,r*.12,0,0,7);g.fill()}else if(angry){g.moveTo(-r*.16,my+r*.05);g.quadraticCurveTo(0,my-r*.07,r*.16,my+r*.05);g.stroke()}else{g.moveTo(-r*.15,my-r*.02);g.quadraticCurveTo(0,my+r*.12,r*.15,my-r*.02);g.stroke()}
}
function bLantern(r,c,o={}){
  const [c0,c1,c2]=c,bd=g.createRadialGradient(-r*.3,-r*.35,r*.05,0,0,r*1.05);bd.addColorStop(0,c0);bd.addColorStop(.5,c1);bd.addColorStop(1,c2);
  if(!SET.lite){const gl=g.createRadialGradient(0,0,r*.4,0,0,r*1.9);gl.addColorStop(0,o.glow||'rgba(255,170,80,.35)');gl.addColorStop(1,'rgba(255,150,60,0)');g.fillStyle=gl;g.beginPath();g.arc(0,0,r*1.9,0,7);g.fill()}
  const tr=o.trim||'#ffd45a';
  g.fillStyle='#2a1420';g.beginPath();if(g.roundRect)g.roundRect(-r*.55,-r*.98,r*1.1,r*.2,4);else g.rect(-r*.55,-r*.98,r*1.1,r*.2);g.fill();g.fillStyle=tr;g.fillRect(-r*.55,-r*.83,r*1.1,r*.05);
  g.fillStyle=bd;g.beginPath();g.ellipse(0,0,r,r*.82,0,0,7);g.fill();
  g.strokeStyle='rgba(60,10,20,.28)';g.lineWidth=Math.max(1,r*.03);for(const k of[.28,.58,.86]){g.beginPath();g.ellipse(0,0,r*k,r*.82,0,0,7);g.stroke()}
  g.strokeStyle='rgba(255,255,255,.28)';g.lineWidth=r*.06;g.beginPath();g.ellipse(-r*.38,-r*.28,r*.22,r*.34,-.5,Math.PI*1.1,Math.PI*1.75);g.stroke();
  g.fillStyle='#2a1420';g.beginPath();if(g.roundRect)g.roundRect(-r*.55,r*.76,r*1.1,r*.2,4);else g.rect(-r*.55,r*.76,r*1.1,r*.2);g.fill();g.fillStyle=tr;g.fillRect(-r*.55,r*.78,r*1.1,r*.05);
  const sw=Math.sin(T*2.6+r)*.18;g.save();g.translate(0,r*.96);g.rotate(sw);g.strokeStyle=tr;g.lineWidth=r*.05;g.beginPath();g.moveTo(0,0);g.lineTo(0,r*.25);g.stroke();
  g.fillStyle=o.tassel||'#d7343a';g.beginPath();g.moveTo(-r*.13,r*.25);g.lineTo(r*.13,r*.25);g.lineTo(r*.09,r*.62);g.lineTo(-r*.09,r*.62);g.closePath();g.fill();g.fillStyle=tr;g.fillRect(-r*.14,r*.22,r*.28,r*.07);g.restore();
}
function flash(t,path){if(t.glow>0){g.save();g.globalAlpha=Math.min(.7,t.glow*.8);g.fillStyle='#fff';path();g.fill();g.restore()}}
function drawBoss(t){
  const r=t.r,B=BOSS.find(b=>b.id===t.bt)||BOSS[0],id=B.id,hpF=Math.max(0,t.hp)/t.mhp;
  g.rotate(Math.sin(T*1.8+t.bx*.01+(t.side||0))*.05);g.scale(1+t.glow*.07,1-t.glow*.05);
  const lanternPath=()=>{g.beginPath();g.ellipse(0,0,r,r*.82,0,0,7)};
  const bn='boss_'+id+(id==='twins'?(t.side>0?'R':'L'):''),wo=S&&S.fast&&S.fast.world&&!S.fast.world.co&&WART[id]&&IMG(wPic(id,hpF<.5?'a':'n')),IM=wo||(id==='dragon'&&t.seg?IMG(t.seg===5?'dragon_tail':'dragon_body'):(IMG(bn+(hpF<.5?'_a':'_n'))||IMG(bn+(hpF<.5?'_n':'_a'))));
  const wait=!IM&&(IMT[id==='dragon'&&t.seg?(t.seg===5?'dragon_tail':'dragon_body'):bn+'_n']||0)<4; // 圖還在下載：先畫一團光，不要畫舊圖；真的抓不到才用程式畫的版本
  if(wait){const gl=g.createRadialGradient(0,0,2,0,0,r*1.4);gl.addColorStop(0,'rgba(255,225,150,.9)');gl.addColorStop(1,'rgba(255,150,60,0)');g.fillStyle=gl;g.beginPath();g.arc(0,0,r*1.4,0,7);g.fill()
  }else if(IM){const sz=r*(wo?4.35:id==='twins'?2.4:id==='dragon'?(t.seg?3.1:3):id==='mother'?2.6:2.9),oy=wo?10:0;/* 世界王皇冠高，往下移才不會被分數列切到 */
    if(!SET.lite){const gl=g.createRadialGradient(0,0,r*.3,0,0,r*1.8);gl.addColorStop(0,id==='ice'?'rgba(150,210,255,.4)':id==='thunder'?'rgba(190,140,255,.4)':'rgba(255,180,90,.4)');gl.addColorStop(1,'rgba(255,150,60,0)');g.fillStyle=gl;g.beginPath();g.arc(0,0,r*1.8,0,7);g.fill()}
    const closed=id==='horse'&&t.sh;if(closed)g.globalAlpha=.55;
    g.drawImage(IM,-sz/2,-sz/2+oy,sz,sz);g.globalAlpha=1;
    if(t.glow>0){g.save();g.globalCompositeOperation='lighter';g.globalAlpha=Math.min(.55,t.glow*.7);g.drawImage(IM,-sz/2,-sz/2+oy,sz,sz);g.restore()}
    if(id==='horse'&&!t.sh){g.strokeStyle=`rgba(255,230,120,${.5+.4*Math.sin(T*10)})`;g.lineWidth=3;g.beginPath();g.arc(0,0,r*1.25,0,7);g.stroke()}
    if((id==='thunder'||id==='mother')&&t.sh){g.strokeStyle='rgba(220,200,255,.9)';g.lineWidth=3;g.beginPath();for(let i=0;i<=6;i++){const a=i/6*Math.PI*2+T;i?g.lineTo(Math.cos(a)*r*1.45,Math.sin(a)*r*1.35):g.moveTo(Math.cos(a)*r*1.45,Math.sin(a)*r*1.35)}g.stroke();g.fillStyle='rgba(200,180,255,.18)';g.fill()}
    if(id==='lion'&&t.roar<1.2){g.strokeStyle='rgba(255,180,180,.7)';g.lineWidth=2;for(const k of[1.3,1.6]){g.beginPath();g.arc(0,0,r*k+(1.2-t.roar)*20,0,7);g.stroke()}}
  }else if(id==='king'){
    bLantern(r,B.c,{trim:'#ffd45a',tassel:'#ffd45a'});flash(t,lanternPath);
    g.save();g.translate(0,-r*1.0);g.fillStyle='#ffcf3a';g.strokeStyle='#9a6200';g.lineWidth=r*.04;g.beginPath();g.moveTo(-r*.5,0);g.lineTo(-r*.55,-r*.45);g.lineTo(-r*.25,-r*.2);g.lineTo(0,-r*.55);g.lineTo(r*.25,-r*.2);g.lineTo(r*.55,-r*.45);g.lineTo(r*.5,0);g.closePath();g.fill();g.stroke();
      [['#ff3b5c',-r*.3],['#4ad6ff',0],['#7dff7a',r*.3]].forEach(([c,x])=>{g.fillStyle=c;g.beginPath();g.arc(x,-r*.12,r*.07,0,7);g.fill()});g.restore();
    bFace(r,t,{});
    g.fillStyle='#3a1a10';for(const sx of[-1,1]){g.beginPath();g.moveTo(0,r*.17);g.quadraticCurveTo(sx*r*.25,r*.08,sx*r*.42,r*.2);g.quadraticCurveTo(sx*r*.5,r*.3,sx*r*.38,r*.32);g.quadraticCurveTo(sx*r*.3,r*.2,0,r*.24);g.fill()}
    g.fillStyle='#ffd45a';g.font=`900 ${r*.28}px "Noto Sans TC",sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText('王',0,r*.58);
  }else if(id==='rabbit'){
    if(!SET.lite){const gl=g.createRadialGradient(0,0,r*.3,0,0,r*2.1);gl.addColorStop(0,'rgba(255,250,220,.45)');gl.addColorStop(1,'rgba(255,250,220,0)');g.fillStyle=gl;g.beginPath();g.arc(0,0,r*2.1,0,7);g.fill()}
    const bd=g.createRadialGradient(-r*.3,-r*.3,r*.1,0,0,r*1.05);bd.addColorStop(0,'#ffffff');bd.addColorStop(.7,'#f6ecf4');bd.addColorStop(1,'#c9b3d4');
    for(const sx of[-1,1]){const wig=Math.sin(T*3+sx)*.12;g.save();g.translate(sx*r*.38,-r*.62);g.rotate(sx*.18+wig);g.fillStyle=bd;g.beginPath();g.ellipse(0,-r*.42,r*.21,r*.55,0,0,7);g.fill();g.fillStyle='#ffb3c8';g.beginPath();g.ellipse(0,-r*.42,r*.09,r*.4,0,0,7);g.fill();g.restore()}
    g.fillStyle=bd;g.beginPath();g.ellipse(0,0,r,r*.86,0,0,7);g.fill();flash(t,()=>{g.beginPath();g.ellipse(0,0,r,r*.86,0,0,7)});
    bFace(r,t,{pupil:'#d8344a',ink:'#6a3a5a'});g.fillStyle='#ff8fb0';g.beginPath();g.moveTo(-r*.07,r*.1);g.lineTo(r*.07,r*.1);g.lineTo(0,r*.18);g.fill();
    g.fillStyle='#fff7c0';for(let i=0;i<4;i++){const a=T*1.4+i*1.57,x=Math.cos(a)*r*1.35,y=Math.sin(a)*r*1.1;g.save();g.translate(x,y);g.rotate(a);g.beginPath();for(let k=0;k<8;k++){const q=k%2?r*.04:r*.12,aa=k*Math.PI/4;g.lineTo(Math.cos(aa)*q,Math.sin(aa)*q)}g.closePath();g.fill();g.restore()}
  }else if(id==='ice'){
    bLantern(r,B.c,{trim:'#dff4ff',tassel:'#9fd8ff',glow:'rgba(150,210,255,.4)'});flash(t,lanternPath);
    g.fillStyle='rgba(220,245,255,.95)';for(let i=-3;i<=3;i++){const x=i*r*.17,h=r*(.32+((i+3)%2)*.25)+Math.sin(T*2+i)*r*.02;g.beginPath();g.moveTo(x-r*.08,r*.95);g.lineTo(x,r*.95+h);g.lineTo(x+r*.08,r*.95);g.fill()}
    g.save();g.translate(0,-r*1.0);g.fillStyle='#eaf8ff';g.strokeStyle='#6cb8ff';g.lineWidth=r*.03;g.beginPath();g.moveTo(-r*.5,0);[[-.4,-.35],[-.27,-.12],[-.13,-.5],[0,-.18],[.13,-.5],[.27,-.12],[.4,-.35],[.5,0]].forEach(([x,y])=>g.lineTo(x*r,y*r));g.closePath();g.fill();g.stroke();
      g.fillStyle='#7fd0ff';g.beginPath();g.arc(0,-r*.12,r*.06,0,7);g.fill();g.restore();
    bFace(r,t,{lash:1,pupil:'#1f4f86',ink:'#1f3a66',noBrow:true});
    g.strokeStyle='rgba(255,255,255,.9)';g.lineWidth=1.5;for(let i=0;i<5;i++){const a=T*.8+i*1.26,x=Math.cos(a)*r*1.4,y=Math.sin(a*1.3)*r*1.0;g.beginPath();for(let k=0;k<3;k++){const aa=k*Math.PI/3;g.moveTo(x+Math.cos(aa)*4,y+Math.sin(aa)*4);g.lineTo(x-Math.cos(aa)*4,y-Math.sin(aa)*4)}g.stroke()}
  }else if(id==='ingot'){
    for(let i=0;i<5;i++){const a=T*2.2+i*1.257,x=Math.cos(a)*r*1.45,y=Math.sin(a)*r*.55+r*.2;g.fillStyle='#ffd84a';g.strokeStyle='#9a6200';g.lineWidth=1.5;g.beginPath();g.ellipse(x,y,r*.13,r*.13*Math.abs(Math.cos(T*4+i))+1,0,0,7);g.fill();g.stroke()}
    if(!SET.lite){const gl=g.createRadialGradient(0,0,r*.3,0,0,r*1.9);gl.addColorStop(0,'rgba(255,220,90,.45)');gl.addColorStop(1,'rgba(255,200,60,0)');g.fillStyle=gl;g.beginPath();g.arc(0,0,r*1.9,0,7);g.fill()}
    const bd=g.createLinearGradient(0,-r*.7,0,r*.8);bd.addColorStop(0,'#fff6c0');bd.addColorStop(.45,'#ffc93a');bd.addColorStop(1,'#a86a00');
    const boat=()=>{g.beginPath();g.moveTo(-r*1.2,-r*.25);g.quadraticCurveTo(-r*1.1,r*.8,0,r*.75);g.quadraticCurveTo(r*1.1,r*.8,r*1.2,-r*.25);g.quadraticCurveTo(r*.55,r*.12,0,r*.12);g.quadraticCurveTo(-r*.55,r*.12,-r*1.2,-r*.25);g.closePath()};
    g.fillStyle=bd;g.beginPath();g.ellipse(0,-r*.15,r*.58,r*.55,0,Math.PI,0);g.fill();boat();g.fill();g.strokeStyle='#8a5200';g.lineWidth=r*.04;g.stroke();flash(t,boat);
    g.save();boat();g.clip();const sx=((T*.6)%2)*r*3-r*1.5;g.fillStyle='rgba(255,255,255,.45)';g.beginPath();g.moveTo(sx,-r);g.lineTo(sx+r*.25,-r);g.lineTo(sx-r*.2,r);g.lineTo(sx-r*.45,r);g.fill();g.restore();
    g.save();g.translate(0,-r*.32);bFace(r*.62,t,{ey:-r*.02,my:r*.17,ink:'#6a3a00'});g.restore();
    g.fillStyle='#b3261e';g.font=`900 ${r*.42}px "Noto Sans TC",sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText('財',0,r*.42);
  }else if(id==='twins'){
    const gold=t.side>0,c=gold?['#fff3c0','#f0b429','#7a4a00']:['#ffe0e8','#e05a7a','#6a1830'];
    bLantern(r,c,{trim:gold?'#fff3b0':'#ffd45a',tassel:gold?'#e05a7a':'#f0b429'});flash(t,lanternPath);
    bFace(r,t,{});g.fillStyle=gold?'#b3261e':'#ffe066';g.font=`900 ${r*.32}px "Noto Sans TC",sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(gold?'囍':'福',0,r*.58);
    g.save();g.translate(gold?r*.62:-r*.62,-r*.78);g.rotate(gold?.4:-.4);g.fillStyle='#ff4d6d';g.beginPath();g.ellipse(-r*.13,0,r*.14,r*.09,0,0,7);g.ellipse(r*.13,0,r*.14,r*.09,0,0,7);g.fill();g.beginPath();g.arc(0,0,r*.06,0,7);g.fill();g.restore();
  }else if(id==='dragon'){
    if(t.seg){bLantern(r,B.c,{trim:'#ffd45a',tassel:'#ffd45a'});flash(t,lanternPath);g.fillStyle='#ffd45a';for(const k of[-.35,0,.35]){g.beginPath();g.moveTo(k*r*1.6-r*.18,-r*.3);g.lineTo(k*r*1.6,-r*.55);g.lineTo(k*r*1.6+r*.18,-r*.3);g.fill()}}
    else{bLantern(r,B.c,{trim:'#ffd45a',tassel:'#ffd45a'});flash(t,lanternPath);
      g.fillStyle='#ffd45a';g.strokeStyle='#8a5a00';g.lineWidth=1.5;for(const sx of[-1,1]){g.beginPath();g.moveTo(sx*r*.3,-r*.7);g.quadraticCurveTo(sx*r*.55,-r*1.35,sx*r*.95,-r*1.4);g.quadraticCurveTo(sx*r*.6,-r*1.1,sx*r*.45,-r*.65);g.fill();g.stroke()}
      g.strokeStyle='#ffd45a';g.lineWidth=2;for(const sx of[-1,1]){g.beginPath();g.moveTo(sx*r*.35,r*.3);g.quadraticCurveTo(sx*r*1.2,r*.2+Math.sin(T*3)*6,sx*r*1.5,r*.6);g.stroke()}
      bFace(r,t,{angry:true});g.fillStyle='#fff';for(const sx of[-1,1]){g.beginPath();g.moveTo(sx*r*.12,r*.32);g.lineTo(sx*r*.2,r*.48);g.lineTo(sx*r*.28,r*.32);g.fill()}}
  }else if(id==='horse'){
    bLantern(r,B.c,{trim:'#ffe9a8',tassel:'#e8332f',glow:t.sh?'rgba(255,170,80,.15)':'rgba(255,200,90,.6)'});flash(t,lanternPath);
    if(!t.sh){g.fillStyle='rgba(255,250,210,.55)';g.beginPath();g.ellipse(0,0,r*.55,r*.7,0,0,7);g.fill()}
    g.save();g.beginPath();g.ellipse(0,0,r,r*.82,0,0,7);g.clip();const op=t.sh?0:Math.min(1,((T%3.2))/.25);for(let i=0;i<4;i++){const ph=(T*1.6+i*Math.PI/2)%(Math.PI*2),x=Math.cos(ph)*r*(1+op*.7);if(Math.sin(ph)<0)continue;g.fillStyle='rgba(50,20,10,.82)';g.fillRect(x-r*.28,-r*.9,r*.56,r*1.8);g.fillStyle='#ffe066';g.beginPath();g.ellipse(x,0,r*.12,r*.18,0,0,7);g.fill()}g.restore();
    bFace(r,t,{noBrow:!t.sh,angry:t.sh});
  }else if(id==='mother'){
    if(!SET.lite){const gl=g.createRadialGradient(0,0,r*.3,0,0,r*2.1);gl.addColorStop(0,'rgba(255,220,140,.5)');gl.addColorStop(1,'rgba(255,200,100,0)');g.fillStyle=gl;g.beginPath();g.arc(0,0,r*2.1,0,7);g.fill()}
    const bd=g.createLinearGradient(0,-r*1.1,0,r);bd.addColorStop(0,'#fffbe8');bd.addColorStop(1,'#ffb24a');const body=()=>{g.beginPath();g.moveTo(-r*.95,-r*.85);g.quadraticCurveTo(0,-r*1.35,r*.95,-r*.85);g.lineTo(r*.65,r*.95);g.quadraticCurveTo(0,r*1.08,-r*.65,r*.95);g.closePath()};
    g.fillStyle=bd;body();g.fill();g.strokeStyle='rgba(150,80,20,.4)';g.lineWidth=1.5;g.stroke();flash(t,body);g.strokeStyle='rgba(150,80,20,.25)';for(const k of[-.45,0,.45]){g.beginPath();g.moveTo(k*r*1.8,-r*.95);g.lineTo(k*r*1.25,r*.95);g.stroke()}
    g.fillStyle='#ffe066';g.beginPath();g.ellipse(0,r*1.12,r*.12,r*.18+Math.sin(T*18)*2,0,0,7);g.fill();
    bFace(r,t,{lash:1,noBrow:true});g.fillStyle='#c8282e';g.font=`900 ${r*.26}px "Noto Sans TC",sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText('母',0,r*.62);
    if(t.sh){g.strokeStyle='rgba(255,230,150,.85)';g.setLineDash([6,5]);g.lineWidth=2.5;g.beginPath();g.arc(0,0,r*1.4,0,7);g.stroke();g.setLineDash([])}
  }else if(id==='lion'){
    const pre=t.roar<1.2,sh=pre?(Math.random()-.5)*4:0;g.translate(sh,0);
    for(let i=0;i<18;i++){const a=i/18*Math.PI*2+Math.sin(T*2)*.05,rr=r*(1.25+(i%2)*.18);g.fillStyle=i%3?'#ffcf3a':'#e8332f';g.beginPath();g.arc(Math.cos(a)*rr,Math.sin(a)*rr*.95,r*.28,0,7);g.fill()}
    const bd=g.createRadialGradient(-r*.3,-r*.35,r*.05,0,0,r*1.05);bd.addColorStop(0,'#fff0a0');bd.addColorStop(.5,'#f04a3a');bd.addColorStop(1,'#7a0f10');g.fillStyle=bd;const head=()=>{g.beginPath();g.ellipse(0,0,r,r*.9,0,0,7)};head();g.fill();flash(t,head);
    g.fillStyle='#ffd45a';g.beginPath();g.moveTo(-r*.12,-r*.85);g.lineTo(0,-r*1.25);g.lineTo(r*.12,-r*.85);g.fill();g.fillStyle='#fff';g.beginPath();g.ellipse(0,-r*.55,r*.38,r*.14,0,0,7);g.fill();
    bFace(r,t,{angry:true,er:r*.2,ex:r*.38,ey:-r*.12,blush:false});
    g.fillStyle='#5a0f10';g.beginPath();g.ellipse(0,r*.42,r*.42,pre?r*.32:r*.18,0,0,7);g.fill();g.fillStyle='#fff';for(const sx of[-1,1]){g.beginPath();g.moveTo(sx*r*.3,r*.3);g.lineTo(sx*r*.22,r*.46);g.lineTo(sx*r*.14,r*.3);g.fill()}
    g.fillStyle='#ffd45a';g.beginPath();g.ellipse(0,r*.12,r*.16,r*.1,0,0,7);g.fill();g.translate(-sh,0);
  }else{
    for(let i=0;i<6;i++){const a=i/6*Math.PI*2+T*.9;g.save();g.translate(Math.cos(a)*r*1.32,Math.sin(a)*r*1.05);g.fillStyle='#c8282e';g.strokeStyle='#ffd45a';g.lineWidth=1.5;g.beginPath();g.ellipse(0,0,r*.15,r*.11,0,0,7);g.fill();g.stroke();g.fillStyle='#ffd45a';g.fillRect(-r*.15,-1,r*.3,2);g.restore()}
    bLantern(r,B.c,{trim:'#ffe066',tassel:'#ffe066',glow:'rgba(180,140,255,.4)'});flash(t,lanternPath);
    g.fillStyle='#ffe066';g.strokeStyle='#7a5a00';g.lineWidth=1.2;for(const sx of[-1,1]){g.beginPath();g.moveTo(sx*r*.35,-r*.75);g.lineTo(sx*r*.62,-r*1.25);g.lineTo(sx*r*.5,-r*1.08);g.lineTo(sx*r*.72,-r*1.45);g.lineTo(sx*r*.42,-r*1.05);g.lineTo(sx*r*.55,-r*1.2);g.closePath();g.fill();g.stroke()}
    bFace(r,t,{angry:true,pupil:'#3a1060'});g.fillStyle='#ffe066';g.font=`900 ${r*.28}px "Noto Sans TC",sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText('雷',0,r*.58);
    if(Math.random()<.08){g.strokeStyle='#fff7a0';g.lineWidth=2;const a=Math.random()*7;let x=Math.cos(a)*r*1.1,y=Math.sin(a)*r;g.beginPath();g.moveTo(x,y);for(let k=0;k<4;k++){x+=Math.cos(a)*10+(Math.random()-.5)*14;y+=Math.sin(a)*10+(Math.random()-.5)*14;g.lineTo(x,y)}g.stroke()}
    if(t.sh){g.strokeStyle='rgba(220,200,255,.9)';g.lineWidth=3;g.beginPath();for(let i=0;i<=6;i++){const a=i/6*Math.PI*2+T;i?g.lineTo(Math.cos(a)*r*1.45,Math.sin(a)*r*1.35):g.moveTo(Math.cos(a)*r*1.45,Math.sin(a)*r*1.35)}g.stroke();g.fillStyle='rgba(200,180,255,.16)';g.fill()}
  }
  g.rotate(-Math.sin(T*1.8+t.bx*.01+(t.side||0))*.05);
  const bw=r*2.1,by=r+(id==='twins'?40:id==='dragon'?(t.seg?14:30):46);g.fillStyle='rgba(20,8,30,.55)';g.beginPath();if(g.roundRect)g.roundRect(-bw/2,by,bw,9,5);else g.rect(-bw/2,by,bw,9);g.fill();
  g.fillStyle=hpF<.3?'#ff5a5a':'#ffd45a';g.beginPath();if(g.roundRect)g.roundRect(-bw/2+1,by+1,(bw-2)*hpF,7,4);else g.rect(-bw/2+1,by+1,(bw-2)*hpF,7);g.fill();
  g.fillStyle='#fff';g.font='900 12px "Noto Sans TC",sans-serif';g.textAlign='center';g.textBaseline='alphabetic';if(!(id==='dragon'&&t.seg))g.fillText(B.n+(id==='twins'?(t.side>0?'・右':'・左'):''),0,by-3);
}
