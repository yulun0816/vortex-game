/* ---------- story mode ---------- */
const sT=(k,c,bx,by,hp=1)=>({k,c,bx,by,hp,mhp:hp,lit:0,glow:0});
const sBoss=(id,hp)=>{const B=BOSS.find(b=>b.id===id);if(id==='twins')[-1,1].forEach(side=>{const h=Math.round(hp*.55);S.tg.push({k:'boss',bt:id,side,bx:W/2,by:150,x:W/2,y:150,r:34,hp:h,mhp:h,lit:0,glow:0,ps:150,ts:8})});else if(id==='dragon')for(let i=5;i>=0;i--){const h=Math.round(hp*(i?.22:.3));S.tg.push({k:'boss',bt:'dragon',seg:i,bx:W/2,by:150,x:W/2,y:150,r:i?24:32,hp:h,mhp:h,lit:0,glow:0,ps:i?50:100,ts:i?2:5})}else S.tg.push({k:'boss',bt:id,bx:W/2,by:140,x:W/2,y:140,r:id==='mother'?48:44,hp,mhp:hp,lit:0,glow:0,spT:2,roar:5});S.bossT=3;if(id==='king')S.cl.push({x:80,y:220,s:60});BST[id]=BST[id]||{k:0};if(!BST[id].s){BST[id].s=1;store.set('vortex_bst',BST)}texts.push({x:W/2,y:320,s:B.n+'出現！',l:1.9,c:'#ffd45a',big:1});texts.push({x:W/2,y:350,s:B.tip,l:2.2,c:'#fff3d0'})};
const SMAP={r:['n','r',1],g:['n','g',1],R:['n','r',2],G:['n','g',2],'3':['n','r',3],i:['ice',null,1],b:['boom',null,1],e:['elite','g',3],x:['bad',null,1]};
const SCN={
 temple:{n:'廟口夜市',sky:['#2a0f2a','#6a1f3a','#c8553a'],css:'linear-gradient(#2a0f2a,#6a1f3a 55%,#c8553a)',draw(){
   g.fillStyle='rgba(30,8,20,.85)';g.beginPath();g.moveTo(0,H);g.lineTo(0,600);g.lineTo(60,600);g.lineTo(60,575);g.quadraticCurveTo(90,560,40,548);g.lineTo(200,540);g.lineTo(360,548);g.quadraticCurveTo(310,560,340,575);g.lineTo(340,600);g.lineTo(W,600);g.lineTo(W,H);g.fill();
   g.fillRect(150,520,100,22);g.beginPath();g.moveTo(130,524);g.quadraticCurveTo(200,505,270,524);g.fill();
   g.strokeStyle='rgba(255,210,150,.35)';g.lineWidth=1;g.beginPath();g.moveTo(0,470);g.quadraticCurveTo(200,520,W,470);g.stroke();
   for(let i=0;i<9;i++){const x=20+i*45,y=470+Math.sin(i/8*Math.PI)*25*1.6;g.fillStyle=`rgba(255,${120+(i%2)*80},60,${.55+.25*Math.sin(T*2+i)})`;g.beginPath();g.ellipse(x,y+6,6,5,0,0,7);g.fill()}}},
 moon:{n:'月球表面',sky:['#05071a','#16204a','#3a4f86'],css:'linear-gradient(#05071a,#16204a 55%,#3a4f86)',draw(){
   g.fillStyle='rgba(255,246,214,.9)';g.beginPath();g.arc(300,380,70,0,7);g.fill();g.fillStyle='rgba(220,205,170,.6)';for(const[a,b,r]of[[280,360,12],[318,398,9],[296,404,6]]){g.beginPath();g.arc(a,b,r,0,7);g.fill()}
   g.fillStyle='rgba(255,246,214,.12)';g.beginPath();g.arc(300,380,110,0,7);g.fill();
   g.fillStyle='rgba(150,160,190,.75)';g.beginPath();g.moveTo(0,H);for(let x=0;x<=W;x+=20)g.lineTo(x,596-Math.sin(x/90)*10);g.lineTo(W,H);g.fill();
   g.fillStyle='rgba(90,100,135,.7)';for(const[a,b,r]of[[60,615,18],[210,625,26],[340,612,14]]){g.beginPath();g.ellipse(a,b,r,r*.35,0,0,7);g.fill()}}}};
