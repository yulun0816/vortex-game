"""跑完故事模式 100 關，列出不能過關的關卡。4 個分頁同時跑，約 1～2 分鐘。
這個測試是直接把燈籠設成點亮，只檢查流程會不會壞，不代表難度合理。
用法：python3 tools/story_test.py（先跑 harness.py）"""
import asyncio,sys
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch();errs=[];bad=[]
        async def lane(chs):
          pg=await b.new_page(viewport={'width':390,'height':760});pg.on('pageerror',lambda e:errs.append(str(e)))
          await pg.goto('file:///tmp/vortex-test/%s.html'%'github');await pg.wait_for_timeout(500)
          await pg.evaluate("__x('{const r=render;let n=0;render=()=>{if(++n%8===0)r()}}')")  # 4 頁同時跑，每 8 格畫一次就好
          print('chapters',await pg.evaluate("__x('STORY.length+\":\"+STORY.map(c=>c.st.length).join()')"))
          for c in chs:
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
          return await pg.evaluate("localStorage.getItem('vortex_ach')")
        got=await asyncio.gather(*[lane(c) for c in ([0,4,8],[1,5,9],[2,6],[3,7])]);bad.sort()
        print('bad',bad);print('ach',got[0])
        print('JS 錯誤',errs[:5]);await b.close()
asyncio.run(main())
