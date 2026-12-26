"""好友對戰比分數：挑卡時分數不歸零、斷線、舊版手機、上一場分數、名次、各種螢幕、觀戰。
用 fake_sheet.js 在本機跑真的 Code.gs（埠 8123），不會連到正式後端。用法：python3 tools/vs_test.py（先跑 harness.py）"""
import asyncio, json, pathlib, subprocess, sys, time, urllib.parse, urllib.request
from playwright.async_api import async_playwright
B = 'http://localhost:8123'; bad = 0
def G(p, **q): return urllib.request.urlopen(B + p + ('?' + urllib.parse.urlencode(q) if q else '')).read().decode()
def P(i, code, **k): return json.loads(urllib.request.urlopen(urllib.request.Request(B + '/exec', json.dumps({'a': 'room', 'code': code, 'id': i, 'name': i, **k}).encode())).read())
def chk(n, c, x=''):
    global bad; bad += not c; print('✓' if c else '✗ 失敗', n, '' if c else x, flush=True)
BASE = {'vortex_tutseen': '1', 'vortex_total': '900', 'vortex_rec': '{"wave":7}', 'vortex_seenver': '"x"', 'vortex_hint_rel': '1'}
async def main():
    async with async_playwright() as pw:
        b = await pw.chromium.launch(); E = []
        async def phone(n, h='', w=390, hh=844):
            c = await b.new_context(viewport={'width': w, 'height': hh}); g = await c.new_page(); g.on('pageerror', lambda e: E.append((e.stack or str(e))[:400])); await g.goto(B + '/'); await g.evaluate("o=>{localStorage.clear();for(const k in o)localStorage.setItem(k,o[k])}", BASE)
            await g.goto('about:blank'); await g.goto(B + '/' + h); await g.wait_for_timeout(300); g.x = lambda s, g=g: g.evaluate("s=>__x(s)", s); await g.x(f"NAME='{n}';SET.liteAsked=1"); return g
        async def until(g, s, t=15000): await g.wait_for_function("s=>__x(s)", arg=s, timeout=t)
        shot = lambda g, n: g.screenshot(path=f'/tmp/vortex-test/vs_{n}.png')
        FOE = "VS.players.find(p=>!p.me)"
        print('— 公平房（8.0）')
        F = await phone('甲',w=320,hh=568)
        R = await phone('乙')
        await F.x("show('vs');BST={king:{k:30}};BUDS.equipped='king';act='bolt';SKX.bolt=99999;$('vsFair').checked=true;$('vsNew').click()")
        await until(F, "VS?.fair&&VS.ready")
        code = await F.x("VS.code")
        P('older',code)
        await until(F, "!VS.ready&&$('vsGo').disabled")
        chk('舊版在場不能開始', await F.x("mode==='start'&&VS.code.startsWith('0')"))
        P('older',code,leave=1)
        await R.x(f"show('vs');vsJoin('{code}')")
        for g in [F,R]: await until(g,"VS?.ready&&VS.players.length===2")
        await shot(F, 'fair')
        await F.click('#vsGo')
        for g in [F,R]:
            await until(g,"mode==='play'")
            chk('雙方統一技能與充能', await g.x("S.en=1;cast(120,160);S.fair&&S.homing>2&&gm()===1&&L()===1&&S.en===0"))
        chk('夥伴只陪跑', await F.x("S.bud.id==='king'&&!S.bud.on"))
        for g in [F,R]:
            await g.x("vsLeave()")
            await g.context.close()
        print('— 看得到收藏（7.10.0）'); A = await phone('甲'); D = await phone('阿明')
        await D.x("BST={king:{k:30},rabbit:{k:15},dragon:{k:5}};store.set('vortex_wbadge',{20261221:{b:'king',win:1,join:1}});store.set('vortex_titles',['煙火大師']);store.set('vortex_advb',{night:20261224});vPut(0,'b:rabbit');vPut(1,'w:20261221:win');vPut(2,'t:煙火大師')")
        await A.x("show('vs');vsJoin('4319')"); await D.x("show('vs');vsJoin('4319')"); await until(A, 'VS.players.length===2&&VS.players.some(p=>p.d)'); q = await A.evaluate("()=>[...document.querySelectorAll('#vsList .vMini')].map(e=>[e.dataset.vm,e.querySelectorAll('img').length,e.offsetHeight>=44])")
        chk('房間看得到朋友擺的三樣', len(q) == 1 and q[0][0].startswith('阿明的收藏：小月兔、') and '煙火大師' in q[0][0] and '討伐隊' in q[0][0] and q[0][1:] == [3, True], q); await A.evaluate("()=>{window.__m=document.querySelector('#vsList .vMini')}"); await A.wait_for_timeout(2500); chk('名單不會一直重畫', await A.evaluate("()=>window.__m.isConnected")); await A.click('#vsList .vMini'); chk('點一下說是什麼', '阿明的收藏' in await A.inner_text('#toast')); await shot(A, 'decor')
        chk('自己的也看得到', await D.evaluate("()=>document.querySelector('#vsList .me .vMini').dataset.vm.startsWith('你的收藏')"))
        await A.x("$('vsGo').click()"); await until(D, "mode==='play'"); await until(A, "mode==='play'"); await A.x("S.score=9000;0"); await D.x("S.score=12000;0"); await until(A, "VS.players.some(p=>!p.me&&p.sc>=12000)"); await D.x('end()'); await A.x('end()'); await A.wait_for_timeout(2500); chk('比分名單也有', await A.locator('#vsres .vMini img').count() == 3); await A.x("$('over').scrollTop=0"); await shot(A, 'decor2')
        await A.x("vsLeave()"); await D.x("vsLeave()")
        f = await A.x("['b:king','b:constructor','a:__proto__','s:<img>','t:假的稱號','w:20261221:win:nobody','w:20261221:win:king','x:1','',null].map(x=>!!vFace(x))"); chk('只認得表裡有的編號', f == [True, False, False, False, False, False, True, False, False, False], f); chk('最多三樣、亂塞不會出錯', await A.x("vFaces('b:king|b:king|b:king|b:king').length===3&&vFaces(5).length===0&&vMini('<b>','x')===''"))
        await A.context.close(); await D.context.close()
        print('— 分數'); A = await phone('甲'); await A.x("vsJoin('4321')"); D = await phone('阿明'); await D.x("vsJoin('4321')"); await until(A, 'VS.players.length===2'); await A.x("$('vsGo').click()")
        await until(A, "mode==='play'"); await until(D, "mode==='play'"); await A.x("S.score=8200"); await D.x("S.score=12500"); await until(A, FOE + ".sc===12500"); await A.wait_for_timeout(1800); t = await A.inner_text('#vsbar'); chk('比分條：名字、千分位、落後多少', all(k in t for k in ('阿明', '12,', '8,2', '落後 4,')), t); await shot(A, 'duel')
        box = await A.evaluate("()=>{const a=document.querySelector('#vsbar').getBoundingClientRect(),h=document.querySelector('.hud').getBoundingClientRect(),c=document.querySelector('#cv').getBoundingClientRect();return[a.top-h.bottom,(a.bottom-c.top)*400/c.width]}"); top = await A.x("Math.min(...S.tg.map(t=>t.by))+TOP+36"); chk('不蓋住分數列和燈籠', box[0] >= -1 and box[1] < top - 12, (box, top))
        await D.x("S.drop=0;S.wave=1;offer()"); chk('朋友正在挑卡', await D.x("mode==='pick'")); lo = []
        for _ in range(8): await A.wait_for_timeout(400); lo.append(await A.x(FOE + '.sc'))
        chk('朋友挑卡時分數不會變 0', min(lo) == 12500, lo); await D.x("$('picks').querySelector('button').click()"); await until(D, "mode==='play'")
        r = P('舊版', '4321', st='play', sc=300, w=1); await until(A, 'VS.players.length===3'); P('舊版', '4321', st='lobby', sc=0, w=0); await A.wait_for_timeout(1500); chk('舊版手機誤報 0 也不會跳', await A.x("VS.players.find(p=>p.n==='舊版').sc") == 300); await A.wait_for_timeout(300); chk('三個人：排名次', await A.locator('#vsbar .rk').count() == 3 and '1' in await A.inner_text('#vsbar .rk >> nth=0') and '阿明' in await A.inner_text('#vsbar .rk >> nth=0')); await shot(A, 'rank')
        P('舊版', '4321', leave=1); await A.wait_for_timeout(1600); chk('離開的人分數留著、標示離線', await A.x("VS.players.find(p=>p.n==='舊版').off===1&&VS.players.find(p=>p.n==='舊版').sc===300"))
        print('— 結算'); await D.x('S.time=60'); await A.x('S.score=9000;end()'); await A.wait_for_timeout(1300); t = await A.inner_text('#vsres'); chk('朋友還在打：顯示第幾關、分數', '還在颳' in t and '12,500' in t and '離線' in t, t); await shot(A, 'wait')
        if await A.x("typeof vwOpen==='function'"): await watch(A, D, until, shot, chk)
        end = await D.x("S.ended?0:(S.score=15000,end(),1)"); await until(A, "$('ot').textContent.includes('輸了')", 12000); last = await D.x('S.score'); chk('都打完：分出勝負', f'{last:,}' in await A.inner_text('#vsres')); await until(D, "$('ot').textContent==='你贏了！'")
        await D.x("$('again').click()"); await A.wait_for_timeout(1600); chk('對方先回房間，我的結算分數不變', f'{last:,}' in await A.inner_text('#vsres'))
        print('— 再打一場'); await A.x("$('again').click();$('vsGo').click()"); await until(A, "mode==='play'"); await until(D, "mode==='play'"); await A.wait_for_timeout(1500); chk('不會帶到上一場的分數', await A.x(FOE + '.sc') < 5000 and await D.x(FOE + '.sc') < 5000)
        await D.context.set_offline(True); await A.wait_for_timeout(500); await D.context.set_offline(False); await D.x('S.score=700'); await until(A, FOE + '.sc>=700', 8000); chk('斷一下再連回來', True); await A.context.close(); await D.context.close()
        print('— 螢幕')
        for w, h in ((320, 568), (768, 1024)):
            Z = await phone('小', '', w, h); await Z.x(f"vsJoin('{5000+w}')"); P('超級無敵長的名字啦', str(5000 + w), st='lobby'); await until(Z, 'VS.players.length===2'); await Z.x("$('vsGo').click()"); await until(Z, "mode==='play'"); P('超級無敵長的名字啦', str(5000 + w), st='play', sc=1234567, w=20); await Z.x('S.score=987654'); await until(Z, FOE + '.sc>9'); await Z.wait_for_timeout(1500); chk(f'{w} 寬：長名字、百萬分不超出', await Z.evaluate("()=>{const e=document.querySelector('.duel');return e.scrollWidth<=e.clientWidth+1&&e.getBoundingClientRect().right<=innerWidth}")); await shot(Z, str(w)); await Z.context.close()
        chk('沒有 JS 錯誤', not E, E[:3]); await b.close()