const STORY=[
 {boss:'king',sc:'temple',t:'燈籠王罷工事件',rw:'story1',
  intro:[['lan','小風！大事不好了！','shock'],['me','怎樣？元宵節的湯圓被吃光了嗎？','shock'],['lan','比那個還嚴重！天上的燈籠全部罷工，一盞都不亮！','shock'],['me','燈籠也有勞基法喔？','smug'],['lan','是燈籠王啦！他說今年元宵節他要當主角，誰都不准比他亮。','meh'],['me','……這是什麼國中生發言。','meh'],['lan','快颳起你的風，把我們天燈送上去，把燈籠一盞一盞點回來！','smug'],['me','好啦好啦，手指一直畫圈，放開就甩出去對吧？我轉轉轉——','happy']],
  pre:[['king','哼哼哼，區區一陣小旋風，也敢來挑戰本王？'],['me','你頭上那頂皇冠……是紙糊的吧？','smug'],['king','這、這是限量版！手工的！','a'],['lan','小心！他會吐雷雲，天燈碰到雲就會被吃掉！','shock'],['king','看招——呸！','a'],['me','……好噁。','meh']],
  outro:[['king','嗚嗚……本王只是想被大家拍照打卡而已……','d'],['me','早說嘛，大家本來就會拍你啊，你最大顆耶。','happy'],['king','真、真的嗎？'],['lan','真的啦，你只要不要亂吐雲就好。','meh'],['king','好吧……那本王就勉強恢復營業。對了，月亮上那隻兔子最近也怪怪的。'],['me','怎麼每個都怪怪的啦！','shock']],
  st:[{n:'暖身一下',time:24,w:0,rows:['rgrgrg','grgrgr'],say:'先把燈籠全部點亮！'},
      {n:'同色加分',time:25,w:0,rows:['rrrrrr','gggggg','rrrrrr'],say:'同顏色的天燈打同顏色燈籠，分數更高'},
      {n:'省著點甩',fl:10,w:1,rows:['rgrgrg','grgrgr','rgrgrg'],say:'這關只能甩 10 次！',dlg:[['lan','糟糕，天燈庫存快不夠了！','shock'],['me','那怎麼辦？'],['lan','省著點用！這關只能甩 10 次！','smug'],['me','怎麼突然變成理財節目？','meh']]},
      {n:'硬脾氣燈籠',time:26,w:2,rows:['rRgGrg','gbgrbr','RgrGgr'],say:'外框越多圈，要打越多下'},
      {n:'雷雲來了',time:24,w:2,cl:2,rows:['grgrgr','rgbgrg','grgrgr'],say:'天燈碰到雷雲會被吃掉，繞開它'},
      {n:'一甩多盞',fl:11,w:3,rows:['RGRGRG','gbgrbg','rgrgrg'],say:'吸滿一點再甩，一次打一排'},
      {n:'跳舞燈籠',time:28,w:3,mods:['swift'],rows:['rgrgrg','grgrgr','rgrgrg'],say:'燈籠晃得很大，抓準時機',dlg:[['me','這些燈籠怎麼晃那麼大力？'],['lan','燈籠王在下面放音樂，大家都在跳舞。','happy'],['me','……跳什麼舞？'],['lan','好像是電音三太子。','smug'],['me','很會欸。','happy']]},
      {n:'戴墨鏡的小弟',time:29,w:4,rows:['rgxgrg','grgrxr','xgrgrg','grgrgr'],say:'黑燈籠：先用手指劃一下剪掉',dlg:[['lan','注意！黑色那幾盞是燈籠王的小弟，打到會被扣時間！','shock'],['lan','先用手指劃一下，把線剪斷，他們就掉下去了。','happy'],['me','小弟還戴墨鏡耶。','shock'],['lan','很潮吧。','smug'],['me','不要羨慕他們！','shock']]},
      {n:'最後的防線',fl:11,w:4,cl:1,rows:['RgRgRg','gbgGbg','rGrgrG','grgrgr'],say:'過了這關就是燈籠王'},
      {n:'對決燈籠王',time:52,w:3,boss:'king',hp:32,rows:['r.g.r.']}]},
 {boss:'rabbit',sc:'moon',t:'月兔的冰麻糬',rw:'story2',
  intro:[['lan','好冷……月亮附近怎麼都結冰了？','shock'],['me','這些藍色燈籠用暖風打不動欸。','shock'],['lan','逆時針畫圈就是冷風！以冷制冷！','smug'],['me','這是什麼物理？','meh'],['lan','遊戲物理。','meh'],['me','……好喔。','meh']],
  pre:[['rabbit','你們好吵喔，我在搗麻糬耶。','a'],['me','你搗麻糬幹嘛把全部燈籠冰起來？','smug'],['rabbit','冰過的麻糬比較Q啊。'],['lan','……好像有點道理。','meh'],['me','沒有道理！','shock'],['rabbit','想抓我？我可是會瞬間移動的喔～']],
  outro:[['rabbit','好啦好啦，不冰了。請你們吃麻糬。','d'],['me','……這顆還是冰的。','meh'],['rabbit','Q吧？'],['lan','話說，聽說天上有條龍跳舞跳到停不下來……','happy'],['me','那是下一章的事！我要先去烤麻糬！','happy']],
  st:[{n:'冰燈籠來了',time:24,w:1,rows:['igigig','gigigi'],say:'藍色冰燈籠要用冷風（逆時針畫圈）'},
      {n:'冷熱交替',time:24,w:2,rows:['iiiiii','gggggg','iiiiii'],say:'冷風打冰的，暖風打金的'},
      {n:'月球物價',fl:12,w:2,rows:['igrigr','rgirgi','igrigr'],say:'只能甩 12 次！',dlg:[['me','又要省天燈了？'],['lan','月球物價很高。','meh'],['me','你們天燈也要繳房租喔？','shock']]},
      {n:'精英出沒',time:32,w:3,rows:['grgrgr','g.e.e.','rgrgrg'],say:'戴皇冠的精英燈籠會跑，要打 3 下'},
      {n:'偷關燈',time:34,w:3,mods:['fade'],rows:['igigig','grgrgr','gigigi'],say:'點亮的燈籠 8 秒後會熄，要快！',dlg:[['lan','月亮上的燈點亮一下就會熄……','shock'],['me','是電費太貴嗎？','smug'],['lan','是兔子在偷關燈省電。','meh'],['me','月球物價真的很高。','meh']]},
      {n:'月面側風',fl:15,w:4,mods:['gust'],rows:['iGiGiG','grbrgr','GiGiGi'],say:'下面的天燈會被風吹著跑',dlg:[['me','怎麼有風？月亮上不是沒有空氣嗎？'],['lan','遊戲物理。','meh'],['me','你每次都這樣講！','shock']]},
      {n:'鐵甲冰宮',time:40,w:4,mods:['iron'],rows:['igigig','gigigi','igigig'],say:'每盞燈籠都多一層外框'},
      {n:'晃動的月光',time:40,w:5,mods:['swift'],cl:1,rows:['iirrii','ggeegg','iirrii'],say:'晃很大又有精英，冷靜'},
      {n:'兔子的陷阱',fl:12,w:5,rows:['ixgigx','gieig.','xigigi','gigigi'],say:'黑燈籠和精英一起來'},
      {n:'抓住月兔',time:54,w:5,boss:'rabbit',hp:36,rows:['i.i.i.']}]}];
