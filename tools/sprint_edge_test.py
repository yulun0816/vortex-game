"""極速挑戰的邊界：換波前後、60 秒截止、切背景、重開、稱號與流派。用假時鐘，不用真的等 60 秒。
用法：python3 tools/sprint_edge_test.py [頁面.html]（先跑 harness.py；可指定舊版頁面重現問題）"""
import functools, http.server, json, os, sys, threading
from playwright.sync_api import sync_playwright

PAGE = next((a for a in sys.argv[1:] if a.endswith('.html')), '/tmp/vortex-test/github.html')
# 走本機網址：直接開檔案（file://）時，瀏覽器重新載入偶爾會漏掉最後一次存檔
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
WEB = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=os.path.dirname(PAGE))); threading.Thread(target=WEB.serve_forever, daemon=True).start()
CLOCK = """(()=>{let t=1000,id=0,q=[];performance.now=()=>t;window.requestAnimationFrame=()=>0;
window.setTimeout=(f,d=0)=>{q.push({id:++id,at:t+(d||0),f});return id};window.clearTimeout=i=>{q=q.filter(x=>x.id!==i)};window.setInterval=()=>0;
window.__adv=ms=>{t+=ms;const r=q.filter(x=>x.at<=t).sort((a,b)=>a.at-b.at);q=q.filter(x=>x.at>t);r.forEach(x=>x.f())}})()"""
# at(秒)：一格一格走到極速的第幾秒；jump(秒)：中間完全沒有畫面（切到背景）
HELP = r"""
render=()=>{};window.AudioContext=window.webkitAudioContext=undefined;SET.liteAsked=1;
window.go=(d=20261224,goal=0,path='sniper')=>{ticket={day:d,goal,path};begin('fast')};
window.sec=()=>(performance.now()-S.fast.start)/1000;
window.at=s=>{while(S.fast.start+s*1000-performance.now()>1e-6&&mode==='play'){__adv(Math.min(1000/60,S.fast.start+s*1000-performance.now()));loop(performance.now())}};
window.jump=s=>{__adv(S.fast.start+s*1000-performance.now());loop(performance.now())};
window.one=(gap,extra)=>{S.drop=0;S.cl=[];S.F=[];S.tg=[{k:'n',c:'r',bx:200,by:450-gap-26,hp:1,mhp:1,lit:0,glow:0,mark:1},{k:'n',c:'r',bx:30,by:60,hp:9,mhp:9,lit:0,glow:0,rope:9}].concat(extra||[]);S.sway={a:0,sp:0,ph:0};S.pull=0;placeTargets();return S.tg[0]};
window.spin=(n=3)=>{S.L=[];for(let i=0;i<n;i++)S.L.push({x:200+(i-(n-1)/2)*4,y:450,vx:0,vy:0,ph:0,rot:0,c:'g'});V={x:200,y:450,R:70,s:.6,w:9,dir:1,heat:.2,cool:0};vx0={x:0,y:-1};S.sp=9};
window.shoot=()=>{const r=Math.random;Math.random=()=>.5;fling();Math.random=r};
"""
bad = 0
def chk(name, ok, info=''):
    global bad
    bad += not ok
    print('✓' if ok else '✗ 失敗', name, info)

