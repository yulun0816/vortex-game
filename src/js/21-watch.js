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
const vwOn=()=>!!(VS&&VS.wv&&VS.players.some(p=>!p.me&&!p.off&&p.st==='done'));
function vwRec(){const on=vwOn();if(!on)return; // 不清掉 S.wr：編號要接著算，看的人斷線再回來才接得上
  const now=Math.round(performance.now()),r=S.wr||(S.wr={t:0,q:[],e:[],F:[],lit:[],tg:null,n:0});
  if(r.tg!==S.tg){r.tg=S.tg;r.g=now;r.lit=S.tg.map(t=>!!t.lit)}
  S.tg.forEach((t,i)=>{if(t.lit&&!r.lit[i]){r.lit[i]=true;r.e.push([now,r.g,i])}});
  for(const f of S.F)if(!f.wz){f.wz=1;r.F.push([now,f.x|0,f.y|0,f.vx|0,f.vy|0,f.c==='g'?1:0,f.cold?1:0])}
  vwTrack(r,now);if(now-r.t<100)return;r.t=now;r.q.push([now,V.x|0,V.y|0,Math.round(V.s*100),Math.round(V.heat*100),V.dir<0?0:1,V.R|0]);
  for(const k of['q','e','F']){while(r[k].length&&now-r[k][0][0]>5000)r[k].shift()}if(r.F.length>70)r.F.splice(0,r.F.length-70)}
function vwPack(){const r=S&&S.wr;if(!r||!S.vs||!vwOn()||(mode!=='play'&&mode!=='pick'))return undefined;
  const tg=S.tg.slice(0,60).map(t=>t.k==='boss'?[9,t.x|0,t.y|0,(t.lit?1:0)+(t.sh?8:0),Math.ceil(t.hp),t.mhp,t.r|0,BOSS.findIndex(b=>b.id===t.bt),t.seg||0,t.rope||0,t.side||0]:[Math.max(0,VWK.indexOf(t.k)),t.x|0,t.y|0,(t.lit?1:0)+(t.c==='g'?2:0)+(t.rope?4:0)+(t.bub?16:0),t.hp||0,t.mhp||1]);
  const o={m:Math.round(performance.now()),t:Math.ceil(S.time),w:S.wave,s:S.score,p:mode==='pick'?1:0,h:H,g:r.g,T:tg,ks:r.ks||[],K:r.K?[...r.K.values()]:[],P:r.P||[],L:S.L.slice(0,26).map(l=>[l.wi||(l.wi=++r.n),l.x|0,l.y|0,l.c==='g'?1:0]),q:r.q,e:r.e,F:r.F};
  let s=JSON.stringify(o);if(s.length>7800){o.P=o.P.slice(-6);s=JSON.stringify(o)}if(s.length>7800){o.F=o.F.slice(-20);o.q=o.q.filter((x,i)=>i%2);s=JSON.stringify(o)}if(s.length>7800){o.ks=o.K=o.P=[];s=JSON.stringify(o)}return s.length>7800?undefined:s}
