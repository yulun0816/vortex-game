"""平溪村莊：入口、格數、擺放、交換、收起、壞存檔、開房子再回來、雲端、各種螢幕。
用法：python3 tools/village_test.py（先跑 harness.py）。截圖在 /tmp/vortex-test/vil_*.png"""
import functools, http.server, json, sys, threading
from playwright.sync_api import sync_playwright
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory='/tmp/vortex-test')); threading.Thread(target=srv.serve_forever, daemon=True).start()
URL = f'http://127.0.0.1:{srv.server_port}/github.html'; bad = 0; errs = []
MID = {'vortex_tutseen': '1', 'vortex_total': '900', 'vortex_rec': '{"wave":7}', 'vortex_seenver': '"x"', 'vortex_ach': '{"tut":1,"fling10":1}', 'vortex_bst': '{"king":{"k":6}}'}
FULL = {**MID, 'vortex_bst': '{"king":{"k":30},"rabbit":{"k":15},"dragon":{"k":5}}', 'vortex_advb': '{"night":20261224,"river":20261224,"pair":20261224}', 'vortex_titles': '["煙火大師","點燈好手"]', 'vortex_wbadge': '{"20261221":{"b":"king","win":1,"join":1}}', 'vortex_buddy': '{"v":1,"equipped":"king","seen":{"king":3,"rabbit":2,"dragon":1}}'}
def chk(n, c, x=''):
    global bad; bad += not c; print('✓' if c else '✗ 失敗', n, '' if c else x, flush=True)
def new(b, st, w=390, h=844, block=None):
    c = b.new_context(viewport={'width': w, 'height': h}); g = c.new_page(); g.on('pageerror', lambda e: errs.append((e.stack or str(e))[:300]))
    if block: g.route(block, lambda r: r.abort())
    g.goto(URL); g.evaluate("o=>{localStorage.clear();for(const k in o)localStorage.setItem(k,o[k])}", st); g.goto(URL); g.wait_for_timeout(300)
    g.x = lambda s: g.evaluate("s=>__x(s)", s); g.vis = lambda s: g.is_visible(s); g.shot = lambda n: g.screenshot(path=f'/tmp/vortex-test/vil_{n}.png'); return g
