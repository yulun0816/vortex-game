"""風燈島復興與好友明信片。先執行 python tools/harness.py。"""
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
    seed={**OLD,'vortex_seenver':'"8.0.0"','vortex_bst':json.dumps({a:{'k':n} for a,n in zip(['king','rabbit','dragon'],[30,16,6])}),'vortex_buddy':'{"equipped":"king"}'}
    g=new(seed,320,568)
    g.x("NAME='平溪';villOpen()")
    for n,lv in [(0,2),(30,3),(85,4),(185,5)]:
        g.x(f"RV.n={n};villPaint()")
        chk('復興 '+str(lv),g.x('isStats(isData()).lv')==lv)
    g.wait_for_timeout(300);g.screenshot(path='/tmp/vortex-test/is5.png')
    g.locator('#isPets button').first.evaluate('e=>e.click()')
    chk('摸摸', '手' in g.inner_text('#vSay'))
    def btn(page,k): page.click('[data-is="'+k+'"]')
    g.click('#pairStart')
    cards=g.x('pairRound.deck')
    ids=list(dict.fromkeys(cards))
    chk('四組不同的夥伴',len(ids)==4 and all(cards.count(k)==2 for k in ids))
    chk('小螢幕牌面完整',g.x("$('isSheet').scrollWidth<=$('isSheet').clientWidth&&[...document.querySelectorAll('.pairGrid button')].every(e=>e.offsetWidth>=44)"))
    def flip(i): btn(g,'flip'+str(i))
    flip(0);flip(0)
    chk('同張不算配對',g.x('pairRound.turns===0'))
    flip(cards.index(ids[1]))
    chk('錯配保留給玩家看',g.x('pairRound.open.length===2&&!pairRound.found.size'))
    btn(g,'close');g.x('startMenu();villOpen()');g.click('#pairStart')
    chk('離村後接續',g.x('pairRound.deck')==cards and g.x('pairRound.turns')==1)
    def solve():
        deck=g.x('pairRound.deck')
        for k in dict.fromkeys(deck):
            for i,x in enumerate(deck):
                if x==k: flip(i)
    before=g.x('[CUL.f,RV.n,isStats(isData()).score]')
    solve()
    chk('首次完成解鎖螢火蟲',g.x('isData().pairBest===5&&isData().glow') and g.locator('.pairGlow').count()==17)
    btn(g,'againPairs');solve()
    chk('刷新最佳且不影響獎勵',g.x('isData().pairBest===4') and before==g.x('[CUL.f,RV.n,isStats(isData()).score]'))
    btn(g,'home');btn(g,'design');btn(g,'glow')
    chk('關閉螢火蟲',not g.x('isData().glow') and not g.locator('.pairGlow').count())
    btn(g,'glow');btn(g,'close')
    g.click('#isOpen');btn(g,'design');btn(g,'theme1');btn(g,'spot2');btn(g,'item3');btn(g,'close')
    chk('配色、位置',g.x('isData().theme===1&&isData().spots[2]===3'))
    g.x("store.set(ISKEY,{...isData(),q:1});begin('free');rvTick();rvTick();villOpen()")
    g.click('[data-vs="0"]');g.click('#isOpen');btn(g,'close')
    chk('從舞台改看復興進度，紅包仍在',g.vis('#vGift') and not g.vis('#vPick'))
    g.x("vTake();startMenu()")
    chk('紅包領完仍提醒委託',g.x("!vGiftN()&&$('goVil').classList.contains('gift')&&isDue()"))
    g.x("RV.n=27;villOpen();isMenu('home')")
    chk('下一階段顯示解鎖項目','夜市茶攤' in g.inner_text('#isSheet'))
    chk('小螢幕無橫向溢出',g.x("$('isSheet').scrollWidth<=$('isSheet').clientWidth"))
    btn(g,'close')
    f=g.x('CUL.f');g.click('#isQuest');btn(g,'claim')
    chk('委託只領一次',g.x('CUL.f')==f+2 and not g.vis('[data-is=claim]'))
    chk('領獎跨階後立即更新','熱鬧村莊' in g.inner_text('#isSheet'))
    g.x("startMenu()")
    chk('領完紅包與委託清除紅點',g.x("!$('goVil').classList.contains('gift')"))
    g.x("villOpen();isMenu('share');$('isPaste').value='abc';window.origToday=today;today=()=>20300101;isRefresh()")
    chk('跨日保留輸入與刷新紅包',g.input_value('#isPaste')=='abc' and g.vis('#vGift') and g.x('isData().day===today()&&!isData().paid&&isData().q!==1'))
    g.x("today=window.origToday;store.set(ISKEY,{...isData(),q:1});isRefresh()")
    chk('隔天換委託',g.x('isData().q!==1&&!isData().paid&&isData().count===0'))
    link=g.x("isLink().slice(isLink().indexOf('#'))")
    h=new(seed,390,800,link)
    chk('明信片展示螢火蟲且不能開局',not h.vis('#pairStart') and h.locator('.pairGlow').count()==17)
    chk('唯讀拜訪',h.x("isGuest?.name==='平溪'&&!isRead('#island-bad')&&!isRead('#island-'+isPack({...isGuest,pets:['__proto__']}))") and not h.vis('#vGift'))
    btn(h,'receive');h.x("isCardAction('receive');0")
    chk('重領攔截',h.x('isData().lights===1'))
    reply=h.input_value('#isLink')
    btn(h,'close');h.click('#isOpen')
    chk('離開訪客',h.x("!isGuest&&!location.hash"))
    g.x('villOpen()');g.click('#isOpen');btn(g,'share');g.fill('#isPaste',reply);btn(g,'paste');btn(g,'receive')
    chk('收取回禮',g.x('isData().lights===1'))
    u=new({},390,800,'#'+reply.split('#')[1])
    chk('第三人不能收',u.x('!!isGuest&&!isCan(isData())'))
    u.x("isLeave();begin('tut');tutStep(2)")
    u.click('.earlyPlay');chk('先玩，不冒領教學成就',u.x("S.kind==='free'&&!got.tut"))
    chk('無 JS 錯誤',not E,E)
    b.close();sys.exit(bool(bad))
