/* 4.8 的外觀：平常用手繪圖 art/skin_xxx.webp，圖還沒下載好時先用這裡程式畫的 */
const SKD=(()=>{const I='#4a2a1c',fl=(c,f)=>{g.fillStyle=c;g.beginPath();f();g.fill();g.stroke()},E=(x,y,a,b=a,o=0)=>g.ellipse(x,y,a,b,o,0,7),d=(x,y,q,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,q,0,7);g.fill()},ey=(x,y,q=1.7)=>{d(-x,y,q,I);d(x,y,q,I);d(-x-.5,y-.6,q*.35,'#fff');d(x-.5,y-.6,q*.35,'#fff')},bl=(x,y)=>{d(-x,y,1.7,'rgba(255,110,130,.55)');d(x,y,1.7,'rgba(255,110,130,.55)')},sm=(y,w=2.5)=>{g.beginPath();g.arc(0,y,w,.3,2.84);g.stroke()},ln=(...p)=>{g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke()};return{
 frog(){fl('#7fd07a',()=>{E(-7,-9,5);});fl('#7fd07a',()=>E(7,-9,5));fl('#7fd07a',()=>E(0,1,14,11.5));fl('#e9f8c8',()=>E(0,6,8.5,5.5));d(-7,-9.5,3,'#ffd45a');d(7,-9.5,3,'#ffd45a');d(-7,-9.5,1.6,I);d(7,-9.5,1.6,I);bl(9,1);sm(-.5,4)},
 mush(){fl('#fff0d8',()=>{g.moveTo(-6,1);g.quadraticCurveTo(-8,13,0,13);g.quadraticCurveTo(8,13,6,1)});fl('#e8574a',()=>{g.moveTo(-15,2);g.quadraticCurveTo(-13,-15,0,-15);g.quadraticCurveTo(13,-15,15,2);g.quadraticCurveTo(0,6,-15,2)});d(-7,-5,2.6,'#fff6e0');d(4,-9,3,'#fff6e0');d(9,-2,2,'#fff6e0');d(-1,-1,1.7,'#fff6e0');ey(2.7,7,1.2);sm(8,1.6)},
 owl(){fl('#a9764a',()=>{g.moveTo(-11,-13);g.quadraticCurveTo(0,-8,11,-13);g.quadraticCurveTo(16,12,0,14);g.quadraticCurveTo(-16,12,-11,-13)});fl('#f2dcb4',()=>E(0,6,7,7));fl('#fff8e6',()=>E(-5,-3,5));fl('#fff8e6',()=>E(5,-3,5));ey(4.6,-3,2.3);fl('#ffb03a',()=>{g.moveTo(-2,0);g.lineTo(2,0);g.lineTo(0,4);g.closePath()});g.lineWidth=1;ln([-3,6],[-1.5,7.5],[0,6],[1.5,7.5],[3,6])},
 melon(){fl('#3f9a52',()=>{g.moveTo(-15,-5);g.quadraticCurveTo(0,-9,15,-5);g.quadraticCurveTo(11,14,0,14);g.quadraticCurveTo(-11,14,-15,-5)});g.lineWidth=.1;fl('#eaf7c8',()=>{g.moveTo(-13,-4.4);g.quadraticCurveTo(0,-7.6,13,-4.4);g.quadraticCurveTo(9.5,11.6,0,11.6);g.quadraticCurveTo(-9.5,11.6,-13,-4.4)});fl('#ff6b6b',()=>{g.moveTo(-11.4,-4);g.quadraticCurveTo(0,-7,11.4,-4);g.quadraticCurveTo(8,9.6,0,9.6);g.quadraticCurveTo(-8,9.6,-11.4,-4)});g.lineWidth=1.4;for(const[a,b]of[[-7,-1.5],[7,-1.5],[-4,5],[4,5],[0,-4]])d(a,b,1,I);ey(3,1,1.4);sm(2,1.8)},
 pine(){for(const a of[-.75,-.35,0,.35,.75])fl('#4fae5a',()=>{g.moveTo(-2.5,-6);g.quadraticCurveTo(Math.sin(a)*16-2,-13,Math.sin(a)*13,-9-Math.cos(a)*9);g.quadraticCurveTo(Math.sin(a)*12+3,-11,2.5,-6);g.closePath()});fl('#ffc23a',()=>E(0,4,9.5,11));g.lineWidth=.9;g.strokeStyle='rgba(170,95,10,.55)';for(const k of[-6,0,6]){ln([k-6,-3],[k+5,11]);ln([k+6,-3],[k-5,11])}g.strokeStyle=I;ey(3.4,3);bl(6,6);sm(5,2)},
 tang(){g.strokeStyle='#c99a5a';g.lineWidth=2.4;ln([0,-17],[0,18]);g.strokeStyle=I;g.lineWidth=1.3;for(const y of[-9,0.5,10]){fl('#e2362f',()=>E(0,y,7.2,6));d(-2.6,y-2.2,1.6,'rgba(255,255,255,.85)')}ey(2.4,.8,1.2);sm(1.8,1.4)},
 cloud(){fl('#f4f8ff',()=>{g.moveTo(-10,8);g.bezierCurveTo(-19,8,-18,-4,-10,-4);g.bezierCurveTo(-10,-14,3,-16,6,-7);g.bezierCurveTo(14,-11,20,-1,14,3);g.bezierCurveTo(17,9,11,9,9,8);g.closePath()});ey(4,0);bl(7.4,3);sm(1.5,2.2)},
 whale(){fl('#5b9be8',()=>{g.moveTo(-15,2);g.quadraticCurveTo(-14,-11,1,-10);g.quadraticCurveTo(10,-9,12,-1);g.lineTo(18,-8);g.lineTo(17,2);g.quadraticCurveTo(13,12,-1,11);g.quadraticCurveTo(-13,11,-15,2)});g.lineWidth=.1;fl('#eaf4ff',()=>{g.moveTo(-14,4);g.quadraticCurveTo(-4,7,5,4);g.quadraticCurveTo(2,10.4,-3,10.4);g.quadraticCurveTo(-12,10,-14,4)});g.lineWidth=1.3;d(-8,-1,1.6,I);d(-8.5,-1.6,.6,'#fff');d(-5,2,1.7,'rgba(255,110,130,.5)');g.strokeStyle='#bfe8ff';g.lineWidth=2;g.beginPath();g.arc(-5,-13,3.5,Math.PI,0);g.moveTo(-1.5,-13);g.moveTo(-1.5,-10);g.lineTo(-1.5,-13);g.arc(2,-13,3.5,Math.PI,0);g.stroke()},
 jelly(){g.lineCap='round';g.strokeStyle='#d58cf0';g.lineWidth=2.4;for(const k of[-8,-3,3,8]){g.beginPath();g.moveTo(k,2);g.quadraticCurveTo(k+3*Math.sin(T*4+k),9,k-2*Math.sin(T*4+k),15);g.stroke()}g.strokeStyle='#6a3a8a';g.lineWidth=1.3;fl('#eab8ff',()=>{g.moveTo(-13,3);g.quadraticCurveTo(-13,-14,0,-14);g.quadraticCurveTo(13,-14,13,3);g.quadraticCurveTo(9.7,0,6.5,3);g.quadraticCurveTo(3.2,0,0,3);g.quadraticCurveTo(-3.2,0,-6.5,3);g.quadraticCurveTo(-9.7,0,-13,3)});d(-5,-9,2,'rgba(255,255,255,.75)');ey(4,-4);bl(7.4,-1.5);sm(-3,2)},
 rainb(){g.lineCap='butt';['#ff6a6a','#ffb04a','#ffe25a','#7fd97a','#6ab8ff','#b58cff'].forEach((c,i)=>{g.strokeStyle=c;g.lineWidth=2.4;g.beginPath();g.arc(0,6,15-i*2.1,Math.PI,0);g.stroke()});g.strokeStyle=I;g.lineWidth=1.2;for(const u of[-1,1])fl('#fff',()=>{g.moveTo(u*3,10);g.quadraticCurveTo(u*2,4,u*7,5);g.quadraticCurveTo(u*10,0,u*14,5);g.quadraticCurveTo(u*18,7,u*15,10);g.closePath()});d(-9,7.4,1,I);d(9,7.4,1,I)},
 crown(){fl('#ffcf3a',()=>{g.moveTo(-13,9);g.lineTo(-15,-7);g.lineTo(-7,0);g.lineTo(0,-13);g.lineTo(7,0);g.lineTo(15,-7);g.lineTo(13,9);g.closePath()});fl('#e8a51e',()=>g.rect(-13,8,26,4.5));d(-15,-8,2.2,'#ff6a6a');d(15,-8,2.2,'#ff6a6a');d(0,-14,2.5,'#6ad0ff');ey(3.6,2.5,1.5);bl(7,5);sm(3.6,1.8)},
 galax(){const q=g.createLinearGradient(-10,-14,10,14);q.addColorStop(0,'#2a1a6a');q.addColorStop(.55,'#7a3ac0');q.addColorStop(1,'#ff8ac0');g.strokeStyle='#d9c8ff';fl(q,()=>{g.moveTo(-12.4,-11.7);g.quadraticCurveTo(0,-19.5,12.4,-11.7);g.lineTo(8,13.6);g.quadraticCurveTo(0,15.6,-8,13.6);g.closePath()});g.strokeStyle='rgba(255,235,180,.95)';g.lineWidth=1.6;g.save();g.rotate(-.4);g.beginPath();g.ellipse(0,1,8.4,2.8,0,0,7);g.stroke();g.restore();d(0,1,4,'#ffd98a');for(const[a,b,w]of[[-6,-9,1.1],[5,-11,.9],[7,-3,1.2],[-5,9,1],[4,9,.8],[-8,-2,.7]])d(a,b,w*(.75+.35*Math.sin(T*5+a)),'#fff')},
 phx(){for(const[a,c]of[[-.55,'#ff8a3a'],[0,'#ffd45a'],[.55,'#ff8a3a']])fl(c,()=>{g.moveTo(-3,5);g.quadraticCurveTo(Math.sin(a)*13-4,12,Math.sin(a)*15,17);g.quadraticCurveTo(Math.sin(a)*8+5,11,3,5);g.closePath()});for(const u of[-1,1])fl('#ff6a2a',()=>{g.moveTo(u*4,4);g.quadraticCurveTo(u*12,5,u*17,-9);g.quadraticCurveTo(u*10,-5,u*5,-5);g.closePath()});fl('#ffb03a',()=>E(0,0,7.5,9));fl('#ffe08a',()=>E(0,3.5,4.5,5));for(const a of[-3.5,0,3.5])fl('#ff5a3a',()=>{g.moveTo(a*.5-1.5,-8);g.lineTo(a*1.3,-15+Math.abs(a)*.5);g.lineTo(a*.5+1.5,-8);g.closePath()});ey(3,-3,1.4);fl('#ffdc4a',()=>{g.moveTo(-1.8,-1);g.lineTo(1.8,-1);g.lineTo(0,2);g.closePath()})}}})();
