"""合力打王：房間、人數上限、共用血量、合力加扣、重送、延遲、斷線、退出、同時擊殺、重新整理接續、舊後端。
用 fake_sheet.js 在本機跑真的 Code.gs（埠 8123），不會連到正式後端。用法：python3 tools/coop_test.py（先跑 harness.py）"""
import asyncio, json, pathlib, random, subprocess, sys, time, urllib.parse, urllib.request
from concurrent.futures import ThreadPoolExecutor
from playwright.async_api import async_playwright
B = 'http://localhost:8123'; bad = 0; T0 = 1_800_000_000_000; C = [0]
def G(p, **q): return urllib.request.urlopen(B + p + ('?' + urllib.parse.urlencode(q) if q else '')).read().decode()
def P(i, code='123456', **k): return json.loads(urllib.request.urlopen(urllib.request.Request(B + '/exec', json.dumps({'a': 'coop', 'code': code, 'id': i, 'name': i, 'm': 0, **k}).encode())).read())
def chk(n, c, x=''):
    global bad; bad += not c; print('✓' if c else '✗ 失敗', n, '' if c else x, flush=True)
def clk(ms): C[0] = ms; G('/clock', t=int(T0 + ms))
def match(code, at=0): # 開一場，回傳 m；開打時間在 at+4000
    clk(at); P('a', code, make=1); P('b', code); P('a', code, rd=1); r = P('b', code, rd=1); return r['m']
def server():
    print('— 房間'); clk(0); r = P('a', make=1); chk('建立房間', r['ok'] and len(r['ps']) == 1 and r['m'] == 0); chk('同代碼不能再建', P('c', make=1)['code'] == 'TAKEN'); r = P('b'); chk('第二人加入', len(r['ps']) == 2); chk('第三人進不來', P('c')['code'] == 'FULL')
    chk('不會洩漏對方的編號', all(set(p) == {'me', 'n', 'rd', 'on', 'log', 'done'} for p in r['ps'])); chk('代碼格式不對', 'error' in P('a', '12') and 'error' in P('', '123456')); r = P('a', rd=1); chk('一個人準備不會開始', r['m'] == 0)
    r = P('b', rd=1); m = r['m']; chk('兩人都準備：4 秒後開打', m > 0 and r['go'] - m == 4000 and r['hp'] == 120); chk('重複按準備不會重開一場', P('b', rd=1, m=m)['m'] == m); chk('別人這時進不來', P('c')['code'] == 'FULL')
    print('— 共用血量'); clk(14000); r = P('a', m=m, log=[1000, 9000]); chk('各打各的扣 1', r['res'] is None); P('b', m=m, log=[2000]); r = P('a', m=m, log=[1000, 9000]); chk('看得到隊友打中', [p['log'] for p in r['ps'] if not p['me']] == [[2000]])
    r = P('a', m=m, log=[1000]); chk('比較短的舊資料不會蓋掉', [p['log'] for p in r['ps'] if p['me']] == [[1000, 9000]])
    for n, x in (('還沒到的時間', [1000, 9000, 60000]), ('倒著走', [1000, 9000, 8000]), ('一秒打太多下', [1000] + [9000 + i for i in range(12)]), ('不是數字', [1000, 9000, 'x']), ('負的', [-5, 1000, 9000])): chk('不收：' + n, [p['log'] for p in P('a', m=m, log=x)['ps'] if p['me']] == [[1000, 9000]])
    chk('上一場的資料不影響', [p['log'] for p in P('a', m=5, log=[1, 2, 3, 4])['ps'] if p['me']] == [[1000, 9000]])
    print('— 分出勝負'); clk(200000); A = [i * 1000 + 100 for i in range(80)]; m = match('222222', 200000); clk(200000 + 4000 + 85000); r = P('a', '222222', m=m, log=A); chk('一個人 80 下還不夠', r['res'] is None)
    with ThreadPoolExecutor(2) as ex: q = list(ex.map(lambda i: P(i, '222222', m=m, log=A), ['a', 'b']))
    r = P('a', '222222', m=m, log=A); chk('打倒，兩邊結果一樣', r['res']['win'] == 1 and P('b', '222222', m=m)['res'] == r['res'], r['res']); z = r['res']; r = P('b', '222222', m=m, log=A + [84000]); chk('結束後再送也不會變', r['res'] == z)
    r = P('a', '222222', m=m, rd=1); r = P('b', '222222', m=m, rd=1); chk('再打一場：新的場次、紀錄清空', r['m'] != m and r['res'] is None and all(p['log'] == [] for p in r['ps']))
    m = match('333333', 400000); clk(400000 + 94500); P('a', '333333', m=m, log=[1000], done=1); r = P('b', '333333', m=m, log=[2000, 50000], done=1); chk('時間到：王剩 120-3-2', r['res'] == {'win': 0, 'n': 1, 'hp': 115}, r['res'])
    m = match('444444', 600000); clk(610000); P('a', '444444', m=m, log=[1000], leave=1); r = P('b', '444444', m=m, log=[1500]); chk('隊友中途離開，可以自己打完', r['res'] is None and [p['on'] for p in r['ps'] if not p['me']] == [False]); clk(694500); r = P('b', '444444', m=m, log=[1500], done=1); chk('自己打完就結算', r['res'] and r['res']['win'] == 0)
    m = match('555555', 800000); clk(810000); P('b', '555555', m=m, log=[1000]); P('a', '555555', m=m, log=[1000]); clk(822000); P('a', '555555', m=m, log=[1000]); clk(827000); r = P('a', '555555', m=m, log=[1000]); chk('斷線 17 秒顯示斷線', [p['on'] for p in r['ps'] if not p['me']] == [False]); r = P('b', '555555', m=m, log=[1000, 20000]); chk('回來接得上，紀錄還在', r['ok'] and [p['log'] for p in r['ps'] if p['me']] == [[1000, 20000]] and r['res'] is None)
    clk(800000 + 4000 + 99000); r = P('a', '555555', m=m, log=[1000]); chk('對方一直沒說打完，超過 8 秒也會結算', r['res'] and r['res']['win'] == 0)
    clk(1000000); P('a', '666666', make=1); P('b', '666666'); P('a', '666666', leave=1); r = P('b', '666666'); chk('房主離開，另一人留下', len(r['ps']) == 1); chk('空位可以再進人', P('c', '666666')['ok']); clk(1016000); chk('等待時斷線 15 秒讓出位子', P('d', '666666')['ok']); chk('不寫進任何工作表', json.loads(G('/dump')) == {})
    G('/clock', t=0); G('/mode', m='ok', clear=1)
