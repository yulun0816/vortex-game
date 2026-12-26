/* ---------- 觀戰（7.1）：先打完的人看朋友打 ----------
   有人打完了，還在打的手機才多送一份畫面資料 v：燈籠、手指位置、甩出的天燈。平常不送。
   7.1.2：天燈和燈籠送的是「移動路線」（vwTrack），不是只有當下的位置，才不會停住再瞬移。每份都帶最近 5.5 秒，中間漏掉一兩份也接得起來。
   播放時鐘（vwTick 開頭）：先存幾秒再播，晚多久看連線慢多少（VWD～VWX），速度最多快 10%、慢 8%，不要改回跟著每份資料加速減速。7.4.1 縮短延遲：兩邊都不等上一份回來就送下一份（vsPoll）。
   朋友還是舊版（沒有路線）時，用原本的方式播。
   播放時 S 換成一份乾淨的副本（vwOpen），用遊戲原本的畫法畫，回結算時換回來。收到的東西只拿來當數字用。 */
const VWK=['n','ice','boom','elite','bad','badgone'],VWT=['trace','lights','throws'];
let VW=null;const VWD=1200,VWX=9000,VWH=5500; // 播放至少、最多晚多久；每份帶最近多久的動作（毫秒）
/* 位置壓成 3 個字：天燈每 0.2 秒、燈籠每 0.4 秒記一次，才不用等下一份資料才知道往哪裡飄 */
const V64='0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ-_';
const vEnc=(x,y)=>{const n=Math.max(0,Math.min(200,Math.round(x/2)))*700+Math.max(0,Math.min(699,Math.round(y/2)+50));return V64[n>>12]+V64[n>>6&63]+V64[n&63]};
const vDec=(s,i)=>{const n=V64.indexOf(s[i*3])*4096+V64.indexOf(s[i*3+1])*64+V64.indexOf(s[i*3+2]);return[Math.floor(n/700)*2,(n%700-50)*2]};
function vwTrack(r,now){
  if(now-(r.kt||0)>=190){r.kt=now;r.ks=r.ks||[];r.K=r.K||new Map();const i=r.kn=(r.kn??-1)+1;r.ks.push([i,now]);
    for(const l of S.L.slice(0,26)){const w=l.wi||(l.wi=++r.n),k=r.K.get(w);if(k&&k[2]+k[3].length/3===i)k[3]+=vEnc(l.x,l.y);else r.K.set(w,[w,l.c==='g'?1:0,i,vEnc(l.x,l.y)])}
    while(r.ks.length&&now-r.ks[0][1]>VWH)r.ks.shift();const k0=r.ks[0][0];
    for(const[w,k]of r.K){const cut=k0-k[2];if(cut>0){k[3]=k[3].slice(cut*3);k[2]=k0}if(!k[3])r.K.delete(w)}}
  if(r.pg!==r.g||now-(r.pt||0)>=(S.drop>0?190:S.tg.length>30?790:390)){r.pg=r.g;r.pt=now;(r.P=r.P||[]).push([now,r.g,S.tg.slice(0,60).map(t=>vEnc(t.x,t.y)).join('')]);while(r.P.length&&now-r.P[0][0]>VWH)r.P.shift()}
}
/* 7.4.2 特效和燈籠狀態。
   x 是發生過的事（fx：提示字、光圈、閃電…），每件有流水號，看的人照時間重播一次；st 是目前狀態（技能剩幾秒、風力、機關、夥伴…）；c 是雷雲；b 是生氣的王。
   燈籠狀態塞在 T 每列第 4 格的位元：32 鎖、512 隱現、1024 隱現的另一半、2048 熄過、4096 快熄、8192 隊形、128 鑰匙；第 7 格是情侶燈的另一半。
   遊戲裡新增特效時，要在 vwFx() 記、在 vwPlay() 播。提示字是對方手機傳來的，只能畫在畫布上，不能放進網頁 */
