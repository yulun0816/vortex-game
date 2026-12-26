"""十王連戰測試，先跑 python tools/harness.py。"""
import functools, http.server, json, os, sys, threading
from playwright.sync_api import sync_playwright
# 走本機網址：直接開檔案（file://）時，瀏覽器重新載入偶爾會漏掉最後一次存檔
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
WEB = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory='/tmp/vortex-test')); threading.Thread(target=WEB.serve_forever, daemon=True).start()
bad = 0
def chk(n, c, x=''):
    global bad; bad += not c; print('✓' if c else '✗ 失敗', n, x)
OLD = {'vortex_tutseen': '1', 'vortex_total': '900', 'vortex_rec': '{"wave":7}', 'vortex_seenver': '"x"', 'vortex_hint_rev': '1'}
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.getenv("CHROME_BIN"),args=["--no-sandbox"]); E = []
    def new(seed=None, w=390, h=760, hash='', block=None, **k):
        cx = b.new_context(viewport={'width': w, 'height': h}, **k); g = cx.new_page(); g.on('pageerror', lambda e: E.append(str(e)))
        if block: cx.route(block, lambda r: r.abort())
        cx.add_init_script("if(!localStorage.getItem('seeded')){localStorage.setItem('seeded','1');const d=" + json.dumps(seed or {}) + ";for(const k in d)localStorage.setItem(k,d[k])}")
        g.goto(f'http://127.0.0.1:{WEB.server_port}/github.html' + hash); g.wait_for_timeout(450); g.x = lambda c: g.evaluate('c=>__x(c)', c); g.vis = g.is_visible
        g.set_default_timeout(4000); return g
    g=new(OLD,320,568)
    g.click('#goMore');g.click('#goRush')
    chk('小螢幕十王入口',g.vis('#rushGo') and g.locator('[data-rush]').count()==10 and g.x("$('rushv').scrollWidth<=$('rushv').clientWidth"))
    g.evaluate("window.requestAnimationFrame=()=>0");g.wait_for_timeout(130)
    snapshot="JSON.stringify([BST,bossK,total,RV,DM,SKX,store.get('vortex_best',0)])"
    before=g.x(snapshot)
    g.click('[data-rush="6"]')
    chk('直接進雙子練習',g.x("S.rush.solo&&S.rush.index===6&&S.time===60&&S.tg.length===2"))
    kill="""S.drop=0;placeTargets();for(const t of S.tg.filter(t=>t.k==='boss'&&!t.lit)){t.hp=1;t.sh=false;t.rope=0;hit(t,{x:t.x,y:t.y,m:1,cold:true,grp:{precise:true,hits:0}})};step(.01);0"""
    g.x(kill.replace('!t.lit)','!t.lit).slice(0,1)'))
    chk('單隻不算勝利',g.x("!S.rush.count&&!S.ended"))
    g.x(kill)
    chk('練習不計紀錄',g.x("S.ended&&S.rush.count===1&&!rushRecord().best"))
    chk('練習打贏不顯示連勝 0，寫清楚不計連勝','最高連勝' not in g.inner_text('#rushInfo') and '不計連勝' in g.inner_text('#rushInfo'))
    g.click('#rushAll');chk('練習後可直接開連戰',g.x("!S.rush.solo&&S.rush.index===0"));g.x("startMenu();rushRoom()")
    chk('入口照樣顯示最高連勝','最高連勝 0' in g.inner_text('#rushInfo') and not g.vis('#rushAll'));g.click('#rushGo')
    for i in range(10):
        chk('第%d王'%(i+1),g.x(f"S.rush.index==={i}&&S.rush.count==={i}&&S.tg.some(t=>t.bt===BORD[{i}])"))
        if i==1:g.x('S.time=20')
        g.x(kill)
        if i==0:chk('補時上限',g.x('S.time===60'))
        if i==1:chk('補十二秒',g.x('Math.abs(S.time-32)<.02'))
    chk('只計一次通關',g.x("end();S.ended&&rushRecord().best===10&&rushRecord().clears===1"))
    chk('不影響一般進度',g.x(snapshot)==before)
    chk('全通畫面顯示 10 勝和新紀錄','最高連勝 10 / 10' in g.inner_text('#rushInfo') and '新紀錄' in g.inner_text('#rushInfo'))
    g.click('#rushGo');g.x('S.time=.005;step(.01)')
    chk('沒破紀錄不寫新紀錄','新紀錄' not in g.inner_text('#rushInfo') and '最高連勝 10' in g.inner_text('#rushInfo'))
    chk('超時保留最高紀錄',g.x("S.ended&&!S.rush.count&&rushRecord().best===10"))
    g.click('#rushBack')
    chk('回首頁',g.vis('#start'))
    g.reload();g.wait_for_timeout(450)
    chk('重新載入保留紀錄',g.x('rushRecord().best===10&&rushRecord().clears===1'))
    chk('無 JS 錯誤',not E,E)
    b.close()
sys.exit(bool(bad))