/* 造型外觀分不出紅天燈和金天燈，所以下面掛流蘇標顏色（冷風時跟經典款一樣變藍）；畫在圖的後面，線從中間拉下來，矮的造型也接得上 */
function tassel(r,c,cold){const y=r*1.24,h=r*.86,w=r*.3,[a,b]=cold?['#8fd8ff','#2f7fc4']:c==='g'?['#ffe04a','#b87a00']:['#ff3b30','#8c0f12'];g.lineCap=g.lineJoin='round';
  g.strokeStyle=b;g.lineWidth=1.6;g.beginPath();g.moveTo(0,0);g.lineTo(0,y);g.stroke();
  g.fillStyle=a;g.lineWidth=1.3;g.beginPath();g.moveTo(-w*.55,y);g.lineTo(w*.55,y);g.lineTo(w*1.15,y+h);g.lineTo(-w*1.15,y+h);g.closePath();g.fill();g.stroke();
  g.lineWidth=.8;g.beginPath();g.moveTo(-w*.15,y+h*.35);g.lineTo(-w*.38,y+h);g.moveTo(w*.15,y+h*.35);g.lineTo(w*.38,y+h);g.stroke();
  g.lineWidth=1.3;g.beginPath();g.arc(0,y,w*.72,0,7);g.fill();g.stroke();if(SET.cb&&c==='g'&&!cold){g.fillStyle='#fff';g.fillRect(-2.2,y+h*.4,4.4,4.4)}}