const VST=['fever','frost','midas','homing','storm','blaze','eye','surge'],VFX=4000;
const vCol=c=>/^#[0-9a-f]{6}$/i.test(c)?parseInt(c.slice(1),16):0xfff3d0,vHex=n=>'#'+(Math.abs(n|0)&0xffffff).toString(16).padStart(6,'0');
function vwFx(r,now){const X=r.fx=r.fx||[],add=(...a)=>X.push([now,r.fn=(r.fn||0)+1,...a]),one=o=>o&&!o.wz&&(o.wz=1);
  for(const t of texts)if(t.an!=null&&one(t)){const m=/^(同色 )?\+(\d{1,6})$/.exec(t.s);if(m)add(8,t.x|0,t.y|0,+m[2],m[1]?1:0);else add(0,t.x|0,t.y|0,Math.round(t.l*10),vCol(t.c),(t.big?1:0)+(t.an?2:0),String(t.s).slice(0,26))}
  for(const p of parts)if(p.ring&&one(p))add(1,p.x|0,p.y|0,Math.round(p.l*10),vCol(p.c),p.r0|0);
  for(const b of S.bolts)if(one(b))add(2,b.x1|0,b.y1|0,b.x2|0,b.y2|0,Math.round(b.l*10));
  if(one(S.zap))add(3,S.zap.x|0);if(one(S.beam))add(4,S.beam.w|0,...S.beam.seg.slice(0,4).flat().map(Math.round));
  if(one(S.phx))add(5,S.phx.x|0,S.phx.y|0,S.phx.d,S.phx.w|0,S.phx.back?1:0);if(one(S.hole))add(6,S.hole.x|0,S.hole.y|0,Math.round(S.hole.t*10),S.hole.r|0);
  for(const d of S.dead||[])if(one(d))add(10,d.x|0,d.y|0,d.r|0,d.n);
  if(shake>(r.sh||0)+2)add(7,Math.min(16,Math.round(shake)));r.sh=shake;
  if(down&&cutS&&pts.length&&now-(r.ct||0)>=60){const p=pts[pts.length-1];r.ct=now;add(9,p.x|0,p.y|0,strokeId|0)}
  while(X.length&&now-X[0][0]>VFX)X.shift();for(let i=0;X.length>80&&i<X.length;)X[i][2]>=8&&X[i][2]<10?X.splice(i,1):i++;if(X.length>80)X.splice(0,X.length-80)}
const vMask=(a,k)=>k.reduce((n,x,i)=>n+((a||[]).includes(x)?1<<i:0),0);
function vwState(){const w=S.wind||windStart(),b=S.bud,e=S.ev&&S.ev.w<=0&&S.ev.t>0?S.ev:null,R=x=>Math.round((x||0)*10);
  return[Math.round(S.en*100),S.streak,S.shield,...VST.map(k=>R(S[k])),S.mirror|0,S.laser|0,Math.round((S.mT||0)*100),S.bo?S.bo.x|0:-1,S.bo?R(S.bo.t*10):0,S.boF?S.boF.x|0:-1,w.lv,Math.round(w.power),R(w.rush),w.combo|0,Object.keys(ACT).indexOf(act),skLv(act),e?EVS.findIndex(x=>x.id===e.id):-1,e?R(e.t):0,R(S.drop*10),b?Object.keys(BUD).indexOf(b.id):-1,b?b.lv:0,b?Math.round(100*Math.max(0,Math.min(1,b.alt?1-b.ac/b.ap:BTHROW.includes(b.id)?b.n/b.p:b.id==='ingot'?S.lit/BGN:1-b.cd/b.p))):0,vMask(S.mods,MODS.map(m=>m.id)),vMask(S.mx,Object.keys(MX)),b?R(b.fz):0]}
const vwOn=()=>!!(VS&&VS.wv&&VS.players.some(p=>!p.me&&!p.off&&p.st==='done'));
function vwRec(){const on=vwOn();if(!on)return; // 不清掉 S.wr：編號要接著算，看的人斷線再回來才接得上
  const now=Math.round(performance.now()),r=S.wr||(S.wr={t:0,q:[],e:[],F:[],lit:[],tg:null,n:0});
  if(r.tg!==S.tg){r.tg=S.tg;r.g=now;r.lit=S.tg.map(t=>!!t.lit)}
  S.tg.forEach((t,i)=>{if(t.lit&&!r.lit[i]){r.lit[i]=true;r.e.push([now,r.g,i])}else if(!t.lit&&r.lit[i]){r.lit[i]=false;r.e.push([now,r.g,i,0])}});vwFx(r,now);
  for(const f of S.F)if(!f.wz){f.wz=1;r.F.push([now,f.x|0,f.y|0,f.vx|0,f.vy|0,f.c==='g'?1:0,f.cold?1:0,(f.rb?1:0)+(f.fire?2:0)])}
  vwTrack(r,now);if(now-r.t<100)return;r.t=now;r.q.push([now,V.x|0,V.y|0,Math.round(V.s*100),Math.round(V.heat*100),V.dir<0?0:1,V.R|0]);
  for(const k of['q','e','F']){while(r[k].length&&now-r[k][0][0]>5000)r[k].shift()}if(r.F.length>70)r.F.splice(0,r.F.length-70)}