async def watch(A, D, until, shot, chk):
    print('— 觀戰'); await until(A, "document.querySelector('#vwGo button')"); chk('只有還在打的人可以看', await A.locator('#vwGo button').count() == 1 and '阿明' in await A.inner_text('#vwGo')); await until(D, '!!S.wr', 5000); chk('有人打完才送畫面', True)
    chk('後端還沒更新：不出現觀戰按鈕', await A.x("(()=>{const w=VS.wv;VS.wv=0;vsResult();const n=document.querySelectorAll('#vwGo button').length;VS.wv=w;vsResult();return n===0&&vwPack()===undefined})()"))
    k = (await D.query_selector('#cv')); bx = await k.bounding_box(); z = bx['width'] / 400
    async def play(sec):
        import math
        t0 = time.time()
        while time.time() - t0 < sec or (seen['lit'] == 0 and time.time() - t0 < 40):
            q = await D.x('(()=>{const n=l=>S.L.filter(m=>Math.hypot(m.x-l.x,m.y-l.y)<120).length,l=S.L.slice().sort((a,b)=>n(b)-n(a))[0];return[Math.max(90,Math.min(310,l.x)),Math.min(l.y,H-110)]})()'); cx, cy = bx['x'] + q[0] * z, bx['y'] + q[1] * z; await D.mouse.move(cx + 60 * z, cy); await D.mouse.down(); a = 0
            for i in range(90):
                a += .33; await D.mouse.move(cx + 60 * z * math.cos(a), cy + 60 * z * math.sin(a)); await asyncio.sleep(.008)
                if i > 30 and math.cos(a) < -.95 and await D.x('V.heat>.4'): break
            await D.mouse.up(); await asyncio.sleep(.3)
    await D.x('S.time=60'); mine = await A.x('S.score'); await A.click('#vwGo button'); chk('打開觀戰', await A.x("mode==='watch'") and await A.is_visible('#vwBar')); seen = {'v': 0, 'F': 0, 'lit': 0, 'big': 0}
    async def look():
        for n in range(230):
            if n >= 60 and seen['lit']: break
            q = await A.x("VW?[V.s,S.F.length,S.tg.filter(t=>t.lit).length,(VW.raw||'').length,S.tg.length]:null")
            if q: seen['v'] = max(seen['v'], q[0]); seen['F'] = max(seen['F'], q[1]); seen['lit'] = max(seen['lit'], q[2]); seen['big'] = max(seen['big'], q[3])
            if q and q[0] > .5 and n > 15 and not seen.get('s'): seen['s'] = 1; await shot(A, 'watch')
            await asyncio.sleep(.2)
    await asyncio.gather(play(12), look()); chk('看得到龍捲風、甩出的天燈、點亮', seen['v'] > .3 and seen['F'] > 0 and seen['lit'] > 0, seen); chk('資料不大（不到 8KB）', 200 < seen['big'] < 8000, seen['big']); print('   一份', seen['big'], '字')
    await A.evaluate('''()=>{window.__m=[];const f=()=>{const a=__x("mode==='watch'&&VW&&VW.ph!=null?[performance.now(),VW.ph,VW.ks.length,S.L.length]:null");if(a){__m.push(a);requestAnimationFrame(f)}};f()}'''); await play(6)
    m = await A.evaluate('()=>__m'); sp = [(m[i + 30][1] - m[i][1]) / (m[i + 30][0] - m[i][0]) for i in range(0, len(m) - 30, 10)]; chk('播放速度穩定，不停也不衝', len(sp) > 5 and min(sp) > .8 and max(sp) < 1.2, [round(x, 2) for x in sp]); chk('有收到天燈的路線', m[-1][2] > 10 and max(x[3] for x in m) > 3, m[-1])
    d = await A.x('performance.now()-VW.at'); chk('畫面持續更新', d < 4000, d); same = await A.evaluate("()=>1"); await A.wait_for_timeout(500)
    p1 = await D.x("JSON.stringify(S.tg.map(t=>[t.k,t.c||'r']))"); await A.wait_for_timeout(4500); chk('燈籠種類和顏色一樣', await A.x("JSON.stringify(S.tg.map(t=>[t.k,t.c]))") == p1)
    await D.x('S.drop=0;offer()'); await until(A, "$('vwBar').innerText.includes('挑卡')", 9000); chk('朋友挑卡會寫出來', True); await D.x("$('picks').querySelector('button').click()"); await until(D, "mode==='play'")
    print('   特效和燈籠狀態（7.4.2）')
    await D.x("""(()=>{S.time=60;S.wave=7;S.drop=0;S.mods=['fade'];S.mx=['lock','ghost','twin','door'];S.mT=0;S.fm=null;S.sway={a:0,sp:0,ph:0};S.F=[];const m=(o,i)=>Object.assign({k:'n',c:i%2?'g':'r',bx:50+(i%6)*60,by:100+Math.floor(i/6)*56,hp:1,mhp:1,lit:0,glow:0},o);
      const t=[{lk:1},{key:1},{gh:1},{hp:3,mhp:3},{rope:1},{bub:1},{},{},{k:'ice'},{k:'elite',hp:3,mhp:3},{k:'bad'},{k:'boom'},{lit:1},{},{},{},{},{}].map(m);t[6].tw=t[7];t[7].tw=t[6];S.tg=t;S.cl=[{x:120,y:300,s:20}];S.ev=null;S.wind.power=60;S.wind.lv=2;S.streak=5;S.en=.8;BUDS.visible=true;S.bud={id:'king',lv:3,p:22,on:true,cd:11,n:0,ap:12,ac:12,act:0,fz:0};S.L.forEach((l,i)=>{l.charm=0;if(i===0){l.charm=2;l.ttl=4.9}if(i===1)l.rb=1});return 0})()""")
    await until(A, "S.tg.length===18&&S.tg[0].lk===1", 12000)
    st = await A.x("[S.tg[1].key,S.tg[2].gh,S.tg[3].hp,S.tg[4].rope,S.tg[5].bub,S.tg[6].tw===S.tg[7],S.tg[9].k,S.tg[10].k,S.tg[12].lit,S.mx.length,S.mods[0],S.streak>=0,S.bud.id,S.wind.lv>=2,S.cl.length]"); chk('鎖、鑰匙、隱形、層數、繩子、泡泡、情侶、機關、雷雲、風力、夥伴', st == [1, 1, 3, 1, 1, True, 'elite', 'bad', 1, 4, 'fade', True, 'king', True, 1], st)
    await A.evaluate("()=>{window.__fx={};const f=()=>{const a=__x(\"VW?[S.bolts.length,!!S.zap,!!S.beam,!!S.phx,!!S.hole,S.frost>0,texts.map(t=>t.s),parts.some(p=>p.ring),VW.cut.length,S.L.some(l=>l.charm===2),S.L.some(l=>l.rb)]:null\");if(a){['bolts','zap','beam','phx','hole','frost','t','ring','cut','charm','rb'].forEach((k,i)=>{if(k==='t')a[i].forEach(s=>(__fx.t=__fx.t||{})[s]=1);else if(a[i])__fx[k]=1});requestAnimationFrame(f)}};f()}")
    await A.x("(()=>{window.__sd={tone:0,noise:0,hum:0};const t0=tone,n0=noise,h0=humSet;tone=(...a)=>{__sd.tone++;t0(...a)};noise=(...a)=>{__sd.noise++;n0(...a)};humSet=s=>{if(mode==='watch')__sd.hum=Math.max(__sd.hum,s);h0(s)};return 0})()")
    await D.x("""(()=>{S.frost=6;S.bolts.push({x1:60,y1:200,x2:300,y2:160,l:.5});S.zap={x:200,l:.6};S.beam={seg:[[200,500,320,60]],w:24,l:.6};S.phx={x:-50,y:180,d:1,w:32,n:0,bd:0,back:0,hit:S.tg.slice()};S.hole={x:260,y:220,t:2.4,t0:2.4,k:9,r:86,bd:1};texts.push({x:200,y:300,s:'冰封！',l:1.2,c:'#bfe8ff',big:1},{x:150,y:150,s:'同色 +45',l:.8,c:'#ffe066'});parts.push({ring:1,x:200,y:480,vx:0,vy:0,l:.6,c:'#7dffb0',r0:60});return 0})()""")
    await D.wait_for_timeout(350); await shot(D, 'fx_me')
    ry = await D.x('S.tg[4].y'); await D.mouse.move(bx['x'] + 60 * z, bx['y'] + ry * z); await D.mouse.down()
    for i in range(12): await D.mouse.move(bx['x'] + (60 + i * 22) * z, bx['y'] + ry * z); await asyncio.sleep(.03)
    await D.mouse.up()
    await until(A, '!!S.hole&&!!S.phx', 9000); await A.wait_for_timeout(250); await shot(A, 'fx_watch'); await A.wait_for_timeout(2500); fx = await A.evaluate('()=>__fx')
    chk('閃電、落雷、雷射、鳳凰、黑洞、冰封、光圈、刀痕、發光天燈都看得到', all(fx.get(k) for k in ('bolts', 'zap', 'beam', 'phx', 'hole', 'frost', 'ring', 'cut', 'charm', 'rb')), fx); chk('提示字和分數看得到', '冰封！' in fx['t'] and '同色 +45' in fx['t'], list(fx['t']))
    chk('砍斷的繩子跟著消失', await A.x('S.tg.length!==18||!S.tg[4].rope'))
    await D.x("S.tg[13].lit=1;S.tg[13].litT=T;0"); await until(A, 'S.tg.length===18&&S.tg[13].lit===1', 9000); await D.x("S.tg[13].lit=0;S.tg[13].out=1;0"); await until(A, 'S.tg.length!==18||!S.tg[13].lit&&S.tg[13].out===1', 9000); chk('點亮又熄掉，看得到熄了', True)
    chk('觀戰不會動到燈籠或分數', await A.x('VW.S0.score') == mine)
    bad2 = await A.x("""(()=>{const o=JSON.parse(VW.raw),p=VS.players.find(p=>p.k===VW.k),n=VW.fx.length;o.m+=2;o.x=[[1,9e6,10,1,1,9,'../x'],[1,9e6+1,0,1,'<b>',1,1,0,'a'],[1,9e6+2,0,1,1,1,1,0,'x'.repeat(99)]];o.st=['a'];o.c=[['z']];p.v=JSON.stringify(o);vwIn();const l=VW.ps[VW.ps.length-1],r=[l.st,l.c.length,VW.fx.length-n];VW.fx=VW.fx.filter(x=>x[0]<o.m-1);VW.fs=0;VW.ps.pop();return r})()"""); chk('特效資料格式不對：不收', bad2[0] is None and bad2[1] == 0 and bad2[2] <= 1, bad2)
    await D.x("S.mods=[];S.mx=[];S.cl=[];S.bud=null;0")
    await D.x("S.wave=4;newWave();S.drop=0"); await D.wait_for_timeout(300); isb = await D.x("S.tg.some(t=>t.k==='boss')"); await until(A, "S.tg.some(t=>t.k==='boss')", 9000) if isb else None; await A.wait_for_timeout(1200); chk('打王也看得到', isb and await A.x("mode==='watch'"), isb); await shot(A, 'watchboss')
    chk('路線的位置壓縮再還原，誤差 1 以內', await A.x("[[0,0],[399,-60],[200,1200],[13,481]].every(([x,y])=>{const p=vDec(vEnc(x,y),0);return Math.abs(p[0]-x)<=1&&Math.abs(p[1]-y)<=1})"))
    old = await A.x("(()=>{const o=JSON.parse(VW.raw),p=VS.players.find(p=>p.k===VW.k);delete o.ks;delete o.K;delete o.P;o.m+=1;p.v=JSON.stringify(o);const n=VW.at;vwIn();return VW.ps[VW.ps.length-1].K.length===0&&VW.at>n})()"); chk('朋友是舊版（沒有路線）也能看', old)
    odd = await A.x("(()=>{const o=JSON.parse(VW.raw),p=VS.players.find(p=>p.k===VW.k);o.m+=1;o.K=[[1,0,0,'<b>']];o.ks=[[1,2]];o.P=[];p.v=JSON.stringify(o);const n=VW.K.size;vwIn();return VW.K.size===n})()"); chk('路線格式不對：不收', odd)
    for v in ('x', '{}', '{"m":1e99}', json.dumps({'m': 9e11, 't': 1, 'w': 1, 's': 1, 'h': 1, 'g': 1, 'T': [['<b>', 1, 1, 1, 1, 1]], 'L': [], 'q': [], 'e': [], 'F': []})): await A.evaluate("v=>__x('('+(v=>{const p=VS.players.find(p=>p.k===VW.k),n=VW.ps.length;p.v=v;vwIn();window.__bad=VW.ps.length>n}).toString()+')('+JSON.stringify(v)+')')", v); chk('壞資料不收：' + v[:12], not await A.evaluate('()=>window.__bad'))
    await play(4); await A.wait_for_timeout(3500); sd = await A.evaluate('()=>__sd'); chk('觀戰有聲音：龍捲風、甩出去、點亮、技能', sd['tone'] >= 3 and sd['noise'] >= 3 and sd['hum'] > .3, sd); print('   聲音', sd)
    await A.click('#vwX'); chk('回結算：我的分數沒變', await A.x("mode==='over'") and await A.x('S.score') == mine and await A.is_visible('#over')); chk('離開觀戰，龍捲風的聲音會停', await A.x('!hum||V.s===0')); await A.click('#vwGo button'); await A.wait_for_timeout(2500); chk('可以再看', await A.x("mode==='watch'&&VW.ps.length>0")); await D.x('S.score=Math.max(S.score,14000)'); await D.x("S.time=.01"); await until(A, "mode==='over'", 12000); chk('朋友打完自動回結算', await A.is_visible('#over')); await D.wait_for_timeout(300)
if __name__ == '__main__':
    S = subprocess.Popen(['node', str(pathlib.Path(__file__).with_name('fake_sheet.js'))])
    try: time.sleep(1); asyncio.run(main())
    finally: S.terminate()
    print('失敗', bad); sys.exit(bool(bad))
