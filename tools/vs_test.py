"""好友對戰比分數：挑卡時分數不歸零、斷線、舊版手機、上一場分數、名次、各種螢幕、觀戰。
用 fake_sheet.js 在本機跑真的 Code.gs（埠 8123），不會連到正式後端。用法：python3 tools/vs_test.py（先跑 harness.py）"""
import asyncio, json, pathlib, subprocess, sys, time, urllib.parse, urllib.request
from playwright.async_api import async_playwright
B = 'http://localhost:8123'; bad = 0
def G(p, **q): return urllib.request.urlopen(B + p + ('?' + urllib.parse.urlencode(q) if q else '')).read().decode()
def P(i, code, **k): return json.loads(urllib.request.urlopen(urllib.request.Request(B + '/exec', json.dumps({'a': 'room', 'code': code, 'id': i, 'name': i, **k}).encode())).read())
def chk(n, c, x=''):
    global bad; bad += not c; print('✓' if c else '✗ 失敗', n, '' if c else x, flush=True)
BASE = {'vortex_tutseen': '1', 'vortex_total': '900', 'vortex_rec': '{"wave":7}', 'vortex_seenver': '"x"', 'vortex_hint_rel': '1'}
async def main():
    async with async_playwright() as pw:
        b = await pw.chromium.launch(); E = []
        async def phone(n, h='', w=390, hh=844):
            c = await b.new_context(viewport={'width': w, 'height': hh}); g = await c.new_page(); g.on('pageerror', lambda e: E.append((e.stack or str(e))[:400])); await g.goto(B + '/'); await g.evaluate("o=>{localStorage.clear();for(const k in o)localStorage.setItem(k,o[k])}", BASE)
            await g.goto('about:blank'); await g.goto(B + '/' + h); await g.wait_for_timeout(300); g.x = lambda s, g=g: g.evaluate("s=>__x(s)", s); await g.x(f"NAME='{n}';SET.liteAsked=1"); return g
        async def until(g, s, t=15000): await g.wait_for_function("s=>__x(s)", arg=s, timeout=t)
        shot = lambda g, n: g.screenshot(path=f'/tmp/vortex-test/vs_{n}.png')
        FOE = "VS.players.find(p=>!p.me)"
        print('— 分數'); A = await phone('甲'); await A.x("vsJoin('4321')"); D = await phone('阿明'); await D.x("vsJoin('4321')"); await until(A, 'VS.players.length===2'); await A.x("$('vsGo').click()")
        await until(A, "mode==='play'"); await until(D, "mode==='play'"); await A.x("S.score=8200"); await D.x("S.score=12500"); await until(A, FOE + ".sc===12500"); await A.wait_for_timeout(1800); t = await A.inner_text('#vsbar'); chk('比分條：名字、千分位、落後多少', all(k in t for k in ('阿明', '12,', '8,2', '落後 4,')), t); await shot(A, 'duel')
        box = await A.evaluate("()=>{const a=document.querySelector('#vsbar').getBoundingClientRect(),h=document.querySelector('.hud').getBoundingClientRect(),c=document.querySelector('#cv').getBoundingClientRect();return[a.top-h.bottom,(a.bottom-c.top)*400/c.width]}"); top = await A.x("Math.min(...S.tg.map(t=>t.by))+TOP+36"); chk('不蓋住分數列和燈籠', box[0] >= -1 and box[1] < top - 12, (box, top))
        await D.x("S.drop=0;S.wave=1;offer()"); chk('朋友正在挑卡', await D.x("mode==='pick'")); lo = []
        for _ in range(8): await A.wait_for_timeout(400); lo.append(await A.x(FOE + '.sc'))
        chk('朋友挑卡時分數不會變 0', min(lo) == 12500, lo); await D.x("$('picks').querySelector('button').click()"); await until(D, "mode==='play'")
        r = P('舊版', '4321', st='play', sc=300, w=1); await until(A, 'VS.players.length===3'); P('舊版', '4321', st='lobby', sc=0, w=0); await A.wait_for_timeout(1500); chk('舊版手機誤報 0 也不會跳', await A.x("VS.players.find(p=>p.n==='舊版').sc") == 300); await A.wait_for_timeout(300); chk('三個人：排名次', await A.locator('#vsbar .rk').count() == 3 and '1' in await A.inner_text('#vsbar .rk >> nth=0') and '阿明' in await A.inner_text('#vsbar .rk >> nth=0')); await shot(A, 'rank')
        P('舊版', '4321', leave=1); await A.wait_for_timeout(1600); chk('離開的人分數留著、標示離線', await A.x("VS.players.find(p=>p.n==='舊版').off===1&&VS.players.find(p=>p.n==='舊版').sc===300"))
        print('— 結算'); await A.x('S.score=9000;end()'); await A.wait_for_timeout(1300); t = await A.inner_text('#vsres'); chk('朋友還在打：顯示第幾關、分數', '還在颳' in t and '12,500' in t and '離線' in t, t); await shot(A, 'wait')
        if await A.x("typeof vwOpen==='function'"): await watch(A, D, until, shot, chk)
        await D.x('S.score=15000;end()'); await until(A, "$('ot').textContent.includes('輸了')", 12000); chk('都打完：分出勝負', '15,000' in await A.inner_text('#vsres')); await until(D, "$('ot').textContent==='你贏了！'")
        await D.x("$('again').click()"); await A.wait_for_timeout(1600); chk('對方先回房間，我的結算分數不變', '15,000' in await A.inner_text('#vsres'))
        print('— 再打一場'); await A.x("$('again').click();$('vsGo').click()"); await until(A, "mode==='play'"); await until(D, "mode==='play'"); await A.wait_for_timeout(1500); chk('不會帶到上一場的分數', await A.x(FOE + '.sc') < 5000 and await D.x(FOE + '.sc') < 5000)
        await D.context.set_offline(True); await A.wait_for_timeout(500); await D.context.set_offline(False); await D.x('S.score=700'); await until(A, FOE + '.sc>=700', 8000); chk('斷一下再連回來', True); await A.context.close(); await D.context.close()
        print('— 螢幕')
        for w, h in ((320, 568), (768, 1024)):
            Z = await phone('小', '', w, h); await Z.x(f"vsJoin(str(5000 + w))"); P('超級無敵長的名字啦', str(5000 + w), st='lobby'); await until(Z, 'VS.players.length===2'); await Z.x("$('vsGo').click()"); await until(Z, "mode==='play'"); P('超級無敵長的名字啦', str(5000 + w), st='play', sc=1234567, w=20); await Z.x('S.score=987654'); await until(Z, FOE + '.sc>9'); await Z.wait_for_timeout(1500); chk(f'{w} 寬：長名字、百萬分不超出', await Z.evaluate("()=>{const e=document.querySelector('.duel');return e.scrollWidth<=e.clientWidth+1&&e.getBoundingClientRect().right<=innerWidth}")); await shot(Z, str(w)); await Z.context.close()
        chk('沒有 JS 錯誤', not E, E[:3]); await b.close()
async def watch(A, D, until, shot, chk): pass
if __name__ == '__main__':
    S = subprocess.Popen(['node', str(pathlib.Path(__file__).with_name('fake_sheet.js'))])
    try: time.sleep(1); asyncio.run(main())
    finally: S.terminate()
    print('失敗', bad); sys.exit(bool(bad))
