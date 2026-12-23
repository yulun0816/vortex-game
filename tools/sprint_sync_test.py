"""極速榜上傳：斷線、重試、重送、限流、較高分取代、重新載入、換帳號、跨日、第 51 名以後、不合理的成績、遊玩摘要。
用 fake_sheet.js 在本機跑真的 Code.gs（埠 8123），不會連到正式成績表。用法：python3 tools/sprint_sync_test.py（先跑 harness.py）"""
import asyncio, datetime, json, pathlib, subprocess, sys, time, urllib.request, urllib.parse
from playwright.async_api import async_playwright
B = 'http://localhost:8123'; bad = 0
def G(p, **q): return urllib.request.urlopen(B + p + ('?' + urllib.parse.urlencode(q) if q else '')).read().decode()
def POST(**b): return json.loads(urllib.request.urlopen(urllib.request.Request(B + '/exec', json.dumps(b).encode())).read())
def rows(n): return json.loads(G('/dump')).get(n, [[]])[1:]
def chk(n, c, x=''):
    global bad; bad += not c; print('✓' if c else '✗ 失敗', n, x, flush=True)
TP = datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=8))).date()
D = lambda k=0: int((TP + datetime.timedelta(days=k)).strftime('%Y%m%d'))
FAST = "QW.wait=[150,250,350];QW.limit=5000;SET.liteAsked=1"
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); E = []
        async def phone(seed=None, tz='Asia/Taipei'):
            cx = await b.new_context(viewport={'width': 390, 'height': 760}, timezone_id=tz); g = await cx.new_page(); g.on('pageerror', lambda e: E.append(str(e)))
            await cx.add_init_script("if(!localStorage.getItem('seeded')){localStorage.setItem('seeded','1');const d=" + json.dumps(seed or {}) + ";for(const k in d)localStorage.setItem(k,d[k])}")
            await g.goto(B + '/'); await g.wait_for_timeout(400)
            async def x(c): return await g.evaluate('c=>__x(c)', c)
            g.x = x; g.cx = cx; await x(FAST); return g
        async def run(g, score, day=None):
            await g.x(f"ticket={{day:{day or 'today()'},goal:0,path:'copy',list:['copy','mix','pull']}};begin('fast');S.score={score};S.lit=9;S.maxFling=7;S.fast.start-=60000;raceClock(performance.now())")
        net = lambda g: g.inner_text('#netS')
        async def until(g, c, ms=4000):
            for _ in range(ms // 50):
                if await g.x(c): return True
                await g.wait_for_timeout(50)
            return False

        print('— 一般上傳與重送')
        A = await phone({'vortex_pid': '"pA"', 'vortex_name': '"阿風"'}); await run(A, 5000)
        chk('先寫手機再送網路', (await A.x('raceRows()[0].s')) == 5000 and '個人紀錄已保存' in await A.inner_text('#goals'))
        await until(A, "!SQ.length"); chk('成功顯示名次', '今日第 1 名' in await net(A) and not await A.is_visible('#netR'), await net(A)); await A.screenshot(path='/tmp/vortex-test/sy_ok.png')
        pk = dict(a='sprint', id='pDup', name='重送', d=D(), s=4000, w=6, f=5, k=5, c=['mix'], runId='r-same-01', clientVersion='5.0.1', elapsedMs=60010)
        G('/mode', m='ok', cache=1); r = [POST(**pk) for _ in range(3)]
        chk('相同封包送三次只有一筆', all(q.get('ok') and q['rank'] == 2 for q in r) and sum(q[1] == 'pDup' for q in rows('sprint60')) == 1, r[2])
        r = POST(**{**pk, 'runId': 'r-same-02', 's': 4100}); chk('不同局 5 秒內會限流並告知等待', r.get('error') == 'too fast' and r['retryAfterMs'] == 5000)
        G('/mode', m='ok', clear=1); r = POST(**{**pk, 'runId': 'r-same-03', 's': 100}); chk('較低分不會蓋掉較高分', r['ok'] and r['best'] == 4000 and [q[3] for q in rows('sprint60') if q[1] == 'pDup'] == [4000])

        print('— 斷線與重試')
        G('/mode', m='down'); await run(A, 6000); await until(A, "SQ[0]&&SQ[0].tr>=4"); chk('斷線：原分數保留、可以按重試', await A.is_visible('#netR') and '尚未上榜' in await net(A) and await A.inner_text('#of') == '6000', await net(A)); await A.screenshot(path='/tmp/vortex-test/sy_fail.png')
        await run(A, 5500); await until(A, "SQ[0].tr>=4"); chk('佇列只留最高分', await A.x('SQ.length===1&&SQ[0].s===6000&&SQ[0].n===2'), await A.x('JSON.stringify(SQ.map(e=>[e.s,e.n]))'))
        chk('待送佇列不進雲端存檔', await A.x("!cldData().includes('vortex_sendq')&&!cldData().includes('vortex_stat')"))
        await A.reload(); await A.wait_for_timeout(300); chk('重新載入後還在', await A.x('SQ.length===1&&SQ[0].s===6000')); await A.x(FAST)
        G('/mode', m='ok', clear=1); await A.x('sqRetry()'); await until(A, '!SQ.length'); chk('恢復後送出、清空佇列', await A.x('!SQ.length') and [q[3] for q in rows('sprint60') if q[1] == 'pA'] == [6000])
        G('/mode', m='down'); await run(A, 6500); await until(A, 'SQ[0].tr>=4'); G('/mode', m='ok', clear=1); await A.click('#netR'); await until(A, '!SQ.length'); chk('手動重試成功', '今日第 1 名' in await net(A), await net(A))
        G('/mode', m='lost', cache=1, clear=1); await run(A, 7000); await A.wait_for_timeout(120); G('/mode', m='ok', cache=1); await until(A, '!SQ.length', 8000)
        chk('有寫進去但沒收到回應：補問後確認，不重複', '今日第 1 名' in await net(A) and [q[3] for q in rows('sprint60') if q[1] == 'pA'] == [7000], await net(A))
        await A.cx.set_offline(True); G('/mode', m='ok', clear=1); await run(A, 7100); await A.wait_for_timeout(100); chk('離線有說明', '沒有網路' in await net(A), await net(A)); await A.cx.set_offline(False); await until(A, '!SQ.length'); chk('連上線自動補送', await A.x('!SQ.length'))
        G('/mode', m='ok', cache=1, clear=1); await run(A, 7200); await until(A, '!SQ.length'); t = time.time(); await run(A, 7300); await A.wait_for_timeout(1500); chk('限流時不急著重送', await A.x('SQ.length===1')); await until(A, '!SQ.length', 9000); chk('等 5 秒後送出', 4 < time.time() - t < 9 and [q[3] for q in rows('sprint60') if q[1] == 'pA'] == [7300], round(time.time() - t, 1))

        print('— 新舊局不混')
        G('/mode', m='ok', lag=900, clear=1); await run(A, 7400); await A.wait_for_timeout(100); await A.x("ticket={day:today(),goal:0,path:'copy'};begin('fast')"); await A.wait_for_timeout(1500)
        chk('重玩中，上一局的回應不動畫面', await A.x("mode==='play'&&S.score===0&&$('netS').textContent===''"))
        await run(A, 7600); await A.wait_for_timeout(100); chk('新的一局顯示自己的狀態', '正在更新' in await net(A), await net(A)); await until(A, '!SQ.length', 8000); chk('新的一局也送出', [q[3] for q in rows('sprint60') if q[1] == 'pA'] == [7600])
        G('/mode', m='ok', clear=1); await run(A, 3000); await until(A, '!SQ.length'); chk('比今日最佳低：說明最佳分數', '今日最佳 7600 分' in await net(A), await net(A))

        print('— 不該送的')
        n = len(rows('sprint60')); await run(A, 9000, D(-3)); await A.wait_for_timeout(300); chk('跨日好友挑戰只計個人', len(rows('sprint60')) == n and '只計個人紀錄' in await net(A) and await A.x('!SQ.length'), await net(A))
        await run(A, 0); chk('0 分不送榜', '0 分' in await net(A) and await A.x('!SQ.length'))
        G('/mode', m='nosprint'); await run(A, 8000); await until(A, '!SQ.length'); chk('後端還沒更新：照玩、只計個人', '只計個人紀錄' in await net(A) and await A.x('!SQ.length'), await net(A))
        await A.x("tab('fast')"); await A.wait_for_timeout(300); chk('舊後端讀榜顯示個人紀錄', '暫時讀不到' in await A.x("$('bnote').textContent") and await A.x("$('blist').children.length") > 0); G('/mode', m='ok')
        q = [{'id': 'pOTHER', 'm': 'sprint', 'd': D(), 's': 99999, 'b': {}, 'run': 'r-x-1', 'ms': 60000, 'n': 1, 'tr': 0, 'at': 0}, {'id': 'pB', 'm': 'sprint', 'd': D(-5), 's': 88888, 'b': {}, 'run': 'r-x-2', 'ms': 60000, 'n': 1, 'tr': 0, 'at': 0}]
        C = await phone({'vortex_pid': '"pB"', 'vortex_sendq': json.dumps(q)}); await C.wait_for_timeout(300); chk('換帳號、過期的佇列不送', await C.x("!SQ.length&&store.get('vortex_sendq',[]).length===0") and all(x[3] not in (99999, 88888) for x in rows('sprint60')))
        for i in range(14): await C.x(f"if(!S)begin('free');S.runId='r-q-{i}';sqBusy=true;sqAdd('sprint',{D()}-{i},{100+i},{{}},60000)")
        chk('佇列最多 10 筆，先丟最舊的', await C.x('SQ.length') == 10 and await C.x('SQ.every(e=>e.d>%d)' % (D() - 10))); await C.x('sqBusy=false;SQ=[];sqSave();startMenu()')
        F = await phone({'vortex_pid': '"pF"'}); await F.x("const s0=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k==='vortex_sprint')throw Error('full');return s0.call(this,k,v)}"); await run(F, 1234); chk('存不進手機時照實說', '存不下' in await F.inner_text('#goals'), await F.inner_text('#goals'))

        print('— 名次與合理性檢查')
        for i in range(60): POST(a='sprint', id=f'pz{i}', name=f'路人{i}', d=D(), s=20000 + i, w=6, f=5, k=5, c=['mix'])
        await run(F, 1500); await until(F, '!SQ.length'); r = json.loads(G('/exec', a='sprint', d=D(), me='pF')); chk('第 51 名以後名次正確', r['myRank'] > 51 and f"今日第 {r['myRank']} 名" in await net(F) and len(r['rows']) == 50, await net(F))
        base = dict(pk, id='pBad'); n = len(rows('sprint60'))
        for nm, ch in [('天文數字', {'s': 1e12}), ('小數', {'s': 10.5}), ('文字分數', {'s': '9999999'}), ('負分', {'s': -5}), ('空分數', {'s': None}), ('不存在的日期', {'d': 20261340}), ('太久以前', {'d': D(-9)}), ('30 秒就結束', {'elapsedMs': 30000}), ('奇怪的局號', {'runId': '=HACK()'}), ('一甩一千盞', {'f': 1000})]:
            r = POST(**{**base, **ch}); chk('退回：' + nm, r.get('code') == 'INVALID_RESULT', r.get('error'))
        chk('退回的都沒寫進去', len(rows('sprint60')) == n)
        chk('5.0.0 舊版照樣收', POST(a='sprint', id='pOld', name='舊版', d=D(), s=3210, w=6, f=5, k=5, c=['mix']).get('ok')); chk('舊版每日照樣收', POST(a='submit', id='pOld', name='舊版', d=D(), s=3210, w=6, f=5, k=5, c=['mix']).get('ok'))
        POST(**{**base, 'id': 'pOdd', 's': 400000, 'runId': 'r-odd-1'}); chk('高得離奇：收下並做記號', any(q[1] == 'pOdd' for q in rows('flags')) and any(q[1] == 'pOdd' for q in rows('sprint60')))
        for tz in ('Pacific/Kiritimati', 'Pacific/Honolulu'):
            Z = await phone({'vortex_pid': f'"p{tz[8:12]}"'}, tz); await run(Z, 2222); await until(Z, '!SQ.length'); chk(f'其他時區也能上榜 {tz}', '今日第' in await net(Z), [await Z.x('today()'), D(), await net(Z)])

        print('— 每日挑戰也用同一套')
        G('/mode', m='down'); await A.x("begin('daily');S.score=4321;S.wave=4;S.t0-=60000;end()"); await until(A, 'SQ[0].tr>=4'); chk('每日斷線可重試', await A.is_visible('#netR')); G('/mode', m='ok', clear=1); await A.click('#netR'); await until(A, '!SQ.length'); chk('每日成績寫進 scores', [q[3] for q in rows('scores') if q[1] == 'pA'] == [4321] and '今日第' in await net(A), await net(A))

        G('/mode', m='ok', clear=1); H = await phone({'vortex_pid': '"pH"'}); await H.x("begin('daily');S.score=70;end()"); await until(H, '!SQ.length'); chk('每日一開始就結束也收', '今日第' in await net(H), await net(H))
        await H.x("begin('daily');S.score=90;S.t0-=3e8;end()"); await until(H, '!SQ.length'); chk('暫停放過夜再結束也收', '今日第' in await net(H), await net(H))
        print('— 遊玩摘要')
        k = len(rows('runs')); await A.x("SET.stat=1;staOff=false;begin('free');S.score=50;S.wave=2;end();end()"); await A.wait_for_timeout(300); R = rows('runs'); chk('一局一筆', len(R) == k + 1, R[-1][1:])
        chk('摘要沒有玩家編號和暱稱', 'pA' not in json.dumps(R) and '阿風' not in json.dumps(R, ensure_ascii=False))
        await A.wait_for_timeout(100); await A.x("begin('free');S.wave=2;end()"); await A.wait_for_timeout(300); chk('30 秒內再開有記到', rows('runs')[-1][12] == 1)
        await A.x("startMenu();$('goMore').click();setUI();show('setv')"); await A.click('[data-k="stat"]'); await A.screenshot(path='/tmp/vortex-test/sy_set.png'); k = len(rows('runs')); gk = len(rows('games')); await A.x("begin('free');S.wave=2;end();begin('fast');S.score=9100;S.fast.start-=60000;raceClock(performance.now());begin('tut');tutFinish()"); await A.wait_for_timeout(400)
        chk('關掉後不再送任何摘要', len(rows('runs')) == k and len(rows('games')) == gk and await A.x("JSON.parse(localStorage.getItem('vortex_set')).stat===0"))
        chk('沒有 JS 錯誤', not E, E); print('失敗', bad); await b.close()
SRV = subprocess.Popen(['node', str(pathlib.Path(__file__).with_name('fake_sheet.js'))])
try:
    time.sleep(1); asyncio.run(main())
finally: SRV.terminate()
sys.exit(bool(bad))