const NEWCH=[
 {boss:'dragon',sc:'parade',t:'停不下來的舞龍',rw:'story3',
  intro:[['lan','小風！前面廟會的舞龍燈跳舞跳到停不下來了！','shock'],['me','停不下來？那不是很嗨嗎？','smug'],['lan','他已經連跳三天三夜，整條街的燈籠都被他甩得亂飛！','shock'],['me','……這是什麼耐力。','meh'],['lan','而且他一跳鞭炮就跟著炸，小心點！','smug']],
  pre:[['dragon','嘿咻！嘿咻！你們也一起來跳啊！'],['me','你可以先停下來嗎？','meh'],['dragon','不行！我一停下來就會……','a'],['lan','就會怎樣？','shock'],['dragon','就會想睡覺！'],['me','那就去睡啊！','shock']],
  outro:[['dragon','呼……呼……終於可以休息了……','d'],['me','你到底為什麼要一直跳？','meh'],['dragon','因為大家說舞龍要跳到天亮才吉利……','d'],['lan','是跳到天亮，不是跳到第四天的天亮啦。','meh'],['dragon','原來如此！那我睡一下。對了，山上好像下雪了……'],['me','台灣哪來的雪啦！','shock']],
  st:[{n:'鞭炮開場',time:24,w:4,rows:['rbrgbg','grgrgr','gbrgbr'],say:'打中鞭炮會炸亮周圍的燈籠'},
      {n:'長龍隊伍',time:32,w:4,rows:['rrrrrr','gggggg','rrrrrr','gggggg'],say:'綁繩子的燈籠：手指劃過去砍斷',dlg:[['lan','那幾盞燈籠被舞龍的繩子纏住了，打不動！','shock'],['me','那怎麼辦？','shock'],['lan','用手指像刀一樣，唰！劃過去就斷了。','smug'],['me','我什麼時候變成劍客了？','meh']]},
      {n:'鞭炮省著點',fl:5,w:4,rows:['gbrgbr','rgrgrg','brgbrg'],say:'鞭炮要好好利用',dlg:[['lan','鞭炮要好好利用，打一個炸一片！','happy'],['me','這不就是過年的精神嗎？','happy']]},
      {n:'厚皮燈籠',time:33,w:5,rows:['RGRGRG','gbgbgb','GRGRGR'],say:'外框越多圈越硬'},
      {n:'雷雲遊行',time:30,w:5,cl:2,rows:['rgbgrg','grgrgr','rgrbrg'],say:'雷雲會吃掉天燈'},
      {n:'扭來扭去',time:24,w:5,mods:['swift'],rows:['rgrgrg','gbgbgb','rgrgrg'],say:'燈籠晃得很大',dlg:[['me','燈籠怎麼也跟著扭來扭去？','shock'],['lan','被舞龍帶動氣氛了。','meh'],['me','氣氛也太好了吧！','meh']]},
      {n:'精英鼓手',time:35,w:6,rows:['grgrgr','.e..e.','rgbgrg','grgrgr'],say:'精英燈籠要打 3 下'},
      {n:'連環炮',fl:8,w:6,rows:['bRbGbR','grgrgr','RbGbRb'],say:'讓鞭炮一路炸過去'},
      {n:'遊行終點',time:44,w:6,mods:['iron'],cl:1,rows:['rgbgrg','grgrgr','rgrgrg'],say:'過了這關就是舞龍燈'},
      {n:'對決舞龍燈',time:54,w:5,boss:'dragon',hp:34,rows:['b.b.b.']}]},
 {boss:'ice',sc:'snow',t:'冰雪女王的宴會',rw:'story4',
  intro:[['lan','好冷好冷好冷！合歡山真的下雪了！','shock'],['me','而且燈籠全部結冰了……','shock'],['lan','是冰燈后！她說今年元宵要辦冰燈宴會，全部燈籠都要冰起來。','meh'],['me','冰燈宴會？客人不會冷死嗎？','meh'],['lan','所以客人只有她自己。','smug'],['me','……好孤單的宴會。','meh']],
  pre:[['ice','哼，又來了兩個不請自來的客人。'],['me','我們是來把燈籠解凍的。','smug'],['ice','暖風對我沒用的，嗚呵呵呵～'],['lan','小風，用冷風！逆時針！','smug'],['me','用冷風打冰塊……這次真的是遊戲物理了吧！','shock']],
  outro:[['ice','嗚……我只是想要有人來參加我的宴會……','d'],['me','那妳不要把大家冰起來，大家就會來了啊。','meh'],['ice','真的嗎？那、那我改辦火鍋宴會！'],['lan','這個好！','happy'],['ice','對了，九份老街的走馬燈，聽說轉到頭暈了……'],['me','怎麼又有一個！','shock']],
  st:[{n:'雪地暖身',time:24,w:5,rows:['igigig','gigigi','igigig'],say:'冰燈籠要用冷風（逆時針）'},
      {n:'冰天雪地',time:24,w:5,rows:['iiiiii','iiiiii'],say:'全部都是冰燈籠'},
      {n:'冰雪補給',fl:9,w:5,rows:['igrigr','iiiiii','rgirgi'],say:'冷暖要切換'},
      {n:'冰甲',time:42,w:6,mods:['iron'],rows:['igigig','gigigi','igigig'],say:'燈籠被冰包了一層',dlg:[['lan','這些燈籠被冰包了一層，要多打一下！','shock'],['me','冰塊也有分厚薄喔。','meh']]},
      {n:'暴風雪',time:35,w:6,mods:['gust'],rows:['iGiGiG','GiGiGi','iGiGiG'],say:'下面的天燈會被吹走'},
      {n:'冰上精英',time:30,w:6,rows:['iiiiii','.e..e.','gigigi'],say:'精英燈籠會跑'},
      {n:'凍僵的手指',time:27,w:7,mods:['swift'],rows:['igigig','iibbii','gigigi'],say:'燈籠晃很大',dlg:[['me','我的手指要凍僵了……','shock'],['lan','一直轉就不冷了！','happy'],['me','你是運動教練嗎？','meh']]},
      {n:'冰封雷雲',fl:13,w:7,cl:2,rows:['iRiRiR','RiRiRi','igigig'],say:'只能甩 13 次'},
      {n:'冰宮大門',time:39,w:7,mods:['iron'],rows:['iiiiii','gigigi','iiiiii','gigigi'],say:'過了這關就是冰燈后'},
      {n:'對決冰燈后',time:49,w:6,boss:'ice',hp:30,rows:['i.i.i.']}]},
 {boss:'horse',sc:'oldstreet',t:'轉不停的老街',rw:'story5',
  intro:[['lan','九份老街到了！好多階梯……','meh'],['me','為什麼整條街都在轉？','shock'],['lan','是走馬燈！他轉太快，害整條街的燈籠都跟著暈。','shock'],['me','燈籠也會暈喔？','smug'],['lan','你看那盞，已經在吐了。','meh'],['me','……不要描述得那麼仔細。','meh']],
  pre:[['horse','嘻嘻嘻，轉轉轉～世界在轉～'],['me','你可以轉慢一點嗎？','meh'],['horse','可以啊，可是停下來我就看不到我的馬了！','a'],['lan','他的燈罩有一道縫，只有縫露出來時打得到！','smug'],['me','等縫露出來再打……我懂了！','smug']],
  outro:[['horse','咿……停、停下來了……世界還在轉……','d'],['me','你為什麼一定要一直轉？','meh'],['horse','因為燈罩上的馬會跑啊！停下來牠們就不跑了……','d'],['lan','牠們是畫的啦。','meh'],['horse','……！！','a'],['horse','對了，大稻埕那邊有個金元寶，最近很愛錢……'],['me','下一個是要錢的喔。','meh']],
  st:[{n:'老街階梯',time:25,w:6,rows:['rgrgrg','grgrgr','rgrgrg'],say:'九份到了'},
      {n:'轉暈的燈籠',time:30,w:6,mods:['swift'],rows:['rrgggr','grrrgg','rrgggr'],say:'泡泡裡的燈籠：手指點一下戳破',dlg:[['me','燈籠怎麼包在泡泡裡？','shock'],['lan','有人在老街吹泡泡。點一下就破了！','happy'],['me','……我可以戳一整天。','happy']]},
      {n:'偷偷熄燈',time:24,w:6,mods:['fade'],rows:['rgrgrg','gbgbgb','rgrgrg'],say:'點亮 8 秒後會熄',dlg:[['lan','這裡的燈點亮一下就熄，要快點清！','shock'],['me','老街的電線也太老了吧。','meh']]},
      {n:'限量芋圓',fl:10,w:6,rows:['RgRgRg','gRgRgR','rgrgrg'],say:'只能甩 10 次'},
      {n:'茶樓雷雲',time:33,w:7,cl:2,rows:['grgrgr','rgbgrg','grgrgr','rgrgrg'],say:'繞開雷雲'},
      {n:'頭暈眼花',time:31,w:7,mods:['swift','fade'],rows:['rgrgrg','grgrgr','rgrgrg'],say:'又晃又會熄',dlg:[['me','我也開始暈了……','shock'],['lan','不要看他轉！看燈籠！','smug']]},
      {n:'精英店小二',time:35,w:7,rows:['rgrgrg','e.rg.e','grgrgr'],say:'精英燈籠要打 3 下'},
      {n:'黑燈籠混進來',time:33,w:8,rows:['rgxgrg','grgrxr','xgrgrg','grgrgr'],say:'先把黑燈籠劃掉'},
      {n:'老街盡頭',fl:15,w:8,mods:['iron'],rows:['rgrgrg','gbrgbr','rgrgrg'],say:'過了這關就是走馬燈'},
      {n:'對決走馬燈',time:60,w:7,boss:'horse',hp:30,rows:['r.g.r.']}]},
 {boss:'ingot',sc:'market',t:'年貨大街搶錢記',rw:'story6',
  intro:[['lan','迪化街年貨大街！好熱鬧！','happy'],['me','那些燈籠怎麼都變成金色的？','shock'],['lan','金元寶把燈籠都鍍金了，說這樣比較值錢。','meh'],['me','燈籠值錢有什麼用？','meh'],['lan','可以賣啊。他已經在旁邊擺攤了。','smug'],['me','……也太會做生意了吧！','shock']],
  pre:[['ingot','來喔來喔！金燈籠一盞一萬，買二送一！'],['me','你把整條街的燈籠都拿去賣喔！','shock'],['ingot','做生意嘛，不寒磣！'],['lan','他飛很快，用金色天燈打他傷害加倍！','smug'],['me','用錢打錢？','meh']],
  outro:[['ingot','哎唷……我的金子……都掉光了……','d'],['me','燈籠還給大家，就不跟你計較。','smug'],['ingot','好啦好啦……那這張發票你要不要？'],['lan','……不用。','meh'],['ingot','陽明山那對雙子燈最近吵架吵很兇喔，免費情報。'],['me','終於有一個免費的了。','meh']],
  st:[{n:'年貨大街',time:24,w:7,rows:['gggggg','gggggg','rrrrrr'],say:'金燈籠用金色天燈打最划算'},
      {n:'鍍金燈籠',time:29,w:7,rows:['GGGGGG','gggggg'],say:'鍍金的比較硬'},
      {n:'划算組合',time:34,w:7,rows:['gGgGgG','rgrgrg','GgGgGg'],say:'同色加成',dlg:[['lan','這關金燈籠很多，用金色天燈打比較划算！','smug'],['me','連你也開始算錢了。','meh']]},
      {n:'限量福袋',fl:14,w:7,rows:['GgbgGg','gGgGgG','GgbgGg'],say:'只能甩 14 次'},
      {n:'VIP 包廂',time:41,w:8,rows:['gggggg','e.ee.e','gggggg'],say:'精英燈籠一次 4 個'},
      {n:'討價還價',time:41,w:8,mods:['swift'],rows:['GrGrGr','rGrGrG','GrGrGr'],say:'燈籠晃得很大'},
      {n:'精英大客戶',time:38,w:8,rows:['gegege','gggggg','rgrgrg'],say:'精英燈籠排一排',dlg:[['me','精英燈籠還戴金皇冠，好浮誇。','meh'],['lan','他說那是 VIP 會員。','smug']]},
      {n:'黑心商品',time:24,w:8,rows:['gxgxgx','gggggg','xgxgxg'],say:'黑燈籠是黑心貨，先劃掉'},
      {n:'最後一攤',fl:15,w:9,rows:['3g3g3g','gbgbgb','g3g3g3'],say:'過了這關就是金元寶'},
      {n:'對決金元寶',time:53,w:7,boss:'ingot',hp:44,rows:['g.g.g.']}]},
 {boss:'twins',sc:'sakura',t:'吵架的雙胞胎',rw:'story7',
  intro:[['lan','陽明山的櫻花開了，好漂亮～','happy'],['me','可是為什麼一半燈籠是粉紅色、一半是鐵青色？','shock'],['lan','是雙子燈在吵架，兩邊的燈籠各挺一邊。','meh'],['me','燈籠也要選邊站？','meh'],['lan','現在連櫻花都分兩派了。','shock']],
  pre:[['twins','是她先拿我的蝴蝶結的！','a'],['twins','才沒有！那本來就是我的！','a'],['me','你們兩個是綁同一個蝴蝶結吧……','meh'],['lan','要兩隻一起打倒才算贏喔！','smug'],['twins','哼！誰怕誰！']],
  outro:[['twins','嗚嗚……好痛……','d'],['me','你們為了一個蝴蝶結吵這麼久？','meh'],['twins','因為……我們想要不一樣的蝴蝶結……','d'],['lan','那就一人一個啊。','smug'],['twins','……對耶！'],['me','這也想不到？','shock'],['twins','話說，平溪的天燈母好像在找走丟的小孩……']],
  st:[{n:'櫻花小徑',time:25,w:8,rows:['rggggr','grrrrg','rggggr'],say:'花季到了'},
      {n:'左右對稱',time:37,w:8,rows:['RgrrgR','gRggRg','RgrrgR'],say:'兩邊一樣多'},
      {n:'兩派人馬',time:28,w:8,rows:['rrrggg','rrrggg','rrrggg'],say:'左紅右金',dlg:[['me','這邊的燈籠排得左右對稱耶。','smug'],['lan','雙子燈的強迫症。','meh']]},
      {n:'互相吹氣',fl:9,w:8,mods:['gust'],rows:['rgrgrg','grgrgr','rgrgrg'],say:'只能甩 9 次'},
      {n:'花瓣雨',time:28,w:9,cl:2,rows:['grbbrg','rgrgrg','grbbrg'],say:'繞開雷雲'},
      {n:'吵架升級',time:28,w:9,mods:['gust','swift'],rows:['rgrgrg','grgrgr','rgrgrg'],say:'又吹又晃',dlg:[['lan','颳起風了！是他們在互相吹氣！','shock'],['me','幼稚！','meh']]},
      {n:'雙精英',time:41,w:9,rows:['e....e','rgrgrg','grgrgr'],say:'左右兩隻精英'},
      {n:'冷戰',time:30,w:9,rows:['iiirrr','iiiggg','iiirrr'],say:'一邊冷一邊熱'},
      {n:'和好前夕',fl:16,w:10,mods:['iron'],rows:['RgrrgR','gbRRbg','RgrrgR'],say:'過了這關就是雙子燈'},
      {n:'對決雙子燈',time:56,w:8,boss:'twins',hp:44,rows:['r.gg.r']}]},
 {boss:'mother',sc:'pingxi',t:'天燈母找小孩',rw:'story8',
  intro:[['lan','回到平溪了！這裡是天燈的故鄉！','happy'],['me','……天燈仔，你在哭嗎？','shock'],['lan','沒有，是燈油跑進眼睛。','meh'],['lan','天燈母是所有天燈的媽媽，她的小孩都不見了，現在很緊張……','shock'],['me','所以她把天上的燈籠都抓走了？','shock'],['lan','她以為燈籠是她的小孩。','meh']],
  pre:[['mother','是誰！是誰帶走我的寶貝！','a'],['lan','媽……','shock'],['mother','……天燈仔？你這陣子跑哪去了？！','a'],['lan','我、我在幫小風點燈籠……','meh'],['mother','先給我過來！其他小孩都會保護我，你們打不到的！'],['me','她會放小天燈當擋箭牌，先把小的清掉！','smug']],
  outro:[['mother','唉……原來大家都長大了，會自己飛了……','d'],['lan','媽，我們每年元宵都會回來啦。','happy'],['mother','好……那你要記得吃飽、穿暖、不要燒太快……'],['me','好有媽媽的感覺。','meh'],['mother','對了，天上的雷公燈最近脾氣很差，你們小心點。']],
  st:[{n:'天燈故鄉',time:28,w:9,rows:['rgrgrg','grgrgr','rgrgrg','grgrgr'],say:'平溪到了'},
      {n:'放天燈',fl:6,w:9,rows:['rgrgrg','gbgbgb','rgrgrg'],say:'只能甩 6 次'},
      {n:'天燈被收走',fl:14,w:9,rows:['RgRgRg','gRgRgR','rgrgrg'],say:'只能甩 14 次',dlg:[['lan','天燈母把天燈都收走了，這關只能省著用！','shock'],['me','那你怎麼還在？','smug'],['lan','我躲起來了。','meh']]},
      {n:'小天燈護衛',time:45,w:10,rows:['grgrgr','ereere','grgrgr'],say:'精英燈籠一次 4 個'},
      {n:'平溪鐵道',time:28,w:10,mods:['swift'],cl:1,rows:['rgrgrg','grgrgr','rgbbrg'],say:'燈籠晃得很大'},
      {n:'燈火闌珊',time:29,w:10,mods:['fade'],rows:['rgrgrg','gbgbgb','rgrgrg','grgrgr'],say:'點亮 8 秒後會熄'},
      {n:'媽媽的叮嚀',fl:13,w:10,mods:['gust'],rows:['RGRGRG','gbgbgb','GRGRGR'],say:'只能甩 13 次',dlg:[['me','天燈仔，你是不是也是她的小孩？','smug'],['lan','……我是喔。','meh'],['me','那你怎麼不早說！','shock']]},
      {n:'願望滿天',time:44,w:11,rows:['3g3g3g','gxgxgx','g3g3g3'],say:'先把黑燈籠劃掉'},
      {n:'最後一盞',fl:18,w:11,mods:['iron'],rows:['rgrgrg','gbgbgb','rgrgrg','grgrgr'],say:'過了這關就是天燈母'},
      {n:'對決天燈母',time:60,w:9,boss:'mother',hp:40,rows:['r....r']}]},
 {boss:'thunder',sc:'storm',t:'雷公燈的起床氣',rw:'story9',
  intro:[['lan','我們飛到雲上面了！','shock'],['me','轟隆隆的……這是什麼聲音？','shock'],['lan','是雷公燈在打呼。','meh'],['me','打呼也會打雷喔！','shock'],['lan','他被吵醒會很生氣，所以我們要小聲……','smug'],['me','……你剛剛那句就很大聲。','meh']],
  pre:[['thunder','誰！誰吵我睡覺！','a'],['me','是天燈仔。','smug'],['lan','喂！','shock'],['thunder','我的護盾亮起來的時候，你們什麼都打不到！哇哈哈！'],['lan','等護盾消失再打！','smug']],
  outro:[['thunder','哎唷……好啦好啦，我醒了……','d'],['me','你為什麼要把燈籠都打掉？','meh'],['thunder','太亮了啦！我睡覺要關燈！','a'],['lan','……那你戴眼罩啊。','meh'],['thunder','……好主意。最後提醒你們，舞獅燈在燈會主場，他是最強的。'],['me','終於要最後一關了！','happy']],
  st:[{n:'雲上散步',time:26,w:10,cl:2,rows:['rgrgrg','grgrgr','rgrgrg'],say:'雷雲會吃掉天燈'},
      {n:'轟隆隆',time:44,w:10,cl:3,rows:['RgRgRg','gRgRgR','rgrgrg'],say:'雷雲變多了'},
      {n:'雷雲變多',time:31,w:10,cl:3,mods:['swift'],rows:['rgbgrg','grgrgr','rgbgrg'],say:'又晃又有雷雲',dlg:[['lan','雷雲越來越多了！天燈碰到會被吃掉！','shock'],['me','雲也太愛吃了吧。','meh']]},
      {n:'閃電省著用',fl:6,w:11,cl:2,rows:['rgrgrg','gbgbgb','rgrgrg'],say:'只能甩 6 次'},
      {n:'雷陣雨',time:39,w:11,cl:3,mods:['gust'],rows:['igigig','grgrgr','gigigi'],say:'冰燈籠要用冷風'},
      {n:'鐵雲',time:57,w:11,cl:2,mods:['iron'],rows:['rgrgrg','grgrgr','rgrgrg'],say:'燈籠多一層外框'},
      {n:'穿雲箭',time:50,w:11,cl:4,rows:['grgrgr','e.gr.e','rgrgrg'],say:'4 朵雷雲',dlg:[['me','雷雲一直跟著我們……','shock'],['lan','有穿雲箭組合的話可以直接穿過去喔！','smug']]},
      {n:'黑雲壓境',time:37,w:12,cl:3,rows:['rxrgxg','grgrgr','xgrgrx'],say:'先把黑燈籠劃掉'},
      {n:'風暴之眼',fl:19,w:12,cl:3,rows:['RgRgRg','gbgbgb','gRgRgR','rgrgrg'],say:'過了這關就是雷公燈'},
      {n:'對決雷公燈',time:60,w:10,boss:'thunder',hp:38,rows:['r.g.r.']}]},
 {boss:'lion',sc:'festival',t:'元宵燈會大決戰',rw:'story10',
  intro:[['lan','台灣燈會主場到了！今天就是元宵節！','happy'],['me','可是主燈還沒亮……','shock'],['lan','舞獅燈占據了主燈台，說他才是今年的主燈！','shock'],['me','又來一個想當主角的……','meh'],['lan','而且之前的燈籠王們都來幫忙了！','happy'],['me','什麼？他們都來了？','shock']],
  pre:[['lion','吼！！誰敢上我的主燈台！','a'],['me','是我們！我們來點亮今年的元宵！','smug'],['lion','哼，舞獅要配鑼鼓！你們有嗎？'],['lan','雷公燈！','shock'],['me','……他真的在後面打鼓耶。','meh'],['lion','好！那就來真的吧！吼——！','a']],
  outro:[['lion','吼……嗚……輸了……','d'],['me','你為什麼想當主燈？','meh'],['lion','因為每年大家只跟主燈拍照，舞獅只能在旁邊跳……','d'],['lan','燈籠王也說過一樣的話耶。','smug'],['me','那今年就大家一起當主燈吧！','happy'],['lion','……一起？'],['lan','小風，你看！所有燈籠都亮起來了！','happy'],['me','元宵節快樂！','happy']],
  st:[{n:'燈會開幕',time:24,w:11,rows:['rgrgrg','gbgbgb','rgrgrg','grgrgr'],say:'最終章開始'},
      {n:'人山人海',time:51,w:11,rows:['3G3G3G','grgrgr','G3G3G3'],say:'燈籠都很硬'},
      {n:'全台燈籠',fl:9,w:11,rows:['igrigr','gbgbgb','rigrig'],say:'只能甩 9 次',dlg:[['me','這關的燈籠好多……','shock'],['lan','因為是燈會，全台灣的燈籠都在這！','smug']]},
      {n:'冰火交加',time:44,w:12,mods:['iron'],rows:['iiiggg','gggiii','iiiggg'],say:'冷暖要切換'},
      {n:'花車遊行',time:27,w:12,mods:['swift'],cl:2,rows:['rbgbrg','grgrgr','gbrbgr'],say:'又晃又有雷雲'},
      {n:'燈籠王應援團',time:48,w:12,rows:['e.ee.e','rgrgrg','grgrgr'],say:'精英燈籠一次 4 個',dlg:[['lan','燈籠王他們在旁邊幫你加油喔！','happy'],['me','……他們只是在吃雞排吧。','meh']]},
      {n:'黑燈籠搗蛋',fl:9,w:12,mods:['gust'],rows:['xgrgrx','grgrgr','rxgrxg'],say:'只能甩 9 次'},
      {n:'主燈台前',time:60,w:13,mods:['fade'],cl:2,rows:['RGRGRG','gbgbgb','GRGRGR','rgrgrg'],say:'點亮 8 秒後會熄',dlg:[['me','快到主燈台了！','smug'],['lan','小心，舞獅燈一吼，你吸住的天燈都會被吹散！','shock']]},
      {n:'最後的考驗',fl:20,w:13,mods:['swift'],rows:['3g3g3g','gegege','g3g3g3'],say:'過了這關就是舞獅燈'},
      {n:'對決舞獅燈',time:58,w:11,boss:'lion',hp:50,rows:['b.r.g.']}]}];