/* 收下一份：不是數字的全部擋掉 */
function vwIn(){if(!VW)return;const p=VS&&VS.players.find(p=>p.k===VW.k);VW.p=p;if(!p||typeof p.v!=='string'||!p.v||p.v===VW.raw)return;VW.raw=p.v;let o;try{o=JSON.parse(p.v)}catch(e){return}
  const rows=(a,n,max)=>Array.isArray(a)&&a.length<=max&&a.every(x=>Array.isArray(x)&&x.length>=n&&x.length<=11&&x.every(v=>typeof v==='number'&&isFinite(v)&&Math.abs(v)<1e12));
  if(!o||!['m','t','w','s','h','g'].every(k=>typeof o[k]==='number'&&isFinite(o[k]))||!rows(o.T,6,60)||!rows(o.L,4,26)||!rows(o.q,7,80)||!rows(o.e,3,80)||!rows(o.F,7,90))return;
  const str=(x,m)=>typeof x==='string'&&x.length<=m&&x.length%3===0&&/^[\w-]*$/.test(x),nm=x=>typeof x==='number'&&isFinite(x);
  if(!(Array.isArray(o.ks)&&o.ks.length<=60&&o.ks.every(x=>Array.isArray(x)&&x.length===2&&x.every(nm))&&Array.isArray(o.K)&&o.K.length<=150&&o.K.every(x=>Array.isArray(x)&&nm(x[0])&&nm(x[2])&&str(x[3],180))&&Array.isArray(o.P)&&o.P.length<=60&&o.P.every(x=>Array.isArray(x)&&nm(x[0])&&nm(x[1])&&str(x[2],180))))o.ks=o.K=o.P=[]; // 朋友的版本比較舊，或格式不對：用原本的方式播
  const l=VW.ps[VW.ps.length-1];if(l&&o.m<=l.m){if(l.m-o.m>20000){VW.ps=[];VW.base=1e15;VW.nd=[];VW.ks=[];VW.P=[];VW.K.clear();VW.ph=null}else return}
  {const n=performance.now(),d=n-o.m;if(l){VW.nd.push(n-l.m);if(VW.nd.length>12)VW.nd.shift()}VW.base=Math.min(VW.base,d);VW.at=n}
  for(const x of o.ks)if(!VW.ks.length||x[0]>VW.ks[VW.ks.length-1][0])VW.ks.push(x);
  for(const x of o.K){let t=VW.K.get(x[0]);if(!t)VW.K.set(x[0],t={c:x[1],p:new Map(),z:0});for(let i=0;i*3<x[3].length;i++)if(!t.p.has(x[2]+i)){t.p.set(x[2]+i,vDec(x[3],i));t.z=Math.max(t.z,x[2]+i)}}
  for(const x of o.P)if(!VW.P.length||x[0]>VW.P[VW.P.length-1][0])VW.P.push(x);
  VW.ks=VW.ks.filter(x=>x[1]>o.m-16000);VW.P=VW.P.filter(x=>x[0]>o.m-16000);if(VW.ks.length)for(const[w,t]of VW.K)if(t.z<VW.ks[0][0])VW.K.delete(w);
  VW.ps.push(o);if(VW.ps.length>14)VW.ps.shift();const merge=(k,id)=>{for(const x of o[k]){const i=id(x);if(!VW.seen.has(i)){VW.seen.add(i);VW[k].push(x)}}VW[k]=VW[k].filter(x=>x[0]>o.m-16000)};
  merge('q',x=>'q'+x[0]);merge('F',x=>'F'+x.join());for(const x of o.e)VW.lit[x[1]+':'+x[2]]=x[0]}
function vwOpen(k){if(!VS||!S||mode!=='over'||VW)return;VW={k,gone:new Set(),base:1e15,nd:[],D:0,ks:[],P:[],K:new Map(),ps:[],q:[],F:[],lit:{},seen:new Set(),ph:null,at:performance.now(),S0:S,p:null,g:null};
  S={...S,tg:[],L:[],F:[],mods:[],mx:[],kin:[],ev:null,fm:null,beam:null,bolts:[],zap:null,phx:null,hole:null,eye:0,frost:0,fever:0,storm:0,homing:0,blaze:0,surge:0,midas:0,laser:0,mirror:0,streak:0,shield:0,syn:{},wind:null,bud:null,boss:null,cl:[],drop:0,sk:0,goal:null,tw:null};
  parts=[];texts=[];endStroke();V.s=0;V.heat=0;mode='watch';$('over').classList.remove('on');$('vsbar').innerHTML='';$('vwBar').style.display='';$('bl').textContent='觀戰';$('bs').textContent='';vwIn();vwSay('正在連到朋友的畫面…')}
