"""教學與手勢誤觸：用真的觸控事件（單手、左右旋轉、直劃、微抖、換手、雙擊），加上反轉示範與練習場。
截圖存到 /tmp/vortex-test/co_*.png。用法：python3 tools/coach_test.py [頁面.html]（先跑 harness.py）"""
import asyncio, math, os, sys
from playwright.async_api import async_playwright
PAGE = next((a for a in sys.argv[1:] if a.endswith('.html')), '/tmp/vortex-test/github.html')
OUT = os.path.dirname(PAGE)
bad = 0
def chk(n, c, x=''):
    global bad; bad += not c; print('✓' if c else '✗ 失敗', n, x)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); E = []
        cx = await b.new_context(viewport={'width': 390, 'height': 760}, has_touch=True, is_mobile=True)
        g = await cx.new_page(); g.on('pageerror', lambda e: E.append(str(e)))
        await g.goto('file://' + PAGE); await g.wait_for_timeout(500)
        x = lambda c: g.evaluate('c=>__x(c)', c)
        shot = lambda n: g.screenshot(path=f'{OUT}/co_{n}.png')
        cdp = await cx.new_cdp_session(g)
        bb = await g.locator('#cv').bounding_box(); k = bb['width'] / 400
        P = lambda i, u, v: {'x': bb['x'] + u * k, 'y': bb['y'] + v * k, 'id': i}
        T = lambda t, *q: cdp.send('Input.dispatchTouchEvent', {'type': t, 'touchPoints': list(q)})
        async def arc(i, a0, turns, d, other=None, step=.3):
            n = int(abs(turns) * 2 * math.pi / step); a = a0
            for _ in range(n):
                a += d * step; q = [P(i, 200 + 65 * math.cos(a), 480 + 65 * math.sin(a))]
                if other: q.append(other)
                await T('touchMove', *q); await g.wait_for_timeout(16)
            return a
        start = "begin('free');S.time=60;SET.liteAsked=1"
        for d, nm in ((1, '順時針'), (-1, '逆時針')):
            await x(start); await T('touchStart', P(1, 265, 480)); a = await arc(1, 0, 1.6, d)
            before = await x('!!S.fused'); await arc(1, a, .75, -d)
            chk(f'{nm}一圈後反轉會融合', not before and await x('S.fused===true')); await shot('fuse' + str(d)); await T('touchEnd')
        await x(start); await T('touchStart', P(1, 265, 480)); a = await arc(1, 0, 1.6, 1)
        for i in range(24): a = await arc(1, a, .06, -1 if i % 2 else 1, step=.18)
        chk('微抖不會誤觸融合', not await x('S.fused')); await T('touchEnd')
        await x(start); n = await x('S.L.length'); await T('touchStart', P(1, 60, 480))
        for i in range(12): await T('touchMove', P(1, 60 + i * 25, 480)); await g.wait_for_timeout(12)
        await T('touchEnd'); chk('直劃不會甩出、不會融合', await x('!S.fused&&!S.F.length&&S.maxFling===0'))
        await x(start + ';S.en=1;window.cc=S.cast')
        for _ in range(2): await T('touchStart', P(1, 200, 470)); await T('touchEnd'); await g.wait_for_timeout(90)
        chk('雙擊放技能，不算甩出', await x('S.en<1&&S.maxFling===0&&!S.fused'))
        # 換手：左手畫著，右手先碰到螢幕，左手放開後右手接著畫
        await x(start); await T('touchStart', P(1, 265, 480)); await arc(1, 0, 1, 1)
        await T('touchStart', P(1, 265, 480), P(2, 330, 560)); v = await x('pts.length')
        await arc(1, 0, .5, 1, P(2, 330, 560)); chk('第二根手指不會打斷第一根', await x('down&&V.s>.2') and await x('pts.every(p=>Math.hypot(p.x-330,p.y-560)>20)'), v)
        # 模擬觸控不能單獨放開一根，第一根的放開用事件補
        await x("cv.dispatchEvent(new PointerEvent('pointerup',{pointerId:strokeId}))"); a = 0
        for _ in range(26):
            a += .3; await T('touchMove', P(1, 265, 480), P(2, 200 + 65 * math.cos(a), 480 + 65 * math.sin(a))); await g.wait_for_timeout(16)
        chk('換手後新手指接得上', await x('down&&V.s>.2'), await x('[down,V.s]')); await T('touchEnd')
        # 來電、系統手勢
        await x(start); await T('touchStart', P(1, 265, 480)); await arc(1, 0, 1.3, 1); await T('touchCancel')
        chk('觸控被系統中斷不算甩出', await x('!down&&S.maxFling===0&&!S.F.length'))
        # 新玩家放手提示
        await x("HREL=0;store.set('vortex_hint_rel',0);begin('tut');tutStep(1)"); await g.wait_for_timeout(900)
        await T('touchStart', P(1, 265, 480)); await arc(1, 0, 1.4, 1); await shot('arc'); chk('吸住時顯示往上放手的短弧', await x('coachOn()'))
        await T('touchCancel'); await x('S.missRow=2'); await g.wait_for_timeout(700); await shot('demo'); chk('示範時遊戲沒有停住', await x("mode==='play'"))
        await x("S.missRow=0;S.F=[{x:200,y:30,vx:0,vy:-900,life:.01,rot:0,tr:[],c:'r',grp:{hits:0,alive:1,man:true}}]"); await g.wait_for_timeout(200); chk('教學落空有記錄', await x('S.missRow') == 1)
        # 練習場與第一次自由玩
        await x("startMenu();store.set('vortex_tutseen',1);startMenu()"); await g.tap('#goMore'); await g.tap('#goTut2'); await g.wait_for_timeout(4000); await shot('prac'); chk('教學與練習頁', await g.is_visible('#pracv'))
        await g.tap('#sens [data-s="1.25"]'); await g.tap('#goPrac'); await g.wait_for_timeout(900)
        chk('練習場用試用的靈敏度', await x('S.prac&&SENS()===1.25')); await T('touchStart', P(1, 265, 480)); a = await arc(1, 0, 1.6, 1); await arc(1, a, .8, -1); await T('touchEnd'); await g.wait_for_timeout(500); await shot('pracplay')
        chk('練習場有計融合次數、不扣時間', await x("S.fusions===1&&S.time===60&&$('tip').textContent.includes('已經融合 1 次')"))
        await x("S.tg.forEach(t=>{t.lit=1})"); await g.wait_for_timeout(300); chk('燈籠點完會再出現', await x('S.tg.some(t=>!t.lit)'))
        await g.tap('#pauseBtn'); await g.wait_for_timeout(200); chk('可以離開練習場', '離開練習場' in await g.inner_text('#pausev')); await g.tap('#pzHome')
        chk('練習不留下成績與稱號', await x("store.get('vortex_best',0)===0&&!store.get('vortex_titles',[]).length&&!raceRows().length"))
        await x("begin('free')"); chk('正式模式靈敏度固定標準', await x('SENS()') == 1); await x('startMenu()')
        await g.tap('#goFree'); await g.wait_for_timeout(300); chk('第一次自由玩先看示範', await g.is_visible('#revv')); await g.tap('#revGo'); chk('可以略過直接玩', await x("mode==='play'&&S.kind==='free'"))
        await x('startMenu()'); await g.tap('#goFree'); chk('第二次不再出現', await x("mode==='play'"))
        await x("SENS;begin('daily')"); await g.wait_for_timeout(700); await T('touchStart', P(1, 265, 480))
        a = 0
        for _ in range(12):
            a = await arc(1, a, .2, 1)
            if await x('inPZ()'): break
        await shot('green'); chk('畫到綠色區', await x('inPZ()')); await T('touchEnd')
        chk('沒有 JS 錯誤', not E, E); print('失敗', bad); await b.close()
asyncio.run(main()); sys.exit(bool(bad))
