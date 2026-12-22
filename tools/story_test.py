"""跑完故事模式 100 關，列出不能過關的關卡。約 4 分鐘。
這個測試是直接把燈籠設成點亮，只檢查流程會不會壞，不代表難度合理。
用法：python3 tools/story_test.py [github]（先跑 harness.py）"""
import asyncio,sys
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch();pg=await b.new_page(viewport={'width':390,'height':760})
        errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.goto('file:///tmp/vortex-test/%s.html'%('github' if 'github' in sys.argv else 'claude'));await pg.wait_for_timeout(500)
        print('chapters',await pg.evaluate("__x('STORY.length+\":\"+STORY.map(c=>c.st.length).join()')"))
        bad=[]
        for c in range(10):
            for i in range(10):
                await pg.evaluate(f"__x(\"DSEEN['{c}-{i}']=1;storyGo({c},{i})\")");await pg.wait_for_timeout(900)
                n=await pg.evaluate("__x(\"S.tg.length\")")
                await pg.evaluate("__x(\"if(S.goal&&S.goal.t!=='keep')goalWin()\")")
                await pg.evaluate("__x(\"for(const t of S.tg){if(t.k==='boss'){t.hp=1;hit(t,{grp:{hits:0},m:1,c:'g',cold:true})}else{t.lk=0;t.tw=null;t.lit=1}}\")")
                await pg.wait_for_timeout(700)
                for _ in range(14):
                    ok=await pg.evaluate("document.getElementById('stv').classList.contains('on')||document.getElementById('dlgw').classList.contains('on')")
                    if ok:break
                    await pg.evaluate("__x(\"for(const t of S.tg){if(t.k==='boss'&&!t.lit){t.hp=1;t.sh=false;hit(t,{grp:{hits:0},m:1,c:'g',cold:true})}else{t.lk=0;t.tw=null;t.lit=1}}\")");await pg.wait_for_timeout(500)
                if await pg.evaluate("document.getElementById('dlgw').classList.contains('on')"):
                    await pg.click('#dlgSkip');await pg.wait_for_timeout(200)
                t=await pg.evaluate("document.getElementById('stT').textContent")
                if '過關' not in t and '通關' not in t: bad.append((c,i,t,n))
            print('ch',c+1,'done')
        print('bad',bad);print('ach',await pg.evaluate("localStorage.getItem('vortex_ach')"))
        print(errs[:5]);await b.close()
asyncio.run(main())
