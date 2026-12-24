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
        print('— 結算'); await D.x('S.time=60'); await A.x('S.score=9000;end()'); await A.wait_for_timeout(1300); t = await A.inner_text('#vsres'); chk('朋友還在打：顯示第幾關、分數', '還在颳' in t and '12,500' in t and '離線' in t, t); await shot(A, 'wait')
        if await A.x("typeof vwOpen==='function'"): await watch(A, D, until, shot, chk)
        end = await D.x("S.ended?0:(S.score=15000,end(),1)"); await until(A, "$('ot').textContent.includes('輸了')", 12000); last = await D.x('S.score'); chk('都打完：分出勝負', f'{last:,}' in await A.inner_text('#vsres')); await until(D, "$('ot').textContent==='你贏了！'")
        await D.x("$('again').click()"); await A.wait_for_timeout(1600); chk('對方先回房間，我的結算分數不變', f'{last:,}' in await A.inner_text('#vsres'))
        print('— 再打一場'); await A.x("$('again').click();$('vsGo').click()"); await until(A, "mode==='play'"); await until(D, "mode==='play'"); await A.wait_for_timeout(1500); chk('不會帶到上一場的分數', await A.x(FOE + '.sc') < 5000 and await D.x(FOE + '.sc') < 5000)
        await D.context.set_offline(True); await A.wait_for_timeout(500); await D.context.set_offline(False); await D.x('S.score=700'); await until(A, FOE + '.sc>=700', 8000); chk('斷一下再連回來', True); await A.context.close(); await D.context.close()
        print('— 螢幕')
        for w, h in ((320, 568), (768, 1024)):
            Z = await phone('小', '', w, h); await Z.x(f"vsJoin('{5000+w}')"); P('超級無敵長的名字啦', str(5000 + w), st='lobby'); await until(Z, 'VS.players.length===2'); await Z.x("$('vsGo').click()"); await until(Z, "mode==='play'"); P('超級無敵長的名字啦', str(5000 + w), st='play', sc=1234567, w=20); await Z.x('S.score=987654'); await until(Z, FOE + '.sc>9'); await Z.wait_for_timeout(1500); chk(f'{w} 寬：長名字、百萬分不超出', await Z.evaluate("()=>{const e=document.querySelector('.duel');return e.scrollWidth<=e.clientWidth+1&&e.getBoundingClientRect().right<=innerWidth}")); await shot(Z, str(w)); await Z.context.close()
        chk('沒有 JS 錯誤', not E, E[:3]); await b.close()
