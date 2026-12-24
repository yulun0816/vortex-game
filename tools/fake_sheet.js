const http=require('http'),fs=require('fs'),vm=require('vm');
const sheets={};const mkS=n=>{const R=[];return{n,R,getName:()=>n,appendRow:r=>R.push(r.map(fix)),setFrozenRows(){},getMaxRows:()=>1000,getLastRow:()=>R.length,hideColumns(){},setColumnWidth(){},deleteRow:i=>R.splice(i-1,1),
 getDataRange(){return this.getRange(1,1,R.length,Math.max(1,...R.map(r=>r.length)))},
 getRange(r,c,nr=1,nc=1){const s=this;return{getSheet:()=>s,getRow:()=>r,getColumn:()=>c,getNumRows:()=>nr,getNumColumns:()=>nc,setWrapStrategy(){return this},setDataValidation(){return this},getValues:()=>Array.from({length:nr},(_,i)=>Array.from({length:nc},(_,j)=>(R[r-1+i]||[])[c-1+j]??'')),setValues(v){v.forEach((row,i)=>row.forEach((x,j)=>{while(R.length<r+i)R.push([]);R[r-1+i][c-1+j]=fix(x)}))},setValue(x){this.setValues([[x]])}}}}};
const fix=x=>{if(typeof x==='string'){if(x.length>50000)throw Error('cell too long');if(x[0]==="'")return x.slice(1);if(/^[=]/.test(x))throw Error('formula! '+x)}return x};
const ss={getSheetByName:n=>sheets[n]||null,insertSheet:n=>sheets[n]=mkS(n),getSpreadsheetTimeZone:()=>'Asia/Taipei'};
const cache={};let realCache=false,lag=0;/* cache=1：真的有 5 秒限流；lag：回應延遲毫秒 */const dv={requireValueInList(){return this},setAllowInvalid(){return this},build(){return{}}};
const ctx=vm.createContext({console,SpreadsheetApp:{getActiveSpreadsheet:()=>ss,flush(){},WrapStrategy:{CLIP:1},newDataValidation:()=>dv},ContentService:{createTextOutput:t=>({t,setMimeType(){return this}}),MimeType:{JSON:1}},CacheService:{getScriptCache:()=>({get:k=>{const c=(realCache||/^(coop|room)_/.test(k))&&cache[k];return c&&c.t>Date.now()?c.v:null},put(k,v,s){cache[k]={v,t:Date.now()+s*1000}}})},LockService:{getScriptLock:()=>({waitLock(){},tryLock:()=>mode!=='busy',releaseLock(){}})},Utilities:{formatDate:d=>d.toISOString().slice(5,16)}});
vm.runInContext(fs.readFileSync(__dirname+'/../apps-script/Code.gs','utf8'),ctx);
/* 假時鐘：/clock?t=毫秒 讓後端以為現在是那個時間（用來測跨日、跨週），t=0 還原 */
vm.runInContext('const REAL_NOW=Date.now.bind(Date);var CLOCK_OFF=0;Date.now=()=>REAL_NOW()+CLOCK_OFF',ctx);
let mode='ok';const html=fs.readFileSync('/tmp/vortex-test/github.html','utf8').replace("const API_URL=''","const API_URL='http://localhost:8123/exec'");
http.createServer((q,r)=>{let b='';q.on('data',d=>b+=d);q.on('end',()=>{const u=new URL(q.url,'http://x');r.setHeader('Access-Control-Allow-Origin','*');
 if(u.pathname==='/exec'){if(mode==='down'){r.statusCode=500;return r.end('x')}
  if(mode==='old'&&/"a":"(sync|load|save)"/.test(b))return r.end('{"error":"unknown action"}');
  if(mode==='nosprint'&&/"a":"(sprint|stat)"/.test(b))return r.end('{"error":"unknown action"}');
  if(mode==='nosprint'&&u.searchParams.get('a')==='sprint')return r.end('{"ok":true,"ver":2}');
  if(mode==='nocoop'&&/"a":"coop"/.test(b))return r.end('{"error":"unknown action"}');
  if(mode==='noworld'&&/"a":"world/.test(b))return r.end('{"error":"unknown action"}');
  if(mode==='noworld'&&/^world/.test(u.searchParams.get('a')||''))return r.end('{"ok":true,"ver":3}');
  const o=q.method==='POST'?ctx.doPost({postData:{contents:b}}):ctx.doGet({parameter:Object.fromEntries(u.searchParams)});if(mode==='lost'){r.statusCode=500;return r.end('x')} /* 有寫進去，但玩家沒收到回應 */
  return lag?setTimeout(()=>r.end(o.t),lag):r.end(o.t)}
 if(u.pathname==='/mode'){mode=u.searchParams.get('m');realCache=u.searchParams.get('cache')==='1';lag=+u.searchParams.get('lag')||0;if(u.searchParams.get('clear'))for(const k in cache)delete cache[k];return r.end('ok')}
 if(u.pathname==='/clock'){const t=+u.searchParams.get('t');ctx.CLOCK_OFF=t?t-Date.now():0;return r.end('ok')}
 if(u.pathname==='/set'){const s=sheets[u.searchParams.get('n')];s.R[+u.searchParams.get('r')][+u.searchParams.get('c')]=JSON.parse(u.searchParams.get('v'));return r.end('ok')} /* 直接改某一格，模擬寫到一半或被人改壞 */
 if(u.pathname==='/dump')return r.end(JSON.stringify(Object.fromEntries(Object.entries(sheets).map(([k,s])=>[k,s.R]))));
 if(u.pathname==='/cmd'){const s=sheets.saves,row=s.R.findIndex(x=>x[0]===u.searchParams.get('c'))+1;s.R[row-1][5]=u.searchParams.get('x');if(u.searchParams.get('e')!=='0')ctx.onEdit({range:s.getRange(row,6)});return r.end(JSON.stringify(s.R[row-1].map(x=>String(x).slice(0,60))))}
 if(u.pathname==='/del'){const s=sheets.saves,i=s.R.findIndex(x=>x[0]===u.searchParams.get('c'));s.R.splice(i,1);return r.end('ok')}
 if(u.pathname==='/')return r.setHeader('Content-Type','text/html; charset=utf-8'),r.end(html);
 const f='/tmp/vortex-test'+u.pathname;fs.existsSync(f)?r.end(fs.readFileSync(f)):(r.statusCode=404,r.end())})}).listen(8123);
