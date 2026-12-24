"""冒險（平溪夜遊）：所有路線、交易、續玩、時間到、放棄、版本不合、兩個分頁、不外溢、真的滑鼠手勢、各種螢幕。
用法：python3 tools/adventure_test.py（先跑 harness.py）。截圖在 /tmp/vortex-test/adv_*.png"""
import functools, http.server, json, math, threading, time
from playwright.sync_api import sync_playwright
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory='/tmp/vortex-test')); threading.Thread(target=srv.serve_forever, daemon=True).start()
URL = f'http://127.0.0.1:{srv.server_port}/github.html'; bad = 0; errs = []
OLD = {'vortex_tutseen': '1', 'vortex_total': '900', 'vortex_rec': '{"wave":7}', 'vortex_seenver': '"x"', 'vortex_hint_rel': '1', 'vortex_best': '12345', 'vortex_bst': '{"king":{"k":30},"dragon":{"k":30}}',
       'vortex_buddy': '{"v":1,"equipped":"king"}', 'vortex_skx': '{"eye":99999,"magnet":99999}', 'vortex_cult': '{"f":50,"lv":{"range":20,"time":20,"en":20,"armor":20,"boss":20,"rest":20}}', 'vortex_pid': '"ptest1"'}
def chk(n, c, x=''):
    global bad; bad += not c; print('✓' if c else '✗ 失敗', n, '' if c and x == '' else x, flush=True)
def new(b, st=OLD, w=390, h=844, ctx=None, block=None, **k):
    c = ctx or b.new_context(viewport={'width': w, 'height': h}, **k); g = c.new_page(); g.on('pageerror', lambda e: errs.append(str(e)))
    if block: g.route(block, lambda r: r.abort())
    if not ctx and st: g.goto(URL); g.evaluate("o=>{localStorage.clear();for(const k in o)localStorage.setItem(k,o[k])}", st)
    g.goto(URL); g.wait_for_timeout(250); g.x = lambda s, g=g: g.evaluate("s=>__x(s)", s); g.vis = lambda s, g=g: g.is_visible(s); g.shot = lambda n, g=g: g.screenshot(path=f'/tmp/vortex-test/adv_{n}.png'); return g
WAIT = 380
def tap(g, k): g.wait_for_timeout(WAIT); g.click(f'#advb [data-av="{k}"]')
def st(g, p): g.x(f"ADV={{...aNew(12345),...({p})}};store.set(AKEY,ADV);advOpen()"); g.wait_for_timeout(60)
def win(g): g.x("S.fast.hit=S.fast.adv.g"); g.wait_for_function("()=>__x(\"mode==='start'\")", timeout=5000)
def lose(g): g.x("S.F=[];S.time=.01"); g.wait_for_function("()=>__x(\"mode==='start'\")", timeout=5000)
ROUTES = r"""(()=>{ // 走完每一種選路組合，不經過畫面；buy：每間店能買就買；mist：第幾站失敗一次
 const out=[];
 const go=(a,buy,mist)=>{ if(a.hp<0||a.hp>3||a.coin<0||!Number.isInteger(a.coin))throw'壞掉 '+JSON.stringify(a);
  if(a.st==='end'){out.push({w:a.win,p:a.path,c:a.coin,hp:a.hp});return}
  const N=p=>{if(!p)throw'走不下去 '+JSON.stringify(a);return{...a,...p,n:a.n+1}};
  if(a.st==='road'){AST[a.at-1].forEach((o,i)=>{const p=aGo(a,i);if(!p){if(!o.sec)throw'不能走';return}go(N(p),buy,mist)});return}
  if(a.st==='fight')return mist===a.at&&!a.hurt?go(N(aLose(a)),buy,0):go(N(aWin(a)),buy,mist);
  if(a.st==='retry')return go({...a,st:'fight'},buy,0);
  if(a.st==='pick')return go(N(aStep(a,{ab:'wind',msg:''})),buy,mist);
  if(a.st==='shop'){if(buy)for(const k in ASHOP){const p=aBuy(a,k);if(p)a=N(p)}return go(N(aStep(a)),buy,mist)}
  if(a.st==='god'){if(buy){const p=aDraw(a);if(p)a=N(p)}return go(N(aStep(a)),buy,mist)}
  throw a.st};
 const R=(buy,mist,seed=1)=>{out.length=0;go(aNew(seed),buy,mist);return out.slice()};
 const A=R(0,0),B=R(1,0),C=R(0,2),D=R(1,0,2);
 return{n:A.length,win:[A,B,C,D].every(r=>r.every(x=>x.w)),coin0:[A,B,C,D].every(r=>r.every(x=>x.c===0)),sec:A.filter(x=>x.p[7]===2).length,secOk:A.filter(x=>x.p[7]===2).every(x=>x.p[2]===1&&x.p[5]===1),secHurt:C.filter(x=>x.p[7]===2).length}})()"""