function vwStop(){if(!VW)return;S=VW.S0;VW=null;V.s=0;V.heat=0;parts=[];texts=[];$('vwBar').style.display='none'}
function vwClose(){if(!VW)return;const w=S.wave;vwStop();mode='over';$('sc').textContent=S.score;$('tm').textContent=0;$('wv').textContent='第 '+S.wave+' 關';$('bl').textContent='對戰';$('over').classList.add('on');vsResult()}
function vwGone(x,y){let b=null,d=130;for(const l of S.L){const q=Math.hypot(l.x-x,l.y-y);if(q<d){d=q;b=l}}if(b){VW.gone.add(b.wi);S.L.splice(S.L.indexOf(b),1)}}// 甩出去的那盞，不要同時留在原地
const vwSay=s=>{const e=$('vwBar').firstChild;if(e.textContent!==s)e.textContent=s};
function vwTick(dt){const w=VW;if(!w)return;const p=w.p,over=!p||p.off||p.st==='done',now=performance.now(),nm=p?pn(p):'朋友';
  if(!VS||(over&&(!w.ps.length||w.ph>=w.ps[w.ps.length-1].m-60||now-w.at>12000)))return vwClose();
  if(!w.ps.length){vwSay(now-w.at>9000?`${nm}的遊戲還不能觀戰`:'正在連到朋友的畫面…');return}
  const end=w.ps[w.ps.length-1],old=w.ph;w.D=w.nd.length<3?2500:Math.max(VWD,Math.min(VWX,w.nd.slice().sort((a,b)=>b-a)[w.nd.length>5?1:0]-w.base+250))/* 只卡一次的不算，不然會一直晚下去 */;const goal=now-w.base-w.D;
  if(old==null)w.ph=end.m-2600;else if(Math.abs(goal-old)>8000)w.ph=Math.min(end.m,goal);else{const left=end.m-old;w.ph=Math.min(end.m,old+dt*1000*Math.min(1+Math.max(-.08,Math.min(.1,(goal-old)/4000)),over?1:Math.max(.15,left/400)))}
  const ph=w.ph,A=w.ps.filter(o=>o.m<=ph).pop()||w.ps[0],k=H/Math.max(300,Math.min(1200,A.h));
  const gs=[...new Set(w.ps.map(o=>o.g))].sort((a,b)=>a-b),g=gs.filter(x=>x<=ph).pop()??gs[0],same=w.ps.filter(o=>o.g===g),N=same[same.length-1],a=same.filter(o=>o.m<=ph).pop()||same[0],b=same.find(o=>o.m>ph)||a,u=b.m>a.m?Math.max(0,Math.min(1,(ph-a.m)/(b.m-a.m))):0;
  const fresh=w.g!==g;if(fresh){w.g=g;S.tg=N.T.map(x=>x[0]===9?{k:'boss',bt:(BOSS[x[7]]||BOSS[0]).id,seg:x[8],side:x[10]||0,lit:0,glow:0}:{k:VWK[x[0]]||'n',lit:0,glow:0});for(const t of S.tg)if(t.k==='boss')preBoss(t.bt)}
  const pr=w.P.filter(x=>x[1]===g),pi=pr.findIndex(x=>x[0]>ph),p1=pi<0?pr[pr.length-1]:pr[Math.max(0,pi-1)],p2=pi<0?p1:pr[pi],pz=p1&&p2[0]>p1[0]&&p2[0]-p1[0]<1500?Math.max(0,Math.min(1,(ph-p1[0])/(p2[0]-p1[0]))):0;
  S.tg.forEach((t,i)=>{const n=N.T[i],x=a.T[i]||n,y=b.T[i]||x;if(!n)return;if(p1&&p1[2].length>i*3&&p2[2].length>i*3){const A=vDec(p1[2],i),B=vDec(p2[2],i);t.x=A[0]+(B[0]-A[0])*pz;t.y=(A[1]+(B[1]-A[1])*pz)*k}else{t.x=x[1]+(y[1]-x[1])*u;t.y=(x[2]+(y[2]-x[2])*u)*k}t.bx=n[1];const f=x[3];t.hp=x[4];t.mhp=n[5];t.sh=!!(f&8);t.rope=t.k==='boss'?x[9]||0:f&4?1:0;t.bub=f&16?1:0;t.c=f&2?'g':'r';if(t.k==='boss')t.r=Math.max(10,Math.min(80,x[6]));
    const at=w.lit[g+':'+i],on=at!=null?at<=ph:!!(x[3]&1);if(on&&!t.lit&&!fresh){t.glow=1;burst(t.x,t.y,t.c==='g'?'#ffd45a':'#ff8a5a',10)}t.lit=on?1:0;t.glow=Math.max(0,t.glow-dt*2)});
  for(const x of w.F)if(x[0]>(old??ph)&&x[0]<=ph)S.F.push({x:x[1],y:x[2]*k,vx:x[3],vy:x[4]*k,c:x[5]?'g':'r',cold:!!x[6],rot:0,tr:[],life:1.5,grp:{}}),vwGone(x[1],x[2]*k);
  for(const f of S.F){f.vx*=Math.exp(-.35*dt);f.vy*=Math.exp(-.35*dt);f.x+=f.vx*dt;f.y+=f.vy*dt;f.rot+=dt*8;f.life-=dt;if(f.x<LR||f.x>W-LR){f.vx*=-1;f.x=Math.max(LR,Math.min(W-LR,f.x))}f.tr.push([f.x,f.y]);if(f.tr.length>8)f.tr.shift()}S.F=S.F.filter(f=>f.life>0&&f.y>-40);
  const i=w.q.findIndex(x=>x[0]>ph),q1=w.q[i>0?i-1:i<0?w.q.length-1:0],q2=i>0?w.q[i]:q1;if(q1&&Math.abs(q1[0]-ph)<600){const z=q2[0]>q1[0]?(ph-q1[0])/(q2[0]-q1[0]):0,L=j=>q1[j]+(q2[j]-q1[j])*z;V.x=L(1);V.y=L(2)*k;V.s=Math.max(0,Math.min(1,L(3)/100));V.heat=Math.max(0,Math.min(1,L(4)/100));V.dir=q1[5]?1:-1;V.R=Math.max(10,Math.min(140,q1[6]))}else V.s=0;
  if(w.ks.length>1){ // 天燈：被捲住的用遊戲原本的力學轉，其他照朋友手機記下的路線走
    const j=w.ks.findIndex(x=>x[1]>ph),s2=j<0?w.ks[w.ks.length-1]:w.ks[j],s1=j>0?w.ks[j-1]:s2,z=s2[1]>s1[1]&&s2[1]-s1[1]<900?(ph-s1[1])/(s2[1]-s1[1]):0,by=new Map(S.L.map(l=>[l.wi,l])),out=[],cr=capR();
    for(const[id,t]of w.K){if(w.gone.has(id))continue;const p=t.p.get(s1[0]);if(!p)continue;const q=t.p.get(s2[0])||p,tx=p[0]+(q[0]-p[0])*z,ty=(p[1]+(q[1]-p[1])*z)*k;
      const l=by.get(id)||{wi:id,x:tx,y:ty,vx:0,vy:0,rot:0};l.c=t.c?'g':'r';const ox=l.x,oy=l.y;
      if(V.s>.12&&Math.hypot(tx-V.x,ty-V.y)<cr){const dx=l.x-V.x,dy=l.y-V.y,d=Math.hypot(dx,dy)||1,nx=dx/d,ny=dy/d,tv=V.dir*(180+V.s*420),rad=-(d-V.R*.55)*6,e=Math.min(1,dt*5);l.vx+=(-ny*tv+nx*rad-l.vx)*e;l.vy+=(nx*tv+ny*rad-l.vy)*e;l.x+=l.vx*dt;l.y+=l.vy*dt}
      else{const e=1-Math.exp(-dt*9);l.x+=(tx-l.x)*e;l.y+=(ty-l.y)*e;if(dt>0){l.vx=(l.x-ox)/dt;l.vy=(l.y-oy)/dt}}
      l.x=Math.max(LR,Math.min(W-LR,l.x));l.rot+=(l.vx/400-l.rot)*Math.min(1,dt*5);out.push(l)}
    S.L=out}else{
  const C=w.ps.filter(o=>o.m<=ph+400).pop()||A,by=new Map(S.L.map(l=>[l.wi,l]));S.L=C.L.map(x=>{const l=by.get(x[0])||{wi:x[0],x:x[1],y:x[2]*k,rot:0,vx:0,vy:0};l.c=x[3]?'g':'r';l.x+=(x[1]-l.x)*Math.min(1,dt*6);l.y+=(x[2]*k-l.y)*Math.min(1,dt*6);return l})}
  S.wave=Math.max(1,Math.min(999,A.w|0));$('sc').textContent=vf(num(A.s));$('tm').textContent=num(A.t,999);$('tm').className=A.t<10?'low':'';$('wv').textContent=`第 ${S.wave} 關`;vwSay(A.p?`${nm} 正在挑卡…`:now-w.at>6000?`等 ${nm} 的畫面…`:`正在看 ${nm} 打（會慢幾秒）`)}

