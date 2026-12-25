"""邀請連結：iPhone 網頁先問、回 App 貼上邀請、LINE 內建瀏覽器、電腦和 Android 不問、各種貼上內容。
用 fake_sheet.js 在本機跑（埠 8123）。截圖存到 /tmp/vortex-test/iv_*.png。用法：python3 tools/invite_test.py（先跑 harness.py）"""
import asyncio, json, pathlib, subprocess, sys, time
from playwright.async_api import async_playwright
B = 'http://localhost:8123'; bad = 0
def chk(n, c, x=''):
    global bad; bad += not c; print('✓' if c else '✗ 失敗', n, '' if c else x, flush=True)
IOS = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1'
AND = 'Mozilla/5.0 (Linux; Android 15; Pixel 9) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36'
OLD = {'vortex_tutseen': '1', 'vortex_total': '900', 'vortex_rec': '{"wave":7}', 'vortex_seenver': '"x"', 'vortex_hint_rel': '1', 'vortex_best': '5000'}
async def main():
    async with async_playwright() as pw:
        b = await pw.chromium.launch(); E = []
        async def phone(h='', ua=IOS, app=False, seed=None, w=390, hh=760):
            c = await b.new_context(viewport={'width': w, 'height': hh}, user_agent=ua, permissions=['clipboard-read', 'clipboard-write']); g = await c.new_page(); g.on('pageerror', lambda e: E.append(str(e)[:300]))
            await c.add_init_script(("Object.defineProperty(navigator,'standalone',{get:()=>true});" if app else '') + "if(!localStorage.getItem('sd')){localStorage.setItem('sd','1');const d=" + json.dumps(seed or {}) + ";for(const k in d)localStorage.setItem(k,d[k])}")
            await g.goto(B + '/' + h); await g.wait_for_timeout(500); g.x = lambda s, g=g: g.evaluate('s=>__x(s)', s); return g
        host = await phone(ua=AND, seed=OLD); await host.x("vsJoin('4567')")
        g = await phone('#vs-4567'); chk('iPhone 網頁點邀請：先問，不先進房', await g.is_visible('#invv') and await g.x('VS===null')); await g.screenshot(path='/tmp/vortex-test/iv_ask.png')
        await g.click('[data-iv=app]'); chk('用 App 的人：看到代碼和步驟', '4567' in await g.inner_text('#invB') and '貼上邀請' in await g.inner_text('#invB')); await g.screenshot(path='/tmp/vortex-test/iv_app.png')
        await g.click('[data-iv=copy]'); await g.wait_for_timeout(200); clip = await g.evaluate('navigator.clipboard.readText()'); chk('複製到的是完整連結', clip.endswith('/#vs-4567'), clip)
        a = await phone(app=True, seed=OLD); chk('App 裡看得到原本的紀錄', await a.x("store.get('vortex_best',0)") == 5000); await a.click('#goVs'); await a.wait_for_timeout(200); await a.screenshot(path='/tmp/vortex-test/iv_paste.png'); await a.evaluate('t=>navigator.clipboard.writeText(t)', clip); await a.click('#vsPaste')
        await a.wait_for_function("()=>__x('VS&&VS.players.length===2')", timeout=9000); chk('App 貼上邀請：進到同一個房間', await a.x('VS.code') == '4567'); chk('App 裡不出現「改用 App」', not await a.is_visible('#vsApp'))
        await g.click('[data-iv=here]'); await g.wait_for_timeout(900); chk('選「在這裡玩」：直接進房', await g.x('VS&&VS.code') == '4567' and await g.is_visible('#vsRoom')); await g.reload(); await g.wait_for_timeout(800); chk('記得選擇，重新整理不再問', not await g.is_visible('#invv') and await g.x('VS&&VS.code') == '4567')
        chk('房間裡還能改用 App', await g.is_visible('#vsApp')); await g.click('#vsApp'); await g.wait_for_timeout(300); chk('改用 App：離開網頁的房間', await g.x('VS===null') and '4567' in await g.inner_text('#invB')); chk('選擇不進雲端存檔', not await g.x("'vortex_here' in JSON.parse(cldData())"))
        for n, h, t in (('合力打王', '#co-654321', '合力打王'), ('極速戰帖', '#race-20261225-9000', '戰帖')):
            q = await phone(h, w=320, hh=568); chk(n + '的連結也會問', t in await q.inner_text('#invT') and await q.x('CO===null&&!INV')); await q.click('[data-iv=app]'); chk(n + '：小螢幕按得到', await q.locator('[data-iv=here]').is_visible() and await q.evaluate("()=>document.querySelector('#invv .card').scrollWidth<=innerWidth")); await q.click('[data-iv=here]'); await q.wait_for_timeout(500); chk(n + '：在這裡玩可以進去', await q.x("/^#co/.test('%s')?!!CO:!!INV" % h)); await q.context.close()
        for n, ua, want in (('Android Chrome 共用進度，不問', AND, False), ('Android 的 LINE 要問', AND + ' Line/14.1', True)):
            q = await phone('#vs-4567', ua); chk(n, await q.is_visible('#invv') == want and (await q.x('VS===null')) == want); await q.context.close()
        q = await phone('', app=False); chk('沒有邀請就不問', not await q.is_visible('#invv'))
        r = await q.x("['來跟我比「畫圈颳颱風」！房間代碼 1234，點連結直接進房：\\nhttps://a.b/#vs-1234','房間代碼 1234，','1234','654321','https://a.b/#co-123456','https://a.b/#race-20261225-9000','12345','今天 1234 元','','#vs-12345'].map(invFind)")
        chk('各種貼上內容', r == ['#vs-1234', '#vs-1234', '#vs-1234', '#co-654321', '#co-123456', '#race-20261225-9000', '', '', '', ''], r)
        await a.x("vsLeave()"); await a.wait_for_timeout(300); await a.evaluate("navigator.clipboard.writeText('哈囉')"); await a.click('#vsPaste'); await a.wait_for_timeout(200); chk('剪貼簿沒有邀請：說清楚', '沒有邀請' in await a.inner_text('#vsNote')); await a.fill('#vsCode', '654321'); await a.click('#vsJoin'); await a.wait_for_timeout(300); chk('6 位代碼直接進合力打王', await a.x("CO&&CO.code==='654321'"))
        chk('沒有 JS 錯誤', not E, E[:3]); await b.close()
if __name__ == '__main__':
    S = subprocess.Popen(['node', str(pathlib.Path(__file__).with_name('fake_sheet.js'))])
    try: time.sleep(1); asyncio.run(main())
    finally: S.terminate()
    print('失敗', bad); sys.exit(bool(bad))
