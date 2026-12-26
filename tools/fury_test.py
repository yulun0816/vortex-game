"""自由玩狂暴衝擊波。先執行 python tools/harness.py。"""
import functools, http.server, json, os, sys, threading
from playwright.sync_api import sync_playwright
# 走本機網址：直接開檔案（file://）時，瀏覽器重新載入偶爾會漏掉最後一次存檔
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
WEB = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory='/tmp/vortex-test')); threading.Thread(target=WEB.serve_forever, daemon=True).start()
bad = 0
def chk(n, c, x=''):
    global bad; bad += not c; print('✓' if c else '✗ 失敗', n, x)
OLD = {'vortex_tutseen': '1', 'vortex_total': '900', 'vortex_rec': '{"wave":7}', 'vortex_seenver': '"x"', 'vortex_hint_rev': '1'}
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.getenv("CHROME_BIN"),args=["--no-sandbox"]); E = []
    def new(seed=None, w=390, h=760, hash='', block=None, **k):
        cx = b.new_context(viewport={'width': w, 'height': h}, **k); g = cx.new_page(); g.on('pageerror', lambda e: E.append(str(e)))
        if block: cx.route(block, lambda r: r.abort())
        cx.add_init_script("if(!localStorage.getItem('seeded')){localStorage.setItem('seeded','1');const d=" + json.dumps(seed or {}) + ";for(const k in d)localStorage.setItem(k,d[k])}")
        g.goto(f'http://127.0.0.1:{WEB.server_port}/github.html' + hash); g.wait_for_timeout(450); g.x = lambda c: g.evaluate('c=>__x(c)', c); g.vis = g.is_visible
        g.set_default_timeout(4000); return g
    g=new(OLD,320,568)
    g.evaluate("window.requestAnimationFrame=()=>0");g.wait_for_timeout(120)
    setup="""begin('free');S.wave=4;newWave();S.drop=0;placeTargets();window.boss=S.tg.find(t=>t.k==='boss');boss.tied=1;boss.mhp=100;boss.hp=30;down=true;cutS=false;V.x=180;V.y=BAND;V.s=.8;V.cool=0;0"""
    g.x(setup)
    chk('半血維持原本金圈',g.x("boss.hp=50;bossPhase(.01);boss.rage&&boss.furyX==null"))
    chk('30% 以下完整倒數',g.x("boss.hp=30;boss.pulse=.1;bossPhase(.01);boss.furyX===180&&boss.pulse>1.78"))
    chk('移動不追蹤',g.x("V.x=310;bossPhase(1);boss.furyX===180"))
    chk('紅區外安全',g.x("bossPhase(.81);V.s>.1&&boss.furyX==null"))
    chk('同關不再發動',g.x("bossPhase(.01);boss.furyX==null"))
    for case in ['down=false','cutS=true','V.s=0','boss.lit=1','S.vac=1','V.y=H-10']:
        g.x(setup)
        chk('安全 '+case,g.x("bossPhase(.1);"+case+";bossPhase(1.71);V.cool===0"))
    g.x(setup)
    chk('命中只震散，不扣秒、不追加雷雲',g.x("window.before=[S.time,S.cl.length];bossPhase(.1);bossPhase(1.71);V.s===0&&V.cool===.6&&S.time===before[0]&&S.cl.length===before[1]"))
    g.x(setup)
    chk('完美命中打斷並造成雙倍傷害',g.x("bossPhase(.1);hit(boss,{x:boss.x,y:boss.y,m:1,grp:{precise:true,hits:0}});boss.furyX==null&&boss.stun===3&&boss.hp===28&&Number.isFinite(S.score)"))
    chk('打斷後無殘留攻擊',g.x("bossPhase(2);V.cool===0"))
    g.x(setup)
    chk("被繩子保護時延後，砍斷後才開始",g.x("boss.rope=3;bossPhase(.1);const blocked=boss.furyX==null;boss.rope=0;bossPhase(.01);blocked&&boss.furyX===180&&boss.pulse>1.78"))
    for kind in ['daily','vs','fast','story','world','adv']:
        g.x(setup)
        chk(kind+' 不發動',g.x("S.kind='"+kind+"';bossPhase(.1);boss.furyX==null"))
    g.x(setup)
    chk('雙子只鎖定一次',g.x("boss.bt='twins';S.tg.push({...boss});bossPhase(.1);S.tg.filter(t=>t.furyX!=null).length===1"))
    g.x(setup)
    chk('舞龍身體不發動',g.x("boss.bt='dragon';boss.seg=2;bossPhase(.1);boss.furyX==null"))
    g.x(setup)
    chk('左右邊界',g.x("V.x=0;bossPhase(.01);boss.furyX===68"))
    g.x("render();0")
    def special(kind):
        g.x(setup+f";boss.bt='{kind}';bossPhase(.1);0")
    for kind in ['rabbit','ice','thunder']:
        special(kind)
        chk(kind+' 放手閃避',g.x('down=false;bossPhase(1.71);V.cool===0&&!S.L.some(l=>l.frostTime)'))
        special(kind)
        chk(kind+' 完美反擊取消',g.x("hit(boss,{x:boss.x,y:boss.y,m:1,cold:true,grp:{precise:true,hits:0}});bossPhase(2);boss.stun>0&&boss.furyX==null&&V.cool===0&&!S.L.some(l=>l.frostTime)"))
    special('rabbit')
    chk('月兔跳往固定落點',g.x("V.x=320;bossPhase(1.6);placeTargets();boss.y>300&&boss.furyX===180"))
    chk('月兔落地並跳回',g.x("bossPhase(.11);placeTargets();const land=Math.abs(boss.y-boss.furyY)<1;bossPhase(.46);placeTargets();land&&!boss.jumpFrom&&V.cool===0&&boss.y<300"))
    special('rabbit')
    chk('月兔圈內命中',g.x('V.y=boss.furyY;bossPhase(1.71);V.cool===.6'))
    special('ice')
    chk('冰封三盞，不震散',g.x("S.L.forEach(l=>{l.x=V.x;l.y=V.y});bossPhase(1.71);S.L.filter(l=>l.frostTime>0).length===3&&V.s>.12&&!caught(S.L[0])"))
    chk('冰封期間停止移動',g.x("const l=S.L[0],y=l.y;step(.02);l.y===y"))
    chk('冰封自動解除',g.x("for(let i=0;i<82;i++)step(.02);!S.L.some(l=>l.frostTime>0)"))
    special('ice')
    chk('只剩一盞時保留',g.x('S.L.length=1;bossPhase(1.71);!S.L[0].frostTime'))
    special('thunder')
    chk('二段換邊並重新倒數',g.x('V.x=310;bossPhase(1.71);boss.boltNo===2&&boss.furyX===314&&boss.pulse===1.8&&V.cool===0'))
    chk('第二擊後停止',g.x('bossPhase(1.81);boss.furyX==null&&V.cool===.6'))
    special('thunder')
    chk('第二擊也可打斷',g.x("V.x=300;bossPhase(1.71);hit(boss,{x:boss.x,y:boss.y,m:1,grp:{precise:true,hits:0}});bossPhase(2);!boss.furyX&&V.cool===0"))
    # 每招測真實座標。Y 值以畫圈區高度比例表示。
    zones={'king':(180,.5,340,.5),'dragon':(243,.25,180,.25),'horse':(180,.23,180,.5),
           'ingot':(200,.68,200,.2),'twins':(200,.5,55,.5),'mother':(290,.5,200,.5),'lion':(180,.8,350,.2)}
    def aim(x,f):
        g.x(f'V.x={x};V.y=cutY()+(H-72-cutY())*{f};0')
    for kind,(x,y,sx,sy) in zones.items():
        special(kind);aim(x,y)
        chk(kind+' 警戒內命中',g.x('render();bossPhase(1.71);V.cool===.6'))
        special(kind);aim(sx,sy)
        chk(kind+' 安全區閃過',g.x('bossPhase(1.71);V.cool===0'))
        special(kind);aim(x,y)
        chk(kind+' 放手閃避',g.x('down=false;bossPhase(1.71);V.cool===0'))
        special(kind);aim(x,y)
        chk(kind+' 完美命中打斷',g.x('hit(boss,{x:boss.x,y:boss.y,m:1,grp:{precise:true,hits:0}});bossPhase(2);boss.furyX==null&&boss.stun>0&&V.cool===0'))
    special('lion')
    chk('獅吼把吸住的燈吹散',g.x("S.L[0].x=V.x;S.L[0].y=V.y+.1;bossPhase(1.71);Math.abs(S.L[0].vy-440)<.01&&S.L[0].vx===0"))
    special('mother')
    chk('光環不受畫面縮放影響',g.x("g.save();g.scale(2,2);const ok=!furyInside(boss,200,(cutY()+H-72)/2)&&furyInside(boss,290,(cutY()+H-72)/2);g.restore();ok"))
    chk('無 JS 錯誤',not E,E)
    b.close();sys.exit(bool(bad))
