"""自動玩一局無限模式，看分數、關數和 JS 錯誤。
用法：python3 tools/bot.py [god] [github]（先跑 harness.py；god = 全卡全技能，最長約 4 分鐘）"""
import asyncio,math,random,time,sys
from playwright.async_api import async_playwright
GOD='god' in sys.argv
VER='github' if 'github' in sys.argv else 'claude'
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch();pg=await b.new_page(viewport={'width':420,'height':780})
        errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.goto(f'file:///tmp/vortex-test/{VER}.html')
        if GOD:
            await pg.evaluate("localStorage.setItem('vortex_syn',JSON.stringify(Object.fromEntries(['chain','super','arrow','chrono','rain','cycle','swirl','warhead','gale','aurora','coolblast','twin'].map(k=>[k,1]))));localStorage.setItem('vortex_rec',JSON.stringify({score:99999,fling:20,streak:20,syn:9,wave:20}));localStorage.setItem('vortex_act','\"bolt\"');localStorage.setItem('vortex_skx',JSON.stringify({bolt:2000}));localStorage.setItem('vortex_total','2000')")
            await pg.reload()
        await pg.wait_for_timeout(300);await pg.evaluate("__x(\"begin('free')\")");await pg.wait_for_timeout(700)
        if GOD: await pg.evaluate("__give(['big','mag','supply','pierce','wind','firework','shield','time','cool','blast','split','dual'])")
        bb=await pg.locator('#cv').bounding_box();sc=bb['width']/400
        P=lambda x,y:(bb['x']+x*sc,bb['y']+y*sc)
        t0=time.time()
        while time.time()-t0<240:
            st=await pg.evaluate("(()=>{const o=document.querySelector('.ov.on');return o?o.id:'play'})()")
            if st=='over': break
            if st=='pick':
                await pg.click('#picks button >> nth=0');await pg.wait_for_timeout(200);continue
            if st!='play': await pg.wait_for_timeout(200);continue
            en=await pg.evaluate('__S().en')
            if en>=1:
                for i in range(2): await pg.mouse.click(*P(200,460));await pg.wait_for_timeout(100)
            cx=random.choice([120,200,280]);cy=480;R=70
            await pg.mouse.move(*P(cx+R,cy));await pg.mouse.down();k=0
            while True:
                a=k*0.4
                if k>28 and math.cos(a)<-0.9: break
                await pg.mouse.move(*P(cx+R*math.cos(a),cy+R*math.sin(a)));await pg.wait_for_timeout(16);k+=1
            await pg.mouse.up();await pg.wait_for_timeout(500)
        print('GOD' if GOD else 'normal',await pg.evaluate('JSON.stringify({score:__S().score,wave:__S().wave,time:Math.round(__S().time)})'),'elapsed',int(time.time()-t0),errs)
        await b.close()
asyncio.run(main())