const mkScene=(n,sky,gnd,deco)=>({n,sky,css:`linear-gradient(${sky[0]},${sky[1]} 55%,${sky[2]})`,draw(){g.fillStyle=gnd;g.beginPath();g.moveTo(0,H);for(let x=0;x<=W;x+=20)g.lineTo(x,600-Math.sin(x/60+n.length)*14);g.lineTo(W,H);g.fill();deco&&deco()}});
Object.assign(SCN,{
 parade:mkScene('廟會遊行',['#2a0a1a','#7a1a2a','#e0603a'],'rgba(40,8,16,.85)',()=>{for(let i=0;i<8;i++){g.fillStyle=`rgba(255,${150+(i%2)*80},60,.7)`;g.beginPath();g.arc(30+i*50,560+Math.sin(T*3+i)*6,7,0,7);g.fill()}}),
 snow:mkScene('合歡山雪景',['#0a1a3a','#3a5a8a','#bcd8f0'],'rgba(235,245,255,.92)',()=>{g.fillStyle='rgba(255,255,255,.8)';for(let i=0;i<30;i++){g.beginPath();g.arc((i*53+T*20)%W,(i*97+T*40)%H,1.8,0,7);g.fill()}}),
 oldstreet:mkScene('九份老街',['#1a0f2a','#4a2a4a','#b05a3a'],'rgba(30,14,20,.88)',()=>{for(let i=0;i<6;i++){g.fillStyle='rgba(255,90,60,.75)';g.beginPath();g.ellipse(40+i*64,520+(i%2)*20,8,10,0,0,7);g.fill()}}),
 market:mkScene('迪化街年貨大街',['#2a120a','#7a3a1a','#e0a040'],'rgba(50,20,8,.88)',null),
 sakura:mkScene('陽明山花季',['#2a1a3a','#7a4a7a','#f0a0c0'],'rgba(60,30,50,.85)',()=>{g.fillStyle='rgba(255,190,210,.8)';for(let i=0;i<20;i++){g.beginPath();g.ellipse((i*67+T*15)%W,(i*83+T*25)%H,3,2,i,0,7);g.fill()}}),
 storm:mkScene('雷雨雲端',['#0a0a1a','#2a2a4a','#5a5a7a'],'rgba(90,90,120,.85)',()=>{if(Math.random()<.01){g.fillStyle='rgba(255,255,220,.25)';g.fillRect(0,0,W,H)}}),
 festival:mkScene('元宵燈會',['#1a0a2a','#5a1a4a','#f07a3a'],'rgba(40,10,30,.85)',()=>{g.fillStyle='rgba(255,220,120,.85)';g.beginPath();g.ellipse(W/2,520,40,50,0,0,7);g.fill()})});
