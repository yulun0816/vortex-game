"""迷你王夥伴：收服與升階、舊檔回溯、壞資料、禁用模式、三隻的效果與限制、冷卻凍結、結算提示、雲端內容。
截圖存到 /tmp/vortex-test/bd_*.png。用法：python3 tools/buddy_test.py（先跑 harness.py）"""
import functools, http.server, json, sys, threading
from playwright.sync_api import sync_playwright
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
WEB = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory='/tmp/vortex-test')); threading.Thread(target=WEB.serve_forever, daemon=True).start()
bad = 0
def chk(n, c, x=''):
    global bad; bad += not c; print('✓' if c else '✗ 失敗', n, x)
OLD = {'vortex_tutseen': '1', 'vortex_total': '900', 'vortex_rec': '{"wave":7}', 'vortex_seenver': '"5.2.0"', 'vortex_hint_rev': '1', 'vortex_set': '{"liteAsked":1}'}
bst = lambda **k: {'vortex_bst': json.dumps({a: v if isinstance(v, dict) else {'k': v, 's': 1, 'f': 9} for a, v in k.items()})}
def eq(i): return {'vortex_buddy': json.dumps({'v': 1, 'equipped': i, 'seen': {}, 'visible': True})}
HELP = r"""window.real=render;
window.kill=bt=>{S.drop=0;S.tg=[{k:'boss',bt,bx:200,by:140,x:200,y:140,r:44,hp:1,mhp:20,lit:0,glow:0,ps:1,ts:1}];S.waveT=9;const f={x:200,y:140,vx:0,vy:-1,m:1,c:'r',grp:{hits:0,alive:1},pf:0};hit(S.tg[0],f)};
window.lamp=(o={})=>Object.assign({k:'n',c:'r',bx:60,by:90,x:60,y:116,hp:1,mhp:1,lit:0,glow:0},o);
window.fl=(o={})=>Object.assign({x:0,y:0,vx:0,vy:-500,m:1,c:'g',grp:{hits:0,alive:1,man:true},life:1,rot:0,tr:[]},o);
window.quiet=()=>{S.drop=0;S.cl=[];S.F=[];S.kin=[];S.mx=[];S.mods=[];S.fm=null;S.ev=null;S.sway={a:0,sp:0,ph:0}};"""
with sync_playwright() as p:
    b = p.chromium.launch(); E = []
    def new(seed):
        cx = b.new_context(viewport={'width': 390, 'height': 760}); g = cx.new_page(); g.on('pageerror', lambda e: E.append(str(e)))
        cx.add_init_script("window.requestAnimationFrame=()=>0;if(!localStorage.getItem('seeded')){localStorage.setItem('seeded','1');const d=" + json.dumps({**OLD, **seed}) + ";for(const k in d)localStorage.setItem(k,d[k])}")
        g.goto(f'http://127.0.0.1:{WEB.server_port}/github.html'); g.wait_for_timeout(250); g.x = lambda c: g.evaluate('c=>__x(c)', c); g.x(HELP); return g
    print('— 階級')
    g = new({}); r = [g.x(f"BST.king={{k:{k}}};budLv('king')") for k in (0, 4, 5, 14, 15, 29, 30, 99)]; chk('0/4/5/14/15/29/30/99 次', r == [0, 0, 1, 1, 2, 2, 3, 3], r)
    chk('壞掉的次數當作 0', [g.x(f"BST.king={v};budLv('king')") for v in ("{k:'abc'}", "{k:-5}", "{}", "{k:null}")] == [0] * 4); chk('沒打倒過王就沒有夥伴分頁', not g.x("BST={};budOpen()"))
    o = new(bst(king=16, rabbit=4, dragon=5)); chk('舊存檔直接回溯', [o.x(f"budLv('{i}')") for i in BUD] == [2, 0, 1] if (BUD := ['king', 'rabbit', 'dragon']) else 0); chk('首頁提醒有新夥伴', '有新夥伴' in o.inner_text('#goGrow') and '跟你回家' in o.inner_text('#windSay'))
    o.click('#goGrow'); chk('直接開到夥伴頁', o.is_visible('#budv')); o.wait_for_timeout(200); o.screenshot(path='/tmp/vortex-test/bd_page.png'); t = o.inner_text('#budlist'); chk('還沒收服的看得到剩幾次', '再打倒 1 次就能帶回家' in t and '再打倒 14 次就會覺醒' in t)
    chk('沒收服的不能帶', o.locator('#budlist [data-b=rabbit]').count() == 0); o.click('#budlist [data-b=king]'); chk('帶上', o.x('budEq()') == 'king'); o.click('#budlist [data-b=dragon]'); chk('一次只帶一隻', o.x('budEq()') == 'dragon' and o.locator('#budlist .cur[data-b=king]').count() == 0)
    o.click('#bdX'); chk('看過就不再提醒', '有新夥伴' not in o.inner_text('#goGrow')); o.reload(); o.wait_for_timeout(250); o.x(HELP); chk('重開還帶著、不重複提醒', o.x("budEq()==='dragon'&&!budNew().length"))
    o.x("cuOpen('bd')"); o.click('#budlist [data-b=dragon]'); chk('換下立刻生效', o.x('budEq()') == ''); 
    print('— 存檔')
    for nm, v in (('未知的夥伴', '{"v":1,"equipped":"godzilla","seen":{}}'), ('還沒收服', '{"v":1,"equipped":"rabbit"}'), ('型別錯', '{"v":1,"equipped":5,"seen":"x","visible":"y"}'), ('陣列', '[1,2]'), ('空的', 'null'), ('不是 JSON', '{oops')):
        q = new({**bst(king=9), 'vortex_buddy': v}); q.x("begin('free')"); chk('壞資料回到沒帶：' + nm, q.x("budEq()===''&&S.bud===null")); q.context.close()
    q = new({**bst(king=9), 'vortex_buddy': '{"v":2,"equipped":"king","future":7}'}); q.x("BUDS.equipped='';budSave()"); chk('較新的格式不覆寫', q.x("store.get('vortex_buddy').future") == 7)
    chk('會跟著雲端存檔走', o.x("'vortex_buddy' in JSON.parse(cldData())")); chk('不存冷卻和次數', sorted(o.x("Object.keys(store.get('vortex_buddy'))")) == ['equipped', 'seen', 'v', 'visible'])
    print('— 收服')
    k = new(bst(king=4)); k.x("begin('free');kill('king')"); chk('第 5 次收服', k.x("budK('king')===5&&S.budK.king===1")); k.x("S.wave=5;S.score=99;end()"); k.wait_for_timeout(200); chk('結算說願意跟你回家', '願意跟你回家' in k.inner_text('#ovF')); k.screenshot(path='/tmp/vortex-test/bd_over.png'); k.click('#ovF [data-bd]'); chk('結算直接進夥伴頁', k.is_visible('#budv')); k.click('#bdX'); chk('返回回到結算', k.is_visible('#over'))
    k.x("begin('free');kill('king');S.wave=5;end()"); chk('之後只顯示進度', '6/15' in k.inner_text('#ovF') and '願意' not in k.inner_text('#ovF'), k.inner_text('#ovF').replace('\n', ' '))
    k.x("begin('free');S.wave=2;end()"); chk('沒打王就不提', '夥伴' not in k.inner_text('#ovF'))
    c = new(bst(king=4)); c.x("FCP=5;CPT=5;begin('free');$('pick').classList.remove('on');mode='play';kill('king');FCP=0"); chk('存檔點開局：收服不算、技能次數照算', c.x("[BST.king.k,BST.king.x,budK('king')]") == [5, 1, 4]); chk('排除數有存', c.x("store.get('vortex_bst').king.x") == 1)
    d = new({}); d.x("begin('free');S.drop=0;S.tg=[0,1,2].map(i=>({k:'boss',bt:'dragon',seg:i,x:200+i*40,y:140,bx:200,by:140,r:24,hp:1,mhp:5,lit:0,glow:0,ps:1,ts:1}));for(const t of S.tg.slice())hit(t,fl())"); chk('舞龍整條才算一次', d.x("budK('dragon')") == 1)
    d.x("ticket={day:today(),goal:0,path:'copy'};begin('fast');kill('king')"); chk('極速迷你王不算', d.x("budK('king')") == 0); d.x("startMenu();STQ={ch:0,st:9};begin('story');kill('king')"); chk('故事的王算', d.x("budK('king')") == 1)
    print('— 哪些模式有效')
    m = new({**bst(king=30, rabbit=30, dragon=30), **eq('king')})
    M = {}
    for kd in ('free', 'story', 'daily', 'vs', 'tut', 'prac', 'fast'): M[kd] = m.x(f"ticket={{day:today(),goal:0,path:'copy'}};STQ={{ch:0,st:0}};begin('{kd}');S.bud?S.bud.on?'能力':'外觀':'無'")
    chk('除了教學和練習場，都有能力', M == {'free': '能力', 'story': '能力', 'daily': '能力', 'vs': '能力', 'tut': '無', 'prac': '無', 'fast': '能力'}, M)
    m.x("STQ={ch:0,st:0};begin('story');quiet();S.cl=[{x:200,y:200,s:0}];budTick(99)"); chk('故事裡也會吹雲', m.x('S.cl[0].off>0'))
    print('— 迷你燈籠王')
    m.x("begin('free');quiet();budTick(21.9)"); chk('覺醒冷卻 22 秒', m.x('S.bud.p') == 22 and m.x('S.bud.cd>0')); m.x("budTick(.2);budTick(5)"); chk('沒有雷雲就待發', m.x('S.bud.cd') == 0)
    m.x("S.cl=[{x:30,y:80,s:0},{x:220,y:300,s:0},{x:200,y:330,s:0,off:2}];budTick(.01)"); chk('只吹最近的一朵', m.x("S.cl.map(c=>c.off>0)") == [False, True, True] and m.x('S.bud.cd') == 22)
    m.x("S.bud.cd=10;mode='pick';loop(performance.now());mode='paused';loop(performance.now()+500)"); chk('選卡、暫停時冷卻凍結', m.x('S.bud.cd') == 10); m.x("begin('free')"); chk('冷卻不跨局', m.x('S.bud.cd') == 22)
    print('— 小月兔')
    m.x("BUDS.equipped='rabbit';begin('free');quiet();budTick(24.1);budTick(99);budTick(99)"); chk('場上最多一盞彩虹', m.x('S.L.filter(l=>l.rb).length') == 1); m.x("real();S.score=0"); m.screenshot(path='/tmp/vortex-test/bd_play.png')
    m.x("window.i1=lamp({k:'ice'});window.i2=lamp({k:'ice',x:300,bx:300});S.tg=[i1,i2];window.f=fl({rb:1,c:'r'});hit(i1,f);hit(i2,f)"); chk('破一盞冰，第二盞就不行', m.x('i1.lit===1&&!i2.lit&&!f.rb'))
    m.x("S.streak=0;S.score=0;texts=[];window.a=lamp({c:'g'});S.tg=[a,lamp()];hit(a,fl({rb:1,c:'r'}))"); chk('不同色也算同色', m.x("texts.some(t=>String(t.s).startsWith('同色'))"))
    m.x("window.l1=lamp({rope:1});S.tg=[l1,lamp()];window.f=fl({rb:1});hit(l1,f)"); chk('不穿繩子', m.x('!l1.lit&&l1.rope===1&&f.rb===1'))
    m.x("S.paths=['copy','shower'];S.mirror=1;S.F=[];S.L=[{x:200,y:450,vx:0,vy:0,ph:0,rot:0,c:'r',rb:1}];V={x:200,y:450,R:70,s:.6,w:9,dir:1,heat:0,cool:0};fling()"); chk('分身和鏡像不會複製彩虹', m.x('S.F.length>2&&S.F.filter(f=>f.rb).length===1'), m.x('S.F.map(f=>f.rb||0)'))
    print('— 小舞龍')
    m.x("BUDS.equipped='dragon';begin('free');quiet();S.bud.n=4;window.a=lamp({x:200,bx:200});window.nb=lamp({x:260,bx:260});S.tg=[a,nb,lamp()];hit(a,fl());if(S.bud.at)budHit()"); chk('次數未到不觸發', m.x('a.lit===1&&!nb.lit'))
    m.x("S.bud.n=5;a.lit=0;S.en=.1;S.time=30;window.tm=S.time;S.up={};S.syn={gale:1,eternal:1};S.streak=9;S.ev={id:'lucky',w:0,t:9};window.t0=0;hit(a,fl());tm=S.time;window.en=S.en;budHit()"); chk('只多點最近的一盞', m.x('nb.lit===1&&S.tg.filter(t=>t.lit).length===2&&S.bud.n===0')); chk('夥伴那盞不補秒、不加風能量', m.x('S.time===tm&&S.en===en'))
    m.x("S.syn={};S.ev=null;window.B={k:'boss',bt:'king',x:200,y:140,bx:200,by:140,r:44,hp:1,mhp:20,lit:0,glow:0};S.tg=[a,B,lamp({rope:1}),lamp({bub:1}),lamp({lk:1}),lamp({k:'ice'}),lamp({k:'elite',hp:2,mhp:2})];a.lit=0;S.bud.n=9;hit(a,fl());budHit()"); chk('不碰王、鎖、繩、泡泡、冰、精英；沒目標就留著', m.x('S.tg.filter(t=>t.lit).length===1&&B.hp===1&&S.bud.n===9'))
    m.x("window.h=lamp({x:230,hp:3,mhp:3});S.tg=[a,h];a.lit=0;S.bud.n=5;hit(a,fl());budHit()"); chk('有外框的只扣一層', m.x('h.hp===2&&!h.lit'))
    m.x("S.L=[{x:200,y:450,vx:0,vy:0,ph:0,rot:0,c:'r'}];V={x:200,y:450,R:70,s:.6,w:9,dir:1,heat:0,cool:0};S.bud.n=0;fling();V.s=.6;S.L=[];fling()"); chk('空甩不累計', m.x('S.bud.n') == 1)
    print('— 小冰后')
    m.x("BST.ice={k:30};BST.horse={k:30};BST.ingot={k:30};BUDS.equipped='ice';begin('free');quiet();S.up={};S.wave=6;S.sway={a:40,sp:2,ph:0};S.L=[];window.a=lamp({x:200,bx:200});window.nb=lamp({x:260,bx:260});window.el=lamp({k:'elite',bx:120,hp:3,mhp:3});window.B={k:'boss',bt:'king',x:200,y:140,bx:200,by:140,r:44,hp:9,mhp:20,lit:0,glow:0};S.tg=[a,nb,el,B];S.bud.cd=1;hit(a,fl({cold:1}))"); chk('冷卻沒好不觸發', m.x('S.bud.fz===0'))
    m.x("S.bud.cd=0;a.lit=0;hit(a,fl())"); chk('暖風不觸發', m.x('S.bud.fz===0&&S.bud.cd===0'))
    m.x("a.lit=0;hit(a,fl({cold:1}))"); chk('冷風命中：停 1 秒、冷卻 20 秒', m.x('S.bud.fz===1&&S.bud.cd===20'))
    m.x("window.st=n=>{for(let i=0;i<n;i++){T+=1/60;step(1/60)}};placeTargets();window.p0=[nb.x,el.x,B.x];st(30)"); d = m.x('[nb.x-p0[0],el.x-p0[1],B.x-p0[2]].map(Math.abs)'); chk('燈籠停住、王照樣動', d[0] < 1 and d[1] < 1 and d[2] > 2, d); m.x("real()"); m.screenshot(path='/tmp/vortex-test/bd_ice.png')
    m.x("window.mx=0;let q=nb.x;for(let i=0;i<90;i++){st(1);mx=Math.max(mx,Math.abs(nb.x-q));q=nb.x}"); chk('解凍後接著動、不會跳', m.x('S.bud.fz<=0') and .1 < m.x('mx') < 4, m.x('mx'))
    m.x("S.bud.cd=0;S.bud.fz=0;S.sway={a:0,sp:0,ph:0};S.tg=[a,nb];a.lit=0;hit(a,fl({cold:1}))"); chk('燈籠本來就沒在動：留著', m.x('S.bud.fz===0&&S.bud.cd===0'))
    print('— 小走馬燈')
    miss = "S.time=30;S.tg=[lamp({by:100})];S.F=[fl({x:380,y:-39,vy:-900})];S.cl=[];S.L=[];st(1)"
    m.x("BUDS.equipped='horse';begin('free');quiet();S.up={};S.syn={};S.bud.cd=0;S.shield=1;" + miss); chk('有護符先用護符', m.x('S.shield===0&&S.bud.cd===0&&S.time>29.9'))
    m.x("S.streak=4;" + miss); chk('擋掉扣秒，連續命中照樣中斷', m.x('S.time>29.9&&S.streak===0&&S.bud.cd>39')); m.x(miss); chk('冷卻中照樣扣 2 秒', 27.9 < m.x('S.time') < 28)
    m.x("STQ={ch:0,st:0};begin('story');quiet();S.bud.cd=0;S.time=30;" + miss); chk('故事也擋', m.x('S.time') > 29.9)
    print('— 小元寶')
    fu = lambda pre: m.x("BUDS.equipped='ingot';begin('free');S.wave=6;" + pre + ";window.f0=CUL.f;window.c0=cuRun();end();CUL.f-f0-c0")
    chk('點亮 30 盞、玩到時間結束多 10', fu('S.lit=30;S.time=0') == 10); chk('結算有寫', '小元寶多帶回 10 福氣' in m.inner_text('#ovF')); m.wait_for_timeout(250); m.screenshot(path='/tmp/vortex-test/bd_gold.png')
    chk('29 盞不給', fu('S.lit=29;S.time=0') == 0); chk('按暫停結束不給', fu('S.lit=50;S.time=12') == 0)
    m.x("BUDS.equipped='king'"); chk('沒帶不給', m.x("begin('free');S.wave=6;S.lit=50;S.time=0;window.f0=CUL.f;window.c0=cuRun();end();CUL.f-f0-c0") == 0)
    m.x("BUDS.equipped='dragon'")
    print('— 小雙子')
    tw = "BST.twins={k:30};BST.mother={k:30};BST.thunder={k:30};BST.lion={k:30};BUDS.equipped='twins';begin('free');quiet();S.up={};S.paths=[];S.L=[{x:150,y:450,vx:0,vy:0,ph:0,rot:0,c:'r',rb:1,charm:3}];V={x:150,y:450,R:70,s:.6,w:9,dir:1,heat:0,cool:0};"
    m.x(tw + "S.bud.n=8;fling()"); chk('次數未到不多給', m.x('S.F.length===1&&S.bud.n===9')); m.x(tw + "S.bud.n=9;fling()"); chk('第 10 甩多一盞、左右相反、彩虹不複製', m.x('S.F.length===2&&S.F[1].x===250&&!S.F[1].rb&&S.bud.n===0&&S.F[0].grp.alive===2'))
    m.x("quiet();window.a=lamp({x:200,bx:200});window.nb=lamp({x:260,bx:260});S.tg=[a,nb,lamp()];const G=S.F.length;S.score=0"); m.x(tw + "S.bud.n=9;fling();window.F2=S.F.slice();S.F=[];window.a=lamp({x:200,bx:200});window.nb=lamp({x:260,bx:260});S.tg=[a,nb,lamp(),lamp()];texts=[];F2.forEach((f,i)=>hit([a,nb][i],f))"); chk('皇冠獎勵只有一份', m.x("texts.filter(t=>t.s==='皇冠 +300').length") == 1)
    print('— 小天燈母')
    m.x("BUDS.equipped='mother';begin('free');quiet();S.up={};S.bud.cd=0;budTick(.01)"); a0 = m.x('S.L.length'); m.x("while(S.L.length>LN()-3)S.L.pop();budTick(.01)"); chk('天燈還夠就先留著', m.x('S.bud.cd===0'), a0)
    m.x("S.L=[];V.x=20;budTick(.01)"); chk('空了就補 2 盞、不出邊界', m.x('S.L.length===2&&S.bud.cd===25&&S.L.every(l=>l.x>20&&l.x<380)')); m.x("S.L=[];budTick(.01)"); chk('冷卻中不補', m.x('S.L.length===0'))
    print('— 小雷公')
    zap = "S.tg=[lamp({x:200,bx:200}),lamp({x:260,bx:260}),lamp(),lamp()];S.F=[];hit(S.tg[0],fl({grp:{hits:0,alive:1,man:true,precise:%s}}));if(S.bud.at)budHit()"
    m.x("BUDS.equipped='thunder';begin('free');quiet();S.up={};S.paths=[];S.bud.n=4;" + zap % 'false'); chk('普通命中不累積', m.x('S.bud.n===4&&!S.tg[1].lit')); m.x(zap % 'true'); chk('第 5 次完美電亮最近一盞', m.x('S.bud.n===0&&S.tg[1].lit===1&&S.tg.filter(t=>t.lit).length===2'))
    print('— 小舞獅')
    m.x("BUDS.equipped='lion';begin('free');quiet();S.bud.cd=0;S.tg=[lamp({rope:1}),lamp()];budTick(.01)"); chk('沒有泡泡就留著', m.x('S.bud.cd===0&&S.tg[0].rope===1'))
    m.x("strokeN=0;S.tg=[lamp({bub:1,y:120}),lamp({bub:1,x:300,y:200})];budTick(.01)"); chk('只破最下面一個，不點亮、不算玩家的刀', m.x('S.tg[0].bub===1&&S.tg[1].bub===0&&!S.tg[1].lit&&S.bud.cd===18&&strokeN===0'))
    m.x("BUDS.equipped='dragon'")
    print('— 助攻（7.4）')
    m.x("window.wb=(id,o)=>{BST[id]={k:30};BUDS.equipped=id;worldBegin(Object.assign({prac:1,boss:'king',hp:1e5,max:1e5,phase:0,seed:7},o));S.drop=0;S.fast.next=99};window.fast=id=>{BST[id]={k:30};BUDS.equipped=id;ticket={day:today(),goal:0,path:'copy'};begin('fast');S.drop=0}")
    R = {}
    for i in m.x('Object.keys(BUD)'): R[i] = m.x(f"wb('{i}');budTick(11.9);window.d0=S.fast.dmg;budTick(.2);const a=[d0,S.fast.dmg,S.fast.hits,S.fast.pfh];budTick(.1);a.concat(S.fast.dmg)")
    chk('世界王：十隻都是 12 秒打一下、傷害 20', len(R) == 10 and all(v == [0, 20, 1, 0, 20] for v in R.values()), R)
    m.x("real()"); m.screenshot(path='/tmp/vortex-test/bd_world.png'); m.x("wb('king');S.tg[0].stun=3;budTick(12.1)"); chk('破防時也不超過後端上限 25', m.x('S.fast.dmg') == 25)
    m.x("wb('king');S.time=0;budTick(12.1)"); chk('時間到就不再打', m.x('S.fast.dmg') == 0)
    m.x("CO={log:[],r:{ps:[]},m:0,miss:0};wb('lion',{co:1,hp:COHP,max:COHP,at:Date.now()-20000});budTick(12.1)"); chk('合力打王：算我打中一下、血少 1', m.x('CO.log.length===1&&CO.log[0]>=19900&&CO.log[0]<21000&&coSum(CO.log,[])[0]===COHP-1')); m.x('clearInterval(CO.ci);CO=null')
    for i in ('king', 'lion', 'horse', 'ingot'):
        m.x(f"fast('{i}');S.time=50;S.score=0;budTick(11.9);window.n0=S.tg.filter(t=>t.lit).length;window.e0=S.en;budTick(.2)"); chk('極速：沒事做就點亮一盞 ' + i, m.x('n0===0&&S.tg.filter(t=>t.lit).length===1&&S.en===e0&&S.score>0'))
    m.x("real()"); m.screenshot(path='/tmp/vortex-test/bd_fast.png'); m.x("fast('dragon');budTick(60)"); chk('極速：本來就有用的不加', m.x('S.tg.every(t=>!t.lit)'))
    m.x("BUDS.equipped='lion';STQ={ch:0,st:0};begin('story');quiet();S.tg=[lamp({x:200,y:200}),lamp({rope:1,x:210,y:300}),lamp({tw:lamp(),x:200,y:330})];budTick(12.1)"); chk('故事沒有泡泡：改點燈，不碰繩子和情侶燈', m.x('S.tg.map(t=>t.lit)') == [1, 0, 0])
    m.x("S.tg=[lamp({bub:1}),lamp()];S.bud.ac=0;S.bud.cd=0;budTick(.1)"); chk('有泡泡就做本來的事', m.x('S.tg[0].bub===0&&!S.tg[1].lit'))
    for i in ('king', 'mother', 'thunder'):
        m.x(f"BUDS.equipped='{i}';STQ={{ch:2,st:4}};begin('story');S.drop=0;S.cl.forEach((c,j)=>c.x=j?60+j*30:200);S.L=[];budTick(28)"); chk('護送關會吹雷雲、不亂生天燈 ' + i, m.x('S.es&&S.cl.filter(c=>c.off>.6).length===1&&S.L.length===0'))
    m.x("real()"); m.screenshot(path='/tmp/vortex-test/bd_escort.png')
    m.x("STQ={ch:0,st:0};BUDS.equipped='';begin('story');storyClear();window.f1=S.fu;BUDS.equipped='ingot';begin('story');storyClear()"); chk('小元寶：故事過關多 3', m.x('S.fu-(2+Math.floor(0/2))') == 3, m.x('[f1,S.fu]')); m.wait_for_timeout(700)
    m.x("BUDS.equipped='mother';ADV={...aNew(),at:4};begin('adv');S.drop=0;budTick(12.1)"); chk('冒險的王：幫忙打一下', m.x("S.fast.adv.t==='boss'&&S.fast.hit===1"))
    m.x("startMenu();BUDS.equipped='dragon'")
    print('— 去哪裡找')
    w = new({**bst(king=30, ice=2, rabbit=6), 'vortex_story2': json.dumps({'d0': 1, 'd1': 1, 'd2': 1})}); w.x("cuOpen('bd')"); w.wait_for_timeout(250); w.screenshot(path='/tmp/vortex-test/bd_where.png'); t = w.inner_text('#budlist')
    go = w.locator('[data-b^=go]').evaluate_all('a=>a.map(x=>x.dataset.b+x.textContent)')
    chk('寫得出地點', '自由玩第 20 關，或故事第 4 章最後一關' in t and '自由玩第 5 關，' not in t); chk('沒覺醒的都有「去找他」，章節沒開就帶去打到的那章', go == ['go:1去找他', 'go:2去找他', 'go:3去找他'] + ['go:3去故事，先過第 4 章'] * 6, go)
    z = new(bst(king=1)); z.x("cuOpen('bd')"); chk('剛開始玩的人也看得到按鈕', z.locator('[data-b^=go]').count() == 10 and z.locator('[data-b^=go]').first.is_visible()); z.context.close()
    w.locator('[data-b="go:3"]').first.click(); w.wait_for_timeout(200); chk('打開第 4 章地圖', w.is_visible('#mapv') and w.x('MAPC') == 3); w.context.close()
    m.x("BUDS.visible=false;begin('free');window.dc=0;const d0=g.drawImage;g.drawImage=function(...a){if(String(a[0].src).includes('dragonfull'))dc++;return d0.apply(this,a)};budDraw();window.d1=dc;BUDS.visible=true;budDraw();g.drawImage=d0"); chk('可以隱藏，能力還在', m.x('d1===0&&S.bud.on===true'))
    m.x("BUDS.equipped='king';BST.king.k=16;STQ={ch:0,st:3};begin('story');loop(performance.now())"); m.wait_for_timeout(300); m.x("real()"); m.screenshot(path='/tmp/vortex-test/bd_story.png')
    chk('沒有 JS 錯誤', not E, E[:3]); print('失敗', bad); b.close()
sys.exit(bool(bad))
