"""測新玩家分批開放、「變強」合併入口和組合提示，截圖存到 /tmp/vortex-test/nb_*.png。用法：python3 tools/newbie_test.py（先跑 harness.py）"""
import asyncio,json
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
            await g.goto('file:///tmp/vortex-test/github.html');await g.wait_for_timeout(500);g.x=lambda c:g.evaluate("c=>__x(c)",c);g.shot=lambda n:g.screenshot(path=f'/tmp/vortex-test/nb_{n}.png');return g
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