SCN.pingxi=SCN.pingxi||mkScene('平溪天燈',['#120a2a','#4a2a5a','#d0704a'],'rgba(30,14,30,.85)',null);
STORY.push(...NEWCH);
/* 特殊目標關：one 一甩點亮 n 盞、pf 完美放手 n 次、chain 連爆 n 盞、keep 每隔幾秒熄 n 盞、escort 護送小天燈（n 朵雷雲）。[種類, n, 秒數, 要做到幾次] */
const GOALS={'0-5':['one',10,20,2],'0-8':['pf',3,20,1],'1-4':['keep',3,34,1],'1-7':['one',12,26,3],'2-2':['chain',15,20,2],'2-4':['escort',4,45,1],'2-7':['chain',18,31,3],'3-2':['pf',4,26,1],'3-4':['escort',4,45,1],'4-2':['keep',4,20,1],'4-4':['escort',4,45,1],'4-8':['one',13,36,3],'5-2':['one',13,32,3],'5-3':['pf',5,27,1],'6-3':['pf',5,36,1],'6-4':['escort',5,45,1],'7-1':['escort',5,45,1],'7-5':['keep',4,52,1],'7-7':['one',15,30,3],'8-1':['escort',5,45,1],'8-3':['pf',6,40,1],'8-8':['keep',3,52,1],'9-1':['one',15,59,3],'9-4':['chain',20,58,3],'9-7':['keep',3,37,1]};
const GSAY={one:(n,k)=>`一次甩出點亮 ${n} 盞，做到 ${k} 次`,pf:n=>`完美放手 ${n} 次（龍捲風變綠時再放）`,chain:(n,k)=>`連爆 ${n} 盞，做到 ${k} 次`,keep:()=>'燈籠會一直熄掉，要讓整片同時亮著',escort:()=>'手指劃散雷雲，護送小天燈升空'};
for(const k in GOALS){const[c,i]=k.split('-'),[t,n,tm,x]=GOALS[k],st=STORY[c].st[i];st.goal={t,n,x};st.time=tm;delete st.fl;st.say=GSAY[t](n,x);
  if(st.mods&&t!=='pf')st.mods=st.mods.filter(m=>m!=='fade'&&m!=='iron');
  if(t==='chain'){st.rows=['rbgrbg','gbrgbr','rgbrgb','bgrbgr'];st.cl=0}
  if(t==='one'){st.rows=['rgrgrg','grbgrg','rgrgbr','grgrgr'];st.cl=0}
  if(t==='escort'){st.rows=[];st.cl=0;st.mods=[]}}