with sync_playwright() as p:
    b = p.chromium.launch()
    print('— 入口'); n = new(b, {}); chk('新玩家看不到村莊', not n.vis('#goVil')); n.x("got.tut=1;store.set('vortex_tutseen',1);RV={cu:0,sk:0,n:0};startMenu()"); chk('沒玩滿 3 局先不出現', not n.vis('#goVil')); n.x('RV.cu=1;startMenu()'); chk('玩滿 3 局出現', n.vis('#goVil')); n.click('#goVil'); chk('什麼都沒有也打得開', n.vis('#vilv') and n.locator('#vSt .no').count() == 2); n.shot('empty'); n.context.close()
    print('— 一般玩家'); g = new(b, MID); g.shot('home'); snap = "JSON.stringify(Object.keys(localStorage).filter(k=>!/village|stat|rv|cloud|advb|buddy/.test(k)).sort().map(k=>[k,localStorage[k]]))"; before = g.x(snap)
    g.click('#goVil'); g.wait_for_timeout(300); chk('只有一格', g.x('vN()') == 1); g.shot('mid'); g.click('[data-vs="1"]'); chk('鎖住的格子說明怎麼開', '收服 3 隻夥伴（1 / 3）' in g.inner_text('#toast') and not g.vis('#vPick'), g.inner_text('#toast'))
    g.click('[data-vs="0"]'); chk('打開挑選', g.vis('#vPick')); t = g.inner_text('#vPick'); chk('只列出已經有的', '迷你燈籠王' in t and '小月兔' not in t and '福' in t and '星星款' not in t); g.shot('pick'); g.click('[data-vi="b:king"]'); chk('擺上去了', '迷你燈籠王' in g.inner_text('#vSt') and not g.vis('#vPick')); g.reload(); g.wait_for_timeout(300); g.click('#goVil'); chk('重開還在', '迷你燈籠王' in g.inner_text('#vSt'))
    chk('只存編號', json.loads(g.x("localStorage.getItem('vortex_village')")) == {'v': 1, 'show': ['b:king', '', '']}); chk('不能硬塞沒有的東西、超過格數', g.x("[vPut(0,'b:dragon'),vPut(1,'b:king'),vPut(9,'b:king'),vPut(-1,'')]") == [False] * 4); g.click('[data-vs="0"]'); g.click('#vPick [data-vi=""]'); chk('收起來', '擺一樣' in g.inner_text('#vSt')); chk('收藏沒有不見', g.x("budLv('king')===1&&!!got.fling10")); chk('沒有動到其他存檔', g.x(snap) == before)
    print('— 點房子'); g.click('[data-vb=home]'); chk('小風之家開收藏頁', g.vis('#achv') and not g.x("$('shelf').open")); g.click('#achv [data-close]'); chk('關掉回村莊', g.vis('#vilv')); g.click('[data-vb=plaza] > span'); chk('廣場打開稱號', g.vis('#achv') and g.x("$('shelf').open")); g.click('#achv [data-close]'); g.click('[data-vb=bud]'); chk('夥伴小屋', g.vis('#budv')); g.click('#budv [data-gt=cu]'); g.click('#cuX'); chk('換分頁再關也回村莊', g.vis('#vilv')); g.click('#vilv [data-close]'); chk('回首頁', g.vis('#start')); g.click('#goAch'); g.click('#achv [data-close]'); chk('從首頁開收藏，關掉回首頁', g.vis('#start')); g.context.close()
    print('— 全部都有'); f = new(b, FULL); f.wait_for_timeout(2500); f.click('#goVil'); chk('首頁先抓好圖：一進去就是新房子', f.evaluate("()=>document.querySelectorAll('.housePic.loaded').length===3&&document.querySelector('#vilv').classList.contains('nite')")); chk('舊玩家馬上有三格', f.x('vN()') == 3 and f.locator('#vSt .no').count() == 0)
    for i, k in ((0, 'b:dragon'), (1, 'w:20261221:win'), (2, 'a:night')): f.click(f'[data-vs="{i}"]'); f.click(f'[data-vi="{k}"]')
    f.wait_for_timeout(300); f.shot('full'); f.click('[data-vs="0"]'); f.shot('pickfull'); f.click('[data-vi="a:night"]'); chk('選到別格的：兩格交換', f.x('vShow()') == ['a:night', 'w:20261221:win', 'b:dragon'], f.x('vShow()')); chk('稱號、合力、秘境都能擺', all(k in f.x('Object.keys(vItems())') for k in ('t:煙火大師', 'a:pair', 'a:river', 's:fu')))
    chk('會跟著雲端走', 'vortex_village' in f.x('JSON.stringify(cldData())')); f.x("BST={king:{k:30}};villOpen()"); chk('條件暫時不符：多的不顯示但不刪', f.x('vN()') == 2 and f.x('vShow()')[2] == 'b:dragon')
    for nm, v in (('文字', '"x"'), ('數字', '5'), ('清單壞掉', '{"show":"abc"}'), ('怪東西', '{"show":[1,{"a":1},"<img src=x onerror=alert(1)>","b:king"]}'), ('太長', json.dumps({'show': ['a' * 9999]}))): f.evaluate("v=>localStorage.setItem('vortex_village',v)", v); f.x('villOpen()'); chk('壞掉的存檔不會當掉：' + nm, f.vis('#vSt') and f.locator('#vSt img').count() == 0)
    f.context.close()
    print('— 紅包（7.8.0）'); r = new(b, FULL); chk('首頁有紅點', r.x("$('goVil').classList.contains('gift')")); r.click('#goVil'); r.wait_for_timeout(300); chk('覺醒 3＋進化 2＋一般 1', r.x('vGiftN()') == 6 and '6 福氣' in r.inner_text('#vGift')); r.shot('gift'); f0 = r.x('CUL.f')
    r.click('#vGift'); chk('拿到 6 福氣、按鈕收起來', r.x('CUL.f') - f0 == 6 and not r.vis('#vGift') and r.x("store.get('vortex_cult').f") == f0 + 6); r.wait_for_timeout(250); r.shot('gift2'); r.x('vTake();vTake()'); chk('一天只能拿一次', r.x('CUL.f') - f0 == 6); r.reload(); r.wait_for_timeout(300); chk('重開也不能再拿、紅點消失', r.x('vGiftN()') == 0 and not r.x("$('goVil').classList.contains('gift')"))
    r.x("BST.ice={k:5}"); chk('今天新收服的還能送', r.x('vGiftN()') == 1); r.x("store.set('vortex_vgift',{d:20200101,got:['king']})"); chk('隔天又有', r.x('vGiftN()') == 7); r.x("store.set('vortex_vgift','x')"); chk('壞掉的存檔不會當掉', r.x('vGiftN()') == 7); chk('跟著雲端走', 'vortex_vgift' in r.x('JSON.stringify(cldData())')); r.context.close()
    r = new(b, {**FULL, 'vortex_bst': '{}'}); r.click('#goVil'); chk('沒有夥伴：小風送 2', '小風送你 2' in r.inner_text('#vGift')); r.shot('giftme'); r.click('#vGift'); r.x("BST.king={k:5}"); chk('小風送過，當天不重複', r.x('vGiftN()') == 0); r.context.close()
    print('— 螢幕')
    for w, h in ((320, 568), (375, 667), (390, 844), (768, 1024)):
        m = new(b, {**FULL, 'vortex_village': '{"v":1,"show":["b:king","t:煙火大師","s:fu"]}'}, w, h); m.shot(f'home{w}')
        o = m.evaluate("()=>{const r=i=>document.querySelector(i).getBoundingClientRect(),a=r('#goVil'),h=(x,y)=>Math.min(x.right,y.right)-Math.max(x.left,y.left)>1&&Math.min(x.bottom,y.bottom)-Math.max(x.top,y.top)>1;return[h(a,r('#windSay')),h(a,r('.hBtns')),h(a,r('.lanb')),a.left>=0]}"); chk(f'{w}×{h}：入口沒蓋到別的', o == [False, False, False, True], o)
        m.click('#goVil'); m.wait_for_timeout(300); o = m.evaluate("()=>{const v=document.querySelector('#vilv');return[v.scrollWidth<=v.clientWidth+1,[...v.querySelectorAll('button')].filter(b=>b.offsetParent).every(b=>b.offsetHeight>=44)]}"); chk(f'{w}×{h}：村莊不超出、按鈕夠大', all(o), o); m.shot(f'v{w}'); o = m.evaluate("()=>{const r=i=>document.querySelector(i).getBoundingClientRect(),a=r('#vGift'),h=x=>Math.min(x.right,a.right)-Math.max(x.left,a.left)>1&&Math.min(x.bottom,a.bottom)-Math.max(x.top,a.top)>1;return[h(r('#vSay')),h(r('.vTop')),h(r('[data-vb=bud]>span:last-child')),a.right<=innerWidth]}"); chk(f'{w}×{h}：紅包沒蓋到別的', o == [False, False, False, True], o); m.context.close()
    m = new(b, FULL, block='**/art/**'); m.click('#goVil'); chk('圖還沒好：不露出舊房子、舊背景', m.evaluate("()=>[...document.querySelectorAll('.vilArt svg')].every(e=>getComputedStyle(e).visibility==='hidden')&&!getComputedStyle(document.querySelector('#vilv')).backgroundImage.includes('bg_pingxi')")); m.wait_for_timeout(9500); chk('圖真的載不到：才用舊房子頂著', m.evaluate("()=>[...document.querySelectorAll('.vilArt svg')].filter(e=>getComputedStyle(e).visibility==='visible').length") == 3); m.context.close(); b.close()
print('JS 錯誤', errs); bad += len(errs); print('失敗', bad); sys.exit(bool(bad))