async def watch(A, D, until, shot, chk):
    print('— 觀戰'); await until(A, "document.querySelector('#vwGo button')"); chk('只有還在打的人可以看', await A.locator('#vwGo button').count() == 1 and '阿明' in await A.inner_text('#vwGo')); await until(D, '!!S.wr', 5000); chk('有人打完才送畫面', True)
    chk('後端還沒更新：不出現觀戰按鈕', await A.x("(()=>{const w=VS.wv;VS.wv=0;vsResult();const n=document.querySelectorAll('#vwGo button').length;VS.wv=w;vsResult();return n===0&&vwPack()===undefined})()"))
    k = (await D.query_selector('#cv')); bx = await k.bounding_box(); z = bx['width'] / 400
    async def play(sec):
        import math
        t0 = time.time()
        while time.time() - t0 < sec or (seen['lit'] == 0 and time.time() - t0 < 40):
            q = await D.x('(()=>{const n=l=>S.L.filter(m=>Math.hypot(m.x-l.x,m.y-l.y)<120).length,l=S.L.slice().sort((a,b)=>n(b)-n(a))[0];return[Math.max(90,Math.min(310,l.x)),Math.min(l.y,H-110)]})()'); cx, cy = bx['x'] + q[0] * z, bx['y'] + q[1] * z; await D.mouse.move(cx + 60 * z, cy); await D.mouse.down(); a = 0
            for i in range(90):
                a += .33; await D.mouse.move(cx + 60 * z * math.cos(a), cy + 60 * z * math.sin(a)); await asyncio.sleep(.008)
                if i > 30 and math.cos(a) < -.95 and await D.x('V.heat>.4'): break
            await D.mouse.up(); await asyncio.sleep(.3)
    await D.x('S.time=60'); mine = await A.x('S.score'); await A.click('#vwGo button'); chk('打開觀戰', await A.x("mode==='watch'") and await A.is_visible('#vwBar')); seen = {'v': 0, 'F': 0, 'lit': 0, 'big': 0}
    async def look():
        for n in range(230):
            if n >= 60 and seen['lit']: break
            q = await A.x("VW?[V.s,S.F.length,S.tg.filter(t=>t.lit).length,(VW.raw||'').length,S.tg.length]:null")
            if q: seen['v'] = max(seen['v'], q[0]); seen['F'] = max(seen['F'], q[1]); seen['lit'] = max(seen['lit'], q[2]); seen['big'] = max(seen['big'], q[3])
            if q and q[0] > .5 and n > 15 and not seen.get('s'): seen['s'] = 1; await shot(A, 'watch')
            await asyncio.sleep(.2)
    await asyncio.gather(play(12), look()); chk('看得到龍捲風、甩出的天燈、點亮', seen['v'] > .3 and seen['F'] > 0 and seen['lit'] > 0, seen); chk('資料不大（不到 8KB）', 200 < seen['big'] < 8000, seen['big']); print('   一份', seen['big'], '字')
    await A.evaluate('''()=>{window.__m=[];const f=()=>{const a=__x("mode==='watch'&&VW&&VW.ph!=null?[performance.now(),VW.ph,VW.ks.length,S.L.length]:null");if(a){__m.push(a);requestAnimationFrame(f)}};f()}'''); await play(6)
    m = await A.evaluate('()=>__m'); sp = [(m[i + 30][1] - m[i][1]) / (m[i + 30][0] - m[i][0]) for i in range(0, len(m) - 30, 10)]; chk('播放速度穩定，不停也不衝', len(sp) > 5 and min(sp) > .8 and max(sp) < 1.2, [round(x, 2) for x in sp]); chk('有收到天燈的路線', m[-1][2] > 10 and m[-1][3] > 3, m[-1])
    d = await A.x('performance.now()-VW.at'); chk('畫面持續更新', d < 4000, d); same = await A.evaluate("()=>1"); await A.wait_for_timeout(500)
    p1 = await D.x("JSON.stringify(S.tg.map(t=>[t.k,t.c||'r']))"); await A.wait_for_timeout(4500); chk('燈籠種類和顏色一樣', await A.x("JSON.stringify(S.tg.map(t=>[t.k,t.c]))") == p1)
    await D.x('S.drop=0;offer()'); await until(A, "$('vwBar').innerText.includes('挑卡')", 9000); chk('朋友挑卡會寫出來', True); await D.x("$('picks').querySelector('button').click()"); await until(D, "mode==='play'")
    await D.x("S.wave=4;newWave();S.drop=0"); await D.wait_for_timeout(300); isb = await D.x("S.tg.some(t=>t.k==='boss')"); await until(A, "S.tg.some(t=>t.k==='boss')", 9000) if isb else None; await A.wait_for_timeout(1200); chk('打王也看得到', isb and await A.x("mode==='watch'"), isb); await shot(A, 'watchboss')
    chk('路線的位置壓縮再還原，誤差 1 以內', await A.x("[[0,0],[399,-60],[200,1200],[13,481]].every(([x,y])=>{const p=vDec(vEnc(x,y),0);return Math.abs(p[0]-x)<=1&&Math.abs(p[1]-y)<=1})"))
    old = await A.x("(()=>{const o=JSON.parse(VW.raw),p=VS.players.find(p=>p.k===VW.k);delete o.ks;delete o.K;delete o.P;o.m+=1;p.v=JSON.stringify(o);const n=VW.at;vwIn();return VW.ps[VW.ps.length-1].K.length===0&&VW.at>n})()"); chk('朋友是舊版（沒有路線）也能看', old)
    odd = await A.x("(()=>{const o=JSON.parse(VW.raw),p=VS.players.find(p=>p.k===VW.k);o.m+=1;o.K=[[1,0,0,'<b>']];o.ks=[[1,2]];o.P=[];p.v=JSON.stringify(o);const n=VW.K.size;vwIn();return VW.K.size===n})()"); chk('路線格式不對：不收', odd)
    for v in ('x', '{}', '{"m":1e99}', json.dumps({'m': 9e11, 't': 1, 'w': 1, 's': 1, 'h': 1, 'g': 1, 'T': [['<b>', 1, 1, 1, 1, 1]], 'L': [], 'q': [], 'e': [], 'F': []})): await A.evaluate("v=>__x('('+(v=>{const p=VS.players.find(p=>p.k===VW.k),n=VW.ps.length;p.v=v;vwIn();window.__bad=VW.ps.length>n}).toString()+')('+JSON.stringify(v)+')')", v); chk('壞資料不收：' + v[:12], not await A.evaluate('()=>window.__bad'))
    await A.click('#vwX'); chk('回結算：我的分數沒變', await A.x("mode==='over'") and await A.x('S.score') == mine and await A.is_visible('#over')); await A.click('#vwGo button'); await A.wait_for_timeout(2500); chk('可以再看', await A.x("mode==='watch'&&VW.ps.length>0")); await D.x('S.score=Math.max(S.score,14000)'); await D.x("S.time=.01"); await until(A, "mode==='over'", 12000); chk('朋友打完自動回結算', await A.is_visible('#over')); await D.wait_for_timeout(300)
if __name__ == '__main__':
    S = subprocess.Popen(['node', str(pathlib.Path(__file__).with_name('fake_sheet.js'))])
    try: time.sleep(1); asyncio.run(main())
    finally: S.terminate()
    print('失敗', bad); sys.exit(bool(bad))
