"""用真的滑鼠事件測「畫圈、劃、點」和 7 步教學，截圖存到 /tmp/vortex-test/。用法：python3 tools/gesture_test.py [github]"""
import asyncio, math, sys
from playwright.async_api import async_playwright
VER='github' if 'github' in sys.argv else 'claude'
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch();pg=await b.new_page(viewport={'width':390,'height':760})
        errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.goto(f'file:///tmp/vortex-test/{VER}.html');await pg.wait_for_timeout(500)
        x=lambda c:pg.evaluate("c=>__x(c)",c)
        shot=lambda n:pg.screenshot(path=f'/tmp/vortex-test/{VER}_{n}.png')
        bb=await pg.locator('#cv').bounding_box();k=bb['width']/400;P=lambda u,v:(bb['x']+u*k,bb['y']+v*k)
        async def slash(y,x1=10,x2=390):
            await pg.mouse.move(*P(x1,y));await pg.mouse.down()
            for i in range(1,13):await pg.mouse.move(*P(x1+(x2-x1)*i/12,y));await pg.wait_for_timeout(8)
            await pg.mouse.up()
        async def circle(cold=False,secs=1.1,cx=200,cy=480,perfect=False):
            d=-1 if cold else 1;a=0;await pg.mouse.move(*P(cx+65,cy));await pg.mouse.down();n=0
            while (n<400 and not (math.cos(a)*d<-.8 and await x('inPZ()'))) if perfect else (n<secs*60 or math.cos(a)*d>-.92):
                a+=d*.34;n+=1;await pg.mouse.move(*P(cx+65*math.cos(a),cy+65*math.sin(a)));await pg.wait_for_timeout(16)
            await pg.mouse.up()
        await shot('menu')
        await x("SET.lite=1;SET.liteAsked=1;resize()")
        async def settle():
            for _ in range(80):
                if await x("S.drop===0"):return
                await pg.wait_for_timeout(100)
        # 教學
        await x("begin('tut')");seen=[]
        for _ in range(60):
            if await x("mode")!='play':break
            i=await x("S.tut.i");w=await x("S.tut.wait>0||S.drop>.15")
            if i not in seen:seen.append(i)
            if w:await pg.wait_for_timeout(200);continue
            if i==5:
                await shot('tut6');y=await x("S.tg[0].y");await slash(y)
            elif i==6:
                await shot('tut7')
                for q in await x("S.tg.filter(t=>t.bub).map(t=>[t.x,t.y])"):await pg.mouse.click(*P(*q));await pg.wait_for_timeout(60)
            elif i==3:
                await x("S.L.forEach(l=>l.c='g')");await circle()
            else:await circle(cold=i==2,perfect=i==4)
            await pg.wait_for_timeout(500)
        print('完美放手次數',await x('S.pfN||0'))
        print('教學走過的步驟',[i+1 for i in seen],'結束狀態',await x("mode"))
        # 一般關卡
        await x("$('tip').classList.remove('on');begin('free');for(let i=0;i<200;i++){S.wave=11;newWave();if(S.tg.some(t=>t.rope)&&S.tg.some(t=>t.bub))break}S.time=60");await settle();await shot('play')
        n0=await x("[S.tg.filter(t=>t.rope).length,S.tg.filter(t=>t.bub).length]")
        await x("(()=>{const t=S.tg.find(t=>t.rope);hit(t,{x:t.x,y:t.y,grp:{hits:0},m:1,c:'r'});})()")
        for _ in range(14):
            y=await x("(S.tg.find(t=>t.rope)||{}).y??null")
            if y is None:break
            await slash(y);await pg.wait_for_timeout(120)
        for _ in range(8):
            q=await x("(()=>{const t=S.tg.find(t=>t.bub);return t?[t.x,t.y]:null})()")
            if not q:break
            await pg.mouse.click(*P(*q));await pg.wait_for_timeout(80)
        print('繩子/泡泡 開始',n0,'解開後',await x("[S.tg.filter(t=>t.rope).length,S.tg.filter(t=>t.bub).length]"),'連點有沒有誤放技能',await x("S.castT>0"))
        # 燈籠王纏繩子
        await x("S.wave=4;newWave();S.time=60");await settle()
        await x("(()=>{const t=S.tg.find(t=>t.k==='boss');t.hp=Math.floor(t.mhp/2)+1;hit(t,{x:t.x,y:t.y,grp:{hits:0},m:1,c:'r'})})()");await pg.wait_for_timeout(300);await shot('bossrope')
        for _ in range(5):await slash(await x("S.tg.find(t=>t.k==='boss').y"));await pg.wait_for_timeout(700)
        print('王身上繩子',await x("S.tg.find(t=>t.k==='boss').rope"))
        # 組合格
        await x("S.up.big=1;S.up.mag=1;synCheck()");a=await x("Object.keys(S.syn).length")
        await x("S.slot=1;synCheck()");print('沒有格子時組合',a,'有格子後',await x("Object.keys(S.syn)"))
        await x("S.up={big:1};S.syn={};S.slot=0;S.clearB=5;S.clearW=9;offer()");await pg.wait_for_timeout(300);await shot('pick')
        await x("$('pick').classList.remove('on');S=null;mode='start';achRender();show('achv')");await pg.wait_for_timeout(400);await shot('coll')
        await x("storyOpen()");await pg.wait_for_timeout(400);await shot('story')
        print('JS 錯誤',errs);await b.close()
asyncio.run(main())
