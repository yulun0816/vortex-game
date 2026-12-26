let WPIC=null;function windPic(){if(ART.me)return ART.me;if(WPIC)return WPIC;const c=document.createElement('canvas');c.width=c.height=120;const x=c.getContext('2d');x.translate(60,64);
  const gr=x.createRadialGradient(-12,-16,4,0,0,46);gr.addColorStop(0,'#ffffff');gr.addColorStop(.6,'#cfeeff');gr.addColorStop(1,'#7cc4f0');x.fillStyle=gr;x.beginPath();for(const[a,b,r]of[[-26,6,22],[-8,-14,26],[16,-10,24],[28,8,20],[0,14,30]])x.arc(a,b,r,0,7);x.fill();
  x.strokeStyle='#ffffff';x.lineWidth=4;x.lineCap='round';x.beginPath();x.arc(4,-34,12,Math.PI*.9,Math.PI*2.3);x.stroke();x.beginPath();x.arc(10,-34,5,Math.PI,Math.PI*2.4);x.stroke();
  x.fillStyle='#2a1838';for(const sx of[-12,12]){x.beginPath();x.ellipse(sx,2,4.5,6,0,0,7);x.fill()}x.fillStyle='#fff';for(const sx of[-13,11]){x.beginPath();x.arc(sx,0,1.8,0,7);x.fill()}
  x.fillStyle='rgba(255,130,150,.55)';for(const sx of[-22,22]){x.beginPath();x.ellipse(sx,12,6,3.5,0,0,7);x.fill()}
  x.strokeStyle='#2a1838';x.lineWidth=2.5;x.beginPath();x.arc(0,10,7,.15*Math.PI,.85*Math.PI);x.stroke();
  x.strokeStyle='rgba(255,255,255,.9)';x.lineWidth=3;for(const[a,b]of[[-44,-6],[-48,8]]){x.beginPath();x.moveTo(a,b);x.quadraticCurveTo(a-10,b-4,a-14,b+2);x.stroke()}
  return WPIC=c.toDataURL()}
let LPIC=null;function lanPic(){if(ART.lan)return ART.lan;if(LPIC)return LPIC;const c=document.createElement('canvas');c.width=c.height=120;const old=g;try{g=c.getContext('2d');g.translate(60,58);g.scale(3.2,3.2);drawLantern(0,0,0,'r','','def');
  g.fillStyle='#2a1838';for(const sx of[-4,4]){g.beginPath();g.ellipse(sx,-1,1.4,1.9,0,0,7);g.fill()}g.fillStyle='#fff';for(const sx of[-4.3,3.7]){g.beginPath();g.arc(sx,-1.6,.5,0,7);g.fill()}
  g.strokeStyle='#2a1838';g.lineWidth=.8;g.beginPath();g.arc(0,2,2.2,.1*Math.PI,.9*Math.PI);g.stroke();g.fillStyle='rgba(255,120,140,.6)';for(const sx of[-7,7]){g.beginPath();g.ellipse(sx,2,1.8,1,0,0,7);g.fill()}}catch(e){}finally{g=old}return LPIC=c.toDataURL()}
const WHO={me:['小風',windPic],lan:['天燈仔',lanPic]};
let DLG=null;
function playDlg(lines,done){show('');DLG={lines,i:-1,done,typing:0,tm:0};$('dlgw').classList.add('on');dlgNext()}
function dlgNext(){const d=DLG;if(!d)return;if(d.typing){clearInterval(d.tm);d.typing=0;$('dlgT').textContent=d.lines[d.i][1];return}
  d.i++;if(d.i>=d.lines.length){dlgEnd();return}const[w,tx,em]=d.lines[d.i],B=BOSS.find(b=>b.id===w),nm=WHO[w]?WHO[w][0]:B.n,pic=WHO[w]?(em&&ART[w+'_'+em]?ART[w+'_'+em]:WHO[w][1]()):(em?'art/boss_'+w+'_'+em+'.webp':bossPic(w));
  $('dlgN').textContent=nm;$('dlgP').src=pic;$('dlgP').style.transform=`scale(1.08) rotate(${w==='me'?-3:3}deg)`;setTimeout(()=>{$('dlgP').style.transform=''},150);
  let k=0;d.typing=1;$('dlgT').textContent='';tone(w==='me'?660:w==='lan'?880:330,.06,'triangle',.05);d.tm=setInterval(()=>{k++;$('dlgT').textContent=tx.slice(0,k);if(k>=tx.length){clearInterval(d.tm);d.typing=0}},28)}
function dlgEnd(){const d=DLG;if(!d)return;clearInterval(d.tm);DLG=null;$('dlgw').classList.remove('on');d.done&&d.done()}
$('dlgw').addEventListener('click',e=>{if(e.target.id==='dlgSkip')return;dlgNext()});
$('dlgSkip').addEventListener('click',e=>{e.stopPropagation();dlgEnd()});
$('alist').addEventListener('click',e=>{const b=e.target.closest('button[data-sk]');if(!b)return;skin=b.dataset.sk;store.set('vortex_skin',skin);achRender()});
$('goVs').addEventListener('click',()=>{show('vs');if(VS){$('vsIn').style.display='none';$('vsRoom').style.display='';vsRender()}});
$('vsNew').addEventListener('click',()=>vsJoin($('vsFair').checked?String(Math.floor(Math.random()*1000)).padStart(4,"0"):String(1000+Math.floor(Math.random()*9000))));
$('vsJoin').addEventListener('click',()=>{const c=$('vsCode').value.replace(/\D/g,'');if(c.length===6)return coOpen(c);if(c.length!==4){$('vsNote').textContent='代碼是 4 位數字（合力打王是 6 位）';return}vsJoin(c)});
$('vsLeave').addEventListener('click',vsLeave);
$('vsShare').addEventListener('click',async()=>{if(!VS)return;const url=location.origin+location.pathname+'#vs-'+VS.code,txt=`來跟我比「風燈島」！房間代碼 ${VS.code}，點連結直接進房：`;
  try{if(navigator.share){await navigator.share({title:'風燈島 好友對戰',text:txt,url});return}}catch(e){if(e&&e.name==='AbortError')return}
  try{await navigator.clipboard.writeText(txt+'\n'+url);toast('邀請連結已複製，貼給朋友就能直接進房')}catch(e){toast('房間代碼：'+VS.code)}});
function autoVs(){const m=location.hash.match(/^#vs-(\d{4})$/);if(!m)return;show('vs');let n=0;
  const go=()=>{const ok=(typeof API_URL!=='undefined'&&API_URL)||(typeof ROOM!=='undefined'&&ROOM);if(ok||n++>20)vsJoin(m[1]);else setTimeout(go,400)};go()}

$('vsGo').addEventListener('click',()=>{if(!VS||VS.fair&&!VS.ready)return;const go=sNow()+4000;VS.go=go;VS.myGo=go;VS.mine={st:'lobby',sc:0,w:0};vsSchedule()});
$('again').addEventListener('click',()=>{if(S?.fast&&S.fast.world)return worldOpen();if(S?.fast)return raceMenu(S.fast);if(S&&S.tut)begin('daily');else if(S&&S.vs){show('vs');if(VS){VS.mine={st:'lobby',sc:0,w:0};vsRender()}}else begin(S?S.kind:'daily')});
$('home').addEventListener('click',startMenu);$('netR').addEventListener('click',()=>{sqRetry();wRetry()});
