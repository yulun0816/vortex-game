const http=require('http'),fs=require('fs'),vm=require('vm');
const sheets={};const mkS=n=>{const R=[];return{n,R,getName:()=>n,appendRow:r=>R.push(r.map(fix)),setFrozenRows(){},getMaxRows:()=>1000,getLastRow:()=>R.length,hideColumns(){},setColumnWidth(){},deleteRow:i=>R.splice(i-1,1),
 getDataRange(){return this.getRange(1,1,R.length,Math.max(1,...R.map(r=>r.length)))},
 getRange(r,c,nr=1,nc=1){const s=this;return{getSheet:()=>s,getRow:()=>r,getColumn:()=>c,getNumRows:()=>nr,getNumColumns:()=>nc,setWrapStrategy(){return this},setDataValidation(){return this},getValues:()=>Array.from({length:nr},(_,i)=>Array.from({length:nc},(_,j)=>(R[r-1+i]||[])[c-1+j]??'')),setValues(v){v.forEach((row,i)=>row.forEach((x,j)=>{while(R.length<r+i)R.push([]);R[r-1+i][c-1+j]=fix(x)}))},setValue(x){this.setValues([[x]])}}}}};
const fix=x=>{if(typeof x==='string'){if(x.length>50000)throw Error('cell too long');if(x[0]==="'")return x.slice(1);if(/^[=]/.test(x))throw Error('formula! '+x)}return x};
const ss={getSheetByName:n=>sheets[n]||null,insertSheet:n=>sheets[n]=mkS(n),getSpreadsheetTimeZone:()=>'Asia/Taipei'};
const cache={};const dv={requireValueInList(){return this},setAllowInvalid(){return this},build(){return{}}};
const ctx=vm.createContext({console,SpreadsheetApp:{getActiveSpreadsheet:()=>ss,WrapStrategy:{CLIP:1},newDataValidation:()=>dv},ContentService:{createTextOutput:t=>({t,setMimeType(){return this}}),MimeType:{JSON:1}},CacheService:{getScriptCache:()=>({get:k=>null,put(){} })},LockService:{getScriptLock:()=>({waitLock(){},releaseLock(){}})},Utilities:{formatDate:d=>d.toISOString().slice(5,16)}});
vm.runInContext(fs.readFileSync(__dirname+'/../apps-script/Code.gs','utf8'),ctx);
let mode='ok';const html=fs.readFileSync('/tmp/vortex-test/github.html','utf8').replace("const API_URL=''","const API_URL='http://localhost:8123/exec'");
http.createServer((q,r)=>{let b='';q.on('data',d=>b+=d);q.on('end',()=>{const u=new URL(q.url,'http://x');r.setHeader('Access-Control-Allow-Origin','*');
 if(u.pathname==='/exec'){if(mode==='down'){r.statusCode=500;return r.end('x')}
  if(mode==='old'&&/"a":"(sync|load|save)"/.test(b))return r.end('{"error":"unknown action"}');
  const o=q.method==='POST'?ctx.doPost({postData:{contents:b}}):ctx.doGet({parameter:Object.fromEntries(u.searchParams)});return r.end(o.t)}
 if(u.pathname==='/mode'){mode=u.searchParams.get('m');return r.end('ok')}
 if(u.pathname==='/dump')return r.end(JSON.stringify(Object.fromEntries(Object.entries(sheets).map(([k,s])=>[k,s.R]))));
 if(u.pathname==='/cmd'){const s=sheets.saves,row=s.R.findIndex(x=>x[0]===u.searchParams.get('c'))+1;s.R[row-1][5]=u.searchParams.get('x');if(u.searchParams.get('e')!=='0')ctx.onEdit({range:s.getRange(row,6)});return r.end(JSON.stringify(s.R[row-1].map(x=>String(x).slice(0,60))))}
 if(u.pathname==='/del'){const s=sheets.saves,i=s.R.findIndex(x=>x[0]===u.searchParams.get('c'));s.R.splice(i,1);return r.end('ok')}
 if(u.pathname==='/')return r.setHeader('Content-Type','text/html; charset=utf-8'),r.end(html);
 const f='/tmp/vortex-test'+u.pathname;fs.existsSync(f)?r.end(fs.readFileSync(f)):(r.statusCode=404,r.end())})}).listen(8123);