function vwPack(){const r=S&&S.wr;if(!r||!S.vs||!vwOn()||(mode!=='play'&&mode!=='pick'))return undefined;
  const at=new Map(S.tg.map((t,i)=>[t,i])),tg=S.tg.slice(0,60).map(t=>t.k==='boss'?[9,t.x|0,t.y|0,(t.lit?1:0)+(t.sh?8:0),Math.ceil(t.hp),t.mhp,t.r|0,BOSS.findIndex(b=>b.id===t.bt),t.seg||0,t.rope||0,t.side||0]:[Math.max(0,VWK.indexOf(t.k)),t.x|0,t.y|0,(t.lit?1:0)+(t.c==='g'?2:0)+(t.rope?4:0)+(t.bub?16:0)+(t.lk?32:0)+(t.key?128:0)+(t.gh!=null?512+(t.gh?1024:0):0)+(t.out?2048:0)+(t.wn?4096:0)+(t.fi!=null&&S.fm?8192:0),t.hp||0,t.mhp||1,...(t.tw&&at.has(t.tw)?[at.get(t.tw)+1]:[])]);
  const m=Math.round(performance.now()),LL=a=>a.map(l=>[l.wi||(l.wi=++r.n),l.x|0,l.y|0,l.c==='g'?1:0,l.charm||0,l.rb?1:0,Math.round((l.ttl||0)*10)]);
  const o={m,t:Math.ceil(S.time),w:S.wave,s:S.score,p:mode==='pick'?1:0,h:H,g:r.g,T:tg,ks:r.ks||[],K:r.K?[...r.K.values()]:[],P:r.P||[],L:LL(S.L.filter(l=>l.charm||l.rb).slice(0,12)),st:vwState(),c:S.cl.slice(0,10).map(c=>[c.x|0,c.y|0,c.s|0,Math.max(0,Math.round((c.off||0)*10))]),b:S.tg.slice(0,60).flatMap((t,i)=>t.k==='boss'&&t.rage?[[i,Math.round((t.pulse||0)*10),Math.max(0,Math.round((t.stun||0)*10))]]:[]),x:(r.fx||[]).map(x=>[m-x[0],...x.slice(1)]),q:r.q,e:r.e,F:r.F};
  let s=JSON.stringify(o);if(s.length>7800){o.x=o.x.filter(x=>x[0]<2500&&x[2]!==8&&x[2]!==9);s=JSON.stringify(o)}if(s.length>7800){o.x=o.x.slice(-12);s=JSON.stringify(o)}if(s.length>7800){o.P=o.P.slice(-6);s=JSON.stringify(o)}if(s.length>7800){o.F=o.F.slice(-20);o.q=o.q.filter((x,i)=>i%2);s=JSON.stringify(o)}if(s.length>7800){o.ks=o.K=o.P=[];o.L=LL(S.L.slice(0,26));s=JSON.stringify(o)}return s.length>7800?undefined:s}
