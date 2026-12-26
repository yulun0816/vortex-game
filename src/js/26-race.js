const RACE_NAMES=['暖身','燈海','奇遇','迷你王','滿天燈','煙火祭'];
const RACE_EVENTS=[['西北雨','熱度累積減半'],['鹽水蜂炮','鞭炮加倍'],['財神駕到','天燈與目標全變金色']];
/* 小風稱號，由難到易。同一局達成的全部收藏，結算只秀最前面那個。n 會存進 vortex_titles，不能改名 */
const TITLES=[
 {n:'一分鐘傳奇',h:'極速突破十萬分',f:'smug',t:'六十秒就把整座山點亮了！',ok:s=>s.fast&&s.score>=100000},
 {n:'煙火大師',h:'一甩點亮十六盞',f:'shock',t:'這一甩比跨年煙火還熱鬧！',ok:s=>s.recordLit>=16},
 {n:'冰火使者',h:'三次冰火融合',f:'happy',t:'一下冷一下熱，我要穿哪件？',ok:s=>s.fusions>=3},
 {n:'風之藝術家',h:'連續完美六次',f:'smug',t:'這節奏，我都想跟著跳舞了！',ok:s=>s.wind.best>=6},
 {n:'超級颱風',p:'wind_awake',h:'自己把風力集滿 100',f:'shock',t:'差點連我都一起捲上天！',ok:s=>s.wind.natural===4},
 {n:'追燈高手',h:'使用三盞特殊燈',f:'happy',t:'哪盞會發光，你一眼就找到了！',ok:s=>s.wind.used>=3},
 {n:'天燈吸塵器',h:'一次吸入九盞',f:'shock',t:'你想把整個平溪都吸進來嗎？',ok:s=>s.maxFling>=9},
 {n:'熱血旋風',h:'失控三次',f:'meh',t:'下次看到綠光，就趁機放手吧！',ok:s=>s.ov>=3},
 {n:'點燈好手',h:'點亮燈籠',f:'happy',t:'看！整片夜空都亮起來了。',ok:s=>s.lit>=1},
 {n:'初來的微風',h:'完成一局',f:'happy',t:'畫個圈，手指往上時放開！',ok:()=>true}];
/* 一甩點亮幾盞的評價 */
const BRAVO=[[5,'漂亮'],[8,'好手感'],[12,'太神了'],[16,'完美一擊'],[20,'傳說一甩']];
let ticket=null,fastLoad=0;
function titleShelf(){
  const have=store.get('vortex_titles',[]),list=TITLES.slice().reverse();
  $('shelf').innerHTML='<summary>小風稱號　'+list.filter(t=>have.includes(t.n)).length+' / '+list.length+'</summary><div class="chips">'+list.map(t=>have.includes(t.n)?'<span class="syn">★ '+t.n+'</span>':'<span>'+t.h+'</span>').join('')+'</div>'+'<p>十王稱號</p><div class="chips">'+rushTitles().map(t=>have.includes(t.n)?'<span class="syn">★ '+t.n+'</span>':'<span>'+t.h+'</span>').join('')+'</div>'+wShelf()+advShelf()
}
function wShelf(){const q=store.get('vortex_wbadge',{}),a=q&&typeof q==='object'&&!Array.isArray(q)?Object.keys(q).filter(w=>/^\d{8}$/.test(w)&&q[w]).sort().reverse():[];
  return a.length?'<p style="margin:10px 0 4px"><b>世界王收藏</b></p><div class="chips">'+a.flatMap(w=>['win','top','join'].filter(r=>q[w][r]).map(r=>`<span class="syn">${r==='win'?'★ ':''}${esc(wTitle(+w,r,q[w].b))}</span>`)).join('')+'</div>':''}
