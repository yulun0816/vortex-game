"""執行 python tools/harness.py 後，用離線測試頁檢查 5.0 挑戰、反轉與流派。"""
import os
from playwright.sync_api import sync_playwright

with sync_playwright() as api:
    browser = api.chromium.launch(executable_path=os.getenv("CHROME_BIN"))
    page = browser.new_page(viewport={"width": 390, "height": 760})
    errors = []
    page.on("pageerror", lambda exc: errors.append(str(exc)))
    page.add_init_script("window.requestAnimationFrame=()=>0")
    page.goto("file:///tmp/vortex-test/github.html#race-20261223-4000")

    def game(code):
        return page.evaluate("s=>__x(s)", code)

    assert "4,000" in page.inner_text("#raceGoal")
    assert page.locator("#racePick button").count() == 3
    page.locator("#racePick button").first.click()
    for i in range(6):
        game(f"S.time=200;slow=2;loop(S.fast.start+{i*10000+100});pause()")
        assert game("mode") == "play" and game("S.fast.phase") == i
        assert abs(game("S.time") - (59.9-i*10)) < .01
        if i == 3:
            assert game("S.tg[0].k") == "boss"
        if i == 5:
            assert game("S.wind.lv") == 4

    game("S.score=4200;loop(S.fast.start+60000)")
    assert game("mode==='over'&&raceRows()[0].s===4200")
    assert game("store.get('vortex_best',0)") == 0
    assert game("raceUrl()").endswith("#race-20261223-4200")
    page.click("#again")
    assert page.is_visible("#race")
    page.click("#race [data-close]")
    assert not page.is_visible("#race")

    game("begin('free');S.wins=2;offer();$('picks').firstElementChild.click()")
    assert game("S.paths.length===1 && !!$('picks').firstElementChild.dataset.id")
    for direction in (1, -1):
        game(f"begin('free');V.s=.8;V.dir={direction}")
        assert game("""(() => {
          for(let i=0;i<=65;i++){
            const a=(i<=42?i:84-i)*.16*V.dir;
            const x=200+65*Math.cos(a),y=440+65*Math.sin(a);
            pts.push({x,y});reverseArc(x,y);
            if(i<=42&&S.fused)return false;
          }
          return S.fused;
        })()""")
    assert not errors, errors
    browser.close()
    print("5.0 極速、分享、計分隔離、流派與正反轉測試通過")
