/* ---------- daily missions ---------- */
const wkId=(d=new Date())=>{const x=new Date(d.getFullYear(),d.getMonth(),d.getDate());x.setDate(x.getDate()-((x.getDay()+6)%7));return x.getFullYear()*10000+(x.getMonth()+1)*100+x.getDate()};
const MT=[
 {id:'ice',n:k=>`今天點亮 ${k} 盞冰燈籠`,ks:[15,25,40]},
 {id:'wave',n:k=>`單局打到第 ${k} 關`,ks:[4,5,7]},
 {id:'fling',n:k=>`一次甩出 ${k} 盞天燈`,ks:[6,8,10]},
 {id:'streak',n:k=>`單局連續命中 ${k} 次`,ks:[5,7,10]},
 {id:'boss',n:k=>`今天打倒 ${k} 隻燈籠王`,ks:[1,2,3]},
 {id:'cast',n:k=>`今天施放 ${k} 次主動技能`,ks:[3,6,10]},
 {id:'combo',n:k=>`今天湊出 ${k} 個組合`,ks:[1,2,4]},
 {id:'lit',n:k=>`今天點亮 ${k} 盞燈籠`,ks:[80,150,250]},
 {id:'dscore',n:k=>`每日挑戰拿到 ${k} 分`,ks:[3000,6000,10000]},
 {id:'pure',n:k=>`今天甩出 ${k} 次純色`,ks:[3,6,10]}];
function dmLoad(){const d=store.get('vortex_dm',{});return d&&d.d===today()&&Array.isArray(d.done)?d:{d:today(),done:[]}}
let DM=dmLoad(),mdone=store.get('vortex_mdone',0);
function missions(){const r=mk(today()*7+3),pool=MT.slice(),out=[];for(let i=0;i<3;i++){const t=pool.splice(Math.floor(r()*pool.length),1)[0];out.push({...t,k:t.ks[i]})}return out}
function dm(k,v,isMax){if(!S||S.rush||S.tut||S.fast)return;dmAdd(k,v,isMax)}
function dmAdd(k,v,isMax){if(DM.d!==today())DM=dmLoad();DM[k]=isMax?Math.max(DM[k]||0,v):(DM[k]||0)+v;
  for(const m of missions())if(!DM.done.includes(m.id)&&(DM[m.id]||0)>=m.k){DM.done.push(m.id);mdone++;store.set('vortex_mdone',mdone);store.set('vortex_dm',DM);
    toast('今日任務完成：'+m.n(m.k));texts.push({x:W/2,y:200,s:'任務完成！',l:1.6,c:'#9ff0c0',big:1});tone(784,.25,'triangle',.12);setTimeout(()=>tone(1046,.3,'triangle',.12),120);
    if(mdone>=7)ach('m3');if(mdone>=20)ach('m10');if(mdone>=50)ach('m25')}}
function missUI(){if(DM.d!==today())DM=dmLoad();const ms=missions();
  $('mlist').innerHTML=ms.map(m=>{const v=Math.min(DM[m.id]||0,m.k),ok=DM.done.includes(m.id);return`<div><span><b>${ok?'完成　':''}${m.n(m.k)}</b><small>${v} / ${m.k} · ${['lit','boss','fling','streak','cast','pure'].includes(m.id)?'極速完賽也算':m.id==='dscore'?'限每日挑戰':'極速不計'}</small><div class="bar"><i style="width:${v/m.k*100}%"></i></div></span>${ok?'<small style="color:#3aa8a0;font-weight:900">已完成</small>':''}</div>`}).join('');
  const nx=[[7,'星星款'],[20,'愛心款'],[50,'月亮款']].find(([n])=>mdone<n);$('mnote').textContent=`累積完成 ${mdone} 個任務`+(nx?`，再 ${nx[0]-mdone} 個解鎖「${nx[1]}」`:'，任務造型全部解鎖！')}
let got=store.get('vortex_ach',{}),skin=store.get('vortex_skin','def');if(!SKIN[skin])skin='def';if(!ACT[act]||!open(act))act='eye';
function vsWin(){if(!S||S.vsW)return;S.vsW=1;const n=store.get('vortex_vsw',0)+1;store.set('vortex_vsw',n);if(n>=3)ach('vswin')}
function ach(id){if(S?.rush||S?.fast||got[id]||S?.tut&&id!=='tut')return;const a=ACH.find(x=>x.id===id);if(!a)return;got[id]=1;store.set('vortex_ach',got);
  toast(`成就解鎖：${a.n}　獲得「${SKIN[a.sk].n}」天燈`);tone(988,.3,'triangle',.12);setTimeout(()=>tone(1318,.4,'triangle',.12),130)}