BASE = {'vortex_tutseen': '1', 'vortex_total': '900', 'vortex_rec': '{"wave":7}', 'vortex_seenver': '"x"', 'vortex_hint_rel': '1', 'vortex_best': '777', 'vortex_bst': '{"king":{"k":3}}', 'vortex_skx': '{"eye":99999}', 'vortex_cult': '{"f":50,"lv":{"range":20,"boss":20}}'}
async def client():
    async with async_playwright() as pw:
        b = await pw.chromium.launch(); E = []
        async def phone(n, h='', w=390, hh=844):
            c = await b.new_context(viewport={'width': w, 'height': hh}); g = await c.new_page(); g.on('pageerror', lambda e: E.append((e.stack or str(e))[:300])); await g.goto(B + '/'); await g.evaluate("o=>{localStorage.clear();for(const k in o)localStorage.setItem(k,o[k])}", {**BASE, 'vortex_name': json.dumps(n), 'vortex_nick': json.dumps(n)})
            await g.goto('about:blank'); await g.goto(B + '/' + h); await g.wait_for_timeout(350); g.x = lambda s, g=g: g.evaluate("s=>__x(s)", s); await g.x(f"NAME='{n}';SET.liteAsked=1"); return g
        async def until(g, s, t=15000): await g.wait_for_function("s=>__x(s)", arg=s, timeout=t)
        shot = lambda g, n: g.screenshot(path=f'/tmp/vortex-test/co_{n}.png')
        print('— 兩支手機'); A = await phone('甲'); r = await A.x("(()=>{const o=[];for(let k=0;k<300;k++){const f=mk(k),L=()=>{let t=0;return Array.from({length:Math.floor(f()*90)},()=>t+=Math.floor(f()*3000))};o.push([L(),L()])}window.__logs=o;return o.map(q=>coSum(...q))})()"); logs = await A.evaluate('()=>window.__logs')
        js = "const fs=require('fs'),vm=require('vm');const c=vm.createContext({});vm.runInContext(fs.readFileSync(process.argv[1],'utf8'),c);let s='';process.stdin.on('data',d=>s+=d).on('end',()=>console.log(JSON.stringify(JSON.parse(s).map(q=>c.coSum_(...q)))))"
        srv = json.loads(subprocess.run(['node', '-e', js, str(pathlib.Path(__file__).parent.parent / 'apps-script/Code.gs')], input=json.dumps(logs), capture_output=True, text=True).stdout); chk('手機和伺服器算的血一模一樣（300 組）', srv == r); chk('兩份紀錄對調，血量一樣', await A.evaluate("()=>window.__logs.every(([a,b])=>{const x=__x('coSum')(a,b),y=__x('coSum')(b,a);return x[0]===y[0]&&x[1]===y[1]})"))
        before = await A.x("JSON.stringify(Object.keys(localStorage).filter(k=>!/stat|advb|rv|cloud/.test(k)).sort().map(k=>[k,localStorage[k]]))")
        await A.click('#goVs'); await shot(A, 'vs'); await A.click('#goCoop'); await shot(A, 'intro'); await A.click('[data-co=make]'); await until(A, 'CO&&CO.r'); code = await A.x('CO.code'); chk('顯示 6 位代碼', len(code) == 6 and code in await A.inner_text('#cob')); await shot(A, 'room'); D = await phone('乙', '#co-' + code); await until(D, 'CO&&CO.r'); chk('點連結直接進房', await D.is_visible('#coopv')); await until(A, 'coMate()'); chk('看得到隊友名字', '乙' in await A.inner_text('#cob'))
        F = await phone('丙', '#co-' + code); await until(F, '!CO'); chk('第三個人：說明滿了', '兩個人' in await F.inner_text('#coMsg')); await F.context.close(); await A.click('[data-co=ready]'); await until(D, 'coMate()&&coMate().rd'); chk('對方看得到我準備好了', '準備好了' in await D.inner_text('#cob')); await D.click('[data-co=ready]')
        await until(A, "mode==='count'"); await until(D, "mode==='count'"); await shot(A, 'count'); await until(A, '!!coOn()'); await until(D, '!!coOn()'); a, d = await asyncio.gather(*[g.x('CO.r.go-CO.off-(Date.now()-(performance.now()-S.fast.start))') for g in (A, D)]); chk('兩邊同時開打（差 0.1 秒內）', abs(a) < 100 and abs(d) < 100, (a, d)); chk('90 秒、120 滴血、不帶修行技能', await A.x("S.time>86&&S.fast.len===90&&CU('boss')===0&&L()===1&&S.bud===null&&S.kind==='coop'"))
        await A.x("S.drop=0;var g1={hits:0,alive:9};for(let i=0;i<9;i++)hit(S.tg[0],{x:200,y:140,vx:0,vy:-1,m:1,c:'r',grp:g1})"); chk('一甩只算一下', await A.x('CO.log.length') == 1); await until(D, 'coMate().log.length===1', 5000); await D.wait_for_timeout(120); chk('隊友手機的血一起少', await D.inner_text('#bs') == '119'); await shot(D, 'turn')
        await D.x("var g2={hits:0,alive:1};S.drop=0;hit(S.tg[0],{x:200,y:140,vx:0,vy:-1,m:1,c:'r',grp:g2})"); await D.wait_for_timeout(100); chk('5 秒內接上：多扣 2', await D.inner_text('#bs') == '116', await D.inner_text('#bs')); await shot(D, 'pair'); await until(A, 'S.fast.hs===116', 5000); chk('另一邊也看到合力', await A.x('S.fast.seen') == 1)
        print('— 斷線、重新整理'); G('/mode', m='down'); await A.x("S.drop=0;hit(S.tg[0],{x:200,y:140,vx:0,vy:-1,m:1,c:'r',grp:{hits:0,alive:1}})"); await A.wait_for_timeout(2600); chk('連不上還是可以繼續打', await A.x("mode==='play'&&CO.miss>1&&CO.log.length===2")); await shot(A, 'offline'); G('/mode', m='ok'); await until(D, 'coMate().log.length===2', 6000); chk('連回來自動補送', True)
        await D.reload(); await D.wait_for_timeout(300); await until(D, '!!coOn()', 8000); chk('重新整理：回到同一場，打中次數還在', await D.x('CO.log.length===1&&S.time<86')); D.x = lambda s, g=D: g.evaluate("s=>__x(s)", s); await D.x('SET.liteAsked=1')
        G('/mode', m='ok', lag=400); await A.wait_for_timeout(1500); await A.x("S.drop=0;hit(S.tg[0],{x:200,y:140,vx:0,vy:-1,m:1,c:'r',grp:{hits:0,alive:1}})"); await until(D, 'coMate().log.length===3', 6000); chk('網路慢 0.4 秒也會同步', True); G('/mode', m='ok')
        print('— 結束'); go = await A.x('CO.r.go')
        for g in (A, D): await g.x("(()=>{const n=Math.round(performance.now()-S.fast.start);S.fast.start-=60000;CO.off+=60000;CO.log=Array.from({length:60},(_,i)=>500+i*900);})()")
        G('/clock', t=int(time.time() * 1000 + 60000)); await until(A, "CO.end&&mode==='start'", 12000); await until(D, "CO.end&&mode==='start'", 12000); chk('兩邊都看到打倒了', '打倒了' in await A.inner_text('#cob') and '打倒了' in await D.inner_text('#cob'), await A.inner_text('#cob')); await shot(A, 'win'); chk('拿到最佳拍檔', await A.x("!!aOwn().pair") and await D.x("!!aOwn().pair"))
        after = await A.x("JSON.stringify(Object.keys(localStorage).filter(k=>!/stat|advb|rv|cloud/.test(k)).sort().map(k=>[k,localStorage[k]]))"); X, Y = dict(json.loads(before)), dict(json.loads(after)); chk('最高分、打王次數、修行、技能都沒動', X == Y, [k for k in Y if X.get(k) != Y[k]])
        await A.click('[data-co=ready]'); await D.click('[data-co=ready]'); await until(A, '!!coOn()', 12000); await until(D, '!!coOn()', 12000); chk('可以再打一場，紀錄歸零', await A.x('CO.log.length===0&&!CO.end')); await D.x("coStop();startMenu()"); await until(A, 'coMate()&&!coMate().on', 6000); await A.wait_for_timeout(200); await shot(A, 'gone'); chk('隊友離開後自己還能打', await A.x("mode==='play'"))
        await A.x("S.fast.start-=90000;CO.off+=90000"); G('/clock', t=int(time.time() * 1000 + 160000)); await until(A, "CO&&CO.end", 15000); chk('時間到：顯示王剩多少', '王剩' in await A.inner_text('#cob')); await shot(A, 'lose'); await A.click('#coX'); chk('離開房間', await A.x('CO===null') and '#co' not in A.url); await A.click('#coX'); chk('回首頁', await A.is_visible('#start')); G('/clock', t=0)
        print('— 其他'); await A.click('#goVs'); await A.click('#goCoop'); await A.fill('#coCode', '12'); await A.click('[data-co=join]'); chk('代碼太短會提醒', '6 位' in await A.inner_text('#coMsg'))
        G('/mode', m='nocoop'); await A.fill('#coCode', '987654'); await A.click('[data-co=join]'); await until(A, '!CO'); chk('後端還沒更新：說還沒開放', '還沒開放' in await A.inner_text('#coMsg')); G('/mode', m='ok')
        for w, h in ((320, 568), (768, 1024)):
            Z = await phone('小', '', w, h); await shot(Z, f'home{w}'); await Z.click('#goVs'); await Z.click('#goCoop'); chk(f'{w} 寬不超出', await Z.evaluate("()=>{const c=document.querySelector('#coopv .card');return c.scrollWidth<=c.clientWidth+1}")); await shot(Z, f'intro{w}'); await Z.context.close()
        chk('沒有 JS 錯誤', not E, E[:3]); print('失敗', bad); await b.close()
S = subprocess.Popen(['node', str(pathlib.Path(__file__).with_name('fake_sheet.js'))])
try: time.sleep(1); server(); asyncio.run(client())
finally: S.terminate()
sys.exit(bool(bad))
