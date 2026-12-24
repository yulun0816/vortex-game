const RQ=(k,n,t)=>({t,ok:()=>(rec[k]||0)>=n,prog:()=>`最佳 ${rec[k]||0}/${n}`});
const CT=(get,n,t)=>({t,ok:()=>get()>=n,prog:()=>`${Math.min(get(),n)}/${n}`});
const BKN={king:'燈籠王',rabbit:'月兔燈',dragon:'舞龍燈',ice:'冰燈后',horse:'走馬燈',ingot:'金元寶',twins:'雙子燈',mother:'天燈母',thunder:'雷公燈',lion:'舞獅燈'},
 BK=(id,n)=>{const k=()=>(store.get('vortex_bst',{})[id]||{}).k||0;return{t:`打倒「${BKN[id]}」${n>1?` ${n} 次`:''}（無限第 ${(Object.keys(BKN).indexOf(id)+1)*5} 關或故事第 ${Object.keys(BKN).indexOf(id)+1} 章）`,ok:()=>k()>=n,prog:()=>`${Math.min(k(),n)}/${n}`}};
/* 傳說技能要同時達成兩個條件 */
const BOTH=(...q)=>({t:q.map(x=>x.t.replace(/（無限.*?）/,'')).join('，而且'),ok:()=>q.every(x=>x.ok()),prog:()=>q.map(x=>x.prog()).join('，')});
const stN=()=>Object.values(store.get('vortex_story4',{})).reduce((a,b)=>a+(+b||0),0),bkAll=n=>Object.keys(BKN).filter(k=>((store.get('vortex_bst',{})[k]||{}).k||0)>=n).length;
const LOCK={eye:null,
 rain:BK('king',1),blaze:BK('king',5),rewind:BK('rabbit',1),scis:BK('rabbit',3),frost:BK('ice',1),ward:BK('king',10),
 fire:BK('dragon',1),meteor:BK('dragon',5),swarm:BK('horse',3),vac:BK('mother',1),bolt:BK('thunder',1),chain:BK('thunder',3),
 magnet:BOTH(BK('horse',10),RQ('wave',20,'單局打到第 20 關')),
 mirror:BOTH(BK('twins',8),RQ('pf',40,'單局完美放手 40 次')),
 midas:BOTH(BK('ingot',8),RQ('wave',25,'單局打到第 25 關')),
 storm:BOTH(BK('lion',8),RQ('score',300000,'單局拿到 30 萬分')),
 laser:BOTH(BK('thunder',12),RQ('wave',30,'單局打到第 30 關')),
 phoenix:BOTH(BK('dragon',15),CT(stN,200,'故事模式拿到 200 顆星')),
 hole:BOTH(CT(()=>bkAll(5),10,'10 種燈籠王各打倒 5 次'),RQ('wave',35,'單局打到第 35 關'))};
const LOCKO={ // 4.3 以前的解鎖條件，只用來保留玩家已經拿到的技能
 rewind:{t:'完成 5 天的每日挑戰',ok:()=>store.get('vortex_days',[]).length>=5,prog:()=>`${Math.min(store.get('vortex_days',[]).length,5)}/5 天`},
 rain:RQ('wave',8,'單局打到第 8 關'),
 frost:CT(()=>iceT,300,'累積點亮 300 盞冰燈籠'),
 bolt:CT(()=>total,4000,'累積點亮 4000 盞燈籠'),
 fire:CT(()=>boomT,300,'累積引爆 300 個鞭炮'),
 vac:CT(()=>bossK,10,'累積打倒 10 隻燈籠王'),
 midas:RQ('streak',20,'單局連續命中 20 次'),
 mirror:RQ('fling',12,'一次甩出 12 盞天燈'),
 storm:RQ('syn',3,'單局湊出 3 個隱藏組合'),
 magnet:RQ('score',25000,'單局拿到 25000 分'),
 blaze:CT(()=>total,1500,'累積點亮 1500 盞燈籠'),chain:CT(()=>bossK,25,'累積打倒 25 隻燈籠王'),laser:RQ('wave',20,'單局打到第 20 關')};