function raceMenu(invite=null){
  mode='start';endStroke();S=null;
  ticket={day:invite?.day||today(),goal:invite?.goal||0};
  const pool=Object.keys(PATHS).filter(k=>k!=='freeze'),random=mk(ticket.day+705);
  const list=Array.from({length:3},()=>pool.splice(Math.floor(random()*pool.length),1)[0]);ticket.list=list;
  $('raceGoal').textContent=ticket.goal?'好友挑戰 · 超越 '+fmt(ticket.goal)+' 分':'選一種流派，點下去就開跑！';
  $('racePick').innerHTML=list.map(k=>'<button class="sec" data-race="'+k+'">'+PATHS[k][0]+'流<small>'+PATHS[k][1]+'</small></button>').join('');
  show('race');$('race').scrollTop=0
}
$('goRace').onclick=()=>raceMenu(INV);
$('racePick').onclick=e=>{const b=e.target.closest('[data-race]');if(!b||!ticket)return;ticket.path=b.dataset.race;begin('fast')};
$('raceTop').onclick=()=>{show('board');tab('fast')};
addEventListener('hashchange',()=>{if(mode==='start'||mode==='over')inviteRace()});
function inviteRace(){
  const m=location.hash.match(/^#race-(\d{8})-(\d{1,8})$/);
  if(m){history.replaceState(null,'',location.href.split('#')[0]);INV=+m[2]?{day:+m[1],goal:+m[2]}:null;raceMenu({day:+m[1],goal:+m[2]})}
}
function raceUrl(){return 'https://yulun0816.github.io/vortex-game/#race-'+S.fast.day+'-'+S.score}
function raceStart(){
  const {day,goal,path}=ticket;S.m.off=(ticket.list||[]).slice();S.m.pick=[path];
  S.fast={day,goal,path,rank:day===today(),start:performance.now(),now:0,hold:null,settle:false,phase:-1,round:0,event:Math.floor(mk(day+92)()*3)};
  S.paths=[path];S.kin=[];S.mods=[];S.mx=[];S.sway={a:16,sp:.8,ph:0};
  S.en=.5;S.taken=[];S.wave=1;S.wind.wait=2;
  raceClock(S.fast.start)
}
function raceGrid(){
  const r=S.fast,p=r.phase,random=mk(r.day+p*137+(++r.round)*31);
  // 還在飛的那一甩如果打中過，連續命中照算
  for(const q of new Set(S.F.map(f=>f.grp)))if(q.hits){S.bestStreak=Math.max(S.bestStreak,++S.streak);coachThrow(q)}
  clearGridEffects();S.fm=null;S.drop=.62;S.tg=[];S.refill=.7;
  const boss=p===3&&!r.beat,rows=boss?1:p>=4?5:p===0?2:3;
  if(boss)S.tg.push({k:'boss',bt:'king',bx:200,by:112,r:42,hp:12,mhp:12,lit:0,glow:0,ps:800});
  for(let i=0;i<rows*6;i++){
    const k=random()<(p===5?.24:p===2&&r.event===1?.2:.1)?'boom':'n';
    S.tg.push({k,bx:42+63*(i%6),by:(boss?212:76)+Math.floor(i/6)*48,c:p===2&&r.event===2||random()<.45?'g':'r',hp:1,mhp:1,lit:0,glow:0})
  }
  if(p===2&&r.event===2)for(const l of S.L)l.c='g';
  if(boss)S.bossT=3;
  $('wv').textContent='極速 · '+(p===2?RACE_EVENTS[r.event][0]:RACE_NAMES[p])
}
const RACE_GRACE=.35; // 換場時，還在飛的天燈最多再算這麼久
function raceClock(now){
  const r=S.fast;if(r.adv)return;/* 冒險可以暫停，時間在 advTick() 算 */now=Math.max(now,r.now);const gap=r.now?now-r.now:0;r.now=now;
  const elapsed=Math.max(0,(now-r.start)/1000);
  S.time=Math.max(0,(r.len||60)-elapsed);
  if(elapsed>=(r.len||60)||r.over){$('tm').textContent='0';end();return}
  const left=Math.ceil(S.time);if(left<=3&&r.cd!==left){r.cd=left;tone(660+(3-left)*110,.12,'square',.06)}
  const p=Math.floor(elapsed/10);
  if(r.world||p<=r.phase)return;
  // 剛過換場時間：等最後一甩落定。切到背景回來（畫面停超過一秒）就直接到當下的階段
  if(p===r.phase+1&&elapsed-p*10<RACE_GRACE&&gap<1000&&(S.F.length||S.pend>0)){r.settle=true;return}
  raceNext(p)
}
function raceNext(p){
  const r=S.fast;
  r.settle=false;r.phase=p;r.round=0;S.wave=p+1;texts=[];
  if(p===1)S.wind.wait=0;
  if(p===5){S.wind.power=100;S.wind.lv=S.wind.peak=4;S.wind.rush=10;S.fever=10;S.cheer=T+1}
  raceGrid();windNote(S.wind,['畫圈吸燈 · 往上甩','燈海 · 追發光的天燈',RACE_EVENTS[r.event].join(' · '),'十秒內擊倒王 · 加 800 分','滿天燈 · 挑戰一甩十六盞','最後十秒 · 超級颱風'][p]);
  tone(440+p*80,.18,'triangle',.08);raceFire()
}
/* 等落定時放手：記住方向、吸到哪幾盞、是不是完美，換好場馬上射出去 */
function raceHold(C){
  S.fast.hold={C,v:{...V},vx:{...vx0},fused:S.fused,tz:inPZ(),nr:nearPZ()};
  for(const l of C)l.held=1;
  S.fused=false;S.turn=null;V.s=0;V.heat=0
}
function raceFire(){
  const r=S.fast,h=r.hold;r.hold=null;if(!h)return;
  for(const l of h.C)l.held=0;
  const now=[V,vx0,S.fused,S.turn];V=h.v;vx0=h.vx;S.fused=h.fused;S.drop=.34;
  r.fire=h;fling();r.fire=null;
  if(down)[V,vx0,S.fused,S.turn]=now // 玩家已經在畫下一圈了，還給他
}
