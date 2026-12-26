"""一次跑完該跑的測試：先合併、檢查語法，再依改到的檔案挑相關的測試，同時跑好幾支。
用法：python3 tools/test.py            只跑和這次修改有關的（和 origin/main 比）
      python3 tools/test.py all        全部（大改版、動到核心玩法、改測試工具時）
      python3 tools/test.py vs home    只跑指定的
      加 list 只列出會跑哪些，不真的跑
記錄在 /tmp/vortex-log/名稱.log。測試失敗會自動單獨重跑一次；重跑才過的標「不穩」，要去看是不是真的有問題。"""
import concurrent.futures as cf, pathlib, re, subprocess, sys, time
ROOT = pathlib.Path(__file__).resolve().parent.parent; LOG = pathlib.Path('/tmp/vortex-log')
NET = {'vs', 'invite', 'coop', 'world', 'cloud', 'sprint_sync'}  # 都用 8123 埠的假後端，不能同時跑
HAND = [['adventure', 'coach'], ['vs', 'gesture']]  # 模擬手指畫圈，電腦太忙會畫不準：最後才跑，一次只跑兩支
SLOW = ['story', 'botgod', 'skill', 'adventure', 'bot', 'gesture', 'home', 'coach']  # 久的先開始，整體比較快
ALL = SLOW + ['rush', 'fury', 'island', 'daily', 'newbie', 'buddy', 'village', 'sprint', 'sprint_edge'] + sorted(NET)
# 改到哪個檔案要跑哪些；沒列到的檔案就全部跑。fast = 所有沿用極速骨架的模式
FAST = 'sprint sprint_edge sprint_sync world adventure coop'
MAP = {
    'js/00-base': 'ALL', 'js/05-cards': 'ALL', 'js/22-run': 'ALL', 'js/40-wave': 'ALL', 'js/50-throw': 'ALL', 'js/52-hit': 'ALL', 'js/99-boot': 'ALL',
    'js/10-grow': 'newbie skill home village buddy bot', 'js/12-buddy': 'buddy village home bot', 'js/14-unlock': 'skill newbie buddy village home cloud',
    'js/16-missions-sound': 'home newbie bot', 'js/18-online': 'sprint_sync cloud world home', 'js/20-vs': 'vs', 'js/21-watch': 'vs',
    'js/24-home': 'home newbie village sprint', 'js/26-race': FAST + ' home', 'js/30-world': 'world coop home village', 'js/32-adventure': 'adventure village home',
    'js/34-coop': 'coop vs', 'js/36-village': 'village home', 'js/38-race-end': FAST, 'js/42-tutorial': 'gesture coach newbie',
    'js/44-gesture': 'gesture coach adventure vs bot', 'js/46-wind': FAST + ' gesture coach vs bot botgod', 'js/48-skills': 'skill gesture bot botgod sprint_edge',
    'js/54-pick-end': 'home newbie vs sprint_edge gesture daily bot botgod', 'js/60-draw': 'home gesture story adventure bot', 'js/62-boss': 'gesture story world adventure bot',
    'js/64-draw-game': 'gesture skill vs home adventure bot botgod', 'js/70-menu': 'home coach newbie', 'js/72-changelog': 'home', 'js/74-collect': 'skill village home cloud',
    'js/80-story-data': 'story', 'js/82-story': 'story home', 'js/84-faces': 'home', 'js/86-dialog': 'story home', 'js/41-rush': 'rush', 'js/45-fury': 'fury rush', 'js/45-patterns': 'fury rush', 'js/37-island': 'island village', 'js/37-bond': 'island village', 'js/37-pairs': 'island village', 'js/37-tales': 'island village', 'js/88-invite': 'invite vs coop', 'js/90-pause-card': 'home gesture adventure story', 'js/95-cloud': 'cloud home',
    'css/base.css': 'home gesture', 'css/app.css': 'home village adventure coop vs', 'page.html': 'home village newbie coop vs',
}