const TIER={eye:'入門',rain:'普通',rewind:'普通',blaze:'普通',scis:'普通',frost:'普通',ward:'普通',fire:'強力',meteor:'強力',swarm:'強力',vac:'強力',bolt:'強力',chain:'強力',magnet:'傳說',mirror:'傳說',midas:'傳說',storm:'傳說',laser:'傳說',phoenix:'傳說',hole:'傳說'};
const SKO={};for(const k in LOCK)if(store.get('vortex_sk_'+k,0))SKO[k]=1;
if(!store.get('vortex_mig35',0)){ // 3.5 提高門檻前，已經達到舊條件的技能保留
  const o={rewind:store.get('vortex_days',[]).length>=3,rain:rec.wave>=8,frost:iceT>=150,bolt:total>=1500,fire:boomT>=150,vac:bossK>=5,midas:rec.streak>=15,mirror:rec.fling>=12,storm:rec.syn>=3,magnet:rec.score>=25000,blaze:total>=600,chain:bossK>=10,laser:rec.wave>=20};
  for(const k in o)if(o[k]){SKO[k]=1;store.set('vortex_sk_'+k,1)}store.set('vortex_mig35',1)}
if(!store.get('vortex_mig43b',0)){for(const k in LOCKO)if(LOCKO[k]&&LOCKO[k].ok()){SKO[k]=1;store.set('vortex_sk_'+k,1)}store.set('vortex_mig43b',1)}
if(!store.get('vortex_mig48',0)){ // 4.8 傳說技能變難拿以前，已經達到舊條件的保留
  const o={magnet:BK('horse',1),midas:BK('ingot',1),mirror:BK('twins',1),storm:BK('lion',1),laser:BK('lion',3)};
  for(const k in o)if(o[k].ok()){SKO[k]=1;store.set('vortex_sk_'+k,1)}store.set('vortex_mig48',1)}