STORY[2].st[4].dlg=[['lan','等一下！有一盞小天燈迷路了，他想回天上！','shock'],['me','上面全是雷雲耶。','shock'],['lan','所以要靠你啊。用手指把他路上的雷雲劃散！','happy'],['me','我今天到底要當幾種角色……','meh']];
STORY[0].st[5].dlg=[['lan','這關不用全部打亮，只要一次甩出去點亮很多盞！','happy'],['me','一次很多盞？','shock'],['lan','吸飽飽再甩，懂嗎？','smug']];
/* 每章的招牌機關；第 9、11 章之後混搭。st.mx 機關、st.wv 波數 */
const SIG=['','ghost','sink','door','spin','lock','twin','','strike',''];
STORY.forEach((ch,c)=>{const old=[...new Set(SIG.slice(1,c).filter(Boolean))];ch.st.forEach((st,i)=>{const gt=st.goal&&st.goal.t,mx=[];st.mx=mx;st.wv=1;
  if(st.boss){if(c===3||c===6)mx.push('door');if(c>=8||c===5)mx.push('strike');st.hp=Math.round(st.hp*(c<2?1.35:1.6));return}
  if(gt!=='escort'&&gt!=='one'&&gt!=='chain'){
    if(SIG[c]&&!(gt&&gt!=='pf'&&SIG[c]==='twin'))mx.push(SIG[c]);
    if(!SIG[c]&&old.length)mx.push(old[(i*2+c)%old.length]);
    if(old.length&&(i>=5||c>=7)&&(i%2||c>=8)){const bad={door:['spin'],spin:['door'],ghost:['twin','strike'],twin:['ghost','lock','sink'],lock:['twin'],strike:['ghost']},q=old.filter(m=>!mx.includes(m)&&!mx.some(x=>(bad[x]||[]).includes(m)));if(q.length)mx.push(q[(i+c)%q.length])}
    if(gt==='keep'&&c<8)mx.length=0;
    if(gt==='pf'||gt==='keep'){const k=mx.indexOf('sink');if(k>=0)mx.splice(k,1)}}
  if(!gt)st.wv=c===0?(i>=4?2:1):c<4?(i>=5?3:2):['4-3','4-5','8-2','8-6','9-8'].includes(c+'-'+i)?2:3;
  const BAD={door:['spin'],spin:['door'],ghost:['twin','strike'],twin:['ghost','lock','sink'],lock:['twin'],strike:['ghost'],sink:['twin']},okx=(a,b)=>a!==b&&!(BAD[a]||[]).includes(b);
  if(st.wv>1&&c>1&&mx.length){const al=old.filter(m=>m!==mx[0]);st.mxw=[mx.slice(0,c>=8?2:1)];for(let w=1;w<st.wv;w++){const a=i<2&&c<8?mx[0]:al[(i*2+w+c)%al.length],b=okx(a,mx[0])&&(i+c)%2?mx[0]:al.slice((i+w)%al.length).concat(al).find(m=>okx(a,m));
      st.mxw.push(w===2&&(i>=3||c>=8)?b?[a,b]:[a]:[a])}st.mx=st.mxw[0];mx.length=0;mx.push(...st.mx)}
  if(mx.length&&!gt)st.say=mx.length>1?'機關：'+mx.map(m=>MX[m].n).join('＋'):MX[mx[0]].n+'：'+MX[mx[0]].d})});
