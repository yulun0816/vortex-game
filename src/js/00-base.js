const W=400,LR=13,TOP=26;let H=640,BAND=490; // BAND：天燈停留的高度，螢幕越長停得越低，才不會跟燈籠擠在一起
const $=i=>document.getElementById(i);
const cv=$('cv');let g=cv.getContext('2d');
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let NOSAVE=0;/* 清除進度後、重新載入前，不准再寫入 */const store={get(k,d){try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){if(NOSAVE)return;try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
function today(){const d=new Date();return d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate()}
const mmdd=()=>String(today()).replace(/(\d{4})(\d\d)(\d\d)/,'$2/$3');
function mk(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const SET=Object.assign({vib:1,sfx:1,bgm:1,cb:0,lite:0,stat:1},(()=>{try{return JSON.parse(localStorage.getItem('vortex_set'))||{}}catch(e){return{}}})());
let SEED=0,NSD=0,dpr=1,sc=1,T=0,last=0,S=null,parts=[],texts=[],mode='start',shake=0,actx=null,muted=!SET.sfx,slow=0,RW=Math.random,RL=Math.random,RC=Math.random;
let pts=[],down=false,vx0={x:0,y:-1},V={x:W/2,y:400,R:70,s:0,w:0,dir:1,heat:0,cool:0};
function resize(){dpr=SET.lite?1:Math.min(devicePixelRatio||1,2.5);const w=cv.clientWidth||1,vh=(window.visualViewport&&visualViewport.height)||innerHeight;H=Math.round(Math.max(640,Math.min(900,vh/w*W)));BAND=Math.round(490+(H-640)*.35);const ar=W+'/'+H;if(cv.style.aspectRatio!==ar)cv.style.aspectRatio=ar;sc=w/W;cv.width=Math.round(w*dpr);cv.height=Math.round(w*H/W*dpr)}
addEventListener('resize',resize);if(window.visualViewport)visualViewport.addEventListener('resize',resize);
new ResizeObserver(resize).observe(cv);

/* ---------- weekly theme ---------- */
const TH={
 dongzhi:{n:'本週主題：冬至湯圓',sky:['#1c1240','#6a2e5e','#e07a6a'],deco:'yuan'},
 newyear:{n:'本週主題：跨年煙火',sky:['#0f0b2e','#33215e','#8a3f7a'],deco:'fire'},
 pingxi:{n:'本週主題：平溪天燈',sky:['#1c1240','#5e2b66','#d9655a'],deco:'hill'},
 lantern:{n:'本週主題：元宵燈會',sky:['#140f36','#3e2468','#b8506a'],deco:'moon'}};
const THM=(()=>{const d=new Date(),m=d.getMonth()+1,dd=d.getDate();if(m===12&&dd<=28)return TH.dongzhi;if(m===12||(m===1&&dd<=4))return TH.newyear;const doy=Math.floor((d-new Date(d.getFullYear(),0,0))/864e5);return[TH.pingxi,TH.lantern][Math.floor(doy/7)%2]})();