with sync_playwright() as p:
    b = p.chromium.launch(); g = new(b); x = g.x
    print('— 規則（全部路線）'); r = x(ROUTES); chk('每一條路都走得到終點，買或不買、中途失敗一次都可以', r['win'], r); chk('路線數：2×2×2×2×2＋秘境 4', r['n'] == 36, r['n']); chk('旅錢結束歸零', r['coin0'])
    chk('秘境只有第 2、5 站都走危險路才有', r['sec'] == 4 and r['secOk']); chk('扣過心就沒有秘境', r['secHurt'] == 0)
    chk('滿心不能買心', x("aBuy({...aNew(1),at:3,st:'shop',coin:99},'heart')===null&&aCan({...aNew(1),at:3,st:'shop',coin:99},'heart')==='心是滿的'"))
    chk('同一間店同一樣只能買一次', x("(()=>{let a={...aNew(1),at:3,st:'shop',coin:99};a={...a,...aBuy(a,'rad')};return a.coin===89&&a.it.rad===1&&aBuy(a,'rad')===null})()")); chk('旅錢不夠不能買', x("aBuy({...aNew(1),at:3,st:'shop',coin:9},'rad')===null"))
    chk('神社：沒滿補心、滿心送 5', x("aGo({...aNew(1),at:3,hp:1},1).hp===2&&aGo({...aNew(1),at:3},1).coin===5")); chk('第 8 站先回一心，不超過 3', x("aStep({...aNew(1),at:7,hp:1}).hp===2&&aStep({...aNew(1),at:7,hp:3}).hp===3"))
    n = x("(()=>{let c=0;for(let s=0;s<4000;s++)c+=aDraw({...aNew(s*7919),st:'god',coin:10}).ev.god==='coin';return c})()"); chk('土地公兩種結果各一半', 1880 < n < 2120, n); chk('抽過不能再抽', x("aDraw({...aNew(1),st:'god',coin:99,ev:{god:'coin'}})===null")); chk('已有加時道具改給 5 旅錢', x("(()=>{for(let s=0;s<50;s++){const q=aDraw({...aNew(s),st:'god',coin:10,it:{time:1,rad:0}});if(q.ev.god==='five')return q.coin===5&&!q.it}return false})()"))
    chk('失敗：扣心、旅錢不變、道具效果不再給', x("(()=>{const q=aLose({...aNew(1),at:2,path:{2:0},coin:10,eff:{t:5,r:.05}});return q.hp===2&&q.st==='retry'&&!q.eff.t&&!('coin' in q)})()"))
    print('— 從首頁走到第 4 站'); chk('首頁有冒險', g.vis('#goAdv') and '4～6 分鐘' in g.inner_text('#goAdv')); g.click('#goAdv'); chk('出發前說明三顆心', '3 顆心' in g.inner_text('#advb')); g.shot('intro')
    before = x("JSON.stringify(Object.keys(localStorage).filter(k=>!/adv/.test(k)&&k!=='vortex_rv'&&k!=='vortex_stat'&&!/hint/.test(k)).sort().map(k=>[k,localStorage[k]]))"); tap(g, 'new'); chk('第 1 站', '平溪車站' in g.inner_text('#advb')); g.shot('s1'); tap(g, 'go:0'); chk('開打', x("mode==='play'&&S.kind==='adv'&&S.time>29")); chk('每批 12 盞', x('S.tg.length') == 12)
    chk('不帶修行、技能、夥伴', x("CU('range')===0&&PW()===0&&L()===1&&S.bud===null&&gm()===1&&!S.up.big")); g.wait_for_timeout(900); g.shot('fight1')
    # 真的用滑鼠畫圈甩幾次
    bx = g.query_selector('#cv').bounding_box(); k = bx['width'] / 400; cy = bx['y'] + x('BAND') * k
    for t in range(14):
        if x("mode!=='play'||S.fast.done>0"): break
        q = x('(()=>{const n=l=>S.L.filter(m=>Math.hypot(m.x-l.x,m.y-l.y)<120).length,l=S.L.slice().sort((a,b)=>n(b)-n(a))[0];return[Math.max(90,Math.min(310,l.x)),Math.min(l.y,H-110)]})()'); cx = bx['x'] + q[0] * k; cy = bx['y'] + q[1] * k; g.mouse.move(cx + 60 * k, cy); g.mouse.down(); a = 0
        for i in range(150):
            a += .33; g.mouse.move(cx + 60 * k * math.cos(a), cy + 60 * k * math.sin(a)); time.sleep(.007)
            if i > 30 and math.cos(a) < -.95 and x('inPZ()||V.heat>.6'): break
        g.mouse.up(); g.wait_for_timeout(450)
    g.wait_for_function("()=>__x(\"mode==='start'\")", timeout=40000); chk('真的畫圈甩燈可以過第 1 站', x("ADV.st") == 'pick', x("ADV.st")); chk('拿到 10 旅錢', x('ADV.coin') == 10); g.shot('pick')
    tap(g, 'ab:long'); chk('選能力後到第 2 站', x("ADV.at===2&&ADV.ab==='long'")); g.shot('s2')
    tap(g, 'go:1'); chk('長明：32 秒', x('S.t0s') == 32); chk('暴風山谷有風向', x("S.fast.adv.fx==='wind'&&S.fast.wd!==0")); w0 = x('S.fast.wd'); x('S.fast.wt=1.2'); g.wait_for_timeout(500); chk('提前 1 秒預告轉向', '轉向' in x('S.wind.msg')); g.shot('wind'); g.wait_for_timeout(1300); chk('風向真的變了', x('S.fast.wd') == -w0)
    lay = x("JSON.stringify(S.tg.map(t=>[t.k,t.c,t.bx,t.hp,t.rope||0]))"); g.click('#pauseBtn'); chk('可以暫停', g.vis('#pausev') and not g.vis('#pzRe') and not g.vis('#pzEnd')); t0 = x('S.time'); g.wait_for_timeout(500); chk('暫停時時間不動', x('S.time') == t0); g.shot('pause'); g.click('#pzHome'); chk('首頁顯示續玩', '第 2 站續玩' in g.inner_text('#goAdv'))
    g.reload(); g.wait_for_timeout(300); chk('重開還在', '第 2 站續玩' in g.inner_text('#goAdv')); g.click('#goAdv'); chk('說明要從頭打', '從頭開始' in g.inner_text('#advb')); tap(g, 'fight'); chk('排法一樣、心和旅錢沒變', x("JSON.stringify(S.tg.map(t=>[t.k,t.c,t.bx,t.hp,t.rope||0]))") == lay and x('ADV.hp===3&&ADV.coin===10'))
    x("S.time=.05;S.F=[{x:200,y:300,vx:0,vy:0,rot:0,c:'r',life:9,m:1,tr:[],grp:{hits:0,alive:1},pen:1}]"); g.wait_for_timeout(300); chk('時間到還在飛的會等一下', x('S.time===0&&!S.fast.done')); x("V.s=1;V.heat=.5;V.x=200;V.y=BAND;const n9=S.F.length;fling();window.__n=S.F.length-n9"); chk('但不能再甩新的', x('window.__n') == 0)
    g.wait_for_function("()=>__x(\"mode==='start'\")", timeout=5000); chk('時間到扣一心、可重試', x("ADV.hp===2&&ADV.st==='retry'&&ADV.coin===10")); g.shot('retry'); tap(g, 'fight'); chk('重試排法一樣', x("JSON.stringify(S.tg.map(t=>[t.k,t.c,t.bx,t.hp,t.rope||0]))") == lay)
    x("S.fast.hit=S.fast.adv.g-1;S.tg[0].rope=S.tg[0].bub=0;S.tg[0].hp=1;light(S.tg[0],1,false,null,false,0,{})"); g.wait_for_timeout(120); chk('達標當下就寫好', x("aRead().at===3&&aRead().coin===35")); g.reload(); g.wait_for_timeout(300); chk('過站動畫時關掉：不會重打、不會多拿', x("ADV.at===3&&ADV.coin===35&&ADV.st==='road'"))
    g.click('#goAdv'); g.shot('s3'); tap(g, 'go:0'); chk('夜市', x("ADV.st") == 'shop'); g.shot('shop'); g.wait_for_timeout(WAIT); g.evaluate("()=>{for(let i=0;i<5;i++){const b=document.querySelector('[data-av=\"buy:time\"]');b&&b.click()}}"); chk('連點五下只扣一次', x('ADV.coin===20&&ADV.it.time===1')); g.reload(); g.wait_for_timeout(300); chk('買完重開還在', x('ADV.coin===20&&ADV.it.time===1')); g.click('#goAdv'); chk('買過的不能再買', g.is_disabled('[data-av="buy:time"]')); tap(g, 'leave')
    chk('第 4 站燈籠王', '燈籠王' in g.inner_text('#advb')); g.shot('s4'); tap(g, 'go:0'); chk('加時道具生效：45+2+5', x('S.t0s') == 52); chk('道具用掉了', x('ADV.it.time') == 0); g.reload(); g.wait_for_timeout(300); g.click('#goAdv'); tap(g, 'fight'); chk('意外關閉後加時還在', x('S.t0s') == 52)
    x("S.drop=0;var q1={hits:0,alive:9};for(let i=0;i<9;i++)hit(S.tg[0],{x:200,y:150,c:'r',m:1,grp:q1})"); chk('一甩九盞只算一下', x('S.fast.hit') == 1); x("var q2={hits:0,alive:9,precise:1};for(let i=0;i<9;i++)hit(S.tg[0],{x:200,y:150,c:'r',m:1,pf:1,grp:q2})"); chk('完美放手算兩下', x('S.fast.hit') == 3); g.wait_for_timeout(700); g.shot('king'); lose(g); tap(g, 'fight'); chk('重試沒有加時', x('S.t0s') == 47); win(g)
    chk('過王：能力進化', x('ADV.evo===1&&ADV.at===5&&ADV.coin===40'), x('JSON.stringify(ADV)')); g.shot('s5')
    print('— 後半'); tap(g, 'go:1'); chk('進化後長明 +4', x('S.t0s') == 34); x("S.fast.see=0"); g.wait_for_timeout(700); chk('森林：外面的燈看不清楚', x("S.tg.some(t=>advDim(t)<1)&&S.tg.some(t=>advDim(t)===1)")); g.shot('dark'); x("S.F.push({x:200,y:300,vx:0,vy:-10,rot:0,c:'r',life:9,m:1,tr:[],grp:{hits:0,alive:1},pen:1})"); g.wait_for_timeout(150); chk('甩出去全亮', x("S.fast.see>.5&&S.tg.every(t=>advDim(t)===1)")); win(g)
    tap(g, 'go:1'); chk('土地公廟先講機率', '各一半' in g.inner_text('#advb')); g.shot('god'); g.wait_for_timeout(WAIT); c0 = x('ADV.coin'); g.evaluate("()=>{for(let i=0;i<4;i++){const b=document.querySelector('[data-av=draw]');b&&b.click()}}"); r1 = x('JSON.stringify([ADV.coin,ADV.it.time,ADV.ev.god])'); g.reload(); g.wait_for_timeout(300); chk('抽一次、重整不變', x('JSON.stringify([ADV.coin,ADV.it.time,ADV.ev.god])') == r1 and x('ADV.coin') in (c0 + 15, c0 - 10), r1); g.click('#goAdv'); chk('不能再抽', g.query_selector('[data-av=draw]') is None); tap(g, 'leave'); chk('少過心：看不到秘境', g.query_selector('[data-av="go:2"]') is None); g.shot('s7')
    tap(g, 'go:1'); chk('精英燈陣', x("S.tg.filter(t=>t.k==='elite').length") == 4); t0 = x('S.time'); x("const e=S.tg.find(t=>t.k==='elite');e.hp=1;light(e,1,false,null,false,0,{})"); chk('精英不補時間', x('S.time') <= t0); g.wait_for_timeout(700); g.shot('elite'); win(g); chk('第 8 站', x("ADV.at===8&&ADV.st==='shop'")); g.shot('s8'); tap(g, 'leave'); g.shot('s9'); tap(g, 'go:0')
    chk('舞龍燈六節', x("S.tg.length===6&&S.fast.adv.g===34")); x("S.fast.hit=16;S.drop=0;hit(S.tg[5],{x:200,y:150,c:'r',m:1,grp:{hits:0,alive:1}})"); chk('打到一半預告加速', '加速' in x('S.wind.msg') and not x('S.dgX')); g.wait_for_timeout(700); g.shot('dragon'); g.wait_for_timeout(900); chk('一秒後真的變快', x('S.dgX') > 0); win(g)
    chk('走完全程', x("ADV.st==='end'&&ADV.win===1&&ADV.coin===0") and '走完全程' in g.inner_text('#advb')); chk('拿到稱號', x("!!aOwn().night&&!aOwn().river")); g.shot('win'); g.reload(); g.wait_for_timeout(300); g.click('#goAdv'); chk('結算重開只是重看', '走完全程' in g.inner_text('#advb') and x("Object.keys(aOwn()).length") == 1)
    after = x("JSON.stringify(Object.keys(localStorage).filter(k=>!/adv/.test(k)&&k!=='vortex_rv'&&k!=='vortex_stat'&&!/hint/.test(k)).sort().map(k=>[k,localStorage[k]]))"); A, B = dict(json.loads(before)), dict(json.loads(after)); chk('最高分、打王、任務、技能、修行、稱號都沒動', A == B, [k for k in B if A.get(k) != B[k]])
    x('startMenu()'); g.click('#goAch'); x("$('shelf').open=true"); chk('收藏頁看得到稱號', '平溪夜行' in g.inner_text('#shelf')); x('startMenu()'); chk('雲端帶稱號、不帶旅程', x("(()=>{const s=JSON.stringify(cldData());return s.includes('vortex_advb')&&!s.includes('\"vortex_adv\"')})()"))
    print('— 秘境'); st(g, "{at:7,st:'road',path:{1:0,2:1,3:0,4:0,5:1,6:0},ab:'wide',evo:1,coin:30}"); chk('秘境出現', g.query_selector('[data-av="go:2"]') is not None); g.shot('s7sec'); tap(g, 'go:2'); chk('每批至少 2 盞金燈', x("(()=>{for(let i=0;i<60;i++){advGrid();if(S.tg.filter(t=>t.c==='g').length<2)return false}return true})()")); x("light(S.tg.find(t=>t.c==='r'&&(t.rope=0,t.bub=0,1)),1,false,null,false,0,{})"); chk('紅燈不算', x('S.fast.hit') == 0); g.wait_for_timeout(700); g.shot('gold'); win(g); chk('秘境徽章', x("!!aOwn().river&&ADV.coin===60"))
    print('— 失敗、放棄、異常'); st(g, "{at:5,st:'fight',path:{5:0},ab:'wind',evo:1,hp:1,coin:30}"); tap(g, 'fight'); lose(g); chk('三次用完就結束、旅錢歸零', x("ADV.st==='end'&&!ADV.win&&ADV.coin===0") and '走到第 5 站' in g.inner_text('#advb')); g.shot('lose'); tap(g, 'new'); chk('可以再出發', x("ADV.at===1&&ADV.hp===3&&ADV.st==='road'"))
    g.wait_for_timeout(WAIT); g.click('#avQuit'); chk('放棄要按兩次', x("ADV.st") == 'road' and '再按一次' in g.inner_text('#avQuit')); g.wait_for_timeout(WAIT); g.click('#avQuit'); chk('放棄了', x("ADV.st") == 'end' and not g.vis('#avQuit'))
    st(g, "{at:3,st:'road',path:{1:0,2:0},ab:'wind',coin:20,rule:0}"); g.reload(); g.wait_for_timeout(300); g.click('#goAdv'); chk('規則改版：請重新出發，收藏還在', '改版' in g.inner_text('#advb') and x("!!aOwn().night")); g.shot('oldrule'); tap(g, 'new'); chk('改版後可以出發', x('ADV.at===1&&ADV.rule===ARULE'))
    for n, v in (('亂碼', '"abc"'), ('站別超出', "{...aNew(1),at:99}"), ('心是負的', "{...aNew(1),hp:-1}"), ('旅錢是文字', "{...aNew(1),coin:'<b>9'}"), ('不存在的路', "{...aNew(1),at:3,path:{2:9},ab:'wind'}"), ('缺欄位', "{rule:1,pid:PID}")): x(f"store.set(AKEY,{v});ADV=aRead();advOpen()"); chk('壞掉的存檔不會當掉：' + n, '出發' in g.inner_text('#advb'))
    x("store.set(AKEY,{...aNew(1),pid:'other',at:5});ADV=aRead();advOpen()"); chk('別人的旅程不會接到', x('ADV===null'))
    st(g, "{at:3,st:'shop',path:{1:0,2:0,3:0},ab:'wind',coin:35}"); h = new(b, ctx=g.context); h.click('#goAdv'); tap(h, 'buy:time'); tap(h, 'leave'); tap(g, 'buy:rad'); chk('兩個分頁：舊的那頁會跟上，不會多買', x("ADV.at===4&&ADV.coin===20&&!ADV.it.rad")); h.close()
    st(g, "{at:2,st:'fight',path:{1:0,2:0},ab:'wind'}"); tap(g, 'fight'); x("store.set(AKEY,{...ADV,n:ADV.n+3,at:4,st:'road',coin:77})"); win(g); chk('打到一半別頁走得更遠：以那邊為準', x('ADV.coin===77&&ADV.at===4'))
    chk('順風、廣照數值', x("ADV={...aNew(1),ab:'wind',evo:1,path:{1:0},st:'fight'};begin('adv');Math.abs(advSp()-1.18)<1e-9&&advR()===1&&advCap()===26") and x("ADV={...ADV,ab:'wide',eff:{t:0,r:.05}};begin('adv');Math.abs(advR()-1.19)<1e-9&&advSp()===1")); x("startMenu();begin('free')"); chk('其他模式不受影響', x('advSp()===1&&advR()===1&&advCap()===0&&L()===5')); x('startMenu()')
    g.context.close()
    print('— 新玩家與螢幕'); n = new(b, st=None); chk('新玩家看不到冒險', not n.vis('#goAdv')); n.x("got.tut=1;store.set('vortex_tutseen',1);RV={cu:0,sk:0,n:0};startMenu()"); chk('還沒玩滿 3 局先不出現', not n.vis('#goAdv')); n.x("RV.cu=1;startMenu()"); chk('玩滿 3 局後出現', n.vis('#goAdv')); n.context.close()
    for w, h in ((320, 568), (375, 667), (390, 844), (768, 1024)):
        m = new(b, w=w, h=h); m.shot(f'home{w}'); st(m, "{at:7,st:'road',path:{1:0,2:1,3:0,4:0,5:1,6:0},ab:'wide',evo:1,coin:55,it:{time:1,rad:1}}"); o = m.evaluate("()=>{const c=document.querySelector('#advv .card');return[c.scrollWidth<=c.clientWidth+1,[...c.querySelectorAll('button')].filter(b=>b.offsetParent).every(b=>b.offsetHeight>=44)]}"); chk(f'{w}×{h}：不超出、按鈕夠大', all(o), o); m.shot(f'map{w}')
        if w == 320: tap(m, 'go:1'); m.wait_for_timeout(600); m.shot('fight320'); m.x('pause()'); chk('320 暫停', m.vis('#pausev'))
        m.context.close()
    m = new(b, block='**/art/**'); st(m, "{at:4,st:'road',path:{1:0,2:1,3:0},ab:'wide'}"); tap(m, 'go:0'); m.wait_for_timeout(600); chk('圖全部載不到也能打', m.x("mode==='play'")); m.shot('noart'); m.context.close(); b.close()
print('JS 錯誤', errs); bad += len(errs); print('失敗', bad)
