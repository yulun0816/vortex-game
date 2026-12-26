/* ---------- tutorial ---------- */
const TUT=[
 {t:'<b>第 1 步</b>　手指放在畫面下半部，<b>一直畫圈</b>，畫快一點，颳出龍捲風',mk:()=>[]},
 {t:'<b>第 2 步</b>　天燈被吸住後，在手指<b>往上移動的瞬間放開</b>，把它們甩上去打亮燈籠',mk:()=>[0,1,2,3,4,5].map(c=>({k:'n',c:c%2?'g':'r',bx:40+c*64,by:235,hp:1,mhp:1,lit:0,glow:0}))},
 {t:'<b>第 3 步</b>　<b>逆時針</b>畫圈是冷風（龍捲風變藍），只有冷風打得亮<b>冰燈籠</b>',mk:()=>[0,1,2,3].map(c=>({k:'ice',bx:80+c*80,by:235,hp:1,mhp:1,lit:0,glow:0}))},
 {t:'<b>第 4 步</b>　換回<b>順時針</b>畫圈，用<b>金色天燈打金燈籠</b>，同色有加分！',mk:()=>[0,1,2,3,4,5].map(c=>({k:'n',c:'g',bx:40+c*64,by:235,hp:1,mhp:1,lit:0,glow:0}))},
 {t:'<b>第 5 步</b>　外圈的<b>熱度條</b>只算這一甩，轉越久越滿，滿了會失控。轉到<b>綠色區</b>、菱形<b>◆</b>亮起、整個龍捲風<b>變綠</b>時放手，就是<b>完美放手</b>，威力更強！打中一盞試試',mk:()=>[0,1,2,3,4,5].map(c=>({k:'n',c:c%2?'g':'r',bx:40+c*64,by:235,hp:1,mhp:1,lit:0,glow:0}))},
 {t:'<b>第 6 步</b>　被<b>繩子</b>綁住的燈籠打不動。用手指像刀一樣<b>劃過去</b>，把繩子砍斷。<b>上面</b>只會砍、不會起風，<b>下面</b>才是畫圈的地方',mk:()=>[1,2,3,4].map(c=>({k:'n',c:c%2?'g':'r',bx:40+c*64,by:235,hp:1,mhp:1,lit:0,glow:0,rope:1}))},
 {t:'<b>第 7 步</b>　包在<b>風泡泡</b>裡的燈籠也打不動。用手指<b>點一下</b>戳破它',mk:()=>[1,4].map(c=>({k:'n',c:c%2?'g':'r',bx:40+c*64,by:235,hp:1,mhp:1,lit:0,glow:0,bub:1}))}];
function tutStep(i){S.fm=null;S.tut.i=i;S.tut.hold=S.tut.hot=S.tut.tr=S.tut.match=0;S.F=[];S.tg=TUT[i].mk();S.drop=1;S.sway={a:i>=3?20:0,sp:.6,ph:0};const tip=$('tip');tip.innerHTML=TUT[i].t;
  if(i>=2&&!store.get('vortex_tut',0)){
    const b=document.createElement('button');b.className='earlyPlay';b.textContent='已學會甩燈，先玩一局';
    b.onclick=()=>{if(!S?.tut||mode!=='play')return;statSend('skip');tip.classList.remove('on');tip.replaceChildren();FCP=0;begin('free')};
    tip.append(b)
  }tip.classList.add('on');$('wv').textContent=`教學 ${i+1}/${TUT.length}`;$('tm').textContent='∞'}
/* 練習場：不計時、不計分，燈籠點完會再出現。靈敏度只在這裡有效 */
let pracSens=1;const SENS=()=>S&&S.prac?pracSens:1;
function pracTip(){$('tip').innerHTML=`<b>練習場</b>　畫一圈，別放手，<b>反轉半圈</b>！出現紅藍光圈後，手指往上放開${S.fusions?`<br>已經融合 <b>${S.fusions}</b> 次`:''}`}
function pracStep(){S.fm=null;S.drop=1;S.sway={a:0,sp:.6,ph:0};S.tg=[0,1,2,3,4,5,6,7,8,9,10,11].map(i=>({k:i%3===1?'ice':'n',c:i%2?'g':'r',bx:42+(i%6)*63,by:196+Math.floor(i/6)*56,hp:1,mhp:1,lit:0,glow:0}));pracTip();$('tip').classList.add('on');$('wv').textContent='練習場';$('tm').textContent='∞'}
function tutDone(){S.tut.wait=.9;texts.push({x:W/2,y:330,s:'做得好！',l:1,c:'#ffe08a',big:1});tone(784,.3,'triangle',.12)}
function tutTick(dt){const t=S.tut;
  if(S.prac){if(t.fu!==S.fusions){t.fu=S.fusions;pracTip()}if(S.tg.every(x=>x.lit)){S.drop=.6;S.tg.forEach(x=>{x.lit=0})}return}
  if(t.wait>0){t.wait-=dt;if(t.wait<=0){if(t.i<TUT.length-1)tutStep(t.i+1);else tutFinish()}return}
  if(t.i===0){if(V.s>.45)t.hold+=dt;if(t.hold>.7)tutDone()}
  else if(t.i===1&&S.tg.some(x=>x.lit))tutDone();
  else if(t.i===2&&S.tg.some(x=>x.lit))tutDone();
  else if(t.i===3&&t.match)tutDone();
  else if(t.i===4&&t.hot)tutDone();
  else if(t.i===5&&S.tg.every(x=>!x.rope))tutDone();
  else if(t.i===6&&S.tg.every(x=>!x.bub))tutDone();
  if(S.tg.length&&S.tg.every(x=>x.lit))S.tg.forEach(x=>{x.lit=0});
}
function tutFinish(){mode='over';statSend('done');if(API_URL&&SET.stat)api({a:'log',id:PID,kind:'tut_done',dur:Math.round((Date.now()-S.t0)/1000)}).catch(()=>{});$('tip').classList.remove('on');store.set('vortex_tut',1);ach('tut');humSet(0);
  $('ot').textContent='教學完成！';$('of').textContent='出師';$('om').textContent='已解鎖「福字款」天燈，可以到收藏換上。冷熱風、配色、燈籠王、能力卡都等你去玩。';
  $('why').textContent='';['s1','s2','s3'].forEach(i=>$(i).textContent='-');$('vsres').innerHTML='';$('build').innerHTML='';$('again').textContent='開始每日挑戰';$('over').classList.add('on')}

