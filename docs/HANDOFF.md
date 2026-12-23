# 本輪交接：5.3.0

## 基準與狀態

- 基準：`main` 的 `43c4d00`（5.2.0），開工時和遠端一致。5.2.0 已上線。
- 完成版本：5.3.0，分支 `release/5.3.0`。提交 SHA 用 `git log --grep v5.3.0` 查。
- 規格書：專案擁有者手上的《Vortex-Game-Claude-Plan.md》。P、H、B（前三隻）、W 已實作。

| 發布項目 | 狀態 |
|---|---|
| commit | 已完成 |
| 推送 `main`、Pages 發布 | 看 `git log origin/main`；每一版都要先問擁有者 |
| Apps Script 部署 | 擁有者 2026-12-24 確認線上是 ver 3。5.3 需要 **ver 4**，要再部署一次 |

前端先上、後端晚點更新也可以：首頁不會出現世界王入口，其他照玩。

## 完成的工作與玩家看得到的變化

| 編號 | 變化 |
|---|---|
| W01 | 首頁橫幅顯示王的血條和今天剩幾次（新玩家先不出現）。活動頁有剩餘血量、倒數、本週招式、個人貢獻、榜單、練習。每場 60 秒，不帶修行、技能等級、夥伴、流派。血越少招式越多：雷雲、紅光、加速 |
| W02 | 打一場有參與徽章、全體打倒有當週討伐稱號、貢獻 3% 有主力徽章。上週的留七天。放在收藏頁，會跟雲端存檔走 |
| W03 | `worldStatus`、`worldBoard`、`worldStart`、`worldFinish`、`worldClaim`，四張 `world_` 工作表 |

和規格不同或自己決定的地方：

- 第一週血量 10 萬，不是 24 萬：不知道玩家人數，而且上線那週只剩幾天。
- 王提早被打倒時，下週血量照「打完的速度」推算整週，不然只看場次會越調越少。
- 正在打的時候再開一場，回 `IN_RUN`（規格沒有這個代碼）。
- 重新整理後 60 秒內可以接著打；沒回來就把每兩秒記下的傷害自動送出。
- 階段在開局時由伺服器決定，中途不變。紅光預告期間不放雷雲，兩次干擾至少隔 3 秒。
- 一場最多認列 20,000，一甩最多 8 盞。
- 管理者在 `saves` 重置玩家時，不會清掉他的世界王貢獻。

### 修改檔案與存檔

- `index.html`、`apps-script/Code.gs`、`tools/fake_sheet.js`（假時鐘、改格子、鎖忙碌、舊後端）、`tools/sim.py`（`world`）、新增 `tools/world_test.py`、`CLAUDE.md`、`README.md`。`sprint_edge_test.py` 改走本機網址。
- 新增存檔鍵 `vortex_world`（打到一半的場、待送結果，只屬於這台裝置）、`vortex_wbadge`（徽章，進雲端）。舊鍵沒有動。
- 回復：前端 `git revert` 5.3.0 那個提交再推送；後端切回前一個部署版本。`world_` 工作表留著。

## 測試（Chromium 模擬、假試算表，2026-12-24）

| 指令 | 結果 |
|---|---|
| `python3 tools/world_test.py` | 94 通過、0 失敗 |
| `python3 tools/buddy_test.py` | 53 通過、0 失敗 |
| `python3 tools/home_test.py` | 71 通過、0 失敗 |
| `python3 tools/sprint_test.py` | 通過 |
| `python3 tools/sprint_edge_test.py` | 37 通過、0 失敗 |
| `python3 tools/sprint_sync_test.py` | 53 通過、0 失敗 |
| `python3 tools/coach_test.py` | 23 通過、0 失敗 |
| `python3 tools/newbie_test.py` | 18 通過、0 失敗 |
| `python3 tools/skill_test.py` | 24 通過、0 失敗 |
| `python3 tools/daily_test.py` | 7 通過、0 失敗 |
| `python3 tools/cloud_test.py` | 28 通過、0 失敗 |
| `gesture_test.py`、`story_test.py`、`bot.py` | 跑完，無錯誤 |

