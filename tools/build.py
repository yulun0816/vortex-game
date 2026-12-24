"""把 src/ 合併成玩家用的 index.html。改遊戲一律改 src/，不要直接改 index.html。
用法：python3 tools/build.py          合併（harness.py 會自動先跑這支）
      python3 tools/build.py check    只檢查 index.html 和 src/ 是不是同一份
src/page.html 是頁面骨架；src/css/ 樣式；src/js/ 依檔名順序接起來，全部在同一個作用域；src/face/ 是包進程式裡的頭像。"""
import base64, pathlib, re, subprocess, sys
ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC, OUT = ROOT / 'src', ROOT / 'index.html'

def make():
    js = ''.join(p.read_text() for p in sorted((SRC / 'js').glob('*.js')))
    js = re.sub(r'"@face/([\w.]+)"', lambda m: '"data:image/webp;base64,' + base64.b64encode((SRC / 'face' / m[1]).read_bytes()).decode() + '"', js)
    s = (SRC / 'page.html').read_text()
    s = re.sub(r'/\*@css ([\w.]+)\*/', lambda m: (SRC / 'css' / m[1]).read_text(), s)
    assert s.count('/*@js*/\n') == 1
    return s.replace('/*@js*/\n', js)

def syntax(): # 逐檔檢查，錯在哪個檔案一看就知道
    for p in sorted((SRC / 'js').glob('*.js')):
        assert p.read_text().endswith('\n'), f'{p.name} 最後要換行'
        r = subprocess.run(['node', '--check', str(p)], capture_output=True, text=True)
        if r.returncode: sys.exit(f'語法錯誤 {p.name}\n' + r.stderr[:800])

def build():
    syntax(); s = make()
    if not OUT.exists() or OUT.read_text() != s: OUT.write_text(s); print('已更新 index.html')

if __name__ == '__main__':
    if 'check' in sys.argv:
        ok = OUT.read_text() == make(); print('index.html 和 src/ 一致' if ok else 'index.html 和 src/ 不一致：先跑 python3 tools/build.py'); sys.exit(not ok)
    build()
