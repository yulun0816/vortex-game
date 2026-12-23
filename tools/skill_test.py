"""每個主動技能各施放一次（Lv1 和 Lv26），檢查會不會出錯、有沒有效果；測傳說解鎖條件、舊玩家保留、收藏。
截圖存到 /tmp/vortex-test/sk_*.png。用法：python3 tools/skill_test.py（先跑 harness.py）"""
import asyncio,json
from playwright.async_api import async_playwright
bad=0
def chk(n,c,x=''):
    global bad;bad+=not c;print('✓' if c else '✗ 失敗',n,x)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch();E=[]
        async def new(seed):
            cx=await b.new_context(viewport={'width':390,'height':760});g=await cx.new_page();g.on('pageerror',lambda e:E.append(str(e)))
            await cx.add_init_script("if(!localStorage.getItem('seeded')){localStorage.setItem('seeded','1');const d="+json.dumps(seed)+";for(const k in d)localStorage.setItem(k,d[k])}")
            await g.goto('file:///tmp/vortex-test/github.html');await g.wait_for_timeout(500);g.x=lambda c:g.evaluate("c=>__x(c)",c);return g
        old={'vortex_tutseen':'1','vortex_total':'900','vortex_rec':'{"wave":7}','vortex_mig43b':'1','vortex_mig35':'1','vortex_mig43':'1'}
        kb=lambda **k:json.dumps({a:{'k':n} for a,n in k.items()})
        g=await new(old)
        for xp in (0,999999):
            for k in json.loads(await g.x("JSON.stringify(Object.keys(ACT))")):
                r=json.loads(await g.x(f"""(()=>{{act='{k}';SKX[act]={xp};begin('free');S.wave=6;S.kin=null;S.mx=[];S.fm=null;S.mods=[];S.drop=0;S.cl=[];S.time=40;S.tg=[];for(let y=0;y<4;y++)for(let x=0;x<6;x++)S.tg.push({{k:'n',c:x%2?'g':'r',bx:50+x*60,by:60+y*55,hp:3,mhp:3,lit:0,glow:0,rope:y===1&&x<3?1:0,bub:y===1&&x>3?1:0}});S.sway={{a:0,sp:0,ph:0}};placeTargets();for(let i=0;i<9;i++)spawnL(true);
                  S.en=1;S.h0=S.tg.reduce((a,t)=>a+(t.lit?0:t.hp),0);cast(200,S.tg[8].y);if(act==='laser'){{V.x=200;V.y=BAND;V.R=80;S.L.forEach((l,i)=>{{l.x=170+i*8;l.y=BAND}});V.s=.6;vx0={{x:.5,y:-.86}};fling()}}return JSON.stringify([S.h0,S.time,S.shield])}})()"""))
                await g.wait_for_timeout(260 if k!='phoenix' else 380)
                if xp and k in('laser','phoenix','hole','meteor','swarm','scis'):await g.screenshot(path=f'/tmp/vortex-test/sk_{k}.png')
                await g.wait_for_timeout(1500)
                h=await g.x("S.tg.reduce((a,t)=>a+(t.lit?0:t.hp),0)")
                if k in('laser','phoenix','hole','meteor','swarm','scis','bolt','chain'):chk(f'{k} Lv{"1" if not xp else "26"} 打得到',h<r[0],f'{r[0]}→{h}')
                if k=='ward':chk('風盾給護符',r[2]>=2,r)
        # 解鎖
        L=await new({**old,'vortex_mig48':'1','vortex_bst':kb(lion=9,thunder=12,ingot=1)});chk('只達成一個條件不解鎖',not await L.x("open('laser')||open('midas')||open('storm')"))
        await L.x("rec.wave=30;store.set('vortex_rec',rec)");chk('兩個條件都達成才解鎖雷射',await L.x("open('laser')"),await L.x("LOCK.laser.t+'／'+LOCK.laser.prog()"))
        K=await new({**old,'vortex_bst':kb(lion=3,ingot=1)});chk('舊玩家的傳說技能保留',await K.x("open('laser')&&open('midas')&&open('storm')&&!open('hole')&&!open('mirror')"));await K.reload();await K.wait_for_timeout(400);chk('重開後還在',await K.x("open('laser')"))
        await K.x("begin('free');end()");await K.wait_for_timeout(300);await K.x("startMenu();grTab('sk')");await K.screenshot(path='/tmp/vortex-test/sk_list.png')
        await K.x("total=10000;cutT=300;rec.wave=26;achRender();show('achv')");await K.wait_for_timeout(300);chk('收藏自動解鎖並存檔',await K.x("got.lit10k&&got.cut300&&got.wave25&&!got.m100&&store.get('vortex_ach',{}).lit10k")==1,await K.inner_text('#achN'))
        await K.evaluate("()=>document.querySelectorAll('#achv,#achv *').forEach(e=>e.scrollTop=99999)");await K.wait_for_timeout(200);await K.screenshot(path='/tmp/vortex-test/sk_ach.png')
        await K.evaluate("""()=>__x(`(()=>{const c=document.createElement('canvas');c.id='sheet';c.width=780;c.height=500;c.style='position:fixed;left:0;top:0;z-index:999;width:390px;background:#1c1238';document.body.append(c);const o=g;g=c.getContext('2d');g.scale(2,2);Object.keys(SKD).forEach((k,i)=>{g.save();g.translate(40+i%5*78,42+Math.floor(i/5)*82);g.scale(2,2);drawLantern(0,0,0,i%2?'g':'r','',k);g.restore()});g=o})()`)""");await K.screenshot(path='/tmp/vortex-test/sk_skins.png')
        chk('沒有 JS 錯誤',not E,E);print('失敗',bad);await b.close()
asyncio.run(main())