單場傷害（各 24 場中位數）：一般玩家 1,195～1,520，高手 2,000～2,110。

還沒測：真的 Apps Script 的速度和鎖（假試算表一次只處理一個請求，測不出真正的搶鎖）、很多人同時結算、iPhone 和 Android 真機。上線後先看 `world_runs` 有沒有卡在 `started` 的列異常多。

## 尚存問題與待決定

1. 「一分鐘傳奇」已由擁有者決定提高，從一萬改成十萬分（模擬：一般玩家最高約 7.5 萬，高手中位約 10 萬）。已拿到的保留。真人資料出來後再看要不要調。
2. 極速分數會比 5.0.0 高，當天新舊版混在同一張榜。建議在換日前後發布。
3. 可疑分數門檻 `ODD` 暫定 25 萬，只做記號，有真人資料再調。
4. 伺服器目前容許賽日前後差一天，還沒切換成一律以台北時間換日。
5. 手勢靈敏度只在練習場有效，離開遊戲就恢復標準。這是依規格的保守解讀。
6. 夥伴強度還沒有真人資料，數字見上方模擬。覺得太弱或太強，改 `BUD` 裡的 `p` 就好。
7. 世界王第一週血量 10 萬是估的（約 60 場），不知道實際玩家數。太快或太慢倒，改 `world_weeks` 的 `max_hp`。
8. 世界王的傷害由手機回報，伺服器只檢查合不合理，擋不住懂程式的人，所以獎勵只放收藏品。

## 量測計畫（發布並部署後端後）

先收一週，不改設計。從 `runs` 工作表算，樣本少時直接列分子分母：

| 指標 | 算法 |
|---|---|
| 首次命中時間 | `first_hit_ms` 中位數，-1 另外計數；超過 15 秒先改教學 |
| 教學流失 | `kind=tut`，各 `tut_step` 中 `end` 不是 done 的比例 |
| 立即重玩 | `again=1` 的局數 ÷ 可觀察結算數 |
| 反轉成功率 | `rev_ok` 合計 ÷ `rev_try` 合計，分 `touch` 看 |
| 流派選擇率 | `path_pick` 次數 ÷ `path_offer` 次數，極速和自由玩分開 |
| 極速上榜率 | `ack` 合計 ÷ `due` 合計（含每日） |
| 次日回訪 | 同一個 `who` 在 `first_day` 隔天有紀錄的比例 |

直接關掉分頁的局不會有紀錄。

## 下一步

規格的下一版是 **5.4 冒險模式**（A01～A03，第 06 節）：九站一趟、商店、奇遇、兩條風格路線，不用改後端。

- 建議先觀察世界王一週：有沒有人每天回來打、王倒得太快或太慢。
- 第一個要讀：`begin()`、`newWave()`、`later()`、`resetRunState()`、`GROW()`。
- 第一條測試指令：`python3 tools/harness.py && python3 tools/world_test.py`。
- 先寫 `tools/adventure_test.py`，先做 1→2→3→4 站的短版再開全圖。存檔快照用獨立的鍵，加進 `CSKIP`。
- 5.2 擴充的另外七隻夥伴也還沒做，等三隻的真人回饋。

### 需要擁有者製作的圖

不要文字和浮水印。還沒畫好時都有替代。

| 優先 | 檔名 | 尺寸 | 用途 | 目前替代 |
|---|---|---|---|---|
| 1 | `world_king`、`world_king_rage`、`world_king_break` | 768×768 透明 | 世界王的平常、發怒、破防 | `boss_king_n`、`_a`、`_d` |
| 2 | `home_twilight` | 1080×1920 | 首頁夜景 | `bg_pingxi` |
| 2 | `wind_awake` | 512×512 透明 | 小風覺醒 | `me_shock` |
| 3 | `buddy_king`、`buddy_rabbit`、`buddy_dragon` | 512×512 透明 | 夥伴 | 王的 `_n` 圖縮小，效果已經不錯 |
| 3 | `charm_blast`、`charm_bolt`、`charm_crown` | 256×256 透明 | 特殊燈圖示 | 程式畫的圖示 |