function drawLantern(x,y,rot,c,state,sk){
  sk=sk||skin;const K=SKIN[sk]||SKIN.def,sh=K.sh;g.save();g.translate(x,y);g.rotate(rot);const r=LR,cold=state==='cold',ink='#3a2418';
  if(!SET.lite){const gl=g.createRadialGradient(0,0,2,0,0,r*2.6);gl.addColorStop(0,cold?'rgba(150,210,255,.55)':c==='g'?'rgba(255,215,80,.45)':'rgba(255,130,70,.45)');gl.addColorStop(1,'rgba(255,150,50,0)');g.fillStyle=gl;g.beginPath();g.arc(0,0,r*2.6,0,7);g.fill()}
  if(sk==='def'||SKART.has(sk)){const im=IMG(sk==='def'?(cold?'sky_b':c==='g'?'sky_g':'sky_r'):'skin_'+sk);if(im){const z=r*(state==='in'?2.9:2.6);if(sk!=='def')tassel(r,c,cold);g.drawImage(im,-z/2,-z/2,z,z);const LK={fu:'福',cai:'財',xi:'囍',an:'安'}[sk];if(LK){g.fillStyle='#ffd45a';g.font=`900 ${z*.2}px "Noto Sans TC",sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(LK,0,-z*.02);g.textBaseline='alphabetic'}g.restore();return}}
  if(SKD[sk]){tassel(r,c,cold);g.save();g.scale(1.12,1.12);if(state==='in'){g.shadowColor='#fff';g.shadowBlur=SET.lite?0:6}g.strokeStyle=ink;g.lineWidth=1.3;g.lineJoin='round';SKD[sk]();g.restore();
    g.restore();return}
  const bd=g.createLinearGradient(0,-r*1.2,0,r*1.1);bd.addColorStop(0,cold?'#eef8ff':'#fff6dc');bd.addColorStop(1,cold?'#6cb8ff':c==='g'?'#ffd24a':'#ff6a3a');g.fillStyle=bd;
  if(sh==='dog'||sh==='cat'){g.beginPath();g.moveTo(-r*.95,-r*.2);g.lineTo(-r*.72,-r*1.35);g.lineTo(-r*.12,-r*.78);g.closePath();g.moveTo(r*.95,-r*.2);g.lineTo(r*.72,-r*1.35);g.lineTo(r*.12,-r*.78);g.closePath();g.fill()}
  if(sh==='bear'){g.fillStyle=ink;g.beginPath();g.arc(-r*.72,-r*.74,r*.38,0,7);g.arc(r*.72,-r*.74,r*.38,0,7);g.fill();g.fillStyle=bd}
  g.beginPath();
  if(sk==='yuan'||sh==='dog'||sh==='cat'||sh==='bear')g.arc(0,0,r*1.05,0,7);
  else if(sh==='boba'){g.moveTo(-r*.85,-r*.95);g.lineTo(r*.85,-r*.95);g.lineTo(r*.62,r*1.15);g.lineTo(-r*.62,r*1.15);g.closePath()}
  else if(sh==='bao'){g.moveTo(-r*1.1,r*.55);g.quadraticCurveTo(-r*1.15,-r*.55,0,-r*1.05);g.quadraticCurveTo(r*1.15,-r*.55,r*1.1,r*.55);g.quadraticCurveTo(0,r*1.05,-r*1.1,r*.55);g.closePath()}
  else if(sh==='zong'){g.moveTo(0,-r*1.2);g.quadraticCurveTo(r*.25,-r*1.1,r*1.1,r*.8);g.quadraticCurveTo(0,r*1.05,-r*1.1,r*.8);g.quadraticCurveTo(-r*.25,-r*1.1,0,-r*1.2);g.closePath()}
  else if(sh==='chick'){const k=[1.05,.85,1.12,.9,1.15,.82,1.05,.92,1.1,.86];for(let i=0;i<10;i++){const a=i/10*Math.PI*2,q=r*k[i];i?g.lineTo(Math.cos(a)*q,Math.sin(a)*q*.85):g.moveTo(Math.cos(a)*q,Math.sin(a)*q*.85)}g.closePath()}
  else if(sh==='cake'){if(g.roundRect)g.roundRect(-r,-r*.85,r*2,r*1.7,4);else g.rect(-r,-r*.85,r*2,r*1.7)}
  else if(sh==='star'){for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,q=i%2?r*.55:r*1.2;i?g.lineTo(Math.cos(a)*q,Math.sin(a)*q):g.moveTo(Math.cos(a)*q,Math.sin(a)*q)}g.closePath()}
  else if(sh==='heart'){g.moveTo(0,r*1.05);g.bezierCurveTo(-r*1.5,-r*.1,-r*.7,-r*1.3,0,-r*.45);g.bezierCurveTo(r*.7,-r*1.3,r*1.5,-r*.1,0,r*1.05);g.closePath()}
  else if(sh==='moon'){g.arc(0,0,r*1.1,Math.PI*.3,Math.PI*1.7,false);g.arc(r*.55,-r*.05,r*.85,Math.PI*1.45,Math.PI*.55,true);g.closePath()}
  else{g.moveTo(-r*.95,-r*.9);g.quadraticCurveTo(0,-r*1.5,r*.95,-r*.9);g.lineTo(r*.62,r*1.05);g.quadraticCurveTo(0,r*1.2,-r*.62,r*1.05);g.closePath()}
  g.fill();
  if(state==='in'){g.strokeStyle='rgba(255,255,255,.85)';g.lineWidth=1.5;g.stroke()}
  const dot=(x,y,q,col)=>{g.fillStyle=col;g.beginPath();g.arc(x,y,q,0,7);g.fill()};
  if(sh==='boba'){g.strokeStyle='rgba(255,255,255,.9)';g.lineWidth=2;g.beginPath();g.moveTo(-r*.9,-r*.95);g.lineTo(r*.9,-r*.95);g.stroke();g.strokeStyle=ink;g.lineWidth=2.5;g.beginPath();g.moveTo(r*.15,-r*.95);g.lineTo(r*.45,-r*1.65);g.stroke();for(const[a,b]of[[-.32,.78],[0,.88],[.32,.78],[-.15,.52],[.18,.5]])dot(a*r,b*r,r*.15,ink)}
  else if(sh==='bao'){g.strokeStyle='rgba(120,70,40,.5)';g.lineWidth=1;for(const k of[-.65,-.3,.3,.65]){g.beginPath();g.moveTo(k*r,r*.15);g.quadraticCurveTo(k*r*.5,-r*.5,0,-r*.98);g.stroke()}dot(0,-r*.95,r*.14,'rgba(120,70,40,.6)')}
  else if(sh==='zong'){g.strokeStyle='#6a4a22';g.lineWidth=1.8;g.beginPath();g.moveTo(-r*.75,r*.25);g.lineTo(r*.75,r*.25);g.moveTo(-r*.25,-r*.55);g.lineTo(r*.55,r*.75);g.stroke();g.strokeStyle='rgba(60,130,60,.8)';g.lineWidth=1.2;g.beginPath();g.moveTo(0,-r*1.1);g.lineTo(-r*.3,r*.8);g.stroke()}
  else if(sh==='chick'){for(const[a,b]of[[-.5,-.3],[.2,-.5],[.5,.1],[-.2,.35],[.1,.05],[-.6,.25],[.45,.5]])dot(a*r,b*r,r*.09,'rgba(120,55,15,.5)')}
  else if(sh==='cake'){g.strokeStyle='rgba(120,70,20,.5)';g.lineWidth=1.2;g.strokeRect(-r*.68,-r*.55,r*1.36,r*1.1);g.beginPath();g.moveTo(-r*.68,0);g.lineTo(r*.68,0);g.moveTo(0,-r*.55);g.lineTo(0,r*.55);g.stroke()}
  else if(sh==='dog'){g.fillStyle='rgba(255,255,255,.9)';g.beginPath();g.ellipse(0,r*.38,r*.55,r*.38,0,0,7);g.fill();dot(-r*.38,-r*.12,r*.12,ink);dot(r*.38,-r*.12,r*.12,ink);dot(-r*.38,-r*.42,r*.07,'#fff');dot(r*.38,-r*.42,r*.07,'#fff');dot(0,r*.18,r*.14,ink)}
  else if(sh==='cat'){dot(-r*.38,-r*.05,r*.12,ink);dot(r*.38,-r*.05,r*.12,ink);dot(0,r*.25,r*.09,'#ff8fa3');g.strokeStyle=ink;g.lineWidth=.8;for(const s2 of[-1,1])for(const k of[.15,.35]){g.beginPath();g.moveTo(s2*r*.3,r*(.25+k*.2));g.lineTo(s2*r*1.05,r*(.1+k*.5));g.stroke()}
    if(K.spots){g.strokeStyle='rgba(255,255,255,.9)';g.lineWidth=1.5;g.beginPath();g.moveTo(-r*.15,-r*.9);g.lineTo(-r*.15,-r*.35);g.moveTo(r*.15,-r*.9);g.lineTo(r*.15,-r*.35);g.stroke();for(const[a,b]of[[-.7,.2],[.7,.2],[-.55,.55],[.6,.55],[-.75,-.25],[.75,-.25]])dot(a*r,b*r,r*.09,ink)}
    else{g.strokeStyle='rgba(120,50,10,.55)';g.lineWidth=1.4;for(const k of[-.25,0,.25]){g.beginPath();g.moveTo(k*r,-r*.95);g.lineTo(k*r,-r*.6);g.stroke()}}}
  else if(sh==='bear'){g.fillStyle='rgba(255,255,255,.5)';g.beginPath();g.ellipse(0,r*.28,r*.45,r*.32,0,0,7);g.fill();dot(-r*.38,-r*.15,r*.11,ink);dot(r*.38,-r*.15,r*.11,ink);dot(0,r*.15,r*.13,ink);g.strokeStyle='#fff';g.lineWidth=2.4;g.beginPath();g.moveTo(-r*.55,r*.62);g.lineTo(0,r*.95);g.lineTo(r*.55,r*.62);g.stroke()}
  else if(sh==='star'||sh==='heart'||sh==='moon'){const ox=sh==='moon'?-r*.35:0;dot(ox-r*.25,-r*.05,r*.1,ink);dot(ox+r*.25,-r*.05,r*.1,ink);dot(ox-r*.42,r*.2,r*.12,'rgba(255,110,130,.5)');dot(ox+r*.42,r*.2,r*.12,'rgba(255,110,130,.5)')}
  else{
    if(K.ch){g.fillStyle='#c8282e';g.font='900 12px "Noto Sans TC",sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(K.ch,0,0)}
    if(sk==='ice'){g.strokeStyle='rgba(255,255,255,.85)';g.lineWidth=1;for(let i=0;i<3;i++){const a=i*Math.PI/3;g.beginPath();g.moveTo(Math.cos(a)*7,Math.sin(a)*7);g.lineTo(-Math.cos(a)*7,-Math.sin(a)*7);g.stroke()}}
    if(sk==='gold'){g.fillStyle='#fff3b0';for(let i=0;i<5;i++){const a=i*1.3+T*2;g.globalAlpha=.5+.5*Math.sin(T*6+i);g.beginPath();g.arc(Math.cos(a)*6,Math.sin(a)*7,1.4,0,7);g.fill()}g.globalAlpha=1}
    if(sk==='yuan'){dot(-4,-1,1.4,'#2a1a14');dot(4,-1,1.4,'#2a1a14');dot(-7,3,2,'rgba(255,110,130,.5)');dot(7,3,2,'rgba(255,110,130,.5)')}
    else{g.fillStyle=cold?'#bfe8ff':'#ffe066';g.beginPath();g.ellipse(0,r*1.25,2.5,3.5,0,0,7);g.fill()}
  }
  if(SET.cb&&c==='g'&&!cold){g.fillStyle='#fff';g.strokeStyle='#3a2418';g.lineWidth=1.2;g.beginPath();g.moveTo(0,r*.25);g.lineTo(r*.32,r*.6);g.lineTo(0,r*.95);g.lineTo(-r*.32,r*.6);g.closePath();g.fill();g.stroke()}
  g.restore();
}
function drawCloud(c){if(c.off>.6||(S&&S.frost>0))return;g.save();if(c.off>0)g.globalAlpha=1-c.off/.6;g.translate(c.x,c.y);{const im=IMG('obj_cloud');if(im){g.drawImage(im,-30,-27,60,54);g.restore();return}}g.fillStyle='rgba(70,70,100,.9)';for(const[x,y,r]of[[-16,4,14],[0,-4,18],[17,3,13],[0,8,14]]){g.beginPath();g.arc(x,y,r,0,7);g.fill()}
  if(Math.sin(T*7+c.x)>.92){g.strokeStyle='#fff7a0';g.lineWidth=2;g.beginPath();g.moveTo(-2,14);g.lineTo(-7,26);g.lineTo(1,24);g.lineTo(-4,38);g.stroke()}g.restore()}
function drawVortex(){
  if(V.s<.03)return;const cold=V.dir<0,gr=V.heat>.05&&V.s>.12&&inPZ(),col=gr?'110,255,165':cold?'150,210,255':'255,230,200';
  g.save();g.translate(V.x+(V.heat>.7?(Math.random()-.5)*V.heat*6:0),V.y);
  windTrails();if(S.wind&&S.wind.lv){g.save();g.strokeStyle=WIND_COLORS[S.wind.lv];g.lineWidth=2+S.wind.lv*.65;g.rotate(T*V.dir*3);for(let i=0;i<3;i++){g.beginPath();g.arc(0,0,V.R+8,i*2.094,i*2.094+1.4);g.stroke()}g.restore()}
  if(V.heat>.05){g.strokeStyle=V.heat>.75?'#ff5a5a':V.heat>.5?'#ffb14a':'rgba(255,255,255,.7)';g.lineWidth=5;g.beginPath();g.arc(0,0,V.R+18,-Math.PI/2,-Math.PI/2+V.heat*Math.PI*2);g.stroke()}
  if(V.heat>.05&&V.s>.12){const z=PZ(),on=inPZ(),A=u=>-Math.PI/2+u*Math.PI*2;g.lineCap='butt';g.strokeStyle='rgba(10,40,30,.55)';g.lineWidth=on?16:12;g.beginPath();g.arc(0,0,V.R+18,A(z[0])-.03,A(z[1])+.03);g.stroke();g.strokeStyle=on?'#c8ffdf':'#37d583';g.lineWidth=on?12:8;g.beginPath();g.arc(0,0,V.R+18,A(z[0]),A(z[1]));g.stroke();const h=A(V.heat);g.strokeStyle='#fff';g.lineWidth=4;g.beginPath();g.moveTo(Math.cos(h)*(V.R+9),Math.sin(h)*(V.R+9));g.lineTo(Math.cos(h)*(V.R+28),Math.sin(h)*(V.R+28));g.stroke();/* 形狀提示：綠色區兩端有缺口、中間有菱形，不靠顏色也認得出來 */{const q=(z[0]+z[1])/2,s=on?11:7;g.strokeStyle='#0a2a1e';g.lineWidth=2;for(const u of z){const a=A(u);g.beginPath();g.moveTo(Math.cos(a)*(V.R+8),Math.sin(a)*(V.R+8));g.lineTo(Math.cos(a)*(V.R+28),Math.sin(a)*(V.R+28));g.stroke()}g.save();g.rotate(A(q));g.translate(V.R+18,0);g.rotate(Math.PI/4);g.fillStyle=on?'#fff':'#c8ffdf';g.fillRect(-s/1.4,-s/1.4,s*1.4,s*1.4);g.strokeRect(-s/1.4,-s/1.4,s*1.4,s*1.4);g.restore()}if(on){g.fillStyle='#c8ffdf';g.strokeStyle='#0a2a1e';g.lineWidth=4;g.font='900 18px "Noto Sans TC",sans-serif';g.textAlign='center';g.strokeText('放！',0,V.R+48);g.fillText('放！',0,V.R+48)}if(on&&!V.pz){tone(988,.09,'triangle',.13);setTimeout(()=>tone(1319,.12,'triangle',.11),55);buzz(18)}V.pz=on}else V.pz=false;
  if(gr){g.fillStyle='rgba(60,230,130,.26)';g.beginPath();g.arc(0,0,V.R+8,0,7);g.fill()} // 進綠色區：整個龍捲風變綠，不用盯著熱度圈
  for(let k=0;k<4;k++){g.strokeStyle=`rgba(${col},${Math.min(1,(.15+V.s*.45)*(gr?1.5:1))*(1-k*.18)})`;g.lineWidth=2+V.s*4-k*.6;g.beginPath();
    for(let i=0;i<=40;i++){const a=i/40*Math.PI*1.4+T*V.dir*(4+V.s*10)+k*Math.PI/2,r=V.R*(.25+i/40*.95);i?g.lineTo(Math.cos(a)*r,Math.sin(a)*r):g.moveTo(Math.cos(a)*r,Math.sin(a)*r)}g.stroke()}
  g.restore();
  if(Math.random()<V.s){const a=Math.random()*7;parts.push({x:V.x+Math.cos(a)*V.R,y:V.y+Math.sin(a)*V.R,vx:-Math.sin(a)*V.dir*200,vy:Math.cos(a)*V.dir*200,l:.4,c:cold?'rgba(200,235,255,.9)':'rgba(255,240,220,.8)',r:1.5,leaf:!cold&&Math.random()<.4})}
  const C=S.L.filter(caught),n=C.length;if(n&&V.s>.12){const ax=V.x+vx0.x*(V.R+30),ay=V.y+vx0.y*(V.R+30);g.strokeStyle=cold?'#bfe8ff':'rgba(255,240,180,.9)';g.lineWidth=3;g.beginPath();g.moveTo(V.x+vx0.x*V.R*.6,V.y+vx0.y*V.R*.6);g.lineTo(ax,ay);g.stroke();aimGuide();coachArc();
    const pure=n>=2&&C.every(l=>l.c===C[0].c);
    g.fillStyle=cold?'#bfe8ff':'#fff3b0';g.font='900 16px "Noto Sans TC",sans-serif';g.textAlign='center';g.fillText(`${cold?'冷 ':''}${n} 盞${pure?(C[0].c==='g'?' 純金':' 純紅'):''}`,V.x,V.y+6)}
}
function rbDraw(l){g.save();g.translate(l.x,l.y);g.lineWidth=3;const a=reduced()?0:T*3;['#ff7a8a','#ffd45a','#7dffb0','#7fd0ff','#d9a2ff'].forEach((c,i)=>{g.strokeStyle=c;g.beginPath();g.arc(0,0,21,a+i*1.257,a+i*1.257+1.05);g.stroke()});g.restore()}
function render(){
  g.setTransform(dpr*sc,0,0,dpr*sc,0,0);if(shake>0&&!reduced())g.translate((Math.random()-.5)*shake,(Math.random()-.5)*shake);
  bg();
  if(S)tempest();
  if(S){cutLine();drawMxBack();S.tg.forEach(drawTarget);S.tg.forEach(drawGuard);if(FADE()){const few=S.drop===0&&S.tg.filter(t=>!t.lit&&t.k!=='bad').length<=3;for(const t of S.tg)drawFade(t,few)}if(S.mx&&S.mx.length)S.tg.forEach(drawMxOn);if(down&&V.s<.3&&pts.length>1&&(cutS||straight(150)>.93)){const nw=performance.now(),q=pts.filter(p=>nw-p.t<160);if(q.length>1){g.save();g.lineCap=g.lineJoin='round';for(const[w,c]of[[12,'rgba(160,220,255,.35)'],[4,'#fff']]){g.strokeStyle=c;g.lineWidth=w;g.beginPath();q.forEach((p,i)=>i?g.lineTo(p.x,p.y):g.moveTo(p.x,p.y));g.stroke()}g.restore()}}if(S.dead&&S.dead.length){S.dead=S.dead.filter(d=>T-d.t0<1.8);for(const d of S.dead){const k=T-d.t0,im=IMG(d.n);if(!im)continue;const sz=d.r*2.9,f=Math.max(0,k-.6);g.save();g.globalAlpha=Math.max(0,1-f/1.2);g.translate(d.x+Math.sin(k*9)*(k<.6?4:0),d.y+f*f*260);g.rotate(f*.8);g.drawImage(im,-sz/2,-sz/2,sz,sz);g.restore()}}S.cl.forEach(drawCloud);
    if(!S.tut&&(S.streak>=2||S.shield)){g.fillStyle='#bfe8ff';g.font='900 15px "Noto Sans TC",sans-serif';g.textAlign='center';g.fillText((S.streak>=2?`連中加成 +${Math.round((sMul()-1)*100)}%`:'')+(S.shield?'　護符 '+S.shield:''),W/2,H-16-vwUp())}
    for(const f of S.F){if(f.fire&&Math.random()<.6)parts.push({x:f.x,y:f.y,vx:(Math.random()-.5)*40,vy:-30,l:.35,c:Math.random()<.5?'#ff8a3a':'#ffd24a',r:2+Math.random()*2});g.strokeStyle=S.wind?.lv===4&&!reduced()?'hsl('+Math.round((T*160+f.x)%360)+',98%,72%)':f.cold?'rgba(150,210,255,.4)':'rgba(255,220,150,.35)';g.lineWidth=6;g.lineCap='round';g.beginPath();f.tr.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.stroke();drawLantern(f.x,f.y,f.rot,f.c,f.cold?'cold':'fly');if(f.rb)rbDraw(f)}
    budDraw();coachDemo();if(mode==='watch')vwCut();drawVortex();if(S.es)drawEsc();for(const l of S.L){const c=caught(l);drawLantern(l.x,l.y,l.rot,l.c,c?(V.dir<0?'cold':'in'):'')}for(const l of S.L){if(l.charm)windBadge(l);if(l.rb)rbDraw(l)}}
  else{const t=reduced()?0:T;for(let i=0;i<8;i++){const y=(i*97+900-t*(7+i%3*3)%420)%420;g.globalAlpha=Math.min(1,y/60,(420-y)/60);drawLantern((i*113+34)%(W-40)+20+Math.sin(t*.5+i)*8,95+y,Math.sin(t*.7+i)*.1,i%2?'g':'r','')}g.globalAlpha=1}
  for(const p of parts){if(p.ring){g.globalAlpha=Math.max(0,p.l);g.strokeStyle=p.c;g.lineWidth=2+8*p.l;g.beginPath();g.arc(p.x,p.y,p.r0+(1-p.l)*220,0,7);g.stroke();continue}g.globalAlpha=Math.max(0,Math.min(1,p.l*2))*(p.bg?.6:1);g.fillStyle=p.leaf?'#9fd36b':p.c;g.beginPath();if(p.leaf)g.ellipse(p.x,p.y,4,2,p.x,0,7);else g.arc(p.x,p.y,p.r,0,7);g.fill()}
  g.globalAlpha=1;g.textAlign='center';g.textBaseline='alphabetic';
  for(const t of texts){g.globalAlpha=Math.min(1,t.l*1.5);g.font=`900 ${t.big?24:17}px "Noto Sans TC",sans-serif`;g.lineWidth=5;g.strokeStyle='rgba(40,15,50,.75)';g.strokeText(t.s,t.x,t.y);g.fillStyle=t.c;g.fillText(t.s,t.x,t.y)}
  g.globalAlpha=1;
  if(S&&S.fever>0){g.fillStyle=`rgba(255,210,80,${Math.min(.16,S.fever*.05)})`;g.fillRect(0,0,W,H)}
  if(S&&(S.phx||S.hole))drawSk();
  if(S&&S.beam){const b=S.beam,a=b.l/.6;g.save();g.lineCap=g.lineJoin='round';g.beginPath();b.seg.forEach((e,i)=>{if(!i)g.moveTo(e[0],e[1]);g.lineTo(e[2],e[3])});for(const[c,w]of[[`rgba(255,90,210,${a*.35})`,b.w*2.2],[`rgba(255,150,230,${a*.7})`,b.w*1.1],[`rgba(255,255,255,${a})`,b.w*.45]]){g.strokeStyle=c;g.lineWidth=w;g.stroke()}g.restore()}
  if(S&&S.bolts.length){g.save();g.strokeStyle='#e6f6ff';g.lineWidth=3;g.shadowColor='#7fd0ff';g.shadowBlur=SET.lite?0:12;for(const b of S.bolts){g.globalAlpha=b.l/.5;g.beginPath();g.moveTo(b.x1,b.y1);for(let i=1;i<6;i++){const k=i/6;g.lineTo(b.x1+(b.x2-b.x1)*k+(Math.random()-.5)*16,b.y1+(b.y2-b.y1)*k+(Math.random()-.5)*16)}g.lineTo(b.x2,b.y2);g.stroke()}g.restore()}
  if(S&&!S.fair&&S.en>=1&&lastTap&&performance.now()-lastTap.t<380&&mode==='play'&&!S.tut){const x=lastTap.x,y=lastTap.y,pl=.6+.4*Math.sin(T*20);g.save();g.strokeStyle=`rgba(255,240,180,${pl})`;g.lineWidth=2;
    if(act==='bolt'){const w=(L()>=3?44:30)+PW();g.setLineDash([6,6]);g.strokeRect(x-w,0,w*2,380);g.setLineDash([])}else if(act==='phoenix'){const w=(L()>=3?42:32)+PW()*.3;g.setLineDash([6,6]);g.strokeRect(0,y-w,W,w*2);g.setLineDash([])}else{const rr=act==='hole'?(L()>=5?108:86):act==='fire'?120:act==='chain'?60:act==='vac'?90:act==='rain'?70:30;g.beginPath();g.arc(x,y,rr,0,7);g.stroke()}
    g.beginPath();g.moveTo(x-12,y);g.lineTo(x+12,y);g.moveTo(x,y-12);g.lineTo(x,y+12);g.stroke();g.restore()}
  if(S&&S.eye>0){g.fillStyle=`rgba(120,190,255,${Math.min(.22,S.eye*.08)})`;g.fillRect(0,0,W,H)}
  if(S&&S.zap){g.strokeStyle=`rgba(255,250,200,${S.zap.l/.6})`;g.lineWidth=6;g.beginPath();let zx=S.zap.x;g.moveTo(zx,0);for(let y=40;y<=380;y+=40){zx=S.zap.x+(Math.random()-.5)*30;g.lineTo(zx,y)}g.stroke();g.lineWidth=2;g.strokeStyle='#fff';g.stroke()}
  if(S&&!S.tut&&(mode==='play'||mode==='pick'||mode==='watch'&&S.vst)){const vw=mode==='watch',w=150,x0=W/2-w/2,y0=H-42-vwUp(),full=S.en>=1;g.fillStyle='rgba(0,0,0,.4)';g.fillRect(x0,y0,w,8);g.fillStyle=full?`hsl(${(T*240)%360},90%,68%)`:'#bfe8ff';g.fillRect(x0,y0,w*S.en,8);
    g.font='900 13px "Noto Sans TC",sans-serif';g.textAlign='center';g.fillStyle=full?'#fff3b0':'rgba(255,255,255,.75)';g.fillText(S.fast||S.fair?(full?'連點兩下放追蹤風暴':'追蹤風暴'):vw?`風能量・${ACT[S.wact].n} Lv${S.wlv}`:full?`連點兩下放「${ACT[act].n}」`:`風能量・${ACT[act].n} ${lvName(act)}`,W/2,y0-6);
    const on=(S.ev&&S.ev.w<=0&&S.ev.t>0?EVS.find(e=>e.id===S.ev.id).n+' '+Math.ceil(S.ev.t)+'　':'')+[['surge','爆發'],['fever','福星'],['blaze','烈焰'],['frost','冰封'],['midas','金手指'],['homing','追蹤'],['storm','颶風'],['eye','颱風眼']].filter(([k])=>S[k]>0).map(([k,n])=>n+' '+Math.ceil(S[k]))+(S.mirror?'鏡像待發':'')+(S.laser?'雷射待發'+(S.laser>1?' ×'+S.laser:''):'');if(on.length){g.fillStyle='#ffe08a';g.fillText(String(on),W/2,y0-24)}}
  if(S?.fast&&S.fast.adv&&mode!=='start')advDraw();
  if(S?.fast&&mode==='play'&&S.time<=3&&!S.fast.done){const n=Math.ceil(S.time),k=n-S.time;g.save();g.globalAlpha=.75*(1-k*.6);g.textAlign='center';g.font=`900 ${reduced()?96:Math.round(120-k*36)}px "Noto Sans TC",sans-serif`;g.lineWidth=10;g.strokeStyle='rgba(40,15,50,.8)';g.strokeText(n,W/2,BAND-60);g.fillStyle='#ffe08a';g.fillText(n,W/2,BAND-60);g.restore()}
  if(S&&S.wind&&(mode==='play'||mode==='watch')){g.save();g.translate(0,-vwUp());windPanel();g.restore();windFace();phaseDraw()}
  if(slow>0){g.fillStyle=`rgba(255,240,200,${Math.min(.18,slow*.15)})`;g.fillRect(0,0,W,H)}
}
/* 畫面中央的公告：放在燈籠下面，而且彼此不重疊 */
function annPlace(){for(const t of texts){if(t.an!=null)continue;t.an=0;if(Math.abs(t.x-W/2)>.01||t.y<190||t.y>420)continue;t.an=1;
  let y=0;for(const q of S.tg)if(!q.lit)y=Math.max(y,(q.k==='boss'?q.by+q.r+46:q.fi!=null&&S.fm?318:q.by+24)+TOP);t.y=Math.max(300,Math.min(H-250,y+36));
  for(let i=0;i<6&&texts.some(o=>o!==t&&o.an&&Math.abs(o.y-t.y)<30);i++)t.y+=30}}
let perf=[];
function loop(now){
  if(S?.fast&&mode==='play')raceClock(now);
  let dt=Math.min(.05,(now-(last||now))/1000);last=now;
  const real=dt;if(slow>0){slow-=real;if(!S?.fast)dt*=.25} // 極速的時鐘不等人，慢動作只留閃光
  if(S&&mode==='play'){S.m.pt+=real;budTick(real);if(S.eye>0){S.eye-=real;dt*=.35}if(S.castT>0)S.castT-=real;for(const k of['frost','midas','homing','storm','blaze','fever','surge'])if(S[k]>0)S[k]-=real;if(S.beam&&(S.beam.l-=real)<=0)S.beam=null;for(const b of S.bolts)b.l-=real;S.bolts=S.bolts.filter(b=>b.l>0);if(S.zap&&(S.zap.l-=real)<=0)S.zap=null}
  T+=dt;
  if(S&&mode==='play'){for(let i=0;i<2;i++)if(mode==='play')step(dt/2)}
  else if(S&&mode==='pick')placeTargets();else if(mode==='watch')vwTick(real);
  shake=Math.max(0,shake-real*30);
  for(const p of parts){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=.95;p.vy*=.95;p.l-=dt}parts=parts.filter(p=>p.l>0);const pc=SET.lite?120:600;if(parts.length>pc)parts.splice(0,parts.length-pc);
  if(mode==='play'&&!SET.lite&&!SET.liteAsked){perf.push(real);if(perf.length>120){const avg=perf.reduce((a,b)=>a+b)/perf.length;perf=[];if(avg>.03){SET.lite=1;SET.liteAsked=1;saveSet();resize();toast('偵測到畫面卡頓，已自動開啟省電模式（可在設定關閉）')}}}
  if(S)annPlace();for(const t of texts){t.y-=(t.an?4:28)*dt;t.l-=dt*.9}texts=texts.filter(t=>t.l>0);
  {const pb=$('pauseBtn'),want=S&&mode==='play'&&!S.vs&&(!S.fast||S.fast.adv)?'':'none';if(pb.style.display!==want)pb.style.display=want}
  render();requestAnimationFrame(loop);
}