/* 收下一份：不是數字的全部擋掉 */
function vwIn(){if(!VW)return;const p=VS&&VS.players.find(p=>p.k===VW.k);VW.p=p;if(!p||typeof p.v!=='string'||!p.v||p.v===VW.raw)return;VW.raw=p.v;let o;try{o=JSON.parse(p.v)}catch(e){return}
  const rows=(a,n,max)=>Array.isArray(a)&&a.length<=max&&a.every(x=>Array.isArray(x)&&x.length>=n&&x.length<=11&&x.every(v=>typeof v==='number'&&isFinite(v)&&Math.abs(v)<1e12));
  if(!o||!['m','t','w','s','h','g'].every(k=>typeof o[k]==='number'&&isFinite(o[k]))||!rows(o.T,6,60)||!rows(o.L,4,26)||!rows(o.q,7,80)||!rows(o.e,3,80)||!rows(o.F,7,90))return;
  const str=(x,m)=>typeof x==='string'&&x.length<=m&&x.length%3===0&&/^[\w-]*$/.test(x),nm=x=>typeof x==='number'&&isFinite(x);
  if(!(Array.isArray(o.ks)&&o.ks.length<=60&&o.ks.every(x=>Array.isArray(x)&&x.length===2&&x.every(nm))&&Array.isArray(o.K)&&o.K.length<=150&&o.K.every(x=>Array.isArray(x)&&nm(x[0])&&nm(x[2])&&str(x[3],180))&&Array.isArray(o.P)&&o.P.length<=60&&o.P.every(x=>Array.isArray(x)&&nm(x[0])&&nm(x[1])&&str(x[2],180))))o.ks=o.K=o.P=[]; // 朋友的版本比較舊，或格式不對：用原本的方式播
  const l=VW.ps[VW.ps.length-1];if(l&&o.m<=l.m){if(l.m-o.m>20000){VW.ps=[];VW.base=1e15;VW.nd=[];VW.ks=[];VW.P=[];VW.K.clear();VW.fx=[];VW.fs=0;VW.ph=null}else return}
  {const n=performance.now(),d=n-o.m;if(l){VW.nd.push(n-l.m);if(VW.nd.length>12)VW.nd.shift()}VW.base=Math.min(VW.base,d);VW.at=n}
  for(const x of o.ks)if(!VW.ks.length||x[0]>VW.ks[VW.ks.length-1][0])VW.ks.push(x);
  for(const x of o.K){let t=VW.K.get(x[0]);if(!t)VW.K.set(x[0],t={c:x[1],p:new Map(),z:0});for(let i=0;i*3<x[3].length;i++)if(!t.p.has(x[2]+i)){t.p.set(x[2]+i,vDec(x[3],i));t.z=Math.max(t.z,x[2]+i)}}
  for(const x of o.P)if(!VW.P.length||x[0]>VW.P[VW.P.length-1][0])VW.P.push(x);
  VW.ks=VW.ks.filter(x=>x[1]>o.m-16000);VW.P=VW.P.filter(x=>x[0]>o.m-16000);if(VW.ks.length)for(const[w,t]of VW.K)if(t.z<VW.ks[0][0])VW.K.delete(w);
  VW.ps.push(o);if(VW.ps.length>14)VW.ps.shift();const merge=(k,id)=>{for(const x of o[k]){const i=id(x);if(!VW.seen.has(i)){VW.seen.add(i);VW[k].push(x)}}VW[k]=VW[k].filter(x=>x[0]>o.m-16000)};
  merge('q',x=>'q'+x[0]);merge('F',x=>'F'+x.join());for(const x of o.e){const a=VW.lit[x[1]+':'+x[2]]||(VW.lit[x[1]+':'+x[2]]=[]),on=x[3]===0?0:1;if(!a.length||x[0]>a[a.length-1][0])a.push([x[0],on])}
  const st=o.st,nums=(a,n)=>Array.isArray(a)&&a.length>=n&&a.length<=40&&a.every(nm);if(!nums(st,32))o.st=null;if(!rows(o.c||[],4,10))o.c=[];if(!rows(o.b||[],3,60))o.b=[];
  if(Array.isArray(o.x)&&o.x.length<=90)for(const x of o.x){if(!Array.isArray(x)||x.length<4||x.length>24||!x.every((v,i)=>nm(v)&&Math.abs(v)<1e9||typeof v==='string'&&v.length<=26&&i===x.length-1&&(x[2]===0||x[2]===10)))continue;if(x[1]<=VW.fs)continue;VW.fs=x[1];VW.fx.push([o.m-x[0],...x.slice(2)])}}
function vwOpen(k){if(!VS||!S||mode!=='over'||VW)return;VW={k,sn:{},ch:0,fx:[],fs:0,cut:[],gone:new Map(),base:1e15,nd:[],D:0,ks:[],P:[],K:new Map(),ps:[],q:[],F:[],lit:{},seen:new Set(),ph:null,at:performance.now(),S0:S,p:null,g:null};
  S={...S,tg:[],L:[],F:[],mods:[],mx:[],kin:[],ev:null,fm:null,beam:null,bolts:[],zap:null,phx:null,hole:null,eye:0,frost:0,fever:0,storm:0,homing:0,blaze:0,surge:0,midas:0,laser:0,mirror:0,streak:0,shield:0,syn:{},wind:null,bud:null,boss:null,up:{},dead:[],cheer:0,bo:null,boF:null,fused:false,vst:0,cl:[],drop:0,sk:0,goal:null,tw:null};
  parts=[];texts=[];endStroke();V.s=0;V.heat=0;mode='watch';$('over').classList.remove('on');$('vsbar').innerHTML='';$('vwBar').style.display='';$('bl').textContent='觀戰';$('bs').textContent='';vwIn();vwSay('正在連到朋友的畫面…')}
