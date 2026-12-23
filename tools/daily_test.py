"""確認每日挑戰：同一天不管誰玩、拿什麼卡，每一組燈籠的排法都一樣；不同天要不一樣。用法：python3 tools/daily_test.py（先跑 harness.py）"""
import asyncio,sys
SRC=open(__file__.replace('daily_test','sim')).read().split("CH = [int")[0];exec(SRC)
SNAP="""window.__log={};const _p=placeTargets;let _k='';placeTargets=function(){const k=S.wave+'-'+(S.sub||0);if(k!==_k&&S.tg.length){_k=k;__log[k]=JSON.stringify([S.fm,S.mx,S.mods,S.tg.filter(t=>!t.minion).map(t=>t.k==='boss'?t.bt:[(t.xb<.064&&U('firework')&&t.k!=='elite')?'?':[t.k,t.c||'',t.mhp,t.rope||0,t.bub||0,t.lk||0,t.key||0].join(),Math.round(t.bx),Math.round(t.by)].join())])}return _p.apply(this,arguments)}"""
async def run(b,day,good,act,seed,fw,cap=22):
    pg=await b.new_page();er=[];pg.on('pageerror',lambda e:er.append(str(e)));await pg.add_init_script(CLOCK);await pg.goto('file:///tmp/vortex-test/github.html')
    await pg.evaluate("s=>__x(s)",SIM.replace("else begin('free')",f"else{{today=()=>{day};begin('daily');if({fw})S.up.firework={fw}}}"));await pg.evaluate("s=>__x(s)",SNAP)
    r=await pg.evaluate("o=>__sim(o)",dict(good=good,act=act,xp=2500,seed=seed,cap=cap));L=await pg.evaluate("()=>__log");await pg.close();return L,r['stage'],er
def cmp(a,b):
    import json
    c=[k for k in a if k in b];d=[]
    for k in c:
        A,B=json.loads(a[k]),json.loads(b[k]);same=A[:3]==B[:3] and len(A[3])==len(B[3]) and all(x==y or '?' in x or '?' in y for x,y in zip(A[3],B[3]))
        if not same:d.append(k)
    return len(c),d
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch();bad=0
        for day in(20261224,20261231):
            R=[await run(b,day,g,a,s,f) for g,a,s,f in((1,'bolt',5,0),(1,'rewind',99,2),(1,'rain',7,0),(0,'eye',31,1))]
            for i in(1,2,3):n,d=cmp(R[0][0],R[i][0]);bad+=len(d);print('✓' if not d else '✗ 失敗',day,f'玩家1（到第{R[0][1]}關）和玩家{i+1}（到第{R[i][1]}關）：{n} 組，不同 {len(d)}',d[:6]);bad+=len(R[i][2])
            if day==20261224:A=R[0][0]
        n,d=cmp(A,R[0][0]);k=n-len(d);print('✓' if k<n*.2 else '✗ 失敗',f'不同天：{n} 組裡有 {len(d)} 組不同');bad+=k>=n*.2
        X=[(await run(b,20261224+i,1,'bolt',5,0,3))[0]['1-1'] for i in range(8)];print('連續 8 天第 1 關有幾種排法：',len(set(X)));bad+=len(set(X))<8
        print('失敗',bad);await b.close()
asyncio.run(main())
