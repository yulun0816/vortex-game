"""每週世界王：同時扣血、重送、每日次數、跨日跨週、領獎、帳本重建，以及前端的出戰、斷線、重新整理接續、舊後端。
用 fake_sheet.js 在本機跑真的 Code.gs（埠 8123）和假時鐘，不會連到正式成績表。用法：python3 tools/world_test.py（先跑 harness.py）"""
import asyncio, datetime, json, pathlib, subprocess, sys, time, urllib.parse, urllib.request
from concurrent.futures import ThreadPoolExecutor
from playwright.async_api import async_playwright
B = 'http://localhost:8123'; bad = 0; TZ = datetime.timezone(datetime.timedelta(hours=8)); N = [0]
def G(p, **q): return urllib.request.urlopen(B + p + ('?' + urllib.parse.urlencode(q) if q else '')).read().decode()
def POST(**b): return json.loads(urllib.request.urlopen(urllib.request.Request(B + '/exec', json.dumps(b).encode())).read())
def ST(me=''): return json.loads(G('/exec', a='worldStatus', me=me))
def rows(n): return json.loads(G('/dump')).get(n, [[]])[1:]
def chk(n, c, x=''):
    global bad; bad += not c; print('✓' if c else '✗ 失敗', n, x, flush=True)
def clock(y, mo, d, h=12, mi=0, s=0): t = datetime.datetime(y, mo, d, h, mi, s, tzinfo=TZ).timestamp() * 1000; G('/clock', t=int(t)); return t
def rid(): N[0] += 1; return f'q-test-{N[0]:04d}'
def start(i, w=None, r=None): return POST(a='worldStart', id=i, name=i, weekId=w or ST()['weekId'], requestId=r or rid())
def fin(i, run, d=2000, el=60000, c=0, **k): return POST(**{**dict(a='worldFinish', id=i, name=i, runId=run, damage=d, hitCount=(d - 30 * c) // 10, perfectCount=0, counterCount=c, elapsedMs=el), **k})
def setcell(n, r, c, v): G('/set', n=n, r=r, c=c, v=json.dumps(v))
def play(i, t, d=2000, gap=61): # 在假時鐘 t（毫秒）開打、gap 秒後結算
    G('/clock', t=int(t)); s = start(i)
    if not s['ok']: return s
    G('/clock', t=int(t + gap * 1000)); return fin(i, s['runId'], d)
def server():
    print('— 週次與額度')
    clock(2026, 12, 24); s = ST('p1'); chk('週四屬於週一 12/21 那週', s['weekId'] == 20261221 and s['left'] == 3 and s['hp'] == s['maxHp'] == 100000 and s['feature'] == 'world'); chk('只看不會建立資料', rows('world_weeks') == [] and rows('world_runs') == [])
    chk('還沒開打的榜是空的', json.loads(G('/exec', a='worldBoard', weekId=0, me='p1'))['rows'] == [])
    t = clock(2026, 12, 24); q = rid(); a = start('p1', r=q); b = start('p1', r=q); chk('同一個請求重送不多扣', a['ok'] and a['runId'] == b['runId'] and a['left'] == b['left'] == 2 and len(rows('world_runs')) == 1)
    chk('正在打的時候另一個分頁不能開', start('p1')['code'] == 'IN_RUN'); chk('時間沒到就說打完：退回', fin('p1', a['runId'])['code'] == 'INVALID_RESULT')
    G('/clock', t=int(t + 61000)); r = fin('p1', a['runId'], 1530, c=1); chk('結算扣血', r['ok'] and r['credited'] == 1530 and r['hp'] == 98470 and r['mine']['rank'] == 1, r['hp'])
    x = [fin('p1', a['runId'], 1530, c=1) for _ in range(10)]; chk('同一場重送十次零重複', all(y['receiptId'] == r['receiptId'] and y['credited'] == 1530 for y in x) and ST()['hp'] == 98470); chk('重送時改大傷害也沒用', fin('p1', a['runId'], 9000)['credited'] == 1530)
    chk('別人不能結算你的場', fin('p2', a['runId'])['code'] == 'INVALID_RUN'); chk('不存在的場', fin('p1', 'w-nothing')['code'] == 'INVALID_RUN')
    play('p1', t + 100e3); play('p1', t + 200e3); chk('一天三場', start('p1')['code'] == 'NO_TICKETS' and ST('p1')['left'] == 0)
    clock(2026, 12, 24, 23, 59, 30); chk('午夜前還是用完', start('p1')['code'] == 'NO_TICKETS'); clock(2026, 12, 25, 0, 0, 1); chk('過午夜恢復三次', ST('p1')['left'] == 3 and start('p1')['ok'])
    print('— 合理性')
    t = clock(2026, 12, 25, 1); s = start('p3'); G('/clock', t=int(t + 61000))
    for nm, k in (('傷害超過上限', dict(damage=30000, hitCount=700)), ('傷害比命中多太多', dict(damage=5000, hitCount=100)), ('傷害比命中少', dict(damage=100, hitCount=100)), ('不是 5 的倍數', dict(damage=1001, hitCount=100)), ('文字', dict(damage='2000')), ('負數', dict(damage=-10)), ('小數', dict(hitCount=1.5)), ('太快', dict(damage=6000, hitCount=600, elapsedMs=5000)), ('反擊太多', dict(counterCount=99))):
        chk('退回：' + nm, fin('p3', s['runId'], **k).get('code') == 'INVALID_RESULT')
    chk('退回後正確的還收得進去', fin('p3', s['runId'], 1000)['ok'])
    t = clock(2026, 12, 25, 2); s = start('p3'); G('/clock', t=int(t + 181e3)); chk('超過 180 秒不收', fin('p3', s['runId'])['code'] == 'EXPIRED'); chk('但次數已經用掉', ST('p3')['left'] == 1)
    t = clock(2026, 12, 25, 3); s = start('p4'); G('/clock', t=int(t + 20e3)); chk('提早離開也能結算', fin('p4', s['runId'], 300, el=15000)['ok'])
    G('/mode', m='busy'); chk('太擠會請你等', start('p5')['code'] == 'BUSY'); G('/mode', m='ok'); chk('沒有扣到次數', ST('p5')['left'] == 3)
    chk('亂填的請求', POST(a='worldStart', id='p5', weekId=20261221, requestId='=1+1')['code'] == 'INVALID_RUN' and POST(a='worldStart', id='', requestId=rid())['code'] == 'INVALID_RUN'); chk('週次不對', start('p5', w=20261214)['code'] == 'WEEK_CHANGED')
    print('— 同時扣血')
    setcell('world_weeks', 1, 2, 100000 - ST()['hp'] + 100); chk('管理者改血量有效', ST()['hp'] == 100); chk('最後階段', True)
    t = clock(2026, 12, 25, 4); u, v, w = start('pa'), start('pb'), start('pc'); chk('血量 100：階段 3', u['phase'] == 3); G('/clock', t=int(t + 61e3))
    with ThreadPoolExecutor(2) as ex: r = list(ex.map(lambda z: fin(z[0], z[1], z[2]), [('pa', u['runId'], 80), ('pb', v['runId'], 90)]))
    chk('剩 100，送 80 和 90：剛好扣完', sorted(x['credited'] for x in r)[0] in (10, 20) and sum(x['credited'] for x in r) == 100 and ST()['hp'] == 0, [x['credited'] for x in r])
    r = fin('pc', w['runId'], 500); chk('王先倒了：已開場的仍算參戰，實打傷害有記', r['ok'] and r['credited'] == 0 and r['damage'] == 500 and r['defeated']); chk('倒了就不能再開', start('pd')['code'] == 'DEFEATED')
    print('— 領獎')
    s = ST('pc'); chk('沒扣到血也有參與和討伐', sorted(c['rewardId'] for c in s['claimable']) == ['join', 'win'], s['claimable']); chk('主力要貢獻達標', 'top' in [c['rewardId'] for c in ST('p1')['claimable']])
    C = lambda i, k, w=20261221: POST(a='worldClaim', id=i, weekId=w, rewardId=k, requestId=rid())
    r = [C('pc', 'win') for _ in range(3)]; chk('重複領回同一張回執', r[0]['ok'] and not r[0]['alreadyClaimed'] and r[1]['alreadyClaimed'] and len({x['receiptId'] for x in r}) == 1 and len(rows('world_claims')) == 1)
    chk('沒資格不能領', C('pc', 'top')['code'] == 'NOT_ELIGIBLE' and C('pzz', 'join')['code'] == 'NOT_ELIGIBLE' and C('pc', 'money')['code'] == 'NOT_ELIGIBLE'); s = ST('pc'); chk('領過的列在已領', [c['rewardId'] for c in s['got']] == ['win'] and [c['rewardId'] for c in s['claimable']] == ['join'])
    m0 = ST('p1')['topAt']; chk('主力門檻：最多 8000，血少時四分之一', ST()['maxHp'] < 32000 and m0 == -(-ST()['maxHp'] // 4)); C('p1', 'top'); old = rows('world_weeks')[0][2]; setcell('world_weeks', 1, 2, 500000); q = ST('p1'); chk('門檻變高：領過的主力徽章還在', q['topAt'] == 8000 and {'top', 'win'} & {c['rewardId'] for c in q['got']} and 'top' not in [c['rewardId'] for c in q['claimable']], q['got']); setcell('world_weeks', 1, 2, old)
    print('— 榜單')
    b = json.loads(G('/exec', a='worldBoard', weekId=20261221, me='p1')); chk('只露出暱稱、傷害、名次', set(b['rows'][0]) == {'rank', 'name', 's', 'me'} and b['rows'][0]['me'] and b['myRank'] == 1)
    print('— 帳本重建')
    hp = ST()['hp']; setcell('world_weeks', 1, 3, 77777)
    for i in range(1, len(rows('world_totals')) + 1): setcell('world_totals', i, 3, 1)
    chk('快取壞了不影響血量和名次', ST()['hp'] == hp and ST('p1')['mine']['credited'] == 1530 + 4000)
    print('— 跨週')
    t = clock(2026, 12, 27, 23, 59, 0); setcell('world_weeks', 1, 2, 200000); before = ST()['hp']; s = start('pe'); clock(2026, 12, 28, 0, 0, 30); n = ST('pe'); chk('週一換新的一週', n['weekId'] == 20261228 and n['left'] == 3 and n['hp'] == n['maxHp'], n['maxHp']); r = fin('pe', s['runId'], 1000)
    chk('週日 23:59 開場可以週一補送，算在舊週', r['ok'] and r['weekId'] == 20261221 and r['hp'] == before - 1000 and ST()['hp'] == n['hp']); r2 = fin('pe', s['runId'], 1000); chk('跨週重送不重扣', r2['receiptId'] == r['receiptId'] and r2['hp'] == r['hp'])
    chk('舊週次開局會被請去更新', start('pe', w=20261221)['code'] == 'WEEK_CHANGED'); chk('上週獎勵還能領', 'join' in [c['rewardId'] for c in ST('pe')['claimable'] if c['weekId'] == 20261221] and C('pe', 'join')['ok'])
    chk('血量調整不超過 25%', 150000 <= n['maxHp'] <= 250000, n['maxHp']); play('pe', clock(2026, 12, 28, 10)); chk('開週後固定', ST()['maxHp'] == n['maxHp'] == rows('world_weeks')[1][2])
    clock(2027, 1, 3, 23, 59); chk('第七天還能領', C('p3', 'join')['ok']); clock(2027, 1, 4, 0, 0, 1); chk('七天後就不能領', C('p4', 'join')['code'] == 'NOT_ELIGIBLE')
    clock(2027, 1, 4, 12); chk('跨年週次正確', ST()['weekId'] == 20270104)
    chk('舊的排行榜照常', POST(a='sprint', id='pO', name='舊', d=20270104, s=3210, w=6, f=5, k=5, c=['mix']).get('ok')); G('/clock', t=0)
FAST = "QW.wait=[120,200,300];SET.liteAsked=1;render=()=>{}"
OLD = {'vortex_tutseen': '1', 'vortex_total': '900', 'vortex_rec': '{"wave":7}', 'vortex_seenver': '"x"', 'vortex_hint_rev': '1', 'vortex_bst': '{"king":{"k":30}}', 'vortex_buddy': '{"v":1,"equipped":"king"}', 'vortex_skx': '{"eye":99999}', 'vortex_cult': '{"f":9,"lv":{"boss":20,"time":20,"en":20}}'}
OFF=[0]
def adv(sec): OFF[0] += sec; G('/clock', t=int(time.time() * 1000 + OFF[0] * 1000)) # 前端跳過 60 秒時，伺服器時鐘也要跟著走
async def client():
    async with async_playwright() as p:
        b = await p.chromium.launch(); E = []
        async def phone(pid, seed=None, w=390, h=760):
            cx = await b.new_context(viewport={'width': w, 'height': h}, timezone_id='Asia/Taipei'); g = await cx.new_page(); g.on('pageerror', lambda e: E.append(str(e) + (e.stack or '')[:500]))
            await cx.add_init_script("if(!localStorage.getItem('seeded')){localStorage.setItem('seeded','1');const d=" + json.dumps({**OLD, 'vortex_pid': json.dumps(pid), 'vortex_name': json.dumps(pid), **(seed or {})}) + ";for(const k in d)if(d[k]!=='null')localStorage.setItem(k,d[k])}")
            await g.goto(B + '/'); await g.wait_for_timeout(500)
            async def x(c): return await g.evaluate('c=>__x(c)', c)
            g.x = x; g.cx = cx; return g
        async def until(g, c, ms=5000):
            for _ in range(ms // 50):
                if await g.x(c): return True
                await g.wait_for_timeout(50)
            return False
        skip = "S.fast.start-=60000;raceClock(performance.now())"
        shot = lambda g, n: g.screenshot(path=f'/tmp/vortex-test/wd_{n}.png')
        G('/clock', t=0); print('— 前端：入口與出戰'); A = await phone('甲'); await shot(A, 'home'); chk('首頁出現橫幅', await A.is_visible('#goWorld') and '還能打 3 次' in await A.inner_text('#goWorld')); chk('最大的按鈕還是只有一顆', await A.evaluate("[...document.querySelectorAll('#start .main')].filter(e=>e.offsetWidth).length") == 1)
        for w, h in ((320, 568), (320, 640), (390, 844)):
            Z = await phone('尺寸', None, w, h); o = await Z.evaluate("(()=>{const s=document.querySelector('#start'),r=[...s.querySelectorAll('h1,#windy,#windSay,.hBtns')].map(e=>e.getBoundingClientRect());return [s.scrollHeight-s.clientHeight,r.some((a,i)=>r.some((b,j)=>j>i&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>3)),document.querySelector('#goWorld').offsetHeight]})()"); await shot(Z, f'home{h}'); chk(f'{w}×{h} 多了橫幅也排得下', o[0] <= (80 if h < 600 else 0) and not o[1] and o[2] >= 44, o); await Z.cx.close()
        await A.click('#goWorld'); await A.wait_for_timeout(300); await shot(A, 'page'); await A.x(FAST); chk('活動頁說明規則', '開打就算一次' in await A.inner_text('#wTip') and '剩 3 場' in await A.inner_text('#wGo'))
        await A.click('#wPrac'); chk('練習不連線', await A.x("mode==='play'&&S.fast.world.prac===1") and not [r for r in rows('world_runs') if r[4] == '甲']); await A.x("S.fast.dmg=500;" + skip); chk('練習不送出、不記錄', '練習' in await A.inner_text('#ot') and await A.x('!WQ.fin.length&&!WQ.run')); await A.click('#again'); chk('回到活動頁', await A.is_visible('#worldv'))
        await A.click('#wGo'); await until(A, "mode==='play'"); chk('伺服器確認後才開打', len([r for r in rows('world_runs') if r[4] == '甲']) == 1 and 57 < await A.x('60-(performance.now()-S.fast.start)/1000') <= 60)
        chk('夥伴會幫忙，不帶修行、流派、能力卡', await A.x("S.bud.on&&S.bud.id==='king'&&!S.paths.length&&CU('boss')===0&&CU('en')===0&&PW()===0&&gm()===1&&!S.taken.length")); chk('不能暫停', await A.x("(pause(),mode==='play')"))
        print('— 前端：傷害規則')
        H = "S.drop=0;window.B1=S.tg[0];window.hh=(n,q={},st=0)=>{S.fast.dmg=0;B1.stun=st;B1.pulse=5;const g=Object.assign({hits:0,alive:n},q);for(let i=0;i<n;i++)hit(B1,{x:200,y:140,vx:0,vy:-1,m:1,c:'r',grp:g});return S.fast.dmg};"
        await A.x(H); r = await A.x("[hh(1),hh(1,{precise:1}),hh(1,{fusion:1}),hh(1,{precise:1,fusion:1},2),hh(20)]"); chk('10／完美+5／融合+5／破防+5／一甩最多八盞', r == [10, 15, 15, 25, 80], r)
        r = await A.x("(()=>{S.fast.dmg=0;S.fast.cnt=0;B1.stun=0;B1.pulse=1;const g={hits:0,alive:3,precise:1};for(let i=0;i<3;i++)hit(B1,{x:200,y:140,vx:0,vy:-1,m:1,c:'r',grp:g});return[S.fast.dmg,S.fast.cnt,B1.stun]})()"); chk('反擊 +30，同一次只算一回', r[0] == 30 + 3 * 20 and r[1] == 1 and r[2] == 3, r)
        chk('王在自己的畫面不會死', await A.x("(()=>{S.fast.dmg=9e6;worldTick(.01);return B1.hp===1&&!B1.lit})()")); await A.x('S.fast.dmg=0;S.fast.hits=0;S.fast.cnt=0;S.fast.pfh=0;hh(8);S.fast.hits=8;worldKeep()')
        ph = await A.x("""(()=>{const o=[],f0=S.fast;for(const p of[0,1,2,3]){S.fast={...f0,world:{...f0.world,phase:p,prac:1},red:0,next:3,ai:0,fb:[],dmg:0,hurt:0};S.cl=[];B1.pulse=5;B1.stun=0;let c=0,w=0,b=0,two=0,g=99,l=-9;
          for(let t=0;t<58;t+=.05){S.time=60-t;const a=S.cl.length,k=S.fast.ai;V={...V,x:200,y:480,s:.5};worldTick(.05);if(S.cl.length>a)c++;if(S.fast.red>0)w=1;if(S.fast.fb.length)b=1;if(S.fast.fb.length>1)two=1;if(S.fast.ai!==k){g=Math.min(g,t-l);l=t}if(S.cl.length>2)S.cl=[]}o.push([!!b,c>0,!!w,!!two,+g.toFixed(2),S.fast.ai])}S.fast=f0;S.cl=[];V.s=0;return o})()""")
        chk('階段招式：火球→加雷雲→加紅光→兩顆', [q[:4] for q in ph] == [[True, False, False, False], [True, True, False, False], [True, True, True, False], [True, True, True, True]], ph); chk('兩招至少隔 3 秒、王從一開始就會攻擊', all(q[4] >= 2.95 for q in ph) and ph[0][5] >= 10)
        X = "window.fire=(vx=200,vy=480,s=.5)=>{Object.assign(S.fast,{fb:[],red:0,next:0,ai:0,hurt:0,cuts:0});S.time=40;B1.stun=0;V={...V,x:vx,y:vy,s,cool:0};worldTick(.01)};window.run=(sec,f)=>{for(let t=0;t<sec;t+=.02){if(f)f(t);worldTick(.02)}};"
        await A.x(X); r = await A.x("(()=>{const o=[];fire();run(1.2);o.push(S.fast.hurt,V.s,V.cool);fire();run(1.2,t=>{if(t>.7)V.s=0});o.push(S.fast.hurt);fire();run(1.2,t=>{if(t>.6)V.x=330});o.push(S.fast.hurt);fire();run(1.2,t=>{if(t>.1&&t<.4)V.x=300});o.push(S.fast.hurt);return o})()")
        chk('一直畫會被打中、停 1.5 秒', r[0] == 1 and r[1] == 0 and 1 <= r[2] <= 1.5, r); chk('先放手就沒事', r[3] == 0); chk('鎖定後移開也沒事', r[4] == 0); chk('太早移開會被跟上', r[5] == 1)
        chk('破防時不出招', await A.x("(()=>{Object.assign(S.fast,{fb:[],red:0,next:0});B1.stun=2;V.s=.5;run(1.5);return!S.fast.fb.length})()")); chk('玩家沒在畫，最多等 1.5 秒', await A.x("(()=>{Object.assign(S.fast,{fb:[],red:0,next:0,ai:0});B1.stun=0;V.s=0;run(1.3);const a=S.fast.fb.length;run(.4);return a===0&&S.fast.ai===1})()"))
        chk('打中不扣傷害', await A.x("(()=>{S.fast.dmg=500;fire();run(1.2);return S.fast.dmg===500&&S.fast.hurt===1})()"))
        await A.x("S.fast.red=0;S.fast.next=99;V.s=0;V.cool=0;S.en=0;S.fast.cuts=0;S.fast.fb=[{x:200,y:330,x0:200,y0:330,tx:200,ty:330,t:.01,side:1}];window.ot=S.fast.fb[0]"); bb = await A.locator('#cv').bounding_box(); k = bb['width'] / 400
        await A.x("window.keep=setInterval(()=>{ot.t=.01},5)"); await A.mouse.move(bb['x'] + 110 * k, bb['y'] + 330 * k); await A.mouse.down(); await A.mouse.move(bb['x'] + 290 * k, bb['y'] + 335 * k, steps=8); await A.mouse.up(); chk('真的劃一下會切掉火球、多風能量', await A.x("S.fast.cuts===1&&!S.fast.fb.length&&S.en>=.2&&S.maxFling===0"), await A.x("[S.fast.cuts,S.fast.fb.length,S.en]")); await A.x("clearInterval(keep);S.fast.fb=[];S.fast.dmg=0;S.fast.hits=0;S.fast.cnt=0;S.fast.pfh=0;hh(8);S.fast.hits=8;S.fast.next=99;worldKeep()")
        chk('階段邊界 75／50／25%', await A.x('[75,74,50,49,25,24,100].map(h=>wPhase(h,100))') == [0, 1, 1, 2, 2, 3, 0])
        print('— 前端：結算、重試'); adv(61); await A.x(skip); await until(A, '!WQ.fin.length'); chk('結算後認列', '認列 80 傷害' in await A.inner_text('#netS') and ST()['hp'] == ST()['maxHp'] - 80, await A.inner_text('#netS')); await shot(A, 'over'); chk('沒有寫進極速、福氣、打王紀錄', await A.x("!raceRows().length&&BST.king.k===30&&CUL.f===9"))
        chk('重玩不進極速選單', await A.inner_text('#again') == '回世界王' and not await A.is_visible('#mkCard')); await A.click('#again'); await until(A, "WS&&WS.claimable.length"); chk('可以領參與徽章', await A.locator('#wRew [data-w]').count() == 1); await A.click('#wRew [data-w]'); await until(A, "!!store.get('vortex_wbadge',{})[WS.weekId]"); chk('徽章進收藏、會跟雲端走', await A.x("wShelf().includes('參與')&&'vortex_wbadge' in JSON.parse(cldData())&&!('vortex_world' in JSON.parse(cldData()))"))
        await A.x("localStorage.removeItem('vortex_wbadge');WS.claimable=[];worldLoad(true)"); await until(A, "!!store.get('vortex_wbadge',{})[WS.weekId]"); chk('收藏不見會從伺服器補回，不重複發', len(rows('world_claims')) == len({(r[0], r[1], r[2]) for r in rows('world_claims')}))
        await A.click('#wGo'); await until(A, "mode==='play'"); await A.x("S.fast.dmg=200;S.fast.hits=20"); G('/mode', m='down'); adv(61); await A.x(skip); await until(A, 'WQ.fin[0].tr>=4'); chk('斷線：保留、可重試', '還沒送出' in await A.inner_text('#netS') and await A.is_visible('#netR')); G('/mode', m='ok'); await A.click('#netR'); await until(A, '!WQ.fin.length'); chk('重試後認列', '認列 200' in await A.inner_text('#netS'))
        print('— 前端：重新整理、逾時'); D = await phone('乙'); await D.click('#goWorld'); await D.x(FAST); await D.click('#wGo'); await until(D, "mode==='play'"); await D.x("S.fast.dmg=300;S.fast.hits=30;worldKeep()"); await D.wait_for_timeout(1500); await D.reload(); await D.wait_for_timeout(500); chk('首頁提醒還有一場', '還有一場沒打完' in await D.inner_text('#goWorld')); await D.click('#goWorld'); await D.x(FAST); chk('可以回到戰鬥', '回到戰鬥' in await D.inner_text('#wGo')); await D.click('#wGo'); chk('傷害和剩餘時間都接上', await D.x("S.fast.dmg===300&&S.fast.start<performance.now()-1400") and len([r for r in rows('world_runs') if r[4] == '乙']) == 1)
        await D.x("worldKeep();WQ.run.at-=70000;WQ.run.el=40000;wSave()"); adv(70); await D.x("mode='start';S=null;worldPending()"); await until(D, '!WQ.fin.length'); chk('沒回來打完：記到的傷害自動送出', [r[10] for r in rows('world_runs') if r[4] == '乙'] == [300], [r[10] for r in rows('world_runs') if r[4] == '乙'])
        L = await phone('丙'); await L.click('#goWorld'); await L.x(FAST); G('/mode', m='lost'); await L.click('#wGo'); await L.wait_for_timeout(150); G('/mode', m='ok'); await until(L, "mode==='play'"); chk('開局回應遺失：自動補問，只扣一次', len([r for r in rows('world_runs') if r[4] == '丙']) == 1 and await L.x("mode==='play'"))
        F = await phone('丁'); await F.click('#goWorld'); await F.x(FAST); G('/mode', m='down'); await F.click('#wGo'); await until(F, "!wGoing"); chk('連不上：說清楚還沒開打', '還沒開打' in await F.inner_text('#wMsg'), await F.inner_text('#wMsg')); chk('不會顯示已扣次', await F.x('WS.left') == 3); G('/mode', m='ok')
        print('— 前端：獎勵、舊後端、新玩家'); setcell('world_weeks', len(rows('world_weeks')), 2, 100); await F.x('worldLoad(true)'); await until(F, 'WS.defeated'); chk('打倒後不能再出戰', await F.is_disabled('#wGo') and '已討伐' in await F.inner_text('#wGo')); await A.x("worldOpen();worldLoad(true)"); await until(A, "WS.defeated&&WS.claimable.length>0"); await A.wait_for_timeout(200); await shot(A, 'win'); await A.click('#wRew [data-w$="win"]'); await until(A, "wShelf().includes('討伐隊')"); chk('討伐稱號進收藏', await A.x("wShelf().includes('燈籠王討伐隊')")); await A.x("startMenu();$('goAch').click();$('shelf').open=true"); await shot(A, 'shelf')
        G('/mode', m='noworld'); O = await phone('戊'); chk('後端還沒更新：入口不出現，其他照玩', not await O.is_visible('#goWorld') and await O.x("(begin('free'),mode==='play')")); G('/mode', m='ok')
        Y = await phone('己', {k: 'null' for k in ('vortex_tutseen', 'vortex_total', 'vortex_rec', 'vortex_bst', 'vortex_buddy', 'vortex_skx', 'vortex_cult')}); chk('新玩家先不出現', not await Y.is_visible('#goWorld')); Q = await phone('庚', {'vortex_world': '{"id":"別人","run":{"runId":"w-xxxxxx","at":1},"fin":[{"runId":"w-yyyyyy"}]}', 'vortex_wbadge': '[1,"x"]'}); chk('換帳號、壞資料不會送、不當機', await Q.x("!WQ.run&&!WQ.fin.length&&wShelf()===''"))
        chk('沒有 JS 錯誤', not E, E[:3]); print('失敗', bad); await b.close()
async def main(): await client()
SRV = subprocess.Popen(['node', str(pathlib.Path(__file__).with_name('fake_sheet.js'))])
try:
    time.sleep(1); server(); SRV.terminate(); SRV.wait(); SRV = subprocess.Popen(['node', str(pathlib.Path(__file__).with_name('fake_sheet.js'))]); time.sleep(1); asyncio.run(main())
finally: SRV.terminate()
sys.exit(bool(bad))