function vwStop(){if(!VW)return;S=VW.S0;VW=null;humSet(0);V.s=0;V.heat=0;parts=[];texts=[];$('vwBar').style.display='none'}
function vwClose(){if(!VW)return;const w=S.wave;vwStop();mode='over';$('sc').textContent=S.score;$('tm').textContent=0;$('wv').textContent='第 '+S.wave+' 關';$('bl').textContent='對戰';$('over').classList.add('on');vsResult()}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&VW)humSet(0)});
function vwGone(x,y){let b=null,d=130;for(const l of S.L){const q=Math.hypot(l.x-x,l.y-y);if(q<d){d=q;b=l}}if(b){VW.gone.set(b.wi,VW.ph);S.L.splice(S.L.indexOf(b),1)}}// 甩出去的那盞，不要同時留在原地
const vwSay=s=>{const e=$('vwBar').firstChild;if(e.textContent!==s)e.textContent=s};
/* 狀態：照那一份資料的時間往後推，不用等下一份 */
function vwApply(A,ph,k){const a=A.st,u=Math.max(0,(ph-A.m)/1000);S.vst=a?1:0;if(!a)return;let i=0;const n=()=>a[i++],pos=x=>Math.max(0,x/10-u);
  S.en=Math.min(1,n()/100);S.streak=n();S.shield=n();for(const q of VST)S[q]=pos(n());S.mirror=n();S.laser=n();S.mT=n()/100+(S.frost>0?0:u);const bx=n(),bt=n()/100-u,fx=n();S.bo=bx>=0&&bt>0?{x:bx,t:bt}:null;S.boF=fx>=0&&u<.25?{x:fx}:null;
  const w=S.wind||(S.wind=windStart());w.lv=Math.max(0,Math.min(4,n()|0));w.power=n();w.rush=pos(n());w.combo=n();S.wact=Object.keys(ACT)[n()]||'eye';S.wlv=n();const e=EVS[n()],et=pos(n());S.ev=e&&et>0?{id:e.id,w:0,t:et}:null;S.drop=Math.max(0,n()/100-u*1.6);
  const id=Object.keys(BUD)[n()],lv=Math.max(1,Math.min(3,n()|0)),rd=n()/100;if(id){const b=S.bud&&S.bud.id===id?S.bud:(S.bud={id,act:0});b.lv=lv;b.on=!S.fair;b.alt=1;b.ap=1;b.ac=1-rd}else S.bud=null;
  const md=n(),mx=n(),fz=pos(n());S.mods=MODS.filter((m,j)=>md>>j&1).map(m=>m.id);S.mx=Object.keys(MX).filter((m,j)=>mx>>j&1);if(S.bud)S.bud.fz=fz;
  S.cl=A.c.map(c=>({x:((c[0]+40+c[2]*u)%(W+80)+W+80)%(W+80)-40,y:c[1]*k,s:c[2],off:Math.max(0,c[3]/10-u)}));for(const t of S.tg)t.rage=0;for(const b of A.b){const t=S.tg[b[0]];if(t&&t.k==='boss'){t.rage=1;t.stun=pos(b[2]);t.pulse=t.stun>0?9:b[1]/10-u}}}
/* 觀戰的聲音（7.4.4）：不傳聲音，看到什麼就在這邊發出一樣的聲音。同一種 gap 毫秒內只響一次，才不會吵成一團；聲音開關照設定 */
function vwSnd(k,gap,f){const w=VW,n=performance.now();if(!w||n-(w.sn[k]||-1e9)<gap)return;w.sn[k]=n;f()}
function vwLitSnd(t,ph){const w=VW,PS=[0,2,4,7,9,12,14,16,19,21,24,26,28];w.ch=ph-(w.cht??-1e9)<450?w.ch+1:1;w.cht=ph;if(t.k==='boom')vwSnd('boom',90,()=>noise(.4,800,120,.25));vwSnd('lit',35,()=>tone(392*Math.pow(2,(2+PS[Math.min(w.ch-1,12)])/12),.25,'triangle',.08))}
function vwFxSnd(c,x,a){
  if(c===0){const s=String(a[3]);if(!(a[2]&1)||/^(完美放手|不錯)/.test(s))return;/^(落空|黑燈籠|被雷)/.test(s)?vwSnd('bad',200,()=>tone(150,.3,'sawtooth',.08)):vwSnd('say',250,()=>tone(784,.2,'triangle',.07))}
  else if(c===1){if(vHex(a[1])==='#7dffb0')vwSnd('pf',200,()=>{tone(1046,.12,'triangle',.12);setTimeout(()=>tone(1568,.25,'triangle',.12),70)})}
  else if(c===2)Math.abs(x-BUDX)<2?vwSnd('bud',200,()=>tone(880,.12,'triangle',.06)):vwSnd('bolt',250,()=>noise(.5,4000,1500,.2));
  else if(c===3)vwSnd('zap',200,()=>noise(.6,3500,80,.3));
  else if(c===4)vwSnd('beam',200,()=>tone(1500,.3,'sawtooth',.06));
  else if(c===5)vwSnd('phx',300,()=>noise(.9,500,2600,.25));
  else if(c===6)vwSnd('hole',300,()=>noise(1.6,900,60,.3));
  else if(c===10&&/^boss/.test(a[1]))vwSnd('boss',400,()=>noise(.8,900,80,.35))}
