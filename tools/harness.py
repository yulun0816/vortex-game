"""把遊戲做成可測試的頁面（加上測試用掛鉤），並檢查 JS 語法。
用法：python3 tools/harness.py   → 產生 /tmp/vortex-test/github.html
掛鉤：__x(code) 在遊戲作用域執行程式、__S() 取得目前局面、__give([卡片 id])"""
import re, shutil, subprocess, pathlib
ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = pathlib.Path('/tmp/vortex-test')
BOOT = 'resize();startMenu();autoVs();requestAnimationFrame(loop);'
HOOK = ("window.__x=c=>eval(c);window.__S=()=>S;"
        "window.__give=ids=>ids.forEach(id=>{S.up[id]=(S.up[id]||0)+1;S.taken.push(id)});")

def build():
    import build as src; src.build()  # 先把 src/ 合併成 index.html
    OUT.mkdir(exist_ok=True)
    shutil.copytree(ROOT / 'art', OUT / 'art', dirs_exist_ok=True)
    for name, src in (('github', ROOT / 'index.html'),):
        s = src.read_text()
        js = OUT / f'{name}.js'
        js.write_text(re.findall(r'<script>(.*?)</script>', s, re.S)[-1])
        subprocess.run(['node', '--check', str(js)], check=True)
        assert s.count(BOOT) == 1, f'{name}: 找不到啟動那一行'
        s = s.replace(BOOT, HOOK + BOOT)
        # 測試不能連到正式的成績表
        s = re.sub(r"const API_URL='[^']*'", "const API_URL=''", s)
        # 測試時不要自動跳出更新紀錄
        s = s.replace('if(!location.hash&&played&&seen!==CUR)', 'if(false)')
        (OUT / f'{name}.html').write_text(s)
        print(name, '語法 OK')

if __name__ == '__main__':
    build()