const open=k=>!LOCK[k]||!!SKO[k]||LOCK[k].ok();
let act=store.get('vortex_act','eye');
const SKIN={def:{n:'經典款'},star:{n:'星星款',sh:'star'},heart:{n:'愛心款',sh:'heart'},moon:{n:'月亮款',sh:'moon'},boba:{n:'珍奶款',sh:'boba'},bao:{n:'小籠包款',sh:'bao'},zong:{n:'肉粽款',sh:'zong'},chick:{n:'雞排款',sh:'chick'},cake:{n:'鳳梨酥款',sh:'cake'},dog:{n:'柴犬款',sh:'dog'},cat:{n:'橘貓款',sh:'cat'},leo:{n:'石虎款',sh:'cat',spots:1},bear:{n:'台灣黑熊款',sh:'bear'},goat:{n:'羊年款',ch:'羊'},ice:{n:'冰晶款'},gold:{n:'金箔款'},yuan:{n:'湯圓款'},fire:{n:'煙火款'},fu:{n:'福字款',ch:'福'},wind:{n:'風神款',ch:'風'},mochi:{n:'麻糬款',sh:'bao'},dragon:{n:'龍年款',ch:'龍'},snow:{n:'雪花款',ch:'雪'},horse:{n:'駿馬款',ch:'馬'},cai:{n:'招財款',ch:'財'},xi:{n:'雙喜款',ch:'囍'},an:{n:'平安款',ch:'安'},lei:{n:'雷霆款',ch:'雷'},shi:{n:'醒獅款',ch:'獅'},frog:{n:'樹蛙款'},mush:{n:'菇菇款'},owl:{n:'貓頭鷹款'},melon:{n:'西瓜款'},pine:{n:'鳳梨款'},tang:{n:'糖葫蘆款'},cloud:{n:'雲朵款'},whale:{n:'鯨魚款'},jelly:{n:'水母款'},rainb:{n:'彩虹款'},crown:{n:'皇冠款'},galax:{n:'星空款'},phx:{n:'鳳凰款'}};
const ACH=[
 {id:'tut',n:'出師',d:'完成新手教學',sk:'fu'},
 {id:'fling10',n:'一甩十盞',d:'一次甩出 12 盞天燈',sk:'goat'},
 {id:'coldboss',n:'冰封燈籠王',d:'用冷風打出燈籠王的最後一擊',sk:'ice'},
 {id:'streak8',n:'百發百中',d:'單局連續命中 20 次',sk:'gold'},
 {id:'combo',n:'組合大師',d:'累積發現 5 種能力組合',sk:'yuan'},
 {id:'s3000',n:'颱風之王',d:'單局拿到 20000 分',sk:'fire'},
 {id:'wave6',n:'越颳越遠',d:'單局打到第 10 關',sk:'boba'},
 {id:'boss1',n:'燈籠王剋星',d:'累積打倒 10 隻燈籠王',sk:'bao'},
 {id:'days3',n:'每日報到',d:'完成 7 天的每日挑戰',sk:'zong'},
 {id:'cast10',n:'大絕招',d:'一次主動技能點亮 15 盞燈籠',sk:'chick'},
 {id:'pure8',n:'純色控',d:'一次甩出 9 盞同色天燈',sk:'cake'},
 {id:'vswin',n:'好友剋星',d:'累積贏 3 場好友對戰',sk:'dog'},
 {id:'combo2',n:'雙重組合',d:'同一局啟動 3 個組合',sk:'cat'},
 {id:'ice15',n:'寒流來襲',d:'單局點亮 40 盞冰燈籠',sk:'leo'},
 {id:'s5000',n:'超級颱風王',d:'單局拿到 60000 分',sk:'bear'},
 {id:'m3',n:'任務新手',d:'累積完成 7 個每日任務',sk:'star'},
 {id:'m10',n:'任務達人',d:'累積完成 20 個每日任務',sk:'heart'},
 {id:'m25',n:'任務大師',d:'累積完成 50 個每日任務',sk:'moon'},
 {id:'story1',n:'燈籠王的心事',d:'故事第 1 章通關，而且拿到 20 顆星',sk:'wind'},
 {id:'story2',n:'冰涼麻糬',d:'故事第 2 章通關，而且拿到 20 顆星',sk:'mochi'},
 {id:'story3',n:'舞龍收工',d:'故事第 3 章通關，而且拿到 20 顆星',sk:'dragon'},
 {id:'story4',n:'火鍋宴會',d:'故事第 4 章通關，而且拿到 20 顆星',sk:'snow'},
 {id:'story5',n:'馬是畫的',d:'故事第 5 章通關，而且拿到 20 顆星',sk:'horse'},
 {id:'story6',n:'免費情報',d:'故事第 6 章通關，而且拿到 20 顆星',sk:'cai'},
 {id:'story7',n:'一人一個蝴蝶結',d:'故事第 7 章通關，而且拿到 20 顆星',sk:'xi'},
 {id:'story8',n:'媽媽的叮嚀',d:'故事第 8 章通關，而且拿到 20 顆星',sk:'an'},
 {id:'story9',n:'戴上眼罩',d:'故事第 9 章通關，而且拿到 20 顆星',sk:'lei'},
 {id:'story10',n:'大家都是主燈',d:'故事第 10 章通關，而且拿到 20 顆星',sk:'shi'},
 /* 4.8：g 是目前進度、k 是目標，achScan() 自動檢查 */
 {id:'pf20',n:'綠燈達人',d:'單局完美放手 20 次',sk:'frog',g:()=>rec.pf||0,k:20},
 {id:'cut300',n:'剪刀手',d:'累積解開 300 個繩子、泡泡和黑燈籠',sk:'mush',g:()=>cutT,k:300},
 {id:'sk10',n:'絕招大師',d:'任一個主動技能練到 Lv10',sk:'owl',g:()=>Math.max(...Object.keys(ACT).map(skLv)),k:10},
 {id:'lit10k',n:'萬家燈火',d:'累積點亮 10000 盞燈籠',sk:'melon',g:()=>total,k:10000},
 {id:'days30',n:'風雨無阻',d:'完成 30 天的每日挑戰',sk:'pine',g:()=>store.get('vortex_days',[]).length,k:30},
 {id:'m100',n:'任務狂人',d:'累積完成 100 個每日任務',sk:'tang',g:()=>mdone,k:100},
 {id:'cult60',n:'修行有成',d:'小風修行合計 60 級',sk:'cloud',g:()=>cuSum(),k:60},
 {id:'wave25',n:'乘風破浪',d:'單局打到第 25 關',sk:'whale',g:()=>rec.wave||0,k:25},
 {id:'boss100',n:'百王斬',d:'累積打倒 100 隻燈籠王',sk:'jelly',g:()=>bossK,k:100},
 {id:'syn12',n:'組合博士',d:'發現全部 12 種一般組合',sk:'rainb',g:()=>fc(),k:12},
 {id:'bossall',n:'王者巡禮',d:'10 種燈籠王都打倒過',sk:'crown',g:()=>bkAll(1),k:10},
 {id:'s300k',n:'颳到外太空',d:'單局拿到 30 萬分',sk:'galax',g:()=>rec.score||0,k:300000},
 {id:'leg3',n:'傳說收藏家',d:'拿到 3 個傳說技能',sk:'phx',g:()=>Object.keys(TIER).filter(k=>TIER[k]==='傳說'&&open(k)).length,k:3}];
let cutT=store.get('vortex_cutt',0);
function achScan(){const a=ACH.filter(x=>x.g&&!got[x.id]&&x.g()>=x.k);if(!a.length)return;a.forEach(x=>{got[x.id]=1});store.set('vortex_ach',got);setTimeout(()=>{toast(`新收藏：${a.slice(0,3).map(x=>SKIN[x.sk].n).join('、')}${a.length>3?` 等 ${a.length} 款`:''}，到「收藏」換上`);tone(988,.3,'triangle',.12)},3200)}