with sync_playwright() as api:
    b = api.chromium.launch(executable_path=os.getenv('CHROME_BIN'))
    errs = []
    def new(seed=None):
        cx = b.new_context(viewport={'width': 390, 'height': 760})
        pg = cx.new_page()
        pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.add_init_script(CLOCK + ";if(!localStorage.getItem('seeded')){localStorage.setItem('seeded','1');const d=" + json.dumps(seed or {}) + ";for(const k in d)localStorage.setItem(k,d[k])}")
        pg.goto(f'http://127.0.0.1:{WEB.server_port}/' + os.path.basename(PAGE))
        def x(code):
            try: return pg.evaluate('s=>__x(s)', code)
            except Exception as e: return 'ERR ' + str(e).split('\n')[0][:120]
        x(HELP)
        pg.x = x
        return pg
    p = new(); x = p.x

    print('— P01 換波與截止')
    x("go();at(9.95);window.m=one(150);spin();window.a=S.score;shoot();at(10.05)")
    chk('9.95 秒甩出，換波後還在飛', x("S.F.length>0&&!m.lit"), x("[sec(),S.F.length]"))
    x("at(10.3)"); chk('結算窗內命中有算分', x("m.lit===1&&S.score>a"), x("[m.lit,S.score-a]"))
    x("at(10.5)"); chk('結算後換到燈海', x("S.fast.phase===1&&!S.tg.includes(m)"))
    x("go();at(9.95);window.m=one(420);spin();shoot();S.F.forEach(f=>{f.vy=-600});at(10.34)")
    near = x("S.tg.includes(m)"); x("at(10.36);window.a=S.score;at(10.4)")
    chk('10.36 秒舊彈道失效', near is True and x("!m.lit&&!S.tg.includes(m)&&!S.F.length&&S.score===a"), [near, x("S.F.length")])
    x("go();at(9.99);S.F=[];at(10.01)"); chk('沒有舊彈道就立刻換場', x("S.fast.phase===1"))
    x("at(19.99);S.F=[];at(20.02)"); chk('下一段照原定秒數開始', x("S.fast.phase===2&&Math.abs(S.time-(60-sec()))<.001"))
    # 結算窗裡放手：進新場才射，方向和名單不變
    x("go();at(9.95);window.m=one(400);spin();shoot();S.F.forEach(f=>{f.vy=-300});at(10.1);spin(4);down=true;pts=[];V.heat=.45;const o={};window.L4=S.L.slice();shoot();down=false")
    chk('結算窗放手先不射', x("S.fast.phase===0&&L4.every(l=>S.L.includes(l))&&S.F.length===3"), x("S.F.length"))
    x("vx0={x:1,y:0};at(10.37)")
    chk('進新場立刻發射原本吸到的四盞', x("S.fast.phase===1&&S.F.length===4&&L4.every(l=>!S.L.includes(l))&&S.F.every(f=>f.vy<-300&&Math.abs(f.vx)<300)"), x("[S.fast.phase,S.F.length]"))
    x("window.a=S.score;at(10.9)"); chk('暫存的一甩打得到新目標', x("S.score>a"), x("S.score-a"))
    # 鞭炮連鎖、分裂跨場
    x("go();at(9.9);window.m=one(150);m.k='boom';S.F=[];light(m,1,false,null,false,0,{});at(10.02);S.tg.forEach(t=>{t.hp=t.mhp=1});window.g1=S.tg;window.n0=S.lit;at(10.4)")
    chk('舊鞭炮不會點到新場的燈籠', x("S.fast.phase===1&&S.tg.every(t=>!t.lit)"))
    # 連續命中：最後一甩清場也算
    x("go();at(5);S.tg=[];window.m=one(150);S.tg=[m];spin();window.k=S.bestStreak;shoot();at(5.5)")
    chk('清場的那一甩算進連續命中', x("S.bestStreak===k+1"), x("[k,S.bestStreak]"))
    x("go();at(59.95);window.m=one(60);spin();window.a=S.score;shoot();at(59.955);S.F.forEach(f=>{f.y=m.y+400});__adv(60);S.F.forEach(f=>{f.y=m.y});loop(performance.now())")
    chk('60.01 秒命中不計分', x("mode==='over'&&S.score===a&&!m.lit"), x("[mode,S.score-a]"))
    x("go();at(59.93);window.m=one(150);m.k='boom';S.tg.push({k:'n',c:'r',bx:230,by:m.by,hp:1,mhp:1,lit:0,glow:0,x:230,y:m.y});S.F=[];light(m,1,false,null,false,0,{});window.a=S.score;__adv(100)")
    chk('截止後才爆的連鎖鞭炮不計分', x("S.score===a"), x("S.score-a"))
    x("store.set('vortex_sprint',[]);go();at(59.99);S.score=777;jump(65);loop(performance.now());end();end()")
    chk('時間到只結算一次', x("raceRows().length") == 1, x("raceRows().length"))
    x("store.set('vortex_sprint',[]);go();at(12);window.a=S.score;jump(65);jump(70)")
    chk('切背景 65 秒：直接結算、沒有補發分數', x("mode==='over'&&S.score===a&&raceRows().length===1"), x("[mode,S.score-a,raceRows().length]"))
    x("go();at(12);window.m=one(420);spin();shoot();jump(20.1)"); chk('切背景回來直接到當下的階段', x("S.fast.phase===2&&!S.F.length"), x("[S.fast.phase,S.F.length]"))
    x("go();window.bn=0;window.seen=[];for(let s=0;s<59;s+=.1){at(s);const k=S.tg.find(t=>t.k==='boss');if(k&&!seen.includes(k)){seen.push(k);S.tg.forEach(t=>{t.lit=1;t.hp=0});S.fast.beat=true}}")
    chk('迷你王只出現一次', x("seen.length") == 1, x("seen.length"))
    x("go();at(20.5);slow=2;window.f=S.L[0];window.a=T;at(20.7)"); chk('特效不會拖慢極速的飛行', abs((x("T-a") or 0) - .2) < .03, x("T-a"))
    x("go();at(57.2);window.cd=S.fast.cd"); chk('最後 3 秒倒數', x("S.fast.cd===3") is True, x("S.fast.cd"))
    p.evaluate("()=>__x('raceMenu()')"); chk('出發前說明離開仍計時', '離開畫面仍會計時' in p.inner_text('#race'))

    print('— P05 跨局')
    x("go();at(9);S.fused=true;S.turn={back:1};down=true;pts=[{x:1,y:1,t:0}];slow=2;shake=9;V.heat=.9;lastTap={x:1,y:1,t:performance.now()};tapA={x:1,y:1,t:0,m:0};S.mirror=1;S.bolts=[{l:.5}];strokeN=2;begin('free')")
    chk('重開清掉手勢、熱度、融合、停表', x("!down&&!pts.length&&!slow&&!V.heat&&!S.fused&&!S.turn&&!lastTap&&!tapA&&!S.mirror&&!S.bolts.length&&!strokeN&&!shake"), x("[down,pts.length,slow,V.heat,!!tapA,strokeN,shake]"))
    x("act='meteor';SKX[act]=0;begin('free');S.en=1;S.drop=0;cast(200,200);begin('free');S.drop=0;window.h=S.tg.reduce((a,t)=>a+(t.lit?0:t.hp),0);window.s=S.score;for(let i=0;i<20;i++)__adv(100)")
    chk('上一局的流星不會打到新的一局', x("S.score===s&&S.tg.reduce((a,t)=>a+(t.lit?0:t.hp),0)===h"), x("S.score-s"))
    x("begin('free');S.score=5;const q=S;hit;S.wave=5;texts=[];startMenu()"); chk('回主選單沒有殘留手勢', x("!down&&!pts.length&&!V.s&&S===null"))
    x("go();at(3);window.o=S.runId;go()"); chk('每局有自己的編號', x("!!S.runId&&S.runId!==o") is True)
    x("begin('free');S.drop=0;spin();down=true;pts=[{x:1,y:1,t:0}];window.n=S.L.length;cv.dispatchEvent(new PointerEvent('pointercancel',{pointerId:1}))")
    chk('系統取消觸控不算甩出', x("!down&&S.L.length===n&&!S.F.length&&S.maxFling===0"), x("[down,S.F.length]"))

    print('— P02 稱號與流派')
    x("store.set('vortex_titles',[]);go();at(60.1)")
    chk('放置整局不會拿到超級颱風', x("mode==='over'&&!store.get('vortex_titles',[]).includes('超級颱風')"), x("store.get('vortex_titles',[])"))
    x("store.set('vortex_titles',[]);go();at(40);S.wind.power=99;windEarn(9);at(60.1)")
    chk('自然覺醒算一次', x("store.get('vortex_titles',[]).filter(t=>t==='超級颱風').length") == 1, x("store.get('vortex_titles',[])"))
    x("store.set('vortex_titles',['點燈好手']);go();at(5);S.recordLit=17;S.maxFling=10;S.fusions=3;S.lit=40;S.score=120000;at(60.1)")
    chk('一局達成的稱號全部收藏', x("['煙火大師','天燈吸塵器','冰火使者','一分鐘傳奇','點燈好手'].every(n=>store.get('vortex_titles',[]).includes(n))&&S.title==='一分鐘傳奇'"), x("store.get('vortex_titles',[])"))
    chk('結算寫出最高評價與盞數', '17 盞' in p.inner_text('#windResult'), p.inner_text('#windResult').replace('\n', '｜'))
    x("const h=store.get('vortex_titles',[]);store.set('vortex_titles',[]);go();S.score=99000;at(60.1);window.lo=store.get('vortex_titles',[]);store.set('vortex_titles',['一分鐘傳奇']);go();S.score=500;at(60.1);window.kp=store.get('vortex_titles',[]);store.set('vortex_titles',h)")
    chk('一分鐘傳奇要十萬分，已拿到的保留', x("!lo.includes('一分鐘傳奇')&&kp.includes('一分鐘傳奇')"), x('lo'))
    p.reload(); x(HELP); x("titleShelf()"); chk('重進遊戲收藏都在', '6 / 10' in p.evaluate("()=>document.querySelector('#shelf').textContent"), p.evaluate("()=>document.querySelector('#shelf').textContent.slice(0,16)"))
    x("store.set('vortex_titles',[]);FCP=5;begin('free');S.recordLit=20;mode='play';end();FCP=0"); chk('斷點練習不解鎖稱號', x("store.get('vortex_titles',[]).length") == 0)
    def route(kind, wins, paths):
        return x(f"(()=>{{begin('{kind}');S.wins={wins};S.paths={json.dumps(paths)};offer();const b=$('picks').firstElementChild;const r=!!b.dataset.route;mode='start';$('pick').classList.remove('on');S.routing=0;return r}})()")
    chk('自由玩：第一、第三組王後選流派', [route('free', 1, []), route('free', 2, ['copy']), route('free', 3, ['copy']), route('free', 5, ['copy', 'pull'])] == [True, False, True, False])
    chk('每日維持第二、第四組', [route('daily', 1, []), route('daily', 2, []), route('daily', 3, ['copy']), route('daily', 4, ['copy'])] == [False, True, False, True])
    chk('對戰維持第二、第四組', [route('vs', 1, []), route('vs', 2, []), route('vs', 3, ['copy']), route('vs', 4, ['copy'])] == [False, True, False, True])
    x("begin('free');S.wins=1;offer()"); a = x("$('picks').firstElementChild.dataset.kind"); x("$('picks').firstElementChild.click()"); c = x("$('picks').firstElementChild.dataset.kind")
    chk('流派卡和能力卡分開標記', [a, c] == ['route', 'card'], [a, c])
    chk('沒有 JS 錯誤', not errs, errs[:3])
    print('失敗', bad)
    b.close()
sys.exit(bool(bad))