function vwPlay(w,ph,k,dt){while(w.fx.length&&w.fx[0][0]<=ph){const[t,c,x,y,...a]=w.fx.shift();if(ph-t>1200)continue;vwFxSnd(c,x,a);
    if(c===0)texts.push({x,y:y*k,l:Math.min(4,a[0]/10),c:vHex(a[1]),big:!!(a[2]&1),an:a[2]&2?1:0,s:String(a[3])});
    else if(c===8)texts.push({x,y:y*k,l:.8,an:0,c:a[1]?'#ffe066':'#fff3d0',s:(a[1]?'同色 ':'')+'+'+a[0]});
    else if(c===1)parts.push({ring:1,x,y:y*k,vx:0,vy:0,l:Math.min(1,a[0]/10),c:vHex(a[1]),r0:Math.max(0,a[2])});
    else if(c===2){{const bd=Math.abs(x-BUDX)<2;S.bolts.push({x1:x,y1:y*k-(bd?vwUp():0),x2:a[0],y2:a[1]*k,l:Math.min(.5,(a[2]||4)/10)});if(S.bud&&bd)S.bud.act=.9}}
    else if(c===3)S.zap={x,l:.6};
    else if(c===4){const p=[y,...a],seg=[];for(let i=0;i+3<p.length;i+=4)seg.push([p[i],p[i+1]*k,p[i+2],p[i+3]*k]);if(seg.length)S.beam={seg,w:Math.max(4,Math.min(80,x)),l:.6}}
    else if(c===5)S.phx={x,y:y*k,d:a[0]<0?-1:1,w:Math.max(10,Math.min(80,a[1])),back:a[2]};
    else if(c===6)S.hole={x,y:y*k,t:a[0]/10,t0:a[0]/10,r:Math.max(20,Math.min(160,a[1]))};
    else if(c===7)shake=reduced()?0:Math.min(16,x);
    else if(c===9)w.cut.push([ph,x,y*k,a[0]]);
    else if(c===10&&/^(boss_[a-zA-Z]+_d|obj_bad)$/.test(a[1]))S.dead.push({x,y:y*k,r:Math.min(80,a[0]),n:a[1],t0:T})}
  S.bolts=S.bolts.filter(b=>(b.l-=dt)>0);if(S.zap&&(S.zap.l-=dt)<=0)S.zap=null;if(S.beam&&(S.beam.l-=dt)<=0)S.beam=null;if(S.bud&&S.bud.act>0)S.bud.act-=dt;
  const b=S.phx;if(b){b.x+=b.d*560*dt;for(let i=0;i<2;i++)parts.push({x:b.x-b.d*20,y:b.y+(Math.random()-.5)*b.w,vx:-b.d*60,vy:30,l:.5,c:i?'#ff8a3a':'#ffd24a',r:3});if(b.d>0?b.x>W+60:b.x<-60){if(b.back){b.back=0;b.d*=-1}else S.phx=null}}
  if(S.hole&&(S.hole.t-=dt)<=0)S.hole=null;w.cut=w.cut.filter(c=>ph-c[0]<260)}