let MXS=store.get('vortex_mxs',{});function mxTell(){for(const m of S.mx||[]){if((MXS[m]||0)>=4)continue;MXS[m]=(MXS[m]||0)+1;store.set('vortex_mxs',MXS);texts.push({x:W/2,y:348,s:MX[m].n+'：'+MX[m].d,l:2.4,c:'#fff3d0'})}}
const LIM={"0-0":12,"0-1":12,"0-2":7,"0-3":13,"0-4":23,"0-5":15,"0-6":24,"0-7":32,"0-8":18,"0-9":29,"2-0":16,"2-1":28,"2-2":17,"2-3":33,"2-5":39,"2-6":49,"2-7":25,"2-8":68,"2-9":35,"4-0":46,"4-1":56,"4-2":16,"4-3":33,"4-5":73,"4-6":76,"4-7":58,"4-8":26,"4-9":40,"6-0":29,"6-1":36,"6-2":37,"6-3":24,"6-5":40,"6-6":52,"6-7":30,"6-8":41,"6-9":50,"8-0":36,"8-2":78,"8-3":31,"8-4":40,"8-5":55,"8-6":39,"8-7":44,"8-8":73,"8-9":43,"1-0":32,"1-1":30,"1-2":27,"1-3":36,"1-4":27,"1-5":39,"1-6":77,"1-7":23,"1-8":33,"1-9":33,"3-0":36,"3-1":28,"3-2":22,"3-3":51,"3-5":52,"3-6":46,"3-7":44,"3-8":72,"3-9":50,"5-0":30,"5-1":34,"5-2":26,"5-3":24,"5-4":64,"5-5":54,"5-6":52,"5-7":38,"5-8":33,"5-9":28,"7-0":25,"7-2":31,"7-3":51,"7-4":35,"7-5":12,"7-6":30,"7-7":26,"7-8":25,"7-9":28,"9-0":36,"9-1":32,"9-2":22,"9-3":40,"9-4":27,"9-5":45,"9-6":20,"9-7":64,"9-8":27,"9-9":34};
for(const k in LIM){const[c,i]=k.split('-'),st=STORY[c].st[i];if(st.fl)st.fl=LIM[k];else st.time=LIM[k]}
