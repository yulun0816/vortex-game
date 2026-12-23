"""首頁與結算：新舊玩家入口、好友挑戰、故事續玩、小風互動、各種螢幕、缺圖、省電、返回。
截圖存到 /tmp/vortex-test/hm_*.png。用法：python3 tools/home_test.py（先跑 harness.py）"""
import functools, http.server, json, sys, threading
from playwright.sync_api import sync_playwright
# 走本機網址：直接開檔案（file://）時，瀏覽器重新載入偶爾會漏掉最後一次存檔
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
WEB = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory='/tmp/vortex-test')); threading.Thread(target=WEB.serve_forever, daemon=True).start()
bad = 0
def chk(n, c, x=''):
    global bad; bad += not c; print('✓' if c else '✗ 失敗', n, x)
OLD = {'vortex_tutseen': '1', 'vortex_total': '900', 'vortex_rec': '{"wave":7}', 'vortex_seenver': '"x"', 'vortex_hint_rev': '1'}
FIT = """()=>{const s=document.querySelector('#start'),r=document.querySelector('.stage').getBoundingClientRect(),out=[];
for(const b of s.querySelectorAll('button,input')){const q=b.getBoundingClientRect();if(!q.width)continue;const big=b.classList.contains('main')?48:44;
 if(q.height<big-.5||q.width<44)out.push(['太小',b.id,q.width|0,q.height|0]);if(q.left<r.left-1||q.right>r.right+1)out.push(['超出左右',b.id]);if(b.scrollWidth>b.clientWidth+1&&b.tagName==='BUTTON')out.push(['字被切',b.id])}
const v=[...s.querySelectorAll('.hBtns button,#windy,#windSay,h1')].filter(b=>b.getBoundingClientRect().width).map(b=>[b.id||b.tagName,b.getBoundingClientRect()]);
for(let i=0;i<v.length;i++)for(let j=i+1;j<v.length;j++){const a=v[i][1],b=v[j][1];if(Math.min(a.right,b.right)-Math.max(a.left,b.left)>1&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>3)out.push(['重疊',v[i][0],v[j][0]])}
return {out,scroll:s.scrollHeight-s.clientHeight}}"""
with sync_playwright() as p:
    b = p.chromium.launch(); E = []
    def new(seed=None, w=390, h=760, hash='', block=None, **k):
        cx = b.new_context(viewport={'width': w, 'height': h}, **k); g = cx.new_page(); g.on('pageerror', lambda e: E.append(str(e)))
        if block: cx.route(block, lambda r: r.abort())
        cx.add_init_script("if(!localStorage.getItem('seeded')){localStorage.setItem('seeded','1');const d=" + json.dumps(seed or {}) + ";for(const k in d)localStorage.setItem(k,d[k])}")
        g.goto(f'http://127.0.0.1:{WEB.server_port}/github.html' + hash); g.wait_for_timeout(450); g.x = lambda c: g.evaluate('c=>__x(c)', c); g.vis = g.is_visible
        g.mains = lambda: g.evaluate("()=>[...document.querySelectorAll('#start .main')].filter(e=>e.offsetWidth).map(e=>e.id)"); return g
    print('— 入口')
    g = new(); chk('新玩家：只有一顆大按鈕，學畫圈', g.mains() == ['goTut'] and '跟小風學畫圈' in g.inner_text('#goTut'))
    chk('新玩家只看到教學、每日、故事', g.vis('#goDaily') and g.vis('#goStory') and not any(g.vis(i) for i in ('#goRace', '#goFree', '#goVs', '#goAch', '#goGrow'))); chk('沒取暱稱也能玩', g.input_value('#nick') == '')
    g.click('#goSkip'); chk('略過教學後直接有極速', g.mains() == ['goRace'] and g.vis('#goFree')); chk('還沒開放的不佔位置', not g.vis('#goGrow'))
    g.reload(); g.wait_for_timeout(400); chk('略過有記住', g.mains() == ['goRace'])
    o = new({**OLD, 'vortex_sprint': '[{"name":"我","s":58230,"d":20261223}]', 'vortex_vx': '1'}); chk('老玩家：極速，顯示個人最佳', o.mains() == ['goRace'] and '58,230' in o.inner_text('#goRace'))
    o.x("store.set('vortex_d'+today(),43210);startMenu()"); chk('每日顯示今日最佳', '43,210' in o.inner_text('#goDaily'))
    o.click('#goRace'); chk('大按鈕打開極速', o.vis('#race')); o.click('#race [data-close]'); chk('返回首頁', o.vis('#start'))
    print('— 好友挑戰')
    d = o.x('today()'); i = new(OLD, hash=f'#race-{d}-12345'); chk('點連結直接看到挑戰', i.vis('#race') and '12,345' in i.inner_text('#raceGoal')); i.click('#race [data-close]')
    chk('關掉後首頁還找得到', i.mains() == ['goRace'] and '超越 12,345 分' in i.inner_text('#goRace')); i.click('#goRace'); chk('目標分數有帶進去', i.x('ticket.goal') == 12345); i.locator('#racePick button').first.click()
    i.x("S.score=9000;S.fast.start-=60000;raceClock(performance.now())"); chk('沒贏：差幾分', '差 3346 分' in i.inner_text('#ot')); i.click('#home'); chk('沒贏就繼續掛著', '超越' in i.inner_text('#goRace'))
    i.click('#goRace'); i.locator('#racePick button').first.click(); i.x("S.score=13000;S.fast.start-=60000;raceClock(performance.now())"); i.click('#home'); chk('贏了就換回平常的按鈕', '極速挑戰' in i.inner_text('#goRace'))
    n = new(hash=f'#race-{d}-500'); n.click('#race [data-close]'); chk('新玩家收到挑戰：仍只有一顆大按鈕，教學還在', n.mains() == ['goRace'] and n.vis('#goTut'))
    print('— 故事續玩')
    s = new(OLD); chk('沒玩過：故事模式', '故事模式' in s.inner_text('#goStory')); s.click('#goStory'); chk('沒玩過打開章節', s.vis('#storyv')); s.x("SDATA['0-0']=3;NDATA['0-0']=3;SDATA['0-1']=2;storyGo(0,2);startMenu()")
    chk('顯示上次那一關', '故事續玩' in s.inner_text('#goStory') and '1-3' in s.inner_text('#goStory'), s.inner_text('#goStory').replace('\n', ' ')); s.x("NDATA['0-2']=2;SDATA['0-2']=2;startMenu()"); chk('過關後指到下一關', '1-4' in s.inner_text('#goStory'))
    s.x("$('dlgw').classList.remove('on')"); s.click('#goStory'); chk('續玩直接到地圖', s.vis('#mapv')); s.click('#mapBack'); chk('地圖回得到章節', s.vis('#storyv'))
    s.x("localStorage.removeItem('vortex_stlast');startMenu()"); chk('舊存檔沒有紀錄也猜得到', '1-4' in s.inner_text('#goStory')); s.x("store.set('vortex_stlast','99-99');startMenu()"); chk('壞掉的紀錄不會當機', '1-4' in s.inner_text('#goStory'))
    print('— 小風')
    t0 = o.inner_text('#windSay'); f0 = o.get_attribute('#windImg', 'src'); o.click('#windy', force=True); t1 = o.inner_text('#windSay'); chk('點一下換表情、說話', t1 != t0 and o.get_attribute('#windImg', 'src') != f0, t1)
    o.click('#windy', force=True); chk('三秒內不重複', o.inner_text('#windSay') == t1); chk('沒有按到後面的按鈕', o.vis('#start') and o.x('mode') == 'start'); o.wait_for_timeout(3000); chk('會變回原本表情', o.get_attribute('#windImg', 'src') == f0); o.click('#windy', force=True); chk('三秒後再說一句', o.inner_text('#windSay') != t1)
    o.x("windSet('me')"); sh = False
    for _ in range(160):
        o.wait_for_timeout(50)
        if o.x("$('lids').classList.contains('shut')"): sh = True; break
    chk('會眨眼', sh); a = o.x("(()=>{const r=Math.random;let n=0;Math.random=()=>{n++;return r()};homeUI();$('windy').click();Math.random=r;return n})()"); chk('互動不消耗亂數', a == 0, a)
    o.click('#hSnd'); chk('一鍵關聲音', o.x('!SET.sfx&&!SET.bgm&&muted')); o.reload(); o.wait_for_timeout(400); chk('關聲音有記住', o.x('!SET.sfx&&!SET.bgm')); o.click('#hSnd'); chk('再按打開', o.x('!!SET.sfx&&!!SET.bgm&&!muted')); o.click('#hSet'); chk('設定入口', o.vis('#setv')); o.click('#setv [data-close]')
    o.click('#goMore'); chk('更多保留存檔、教學、回饋', all(o.vis(k) for k in ('#goSave', '#goTut2', '#goFb'))); o.click('#goFb'); chk('意見回饋打得開', o.vis('#fbv')); o.x('startMenu()')
    print('— 螢幕')
    for w, h in ((320, 568), (320, 640), (360, 740), (390, 760), (390, 844), (430, 932), (1280, 720)):
        for nm, sd in (('新', {}), ('老', {**OLD, 'vortex_name': '"一二三四五六七八九十一二三四五六"', 'vortex_stlast': '"0-0"'})):
            q = new(sd, w, h); q.x("SET.liteAsked=1;$('windSay').textContent='嗨，我是小風！畫個圈給我看看？'"); r = q.evaluate(FIT); chk(f'{w}×{h} {nm}玩家排得下', not r['out'] and r['scroll'] <= (60 if h < 600 else 0), r); q.screenshot(path=f'/tmp/vortex-test/hm_{w}x{h}_{nm}.png'); q.context.close()
    print('— 缺圖、省電')
    m = new(OLD, block='**/art/**'); m.wait_for_timeout(300); chk('圖全部載不到還是能玩', m.vis('#windy') and m.evaluate("()=>document.querySelector('#windImg').naturalWidth>0") and m.mains() == ['goRace']); m.screenshot(path='/tmp/vortex-test/hm_noart.png')
    st = "()=>getComputedStyle(document.querySelector('#windy .fl')).animationName"
    r = new(OLD, reduced_motion='reduce'); chk('系統減少動態：不漂浮', r.evaluate(st) == 'none'); r.click('#windy', force=True); chk('不動也會回話', r.x('wsN') == 1)
    l = new({**OLD, 'vortex_set': '{"lite":1}'}); chk('省電模式：不漂浮', l.evaluate(st) == 'none'); chk('一般模式會漂浮', o.evaluate(st) == 'flt')
    print('— 結算')
    for w, h in ((320, 640), (390, 760)):
        q = new(OLD, w, h); q.x("begin('free');S.wave=3;S.score=4200;S.lit=22;S.drop=0;S.tg=[0,1,2,3].map(i=>({k:'n',c:'r',bx:300,by:90,x:310,y:90,hp:1,mhp:1,lit:0,glow:0,rope:i<2?1:0}));end()"); bx = q.locator('#again').bounding_box(); chk(f'{w}×{h} 重玩在第一屏', bx['y'] + bx['height'] <= h, round(bx['y'] + bx['height'])); chk('講出還差什麼', q.inner_text('#why') == '還差 4 盞，先劃斷右側的繩子', q.inner_text('#why')); q.screenshot(path=f'/tmp/vortex-test/hm_over{w}.png')
        q.x("ticket={day:today(),goal:0,path:'copy'};store.set('vortex_sprint',[{name:'我',s:9000,d:1}]);begin('fast');S.score=5000;S.lit=9;S.fast.start-=60000;raceClock(performance.now());NET.z={st:'fail'};S.nk='z';sqPaint()"); bx = q.locator('#again').bounding_box(); chk(f'{w}×{h} 極速重玩也在第一屏', bx['y'] + bx['height'] <= h, round(bx['y'] + bx['height'])); chk('極速講差距與下一個稱號', '4,001' in q.inner_text('#goals') and '下一個稱號' in q.inner_text('#goals') and '失控' not in q.inner_text('#goals') and q.inner_text('#why') == ''); q.screenshot(path=f'/tmp/vortex-test/hm_race{w}.png')
    f = lambda t: q.x(f"(()=>{{begin('free');S.tg={t};const r=whyEnd();startMenu();return r}})()")
    B = "bx:60,by:90,x:60,hp:1,mhp:1,lit:0"
    chk('王', f("[{k:'boss',bt:'king',bx:200,hp:5,mhp:20,lit:0}]").startswith('王只剩 25%')); chk('泡泡', '左側的泡泡' in f(f"[{{k:'n',bub:1,{B}}}]")); chk('冰', '冷風' in f(f"[{{k:'ice',{B}}}]")); chk('全部點亮就不說', f("[{k:'n',lit:1}]") == '')
    q.x("startMenu();STQ={ch:0,st:0};begin('story');S.tg.forEach((t,i)=>{t.lit=i<2?0:1});storyFail()"); chk('故事失敗也有提示', '還差 2 盞' in q.inner_text('#stW'), q.inner_text('#stW'))
    chk('沒有 JS 錯誤', not E, E[:3]); print('失敗', bad); b.close()
sys.exit(bool(bad))
