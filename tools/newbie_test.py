"""測新玩家分批開放、「變強」合併入口和組合提示，截圖存到 /tmp/vortex-test/nb_*.png。用法：python3 tools/newbie_test.py（先跑 harness.py）"""
import asyncio,functools,http.server,json,threading
# 走本機網址：直接開檔案（file://）時，瀏覽器重新載入偶爾會漏掉最後一次存檔
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a):pass
WEB=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory='/tmp/vortex-test'));threading.Thread(target=WEB.serve_forever,daemon=True).start()
URL=f'http://127.0.0.1:{WEB.server_port}/github.html'
from playwright.async_api import async_playwright
bad=0
def chk(n,c,x=''):
    global bad;bad+=not c;print('✓' if c else '✗ 失敗',n,x)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch();E=[]
        async def new(seed=None):
            cx=await b.new_context(viewport={'width':390,'height':760});g=await cx.new_page();g.on('pageerror',lambda e:E.append(str(e)))
            if seed:await cx.add_init_script("if(!localStorage.getItem('seeded')){localStorage.setItem('seeded','1');const d="+json.dumps(seed)+";for(const k in d)localStorage.setItem(k,d[k])}")
            await g.goto(URL);await g.wait_for_timeout(500);g.x=lambda c:g.evaluate("c=>__x(c)",c);g.shot=lambda n:g.screenshot(path=f'/tmp/vortex-test/nb_{n}.png');return g
        r=await new({'vortex_tutseen':'1'})
        launch="ticket={day:today(),goal:0,path:'sniper'};begin('fast');"
        finish="S.fast.start-=61000;raceClock(performance.now());end()"
        await r.x(launch+"S.L=[];V.x=200;V.y=BAND;V.R=80;V.s=.6;vx0={x:0,y:-1};for(let i=0;i<6;i++)spawnL(true,200,BAND,'r');fling();S.en=1;raceCast();raceCast();S.fast.beat=true;S.lit=11;S.bestStreak=3;S.score=3456;"+finish)
        chk('極速六種任務，迷你王不重複算點燈',await r.x('[DM.lit,DM.boss,DM.fling,DM.streak,DM.cast,DM.pure]')==[10,1,6,3,1,1],await r.x('DM'))
        chk('只結算一次，分數不變',await r.x('[RV.n,CUL.f,S.score]')==[1,1,3456] and '再玩 2 局' in await r.inner_text('#goals'))
        await r.reload();await r.wait_for_timeout(400)
        chk('重開保留未完成的任務進度',await r.x('[DM.lit,RV.n,CUL.f]')==[10,1,1])
        await r.x(launch+finish)
        chk('零點燈完賽不給福氣',await r.x('[RV.n,CUL.f]')==[2,1])
        await r.x(launch+'S.lit=5;S.score=123;'+finish)
        chk('第 3 局開放村莊、修行與冒險',await r.x('[RV.n,RV.cu,CUL.f,DM.lit]')==[3,1,2,15] and '已開放' in await r.inner_text('#goals'))
        await r.shot('sprint')
        await r.x('startMenu()')
        chk('三個入口可見',all([await r.is_visible(i) for i in ['#goGrow','#goVil','#goAdv']]))
        await r.x(launch+'S.lit=10;end()')
        chk('提早結束不計進度',await r.x('[RV.n,CUL.f,DM.lit]')==[3,2,15])
        await r.context.close()
        g=await new();vis=lambda s:g.is_visible(s)
        await g.x("begin('tut');tutFinish()");await g.wait_for_timeout(1500);await g.reload();await g.wait_for_timeout(500)
        chk('教學後重開仍是新玩家',await g.x("RV.cu+RV.sk")==0 and not await vis('#goGrow') and await vis('#goFree'));await g.shot('home0')
        async def game(k='free',extra=''):
            await g.x(f"begin('{k}');S.wave=3;S.lit=30;S.score=3000;{extra};end()");await g.wait_for_timeout(900)
        await game();chk('第 1 局提示還差 2 局','再玩 2 局' in await g.inner_text('#ovF') and not await vis('#ovF [data-cu]'));chk('結算不提還沒開放的技能','經驗' not in await g.inner_text('#goals') and '下一個技能' not in await g.inner_text('#goals'));await g.shot('over1')
        chk('遊戲中不顯示福氣',await g.x("(begin('free'),getComputedStyle($('fuq')).display)")=='none')
        await g.x("startMenu();STQ={ch:0,st:0};begin('story');S.lit=20;storyFail('x')");await g.wait_for_timeout(300);chk('故事也算一局','再玩 1 局' in await g.inner_text('#stF'))
        await game();chk('第 3 局開放修行',await vis('#ovF [data-cu]') and '開放「小風修行」' in await g.inner_text('#ovF'),await g.x('CUL.f'));await g.shot('over3')
        await g.click('#ovF [data-cu]');chk('只有修行時沒有分頁',await vis('#cultv') and not await vis('#cultv .gtab'));await g.click('#cuX');chk('返回結算',await vis('#over'))
        await g.x("startMenu()");chk('首頁出現變強',await vis('#goGrow'),(await g.inner_text('#goGrow')).replace('\n',' | '))
        await game('free',"bossK=1;BST.king={k:1};store.set('vortex_bst',BST)");t=await g.inner_text('#toast');chk('打倒第一隻王開放技能','開放「主動技能」' in t,t)
        await g.x("startMenu()");await g.shot('home1');print('  ',(await g.inner_text('#goGrow')).replace('\n',' | '))
        await g.click('#goGrow');chk('有新技能先開技能頁、有分頁',await vis('#skov') and await vis('#skov .gtab'));await g.shot('sk')
        await g.click('#skov [data-gt=cu]');chk('切到修行頁',await vis('#cultv') and not await vis('#skov'));await g.shot('cu');await g.click('#cuX');chk('返回首頁',await vis('#start'))
        await g.reload();await g.wait_for_timeout(500);chk('重開後仍開放',await vis('#goGrow') and await g.x('RV.cu&&RV.sk')==1)
        O=await new({'vortex_tutseen':'1','vortex_total':'900','vortex_rec':'{"wave":7}'});chk('老玩家直接全開',await O.is_visible('#goGrow') and await O.x('RV.cu&&RV.sk')==1)
        R=await new({'vortex_tutseen':'1','vortex_total':'900'})
        await R.set_viewport_size({'width':320,'height':568})
        await R.x("begin('free');S.wave=5;S.slot=1;S.clearB=6;S.clearW=8;S.up={big:1};S.taken=['big'];found.super=1;RC=()=>.2;offer()")
        swap=lambda key:R.click('[data-swap="'+key+'"]')
        hand=lambda:R.x('S.hand.map(c=>c.id)')
        original=await hand()
        chk('可換牌，磁吸尚未出現',await R.is_visible('.swapStart') and 'mag' not in original)
        await swap('start')
        chk('未指定保留卡不能換',await R.is_disabled('[data-swap=deal]'))
        await R.click('#picks button:nth-child(2)');await swap('cancel')
        chk('取消不消耗次數',await hand()==original and await R.x("canRedraw()&&S.keepIndex===null&&S.taken.length===1"))
        await swap('start');await R.click('#picks button:nth-child(2)');await R.click('#picks button:nth-child(3)')
        chk('可改選，小螢幕不超寬',await R.x("S.keepIndex===2&&$('pick').scrollWidth<=$('pick').clientWidth"))
        await R.x("window.drawCalls=0;RC=RW=RL=()=>{window.drawCalls++;return .3};0")
        await swap('deal');changed=await hand()
        chk('兩張全新且不重複，保留卡位置不變',changed[2]==original[2] and len(set(changed))==3 and not set(original).intersection(changed[:2]))
        chk('不影響其他亂數和已選牌',await R.x("window.drawCalls===0&&S.taken.join()==='big'&&mode==='pick'"))
        chk('優先已知組合且可直接啟動',await R.is_visible('#picks [data-id=mag] .live'))
        await R.x("RC=mk(1);RW=mk(2);RL=mk(3);0")
        await R.click('#picks [data-id=mag]')
        chk('只拿一張，實際啟動',await R.x("mode==='play'&&S.taken.join()==='big,mag'&&!!S.syn.super"))
        await R.x("offer()")
        chk('同局不能再抽',not await R.is_visible('.swapStart'))
        await R.x("begin('free');offer()")
        chk('新局恢復',await R.is_visible('.swapStart'))
        for case in ["S.kind='daily'","S.kind='vs'","S.kind='free';S.cpN=1","S.cpN=0;S.wins=1"]:
            await R.x(case+";offer()")
            chk('不提供換牌 '+case,not await R.is_visible('.swapStart'))
        await R.context.close()
        await O.x("document.getElementById('logv').classList.remove('on');begin('free');S.wave=3;S.up={big:1,blast:1,firework:1};S.taken=['big','blast','firework'];S.slot=0;S.clearB=5;S.clearW=9;synCheck();const o=CARDS.slice();CARDS.length=0;CARDS.push(...o.filter(c=>['mag','supply','cool'].includes(c.id)));offer()");await O.wait_for_timeout(500);t=await O.inner_text('#pick')
        chk('挑卡直接寫組合和時機','「超級颱風」' in t and '下一隻燈籠王' not in t and '組合格' in t and '連環爆（等待空格）' in t and '等待空格' in t);await O.shot('pick')
        await O.x("S.slot=1;synCheck()");chk('打王後啟動',await O.x("Object.keys(S.syn).join()")=='chain')
        await O.x("S.slot=2;offer()")
        chk('有空格才顯示立即啟動',await O.locator('#picks [data-id=mag] .live').count()==1)
        await O.x("S.up.supply=1;NORM.slice(0,4).forEach(x=>found[x.id]=1);offer()")
        chk('最後一格傳說優先',await O.x("synReady('mag')[0].id==='galaxy'") and await O.locator('#picks [data-id=mag] .pending').count()>=1)
        await O.x("S.up.mag=1;synCheck()")
        chk('實際啟動符合預覽',await O.x("!!S.syn.galaxy&&!S.syn.super&&synFree()===0"))
        chk('沒有 JS 錯誤',not E,E);print('失敗',bad);await b.close()
asyncio.run(main())
