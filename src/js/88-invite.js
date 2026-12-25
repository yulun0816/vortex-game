/* ---------- 邀請連結（7.4.3） ----------
   iPhone 的「主畫面 App」和網頁各存各的進度，連結又一定開在網頁，所以點邀請會看不到自己的紀錄。這是系統限制，網頁打不開 App。
   做法：點連結時先問平常從哪裡玩。用 App 的人複製邀請，回 App 的「好友對戰」按「貼上邀請」，進同一個房間。
   Android 的 App 和 Chrome 共用進度，只有 LINE、FB 這類內建瀏覽器才要問。vortex_here 記「就在這裡玩」，只屬於這台裝置。 */
let INVH='';
const invAsk=()=>{const u=navigator.userAgent;return!standalone()&&(/iP(hone|ad|od)/.test(u)||/Macintosh/.test(u)&&navigator.maxTouchPoints>1||/Android/.test(u)&&/; wv\)|Line\/|FBA[NV]|Instagram/.test(u))};
/* 從一段文字找出邀請：連結或 LINE 整段訊息都可以；只有數字的話，4 位是比分數、6 位是合力打王 */
function invFind(s){s=String(s||'').slice(0,2000);const m=/#(vs-\d{4}|co-\d{6}|race-\d{8}-\d{1,8})(?!\d)/.exec(s);if(m)return'#'+m[1];const n=/(?:代碼\s*|^\s*)(\d{6}|\d{4})(?!\d)/.exec(s);return n?(n[1].length===4?'#vs-':'#co-')+n[1]:''}
function invGo(h){if(!h)return false;try{history.replaceState(null,'',location.pathname+location.search+h)}catch(e){location.hash=h}autoVs();inviteRace();autoCo();return true}
function invPaint(app){const c=/^#(?:vs|co)-(\d+)$/.exec(INVH),t=/^#race/.test(INVH)?'朋友向你下戰帖！':/^#co/.test(INVH)?'朋友找你合力打王！':'朋友找你對戰！',btn=(k,s,x)=>`<button class="${x}" data-iv="${k}">${s}</button>`;
  $('invT').textContent=app?'回 App 進房間':t;
  $('invB').innerHTML=app?`${c?`<p>房間代碼</p><div class="code">${c[1]}</div>`:''}<div class="row">${btn('copy','① 複製邀請','pri')}</div><p style="text-align:left;line-height:1.9">② 回手機主畫面，打開「畫圈颳颱風」<br>③ 按「好友對戰」→「<b>貼上邀請</b>」${c?`<br><small>貼不上的話，直接輸入代碼 ${c[1]}</small>`:''}</p><div class="row">${btn('here','還是在這裡玩','sec')}</div>`
    :`<p>你平常是從<b>手機主畫面的圖示</b>開這個遊戲嗎？</p><p><small>這裡是網頁，和主畫面的 App 分開存進度，所以看不到你的紀錄和夥伴。</small></p><div class="row">${btn('app','對，我用主畫面的 App','pri')}</div><div class="row">${btn('here','不是，直接在這裡玩','sec')}</div>`}
$('invB').addEventListener('click',async e=>{const b=e.target.closest('[data-iv]');if(!b)return;const k=b.dataset.iv;
  if(k==='app')return invPaint(1);
  if(k==='here'){store.set('vortex_here',1);const h=INVH;INVH='';startMenu();return invGo(h)}
  const u=location.origin+location.pathname+INVH;try{await navigator.clipboard.writeText(u);b.textContent='已複製 ✓';toast('複製好了，回主畫面打開遊戲')}catch(x){toast('這個瀏覽器不能複製，請記下代碼')}});
/* 打開網頁時：需要問就先攔下來，不要先佔住房間的位子 */
function invHold(){const h=invFind(location.hash);if(!h||!invAsk()||store.get('vortex_here',0))return;INVH=h;try{history.replaceState(null,'',location.pathname+location.search)}catch(e){}}
$('vsPaste').addEventListener('click',async()=>{const say=s=>{$('vsNote').textContent=s};say('');let s='';try{s=await navigator.clipboard.readText()}catch(e){return say('讀不到剪貼簿，請直接輸入代碼')}
  if(!invGo(invFind(s)))say('剪貼簿裡沒有邀請，請直接輸入代碼')});
/* 已經在網頁的房間裡，才想到要用 App */
$('vsApp').addEventListener('click',async()=>{if(!VS)return;const h='#vs-'+VS.code;await vsLeave();INVH=h;invPaint(1);show('invv')});