const vwUp=()=>mode==='watch'?76:0; // 觀戰時下面有「正在看誰打」的橫條，風力、風能量、夥伴往上移
/* 朋友的刀痕 */
function vwCut(){const c=VW&&VW.cut;if(!c||c.length<2)return;g.save();g.lineCap=g.lineJoin='round';for(const[w,q]of[[12,'rgba(160,220,255,.35)'],[4,'#fff']]){g.strokeStyle=q;g.lineWidth=w;g.beginPath();c.forEach((p,i)=>i&&c[i-1][3]===p[3]&&p[0]-c[i-1][0]<200?g.lineTo(p[1],p[2]):g.moveTo(p[1],p[2]));g.stroke()}g.restore()}
function vwTick(dt){const w=VW;if(!w)return;const p=w.p,over=!p||p.off||p.st==='done',now=performance.now(),nm=p?pn(p):'朋友';
  if(!VS||(over&&(!w.ps.length||w.ph>=w.ps[w.ps.length-1].m-60||now-w.at>12000)))return vwClose();
  if(!w.ps.length){vwSay(now-w.at>9000?`${nm}的遊戲還不能觀戰`:'正在連到朋友的畫面…');return}
  const end=w.ps[w.ps.length-1],old=w.ph;w.D=w.nd.length<3?2500:Math.max(VWD,Math.min(VWX,w.nd.slice().sort((a,b)=>b-a)[w.nd.length>5?1:0]-w.base+250))/* 只卡一次的不算，不然會一直晚下去 */;const goal=now-w.base-w.D;
  if(old==null)w.ph=end.m-2600;else if(Math.abs(goal-old)>8000)w.ph=Math.min(end.m,goal);else{const left=end.m-old;w.ph=Math.min(end.m,old+dt*1000*Math.min(1+Math.max(-.08,Math.min(.1,(goal-old)/4000)),over?1:Math.max(.15,left/400)))}
  const ph=w.ph,A=w.ps.filter(o=>o.m<=ph).pop()||w.ps[0],k=H/Math.max(300,Math.min(1200,A.h));
  const gs=[...new Set(w.ps.map(o=>o.g))].sort((a,b)=>a-b),g=gs.filter(x=>x<=ph).pop()??gs[0],same=w.ps.filter(o=>o.g===g),N=same[same.length-1],a=same.filter(o=>o.m<=ph).pop()||same[0],b=same.find(o=>o.m>ph)||a,u=b.m>a.m?Math.max(0,Math.min(1,(ph-a.m)/(b.m-a.m))):0;
  const fresh=w.g!==g;if(fresh){w.g=g;S.tg=N.T.map(x=>x[0]===9?{k:'boss',bt:(BOSS[x[7]]||BOSS[0]).id,seg:x[8],side:x[10]||0,lit:0,glow:0}:{k:VWK[x[0]]||'n',lit:0,glow:0});for(const t of S.tg)if(t.k==='boss')preBoss(t.bt)}
  const pr=w.P.filter(x=>x[1]===g),pi=pr.findIndex(x=>x[0]>ph),p1=pi<0?pr[pr.length-1]:pr[Math.max(0,pi-1)],p2=pi<0?p1:pr[pi],pz=p1&&p2[0]>p1[0]&&p2[0]-p1[0]<1500?Math.max(0,Math.min(1,(ph-p1[0])/(p2[0]-p1[0]))):0;
  S.tg.forEach((t,i)=>{const n=N.T[i],x=a.T[i]||n,y=b.T[i]||x;if(!n)return;if(p1&&p1[2].length>i*3&&p2[2].length>i*3){const A=vDec(p1[2],i),B=vDec(p2[2],i);t.x=A[0]+(B[0]-A[0])*pz;t.y=(A[1]+(B[1]-A[1])*pz)*k}else{t.x=x[1]+(y[1]-x[1])*u;t.y=(x[2]+(y[2]-x[2])*u)*k}t.bx=n[1];t.by=t.y-TOP;const f=x[3],nk=x[0]===9?'boss':VWK[x[0]]||'n',was=!fresh&&[t.hp,t.rope,t.bub,t.lk,t.k];t.k=nk;if(!t.lit&&was&&was[4]==='bad'&&nk==='badgone')burst(t.x,t.y,'#7a2a9a',14);t.hp=x[4];if(was&&!t.lit&&t.hp<was[0]){vwSnd('hit',60,()=>nk==='boss'?tone(180+(n[5]-t.hp)*12,.1,'square',.05):tone(220,.12,'square',.05));t.glow=.7;burst(t.x,t.y,'#ffb37a',6)}t.mhp=n[5];t.sh=!!(f&8);t.rope=t.k==='boss'?x[9]||0:f&4?1:0;t.bub=f&16?1:0;t.c=f&2?'g':'r';if(t.k==='boss')t.r=Math.max(10,Math.min(80,x[6]));else{t.lk=f&32?1:0;t.key=f&128?1:0;t.gh=f&512?(f&1024?1:0):null;t.wn=f&4096?1:0;t.fi=f&8192?i:null;t.tw=x[6]?S.tg[x[6]-1]||null:null;if(t.fi!=null)S.fm=1}
    if(was&&!t.lit&&(was[1]>t.rope||was[2]>t.bub||was[3]>t.lk)){vwSnd('cut',60,()=>was[2]>t.bub?tone(1400,.09,'sine',.1):was[1]>t.rope?noise(.1,5000,1800,.12):tone(880,.15,'square',.05));t.glow=1;burst(t.x,t.y,was[2]>t.bub?'#d8f4ff':'#f1d9a6',12)}
    const at=w.lit[g+':'+i],lt=at&&at.filter(e=>e[0]<=ph).pop(),on=lt?!!lt[1]:at?!at[0][1]:!!(x[3]&1);if(on&&!t.lit){t.litT=T;if(!fresh&&t.k!=='badgone'){vwLitSnd(t,ph);t.glow=1;burst(t.x,t.y,t.k==='boom'?'#ffd2a0':t.k==='ice'?'#bfe8ff':t.c==='g'?'#ffd45a':'#ff8a5a',t.k==='boom'?26:14)}}else if(!on&&t.lit&&!fresh){t.out=1;burst(t.x,t.y,'#554',6)}if(f&2048)t.out=1;t.lit=on?1:0;t.glow=Math.max(0,t.glow-dt*2)});
  for(const x of w.F)if(x[0]>(old??ph)&&x[0]<=ph)S.F.push({x:x[1],y:x[2]*k,vx:x[3],vy:x[4]*k,c:x[5]?'g':'r',cold:!!x[6],rb:x[7]&1?1:0,fire:!!(x[7]&2),rot:0,tr:[],life:1.5,grp:{}}),vwGone(x[1],x[2]*k),vwSnd('fling',250,()=>noise(.35,x[6]?600:300,x[6]?4000:2500,.16));
  for(const f of S.F){f.vx*=Math.exp(-.35*dt);f.vy*=Math.exp(-.35*dt);f.x+=f.vx*dt;f.y+=f.vy*dt;f.rot+=dt*8;f.life-=dt;if(f.x<LR||f.x>W-LR){f.vx*=-1;f.x=Math.max(LR,Math.min(W-LR,f.x))}f.tr.push([f.x,f.y]);if(f.tr.length>8)f.tr.shift()}S.F=S.F.filter(f=>f.life>0&&f.y>-40);
  const i=w.q.findIndex(x=>x[0]>ph),q1=w.q[i>0?i-1:i<0?w.q.length-1:0],q2=i>0?w.q[i]:q1;if(q1&&Math.abs(q1[0]-ph)<600){const z=q2[0]>q1[0]?(ph-q1[0])/(q2[0]-q1[0]):0,L=j=>q1[j]+(q2[j]-q1[j])*z;V.x=L(1);V.y=L(2)*k;V.s=Math.max(0,Math.min(1,L(3)/100));V.heat=Math.max(0,Math.min(1,L(4)/100));V.dir=q1[5]?1:-1;V.R=Math.max(10,Math.min(140,q1[6]))}else V.s=0;humSet(w.ph-(old??w.ph)>0?V.s:0);
  vwApply(a,ph,k);/* 用同一組燈籠的那份，換組時狀態才不會慢半拍 */vwPlay(w,ph,k,dt);const sp=new Map(A.L.filter(x=>x.length>6).map(x=>[x[0],x]));
  if(w.ks.length>1){ // 天燈：被捲住的用遊戲原本的力學轉，其他照朋友手機記下的路線走
    const j=w.ks.findIndex(x=>x[1]>ph),s2=j<0?w.ks[w.ks.length-1]:w.ks[j],s1=j>0?w.ks[j-1]:s2,z=s2[1]>s1[1]&&s2[1]-s1[1]<900?(ph-s1[1])/(s2[1]-s1[1]):0,by=new Map(S.L.map(l=>[l.wi,l])),out=[],cr=capR();
    for(const[id,t]of w.K){const p=t.p.get(s1[0]);if(!p)continue;if(w.gone.has(id)){if(ph-w.gone.get(id)<600)continue;w.gone.delete(id)}/* 過了半秒還有路線，表示甩出去的不是這盞，放回來 */const q=t.p.get(s2[0])||p,tx=p[0]+(q[0]-p[0])*z,ty=(p[1]+(q[1]-p[1])*z)*k;
      const l=by.get(id)||{wi:id,x:tx,y:ty,vx:0,vy:0,rot:0};l.c=t.c?'g':'r';{const s=sp.get(id);l.charm=s&&s[4]>0&&s[4]<4?s[4]|0:0;l.rb=s?s[5]:0;l.ttl=s?Math.max(0,Math.min(5,s[6]/10-(ph-A.m)/1000)):0}const ox=l.x,oy=l.y;
      if(V.s>.12&&Math.hypot(tx-V.x,ty-V.y)<cr){const dx=l.x-V.x,dy=l.y-V.y,d=Math.hypot(dx,dy)||1,nx=dx/d,ny=dy/d,tv=V.dir*(180+V.s*420),rad=-(d-V.R*.55)*6,e=Math.min(1,dt*5);l.vx+=(-ny*tv+nx*rad-l.vx)*e;l.vy+=(nx*tv+ny*rad-l.vy)*e;l.x+=l.vx*dt;l.y+=l.vy*dt}
      else{const e=1-Math.exp(-dt*9);l.x+=(tx-l.x)*e;l.y+=(ty-l.y)*e;if(dt>0){l.vx=(l.x-ox)/dt;l.vy=(l.y-oy)/dt}}
      l.x=Math.max(LR,Math.min(W-LR,l.x));l.rot+=(l.vx/400-l.rot)*Math.min(1,dt*5);out.push(l)}
    S.L=out}else{
  const C=w.ps.filter(o=>o.m<=ph+400).pop()||A,by=new Map(S.L.map(l=>[l.wi,l]));S.L=C.L.map(x=>{const l=by.get(x[0])||{wi:x[0],x:x[1],y:x[2]*k,rot:0,vx:0,vy:0};l.c=x[3]?'g':'r';l.x+=(x[1]-l.x)*Math.min(1,dt*6);l.y+=(x[2]*k-l.y)*Math.min(1,dt*6);return l})}
  S.wave=Math.max(1,Math.min(999,A.w|0));$('sc').textContent=vf(num(A.s));$('tm').textContent=num(A.t,999);$('tm').className=A.t<10?'low':'';$('wv').textContent=`第 ${S.wave} 關`+(S.vst&&S.mods.length?'・'+S.mods.map(m=>MODS.find(x=>x.id===m).n).join('＋'):'');vwSay(A.p?`${nm} 正在挑卡…`:now-w.at>6000?`等 ${nm} 的畫面…`:`正在看 ${nm} 打（會慢幾秒）`)}