def changed():
    g = lambda *a: subprocess.run(['git', *a], cwd=ROOT, capture_output=True, text=True).stdout.split('\n')
    return sorted({f for f in g('diff', '--name-only', 'origin/main') + g('ls-files', '-o', '--exclude-standard') if f})

def pick(files):
    want, why = set(), []
    for f in files:
        k = re.sub(r'\.js$', '', f[4:]) if f.startswith('src/') else None
        if k: t = MAP.get(k, 'home' if k.startswith('face/') else 'ALL')
        elif f.startswith('art/'): t = 'home village'
        elif f == 'apps-script/Code.gs': t = ' '.join(NET)
        elif f in ('tools/fake_sheet.js',): t = ' '.join(NET)
        elif f in ('tools/harness.py', 'tools/build.py'): t = 'ALL'
        elif m := re.match(r'tools/(\w+)_test\.py$', f): t = m[1]
        elif f == 'tools/bot.py': t = 'bot botgod'
        else: continue  # 說明文件、index.html（由 src/ 產生）、sim.py
        if t == 'ALL': return ALL, [f'{f} → 全部']
        want |= set(t.split()); why.append(f'{f} → {t}')
    return [t for t in ALL if t in want], why

def run(t):
    cmd = ['bot.py'] if t == 'bot' else ['bot.py', 'god'] if t == 'botgod' else [f'{t}_test.py']
    def once():
        t0 = time.time()
        try: r = subprocess.run([sys.executable, str(ROOT / 'tools' / cmd[0]), *cmd[1:]], capture_output=True, text=True, timeout=600, cwd=ROOT); out, code = r.stdout + r.stderr, r.returncode
        except subprocess.TimeoutExpired as e: out, code = f'{e.stdout}\n逾時', 1
        (LOG / f'{t}.log').write_text(out)
        # 有些測試失敗時不會回傳錯誤碼，所以也看輸出
        js = [m for m in re.findall(r'(?:JS 錯誤|^bad|elapsed \d+)\s*(\[.*\])', out, re.M) if m != '[]']
        return not code and '✗' not in out and 'Traceback' not in out and not js, out.count('✓'), time.time() - t0
    return t, *once()

def main():
    a = [x for x in sys.argv[1:] if x != 'list']; why = []
    if a == ['all']: ts = ALL
    elif a:
        bad = [x for x in a if x not in ALL]
        if bad: sys.exit(f'沒有這個測試：{bad}。可以用：{" ".join(ALL)}')
        ts = [t for t in ALL if t in a]
    else: ts, why = pick(changed())
    print('\n'.join(why)); print(f'要跑 {len(ts)} 支：', ' '.join(ts) or '（沒有相關的）', flush=True)
    if 'list' in sys.argv or not ts: return
    subprocess.run([sys.executable, str(ROOT / 'tools/harness.py')], check=True); LOG.mkdir(exist_ok=True); t0 = time.time(); fail = []
    def lane(q): # 一條線：同一條裡面排隊，不同條同時跑
        for t in q:
            t, ok, n, s = run(t); print('✓' if ok else '✗', t, f'{n} 項' if n else '', f'{s:.0f} 秒', flush=True)
            if not ok: fail.append(t)
    with cf.ThreadPoolExecutor(3) as ex:
        hand = sum(HAND, []); list(ex.map(lane, [[t for t in ts if t in NET and t not in hand]] + [[t] for t in ts if t not in NET and t not in hand]))
        list(ex.map(lane, [[t for t in q if t in ts] for q in HAND]))
    still = []
    for t in fail:
        (LOG / f'{t}.log').rename(LOG / f'{t}.1.log'); _, ok, n, s = run(t); print('重跑', t, '過了（不穩，第一次的記錄在 %s.1.log）' % t if ok else '還是失敗')
        if not ok: still.append(t)
    print(f'{len(ts)} 支、{time.time() - t0:.0f} 秒，' + (f'失敗：{" ".join(still)}' if still else '全部通過')); sys.exit(bool(still))
if __name__ == '__main__': main()
