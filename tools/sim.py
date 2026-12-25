"""模擬玩家：用虛擬時鐘快速跑很多局，量平衡。先跑 harness.py。
用法：python3 tools/sim.py            無限模式，一般玩家與高手各 12 局
      python3 tools/sim.py story      故事 100 關，每關 6 次，列出過關率
      python3 tools/sim.py buddy      同樣種子比較沒帶夥伴和帶每一隻（覺醒）的自由玩；加 n=60 改局數（分數起伏大，要看 150 局以上才準）、bud=ice,horse 只比這幾隻、good=0 只跑一般、js='BUD.twins.p=[9,9,9]' 先試別的數字
      python3 tools/sim.py world      世界王四個階段各 24 場的單場傷害（用來定血量）
      python3 tools/sim.py adv        冒險每一站、每條路各 40 場的過站率和花的秒數；加 n=80 改場數、加 free 量時限內最多能完成多少
      python3 tools/sim.py coop       合力打王：兩人各打 90 秒再配對，用來定血量
      python3 tools/sim.py measure    故事 100 關，不限時間和甩數，量 [一般秒數, 高手秒數, 一般甩數, 高手甩數] 中位數
模擬玩家只是近似：會挑天燈多的地方轉、瞄準燈籠密的方向甩（有誤差），不等於真人。"""
import asyncio, sys, json
from playwright.async_api import async_playwright
CLOCK = """(()=>{let t=1000,id=0,q=[];performance.now=()=>t;window.requestAnimationFrame=()=>0;
window.setTimeout=(f,d=0)=>{q.push({id:++id,at:t+d,f});return id};window.clearTimeout=i=>{q=q.filter(x=>x.id!==i)};window.setInterval=()=>0;
window.__clr=()=>{q=[]};window.__adv=ms=>{t+=ms;const r=q.filter(x=>x.at<=t);q=q.filter(x=>x.at>t);r.forEach(x=>{try{x.f()}catch(e){window.__err=String(e)}});return t}})()"""
SIM = r"""
render=()=>{};window.AudioContext=window.webkitAudioContext=undefined;SET.lite=1;SET.liteAsked=1;
window.__sim=(o)=>{
 __clr();document.getElementById('stT').textContent='';DLG=null;
 act=o.act;SKX={[act]:o.xp};found=Object.fromEntries(NORM.map(x=>[x.id,1]));Math.random=mk(o.seed);
 BST={};BUDS={v:9,equipped:o.bud||'',seen:{},visible:true};if(o.bud)BST[o.bud]={k:o.bk||30};
 if(o.story){STQ={ch:o.story[0],st:o.story[1]};begin('story')}else if(o.world!=null){worldBegin({prac:1,boss:'king',hp:[1e5,6e4,4e4,1e4][o.world],max:1e5,phase:o.world,seed:7})}else if(o.coop){CO={log:[],r:{ps:[]},m:0,miss:0};const e0=coEnd;coEnd=()=>{mode='done'};worldBegin({co:1,prac:1,boss:'king',hp:COHP,max:COHP,phase:0,seed:7,at:Date.now()});CO.max=1;coSum=()=>[Math.max(1,COHP-CO.log.length*2.6),0,-1]}else if(o.adv){ADV={...aNew(o.seed),at:o.adv[0],path:{[o.adv[0]]:o.adv[1]},st:'fight',ab:o.adv[2]||'',evo:o.adv[3]||0};begin('adv');if(o.free)S.fast.adv={...S.fast.adv,g:999}}else begin('free');
 const sg=o.good?.07:.2,think=o.good?.25:.5,R=()=>Math.random(),gs=()=>(R()+R()+R()-1.5)*1.6;
 let want=0,st='think',tm=think,a=0,cx=200,cy=480,dir=1,sets=[],fl=0,key='',flT=0,t0=0,n=0,FL=0,playN=0;
 const PREF=['pierce','frag','supply','glass','split','firework','big','mag','wind','cool'];
 while(n++<60*60*15){
  const now=__adv(1000/60),dt=1/60;
  if(mode==='pick'){const bs=[...document.querySelectorAll('#picks button')];let b=bs[Math.floor(R()*bs.length)];if(o.good)b=bs.slice().sort((p,q)=>{const s=e=>{const i=PREF.indexOf(e.dataset.id);return i<0?99:i};return s(p)-s(q)})[0];b.click();st='think';tm=think;down=false;continue}
  if(mode!=='play')break;if(o.adv&&S.fast.done)break;
  if(o.measure){if(!S.es)S.time=59;S.flLeft=null}
  playN++;const boss=S.tg.some(t=>t.k==='boss'),k=S.wave+'-'+(S.sub||0)+'-'+(S.sw||0);
  if(k!==key){if(key&&!wasB)sets.push([fl,flT]);key=k;fl=0;flT=0}
  var wasB=boss;flT+=dt;
  if(S.wave>=o.cap)break;
  tm-=dt;const un=S.tg.filter(t=>!t.lit&&t.k!=='bad'&&!t.sh&&!(o.adv&&S.fast.adv.fx==='gold'&&t.c!=='g')&&!(o.adv&&S.fast.adv.fx==='dark'&&advDim(t)<1&&R()<.7));
  if(S.es){if(S.drop===0&&tm<=0){const e=S.es,c=S.cl.filter(c=>!(c.off>.3)&&Math.hypot(c.x-e.x,c.y-(e.y-20))<(o.good?105:85)).sort((a,b)=>Math.hypot(a.x-e.x,a.y-e.y)-Math.hypot(b.x-e.x,b.y-e.y))[0];
      if(c){if(R()<(o.good?.92:.7)){strokeN=0;blade(c.x-45,c.y+gs()*8,c.x+45,c.y)}tm=o.good?.35:.6}}loop(now);continue}
  if(S.bo&&st==='spin'&&Math.abs(V.x-S.bo.x)<56&&S.bo.t<.55&&!S.bo.sn){S.bo.sn=1;if(R()<(o.good?.9:.6)){if(V.s>.45)tm=0;else{down=false;pts=[];V.s=0;V.heat=0;st='think';tm=.45}}}
  if(st==='think'&&tm<=0&&S.drop<.1){
    const g=S.tg.filter(t=>!t.lit&&(t.rope||(t.k==='bad'&&(o.good||R()<.5)))),b=un.filter(t=>t.bub);
    if(b.length&&typeof pop==='function'){const t=b[0];pop(t.x,t.y);tm=.28;loop(now);continue}
    if(g.length&&typeof blade==='function'){const t=g[0];const m=g.filter(u=>Math.abs(u.y-t.y)<30);const xs=m.map(u=>u.x);strokeN=0;blade(Math.min(...xs)-30,t.y,Math.max(...xs)+30,t.y);tm=.45;loop(now);continue}
    if(S.en>=1&&un.length>3&&R()<.8){const t=un[Math.floor(R()*un.length)];const need=act==='rain'||act==='vac';cast(need?200:t.x,need?480:t.y);tm=.35;loop(now);continue}
    if(S.L.length>=Math.min(o.good?6:4,S.L.length||9)&&S.L.length&&un.length){
      const ice=un.filter(t=>t.k==='ice'||t.bt==='ice').length;dir=!U('dual')&&ice&&(o.good||ice>un.length*.4)?-1:1;
      let best=null,bs=-1;for(const l of S.L){const c=S.L.filter(m=>Math.hypot(m.x-l.x,m.y-l.y)<130).length;if(c>bs){bs=c;best=l}}cx=Math.max(80,Math.min(320,best.x));cy=best.y;a=R()*6;st='spin';tm=2.2;want=-1;down=true;pts=[];V.x=cx;V.y=cy}
    else tm=.1}
  if(st==='spin'){a+=dir*13*dt;pts.push({x:cx+62*Math.cos(a),y:cy+62*Math.sin(a),t:now});
    const c=S.L.filter(caught).length;
    if(want<0)want=R()<(S.goal&&S.goal.t==='pf'?(o.good?1:.8):o.pf??(o.good?.65:.2))?PZ()[0]+R()*(PZ()[1]-PZ()[0])+(R()-.5)*(o.good?.06:.16):0;
    if(want?V.heat>=want||V.cool>0||tm<=-.5:V.heat>(o.good?.75:.6+R()*.42)||(V.s>.6&&c>=(o.good?.75:.5)*S.L.length)||tm<=(o.good?.9:.7)){
      const ok=un.filter(t=>!t.rope&&!t.bub&&!t.lk&&!hid(t)&&((t.k==='ice'||t.bt==='ice')?dir<0||U('dual'):1));let tg=null,b=-1;
      for(const t of ok){const A=Math.atan2(t.y-V.y,t.x-V.x);let s=0;for(const u of ok){let d=Math.abs(Math.atan2(u.y-V.y,u.x-V.x)-A);if(d<.45)s+=u.k==='boom'?2:1}if(t.k==='boss')s+=6;if(t.key||(t.tw&&t.tw.lit))s+=6;if(HM('sink'))s+=(t.y-200)*.03;s+=R()*1.5;if(s>b){b=s;tg=t}}
      if(!tg){down=false;pts=[];V.s=0;st='think';tm=.2}
      else{const A=Math.atan2(tg.y-V.y,tg.x-V.x)+gs()*sg;vx0={x:Math.cos(A),y:Math.sin(A)};const f0=S.F.length;if(c){fl++;FL++}down=false;fling();pts=[];st='think';tm=think+(o.good?.15:.3)}}
    if(V.cool>0){down=false;pts=[];st='think';tm=.6}}
  loop(now)}
 const f=sets.map(s=>s[0]),z=f.filter(x=>x<=1).length;
 return{co:o.coop?CO.log:0,ad:o.adv?[S.fast.hit>=S.fast.adv.g?1:0,S.fast.hit,+(S.t0s-S.time).toFixed(1)]:0,fl:FL,secs:+(playN/60).toFixed(1),stage:S?S.wave:0,score:S?S.score:0,sec:Math.round(n/60),sets:f.length,avg:f.length?+(f.reduce((p,q)=>p+q,0)/f.length).toFixed(2):0,one:f.length?+(z/f.length).toFixed(2):0,late:sets.slice(-12).map(s=>s[0]),pf:S?+((S.pfN||0)/(FL||1)).toFixed(2):0,syn:S?Object.keys(S.syn).length:0,lit:S?S.lit:0,wd:S&&S.fast&&S.fast.world?[S.fast.dmg,S.fast.hits,S.fast.pfh,S.fast.cnt,S.fast.hurt]:0,win:o.story?mode==='story'&&!document.getElementById('stT').textContent.match(/時間到|用完|打下來|掉到地上/)&&(!!S.goal||S.tg.every(t=>t.lit||t.k==='bad')):0,best:S?S.gK||0:0,hp:S&&S.es?S.es.hp:-1,left:S?(S.flLeft??+(S.time/(S.t0||60)).toFixed(2)):0,err:window.__err||''}}
"""
BUD = next((a[4:] for a in sys.argv if a.startswith('bud=')), '')  # world、coop、adv 也可以加 bud=king 看帶夥伴的結果
CH = [int(x) for x in next((a[3:] for a in sys.argv if a.startswith('ch=')),'0,1,2,3,4,5,6,7,8,9').split(',')]
PAGE = next((a for a in sys.argv if a.endswith('.html')), '/tmp/vortex-test/github.html')
async def page(b):
    pg = await b.new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    await pg.add_init_script(CLOCK)
    await pg.goto('file://'+PAGE)
    await pg.evaluate("s=>__x(s)", SIM)
    return pg, errs
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg, errs = await page(b)
        if 'world' in sys.argv:
            for good in (0, 1):
                for ph in range(4):
                    r = [await pg.evaluate("o=>__sim(o)", dict(good=good, act='eye', xp=100, seed=k*1013+11, cap=99, world=ph, bud=BUD)) for k in range(24)]
                    m = lambda i: sorted(x['wd'][i] for x in r)
                    print('高手' if good else '一般', '階段', ph, '傷害 最低/中位/最高', m(0)[0], m(0)[12], m(0)[-1], '命中', m(1)[12], '最高', m(1)[-1], '反擊中位', m(3)[12], '被打斷', m(4)[12], '甩', sorted(x['fl'] for x in r)[12], {x['err'] for x in r}, flush=True)
        elif 'coop' in sys.argv: # 各打 90 秒，再兩兩配對用遊戲自己的 coSum 算血
            logs = {g: [(await pg.evaluate("o=>__sim(o)", dict(good=g, act='eye', xp=100, seed=k*1013+11, cap=99, coop=1, bud=BUD)))['co'] for k in range(40)] for g in (0, 1)}
            p2 = await b.new_page(); await p2.goto('file://'+PAGE)
            for n, x, y in (('兩個一般', 0, 0), ('一般＋高手', 0, 1), ('兩個高手', 1, 1)):
                r = [await p2.evaluate("([a,b])=>[__x('coSum')(a,b),__x('coSum')(a,[])]", [logs[x][k], logs[y][(k+7) % 40]]) for k in range(40)]
                win = sorted(q[0][2]/1000 for q in r if not q[0][0]); print(n, '各打中', sorted(len(l) for l in logs[x])[20], sorted(len(l) for l in logs[y])[20], '贏', len(win), '/ 40', '秒數中位', win[len(win)//2] if win else '-', '合力次數', sorted(q[0][1] for q in r)[20], '一個人單打贏', sum(not q[1][0] for q in r), flush=True)
        elif 'adv' in sys.argv:
            n = int(next((a[2:] for a in sys.argv if a.startswith('n=')), '40'))
            for good in (0, 1):
                for at, op, ab, ev in ((1,0,'',0),(2,0,'wind',0),(2,1,'wind',0),(4,0,'',0),(4,0,'wind',0),(4,0,'long',0),(4,0,'wide',0),(5,0,'wind',1),(5,1,'wind',1),(7,0,'wind',1),(7,1,'wind',1),(7,2,'wind',1),(9,0,'',0),(9,0,'wind',1),(9,0,'long',1),(9,0,'wide',1)):
                    r = [await pg.evaluate("o=>__sim(o)", dict(good=good, act='eye', xp=100, seed=k*1013+11, cap=99, free='free' in sys.argv, adv=[at, op, ab, ev], bud=BUD)) for k in range(n)]
                    sec = sorted(x['ad'][2] for x in r)
                    print('高手' if good else '一般', f'第 {at} 站 路 {op} {ab or "無能力"}', '過站率', f"{sum(x['ad'][0] for x in r)/n:.0%}", '秒數 中位/九成', sec[n//2], sec[int(n*.9)], '完成 一成/中位/九成', *[sorted(x['ad'][1] for x in r)[int(n*q)] for q in (.1, .5, .9)], '甩', sorted(x['fl'] for x in r)[n//2], {x['err'] for x in r}, flush=True)
        elif 'buddy' in sys.argv:
            n = int(next((a[2:] for a in sys.argv if a.startswith('n=')), '30'))
            js = next((a[3:] for a in sys.argv if a.startswith('js=')), '')
            if js: await pg.evaluate('c=>__x(c)', js)
            for good in [int(next(a[5:] for a in sys.argv if a.startswith('good=')))] if any(a.startswith('good=') for a in sys.argv) else (0, 1):
                base = None
                for bud in (*(() if 'nobase' in sys.argv else ('',)), *(next((a[4:] for a in sys.argv if a.startswith('bud=')), 'king,rabbit,dragon,ice,horse,ingot').split(','))):
                    r = [await pg.evaluate("o=>__sim(o)", dict(good=good, act='eye', xp=1600 if good else 100, seed=k*1013+11, cap=31, bud=bud)) for k in range(n)]
                    s = sorted(x['score'] for x in r); q = lambda key: sorted(x[key] for x in r)[n//2]
                    base = base or (s[n//2], sum(s)/n)
                    print('高手' if good else '一般', bud or '沒帶', '分數中位', s[n//2], f'({s[n//2]/base[0]*100-100:+.0f}%)', '平均', round(sum(s)/n), f'({sum(s)/n/base[1]*100-100:+.0f}%)', '關', q('stage'), '秒', q('sec'), {x['err'] for x in r}, flush=True)
        elif 'measure' in sys.argv:
            out = {}
            for c in CH:
                for i in range(10):
                    r = [await pg.evaluate("o=>__sim(o)", dict(measure=1, story=[c, i], good=k % 2, act=(['bolt','chain','fire','rain','laser','eye'][k//2%6] if k%2 else 'eye'), xp=1600 if k%2 else 300, seed=k*77+c*10+i+1, cap=99)) for k in range(24)]
                    med = lambda g, x: sorted(q[x] for q in r[g::2])[len(r)//4]
                    out[f'{c}-{i}'] = [med(0,'secs'), med(1,'secs'), med(0,'fl'), med(1,'fl')]
                print(c+1, [out[f'{c}-{i}'] for i in range(10)], flush=True)
            json.dump(out, open(f'/tmp/measure{CH[0]}.json','w'))
        elif 'story' in sys.argv:
            for c in CH:
                row = []
                for i in range(10):
                    r = [await pg.evaluate("o=>__sim(o)", dict(story=[c, i], good=k % 2, act=(['bolt','chain','fire','rain','laser','eye'][k//2%6] if k%2 else 'eye'), xp=1600 if k%2 else 300, seed=k*77+c*10+i+1, cap=99)) for k in range(12)]
                    a=sum(x['win'] for x in r[0::2]); g=sum(x['win'] for x in r[1::2])
                    row.append(f"{i+1}:{a}/{g}")
                print('章', c+1, '一般/高手 各6次過關', ' '.join(row), flush=True)
        else:
            skills = ['eye', 'bolt', 'blaze', 'chain', 'laser', 'vac', 'mirror', 'magnet', 'storm', 'fire', 'midas', 'rain']
            for good in (0, 1):
                rs = []
                for k in range(24):
                    r = await pg.evaluate("o=>__sim(o)", dict(good=good, act=skills[k % 12] if good else 'eye', xp=1600 if good else 100, seed=k*991+7, cap=31)); rs.append(r)
                    if good and 'v' in sys.argv: print('  ', skills[k%12], {x: r[x] for x in ('stage','score','avg','one','syn','late')}, flush=True)
                m = lambda x: sorted(r[x] for r in rs)[len(rs)//2]
                print('高手' if good else '一般', '關數', sorted(r['stage'] for r in rs), '中位分數', m('score'), '每組甩數', m('avg'), '一甩清場比例', m('one'), '秒數', m('sec'), '組合', m('syn'), '完美率', m('pf'), {r['err'] for r in rs}, flush=True)
        print('JS 錯誤', errs); await b.close()
asyncio.run(main())
