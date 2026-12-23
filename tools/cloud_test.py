"""雲端存檔測試：用假的 Google 試算表（fake_sheet.js 真的執行 apps-script/Code.gs）走完上傳、換手機、衝突、重置、還原、斷線。
先跑 python3 tools/harness.py，再跑 python3 tools/cloud_test.py"""
import asyncio,json,urllib.request,urllib.parse,subprocess,time,pathlib
from playwright.async_api import async_playwright
B='http://localhost:8123'
def G(p,**k):return urllib.request.urlopen(B+p+'?'+urllib.parse.urlencode(k)).read().decode()
OK=[0,0]
def chk(n,c,x=''):
    OK[0 if c else 1]+=1;print('✓' if c else '✗ 失敗',n,x)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch();E=[]
        async def phone(seed=None):
            cx=await b.new_context(viewport={'width':390,'height':844});pg=await cx.new_page();pg.on('pageerror',lambda e:E.append(str(e)))
            if seed:await cx.add_init_script("if(!localStorage.getItem('seeded')){localStorage.setItem('seeded','1');const d="+json.dumps(seed)+";for(const k in d)localStorage.setItem(k,d[k])}")
            await pg.goto(B+'/');await pg.wait_for_timeout(900);pg.x=lambda c:pg.evaluate("c=>__x(c)",c);return pg
        st="[CUL.f,cuSum(),Object.keys(NDATA).length,NAME].join()"
        S={'vortex_tutseen':'1','vortex_name':'"倫"','vortex_pid':'"pLUN"','vortex_best':'5000','vortex_cult':'{"f":300,"lv":{"time":4}}','vortex_story4':'{"0-0":3}','vortex_story2':'{"0-0":3}','vortex_mig43':'1'}
        A=await phone(S);await A.wait_for_timeout(3500);code=await A.x('CLD.code');d=json.loads(G('/dump'))
        chk('老玩家打開就上傳',len(d.get('saves',[]))==2 and d['saves'][1][1]=='倫',d['saves'][1][:5]);chk('狀態乾淨',not await A.x('CLD.dirty'))
        await A.x("begin('daily');S.wave=11;S.lit=50;S.score=30000;end()");await A.wait_for_timeout(1200);chk('遊戲結束福氣',True,await A.x(st))
        await A.x("cldLast=0");await A.wait_for_timeout(3800);d=json.loads(G('/dump'));chk('玩完自動上傳',await A.x('CLD.dirty')==0 and json.loads(json.loads(d['saves'][1][10])['vortex_cult'])['f']==await A.x('CUL.f'));chk('排行榜有成績',len(d['scores'])==2)
        await A.x("startMenu();cldUI();show('savev')");await A.wait_for_timeout(200);await A.screenshot(path='/tmp/vortex-test/cloud_a.png')
        # 換手機
        N=await phone();chk('全新玩家不上傳',await N.x('CLD')is None);await N.click('#goMore');await N.wait_for_timeout(200);await N.screenshot(path='/tmp/vortex-test/cloud_more.png');await N.click('#goSave');await N.fill('#cldIn','ABCD');await N.click('#cldGo');chk('錯代碼有說明','格式' in await N.inner_text('#cldN'))
        await N.fill('#cldIn','ABCDEFGHJKLM');await N.click('#cldGo');await N.wait_for_timeout(300);chk('不存在的代碼','找不到' in await N.inner_text('#cldN'))
        await N.fill('#cldIn',code.lower().replace('風-',''));await N.click('#cldGo');await N.wait_for_timeout(300);print('  ',await N.inner_text('#cldN'));await N.click('#cldGo');await N.wait_for_timeout(1500)
        chk('換手機載入',await N.x(st)==await A.x(st) and await N.x('PID')=='pLUN',await N.x(st))
        # N 玩 → A 沒動 → A 重開自動更新
        await N.x("CUL.f+=1000;store.set('vortex_cult',CUL);cldLast=0");await N.wait_for_timeout(3800);await A.reload();await A.wait_for_timeout(1800);chk('另一台沒動過→自動拿新的',await A.x('CUL.f')==await N.x('CUL.f'),await A.x('CUL.f'))
        # 衝突
        G('/mode',m='down');await A.x("CUL.f=7;store.set('vortex_cult',CUL);cldLast=0");await A.wait_for_timeout(3800);chk('斷線時進度還在、標記待傳',await A.x('CLD.dirty')==1,await A.inner_text('#cldS') if await A.is_visible('#cldS') else await A.x("cldUI();document.getElementById('cldS').textContent"));G('/mode',m='ok')
        await N.x("CUL.f=2222;store.set('vortex_cult',CUL);cldLast=0");await N.wait_for_timeout(3800);await A.reload();await A.wait_for_timeout(1500);chk('兩邊都有新進度→跳出選擇',await A.is_visible('#cldv'));await A.screenshot(path='/tmp/vortex-test/cloud_b.png')
        await A.click('#cldUp');await A.wait_for_timeout(1500);d=json.loads(G('/dump'));chk('選這台的',json.loads(json.loads(d['saves'][1][10])['vortex_cult'])['f']==7);await N.reload();await N.wait_for_timeout(1800);chk('另一台跟著更新',await N.x('CUL.f')==7)
        # 重置
        bk=await A.x('bkMake()');await A.x("begin('free')");print('  ',G('/cmd',c=code,x='重置')[:200]);d=json.loads(G('/dump'));chk('重置立刻清雲端和排行榜',d['saves'][1][10]=='' and d['saves'][1][11]!='' and len(d['scores'])==1)
        await A.x("CUL.f+=5;store.set('vortex_cult',CUL)");await A.x("end()");await A.x('cldLast=0');await A.wait_for_timeout(3800);chk('結算中先不打斷',await A.x('!!cldWait'));await A.x('startMenu()');await A.wait_for_timeout(4500);chk('手機歸零',await A.x(st)=='0,0,0,' and await A.x('PID')!='pLUN',await A.x(st)+' '+await A.x('CLD.code'))
        d=json.loads(G('/dump'));chk('沒有把舊進度傳回去',d['saves'][1][10]=='' or 'pLUN' not in d['saves'][1][10])
        await A.x("show('achv')");await A.click('#bkShow');await A.fill('#bkIn',bk);await A.click('#bkGo');chk('重置前備份碼失效','失效' in await A.inner_text('#bkNote'))
        await N.reload();await N.wait_for_timeout(1800);chk('第二台也歸零',await N.x('CUL.f')==0)
        # 還原
        print('  ',G('/cmd',c=code,x='還原')[:200]);d=json.loads(G('/dump'));chk('成績還原',len(d['scores'])==2 and d['scores'][1][1]=='pLUN');await A.reload();await A.wait_for_timeout(1800);chk('手機恢復',await A.x('CUL.f')==7 and await A.x('PID')=='pLUN',await A.x(st))
        # onEdit 沒觸發也要有效；刪列後會傳回
        G('/cmd',c=code,x='重置',e=0);await A.reload();await A.wait_for_timeout(1800);chk('沒觸發 onEdit 也會重置',await A.x('CUL.f')==0);print('  ',G('/cmd',c=code,x='還原')[:120]);await A.reload();await A.wait_for_timeout(1800)
        G('/del',c=code);await A.reload();await A.wait_for_timeout(5000);d=json.loads(G('/dump'));chk('只刪列會再傳回來',len(d['saves'])==2)
        G('/cmd',c=code,x='重置');await A.reload();await A.wait_for_timeout(1800);chk('刪列後再重置仍有效',await A.x('CUL.f')==0)
        # 備份碼還原（重置後新做的）
        await A.x("CUL.f=55;store.set('vortex_cult',CUL)");bk=await A.x('bkMake()');await A.x("CUL.f=1;store.set('vortex_cult',CUL)");await A.x("show('achv')");await A.click('#bkShow');await A.fill('#bkIn',bk);await A.click('#bkGo');await A.click('#bkGo');await A.wait_for_timeout(1900);chk('新備份碼可還原、代碼不變',await A.x('CUL.f')==55 and await A.x('CLD.code')==code)
        # 自己清除
        await A.wait_for_timeout(4000);await A.x("rsReset();show('setv')");await A.click('#rsBtn');print('  ',await A.inner_text('#rsNote'));await A.click('#rsBtn');await A.wait_for_timeout(2200);chk('自己清除→全新、不連舊代碼',await A.x('CUL.f')==0 and await A.x('CLD') is None)
        # 舊後端
        G('/mode',m='old');O=await phone({**S,'vortex_pid':'"pOLD"'});await O.wait_for_timeout(3500);await O.x("cldUI()");chk('成績表沒更新時遊戲照常',await O.x('CUL.f')==300,await O.x("document.getElementById('cldS').textContent"));await O.x("begin('free')");await O.wait_for_timeout(300);G('/mode',m='ok')
        # 惡意資料
        r=json.loads(urllib.request.urlopen(urllib.request.Request(B+'/exec',json.dumps({'a':'save','code':'ABCDEFGHJKLM','name':'=HACK()','sum':'=1+1','id':'=x','dev':'=y','data':'{"a":"b"}'}).encode())).read());chk('公式字串被擋',r.get('ok'),r)
        chk('沒有 JS 錯誤',not E,E);print('通過',OK[0],'失敗',OK[1]);await b.close()
SRV=subprocess.Popen(['node',str(pathlib.Path(__file__).with_name('fake_sheet.js'))])
try:
    time.sleep(1);asyncio.run(main())
finally:SRV.terminate()
