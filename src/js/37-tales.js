// 每隻夥伴一篇，四節依 bondSteps 解鎖。閱讀紀錄只保存看過的頁碼。
const buddyTales={
 king:['最後一盞燈',
 '夜市收攤了，迷你燈籠王卻守著一盞破燈。小風想替牠換新的，牠趕緊把燈藏進披風裡。',
 '「以前我連王冠都戴不穩，有一晚在山上迷了路。」牠翻過燈底，露出一行歪歪的小字。那是牠第一次寫自己的名字。',
 '那晚，賣茶的婆婆提著這盞燈來找牠。後來婆婆搬到山腰，天一黑，回家的石階就看不清了。',
 '小風托起燈，牠補好最後一道裂縫。石階上傳來熟悉的笑聲。「小王啊，今天換你來接我啦！」'],
 rabbit:['屋瓦上的月亮',
 '小月兔每天都搬一只水碗上屋頂。牠挑一塊最平的瓦片放好，蹲在旁邊，等月亮掉進去。',
 '「弟弟的腳還沒好，爬不上來。我想把月亮端給他。」可牠每跳一步，月亮就碎成一碗銀屑。',
 '小風陪牠練了半夜，最後兩個人都累得躺在院子裡。弟弟推開窗，指著牠們身旁的洗衣盆大叫。',
 '一輪滿月正躺在盆裡。從那天起，院子裡多了三張矮凳。風大的晚上，小風就乖乖坐著，一口氣也不吹。'],
 dragon:['龍尾的秘密',
 '小舞龍轉彎總慢半拍。每次鼓聲一停，牠的尾巴還在巷口，繞著一根舊竹竿打轉。',
 '小風跟過去，才看見竹竿後面有個小女孩。她用報紙糊了一顆龍頭，偷偷跟著隊伍練習。',
 '「我轉得慢一點，她就跟得上。」小舞龍把尾巴上的紅緞帶解下來，請小風送到竹竿後面。',
 '燈會那天，鼓手特地多敲了兩拍。一大一小兩條龍一起鑽出巷口，兩條尾巴打了個漂亮的紅結。'],
 ice:['寄往夏天的信',
 '小冰后收到一封從海邊寄來的信。信裡夾著一粒細沙，還有一句話。「雪摸起來是什麼感覺？」',
 '牠裝了滿盒雪花，跑到山腳卻只剩一盒水。第二次牠把盒子裹進圍巾，結果連圍巾都濕了。',
 '小風找來一張藍紙。小冰后讓雪花停在紙上，沿著六個尖角一刀一刀剪，剪到窗外天都亮了。',
 '海邊又來信了。「我把它掛在電扇前面。今天房間裡下了一整天的雪！」信封裡還有一朵用椰葉剪的雪花。'],
 horse:['多出來的一圈',
 '小走馬燈替車站報時。一圈一分鐘，從沒出過錯。可是每逢星期五，末班車總要多等牠一圈。',
 '小風躲在鐘樓上數。第五十九秒，牠忽然停下來，兩隻耳朵朝著山路，聽一陣急急的腳步聲。',
 '是夜校下課的阿公。以前阿公跑得比牠還快，現在得拄著拐杖，一階一階走。',
 '下個星期五，站長把末班車時刻往後挪了五分鐘。小走馬燈準時跑完最後一圈，還有空陪阿公慢慢走到月台。'],
 ingot:['一枚花不掉的錢',
 '小元寶有枚穿了洞的銅錢，買糖不用，買玩具也不用。每到夜市，牠只拿它敲一敲空碗。',
 '叮。隔壁攤的叔叔送來兩顆湯圓。叮叮。對街的阿姨端來一碗熱茶。小風瞪大眼睛。「這是魔法嗎？」',
 '「這是開飯的暗號呀。」小元寶掀開桌布，底下藏了滿滿一鍋牠從早上就開始煮的芋頭粥。',
 '今天小風也帶了一盤花生。小元寶把銅錢穿上紅線，掛在牠手腕上。「下次換你叫大家吃飯。」'],
 twins:['兩個名字',
 '小雙子總是一起回答問題。小風問誰愛吃甜的，兩個都舉手。問誰偷吃了糖，兩個都把手藏起來。',
 '有天牠們吵著要兩張不同的名牌。一個想叫朝陽，另一個也想叫朝陽。小風只好先剪了兩張圓紙。',
 '等墨乾的時候，一個在紙上畫太陽，另一個畫了一整片被照得閃閃發亮的海。牠們看著彼此的畫，忽然笑了。',
 '「朝陽！」「小海！」這回小風喊一聲，只有一個回頭。直到牠問誰想吃糖，兩個聲音又疊在一起。'],
 mother:['空白的心願',
 '小天燈母保存著一張空白的許願紙。每當有人問起，牠就說，這張要留到所有人的天燈都放完。',
 '小風幫忙收線、摺紙、點燈。最後一盞飛過山頭時，小天燈母已經靠在竹籃邊睡著了。',
 '天亮後，紙上多了一行字。「希望明年有人陪你看第一盞。」小天燈母認得那個被風吹得歪歪的「風」字。',
 '第二年，第一盞天燈升起時，竹籃旁坐著兩個人。這次牠在紙上寫了自己的心願。「明年也坐這裡。」'],
 thunder:['小小聲的雷',
 '小雷公報名參加搖籃曲比賽。牠一敲鼓，整條街的窗戶都跟著響，連睡著的貓也跳上了屋頂。',
 '牠把鼓槌換成棉花，聲音卻小得連自己都聽不見。小風貼近鼓面，聽到裡面有個規律的咚、咚聲。',
 '「是你的心跳。」小雷公抱緊鼓，讓小風把聲音輕輕送到台下。第一排的小寶寶打了個大呵欠。',
 '評審沒宣布名次，因為大家都睡著了。只有那隻貓醒著，牠從屋頂跳下來，窩在鼓邊打起了呼嚕。'],
 lion:['第一個眨眼',
 '小舞獅最怕上台。每次布幕一開，台下幾百雙眼睛望著牠，牠就連怎麼眨眼都忘了。',
 '師父說，先找一雙熟悉的眼睛就好。小風答應坐第一排，還把一條亮黃手帕綁在頭上。',
 '開演前一陣大風，手帕飛走了。小舞獅正著急，忽然看見半空中有一朵小雲，拚命朝牠眨眼睛。',
 '牠眨了回去，又眨一下。台下爆出掌聲。謝幕時，小舞獅特地朝天上鞠了個躬，雲朵也彎成一張笑臉。']
};
const TALE_KEY='vortex_tales';
let taleId='',talePage=0,taleScroll=0;
function taleMask(id){
  const n=store.get(TALE_KEY,null)?.[id];
  return Number.isInteger(n)&&n>=0&&n<=15?n:0
}
function taleButton(id,b){
  const mask=taleMask(id),available=(1<<(b.tier+1))-1,fresh=(mask&available)!==available;
  return `<button class="taleLink" data-book="${id}">${fresh?'<i>新</i>':''}${buddyTales[id][0]} <span>${b.tier+1} / 4　›</span></button>`
}
function taleShow(id,page){
  if(isGuest||!vBuds().includes(id)||!Number.isInteger(page)||page<0||page>bondInfo(id).tier)return;
  if(isTab==='bonds')taleScroll=$('isSheet').scrollTop;
  taleId=id;talePage=page;
  const raw=store.get(TALE_KEY,null),d=raw&&typeof raw==='object'&&!Array.isArray(raw)?raw:{};
  const mask=taleMask(id);
  if(!(mask&(1<<page))){d[id]=mask|(1<<page);store.set(TALE_KEY,d)}
  isMenu('tale')
}
function taleClick(b){
  if(isGuest)return;
  if(isTab==='bonds'){
    const id=b.dataset.book;
    if(!vBuds().includes(id))return;
    const mask=taleMask(id);
    let i=0;while(i<=bondInfo(id).tier&&(mask&(1<<i)))i++;
    return taleShow(id,i>bondInfo(id).tier?0:i)
  }
  if(isTab!=='tale')return;
  if(b.dataset.book==='back'){isMenu('bonds');$('isSheet').scrollTop=taleScroll;return}
  taleShow(taleId,Number(b.dataset.book))
}
function taleView(){
  const id=taleId,p=talePage,b=bondInfo(id),pet=BUD[id],story=buddyTales[id];
  if(isGuest||!vBuds().includes(id)||p>b.tier)return '';
  return `<article class="talePage">
    <header><img src="art/${pet.pic}.webp" alt="${pet.n}"><small>${pet.n}　·　${bondSteps[p][1]}</small><h3>${story[0]}</h3></header>
    <p aria-live="polite">${story[p+1]}</p>
    <nav aria-label="故事章節">${bondSteps.map(([n,name],i)=>`<button data-book="${i}" ${i>b.tier?'disabled':''} aria-current="${i===p?'step':'false'}">${name}<small>${i>b.tier?'♥ '+n:'第 '+(i+1)+' 節'}</small></button>`).join('')}</nav>
    <small>${p<b.tier?'點選章節繼續閱讀':b.next?'再累積 '+(b.next[0]-b.points)+' 點好感就能讀下一節':'全篇完 · 謝謝你陪我走到這裡'}</small></article>`
}