/* ---------- sound & haptics ---------- */
function ac(){try{actx=actx||new (window.AudioContext||window.webkitAudioContext)();if(actx.state==='suspended')actx.resume()}catch(e){}if(SET.bgm)bgmStart();return muted?null:actx}
/* ---------- background music (procedural, A minor pentatonic) ---------- */
let bgmT=null,mg=null,nextT=0,st16=0,hatBuf=null;
const mtof=m=>440*Math.pow(2,(m-69)/12);
const MEL=[[0,null,3,null,5,null,7,5,null,3,null,0,null,null,-2,null,0,null,3,null,5,7,null,10,null,7,5,null,3,null,null,null],
 [7,null,null,5,7,null,10,null,12,null,10,7,null,5,null,null,3,null,5,null,7,null,5,3,null,0,null,null,-2,null,0,null],
 [12,null,10,null,7,null,10,12,null,null,15,null,12,null,10,null,7,null,5,null,7,null,3,null,5,null,null,3,0,null,null,null]];
function bgmStart(){const a=actx;if(!a||bgmT||!SET.bgm)return;try{mg=a.createGain();mg.gain.value=.06;mg.connect(a.destination);nextT=a.currentTime+.1;bgmT=setInterval(bgmTick,90)}catch(e){}}
function bgmStop(){clearInterval(bgmT);bgmT=null;try{mg&&mg.disconnect()}catch(e){}mg=null}
function bnote(f,t,d,type,v){const a=actx,o=a.createOscillator(),gn=a.createGain();o.type=type;o.frequency.value=f;gn.gain.setValueAtTime(.0001,t);gn.gain.linearRampToValueAtTime(v,t+.02);gn.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(gn).connect(mg);o.start(t);o.stop(t+d+.05)}
function bhat(t){const a=actx;if(!hatBuf){const n=a.sampleRate*.05;hatBuf=a.createBuffer(1,n,a.sampleRate);const d=hatBuf.getChannelData(0);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*(1-i/n)}const s=a.createBufferSource(),f=a.createBiquadFilter(),gn=a.createGain();s.buffer=hatBuf;f.type='highpass';f.frequency.value=6000;gn.gain.value=.25;s.connect(f).connect(gn).connect(mg);s.start(t)}
function bgmTick(){const a=actx;if(!a||!mg)return;try{const spb=60/(mode==='play'?112:86)/2;
  while(nextT<a.currentTime+.3){const i=st16%32,bar=Math.floor(st16/16),root=[57,53,55,52][bar%4];
    if(i%8===0)bnote(mtof(root-24),nextT,spb*7,'triangle',.55);
    if(i%16===0)[0,7,12].forEach(k=>bnote(mtof(root-12+k),nextT,spb*14,'sine',.12));
    const m=MEL[Math.floor(st16/64)%MEL.length][i];if(m!=null)bnote(mtof(69+m),nextT,spb*1.8,'sine',.32);
    if(mode==='play'&&i%2===1)bhat(nextT);
    nextT+=spb;st16++}}catch(e){}}
addEventListener('pointerdown',()=>{if(SET.bgm&&!bgmT){try{actx=actx||new (window.AudioContext||window.webkitAudioContext)();if(actx.state==='suspended')actx.resume()}catch(e){}bgmStart()}});
function tone(fq,d,type='sine',v=.14){const a=ac();if(!a)return;try{const o=a.createOscillator(),gn=a.createGain(),t=a.currentTime;o.type=type;o.frequency.setValueAtTime(fq,t);gn.gain.setValueAtTime(v,t);gn.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(gn).connect(a.destination);o.start(t);o.stop(t+d+.02)}catch(e){}}
function noise(d,f0,f1,v){const a=ac();if(!a)return;try{const n=a.sampleRate*d,b=a.createBuffer(1,n,a.sampleRate),dd=b.getChannelData(0);for(let i=0;i<n;i++)dd[i]=(Math.random()*2-1)*(1-i/n);const s=a.createBufferSource(),f=a.createBiquadFilter(),gn=a.createGain(),t=a.currentTime;s.buffer=b;f.type='bandpass';f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(f1,t+d);gn.gain.value=v;s.connect(f).connect(gn).connect(a.destination);s.start()}catch(e){}}
let hum=null;
function humSet(s){const a=actx;if(!a)return;try{if(!hum){const o=a.createOscillator(),f=a.createBiquadFilter(),gn=a.createGain();o.type='sawtooth';o.frequency.value=60;f.type='lowpass';f.frequency.value=300;gn.gain.value=0;o.connect(f).connect(gn).connect(a.destination);o.start();hum={o,gn,f}}hum.gn.gain.setTargetAtTime(muted?0:s*.06,a.currentTime,.05);hum.o.frequency.setTargetAtTime((V.dir<0?80:50)+s*90,a.currentTime,.05);hum.f.frequency.setTargetAtTime(200+s*900,a.currentTime,.05)}catch(e){}}
function buzz(p){if(!SET.vib||reduced())return;try{navigator.vibrate&&navigator.vibrate(p)}catch(e){}}
function toast(m){const e=$('toast');e.textContent=m;e.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>e.classList.remove('on'),2200)}

