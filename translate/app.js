const $=id=>document.getElementById(id)
const languages=[
['Polish','pl-PL','Gdzie mam zamontować te drzwi?','W sali na końcu korytarza.','Skąd odjeżdża pociąg do Leeds?','Z peronu czwartego, za dziesięć minut.','Poproszę dwie kawy.','Na miejscu czy na wynos?'],
['English','en-GB','Where should I fit this door?','In the room at the end of the corridor.','Where does the train to Leeds leave from?','Platform four, in ten minutes.','Two coffees, please.','For here or to take away?'],
['Ukrainian','uk-UA','Де встановити ці двері?','У кімнаті в кінці коридору.','Звідки відправляється потяг до Лідса?','З четвертої платформи, за десять хвилин.','Дві кави, будь ласка.','Тут чи з собою?'],
['Spanish','es-ES','¿Dónde instalo esta puerta?','En la sala al final del pasillo.','¿De dónde sale el tren a Leeds?','Del andén cuatro, en diez minutos.','Dos cafés, por favor.','¿Para tomar aquí o para llevar?'],
['German','de-DE','Wo soll ich diese Tür einbauen?','Im Raum am Ende des Flurs.','Wo fährt der Zug nach Leeds ab?','Von Gleis vier, in zehn Minuten.','Zwei Kaffee, bitte.','Hier oder zum Mitnehmen?']]
let a=0,b=1,scene=0,seq=0,playing=false,timer
const player=document.createElement('audio')
player.preload='auto'
player.controls=true
player.hidden=true
player.style.width='100%'
$('status').after(player)
function stop(msg=''){
 seq++;playing=false;clearTimeout(timer)
 player.onplaying=player.onended=player.onerror=null
 player.pause();player.hidden=true
 $('play').textContent='▶　Play conversation';$('status').textContent=msg
 document.querySelectorAll('.line').forEach(x=>x.classList.remove('active'))
}
function play(list){
 stop()
 const token=seq
 playing=true
 $('play').textContent='■　Stop playback'
 function next(){
  if(token!==seq)return
  clearTimeout(timer)
  if(!list.length)return stop('Conversation complete.')
  const [line,id]=list.shift(),lang=languages[id],index=2*scene+line
  document.querySelectorAll('.line').forEach((x,i)=>x.classList.toggle('active',i===line))
  $('status').textContent='Loading '+lang[0]+'…'
  player.src=(useEleven()?'eleven/':'audio/')+id+'-'+index+'.mp3?v=4'
  player.onended=next
  player.onplaying=()=>{
   clearTimeout(timer)
   $('status').textContent='Playing in '+lang[0]+' · '+lang[index+2]
  }
  player.onerror=()=>stop('Could not load the audio. Check your connection and tap play again.')
  function manual(){
   if(token!==seq)return
   player.hidden=false
   $('status').textContent='Tap play in the audio controls below to continue.'
  }
  timer=setTimeout(manual,9000)
  const attempt=player.play()
  if(attempt)attempt.catch(manual)
 }
 next()
}
let premium=true
const comparable=()=>scene===0&&a+b===1
const useEleven=()=>comparable()&&premium
for(const key of ['original','eleven']){
 $(key).onclick=()=>{premium=key==='eleven';render();$('play').click()}
}
function render(){
 $('compare').hidden=!comparable()
 $('original').setAttribute('aria-pressed',!premium)
 $('eleven').setAttribute('aria-pressed',premium)
 stop();$('left').value=a;$('right').value=b
 Array.from($('scenes').children).forEach((x,i)=>x.setAttribute('aria-pressed',i===scene))
 $('lines').replaceChildren()
 ;[[a,b],[b,a]].forEach(([from,to],i)=>{
 let el=document.createElement('button'),k=2+scene*2+i
 el.className='line';el.innerHTML='▷　'+languages[from][k]+'<strong>'+languages[to][k]+'</strong>'
 el.onclick=()=>play([[i,from],[i,to]]);$('lines').append(el)
 })
}
;['On site','Travel','Café'].forEach((name,i)=>{let el=document.createElement('button');el.className='metal';el.textContent=name;el.onclick=()=>{scene=i;render()};$('scenes').append(el)})
for(let id of ['left','right'])languages.forEach(([name],i)=>$(id).add(new Option(name,i)))
$('left').onchange=e=>{let n=+e.target.value;if(n===b)b=a;a=n;render()}
$('right').onchange=e=>{let n=+e.target.value;if(n===a)a=b;b=n;render()}
$('swap').onclick=()=>{[a,b]=[b,a];render()}
$('play').onclick=()=>playing?stop():play([[0,a],[0,b],[1,b],[1,a]])
$('quick').onclick=()=>{a=0;b=1;scene=0;render();location.hash='demo';$('play').click()}
document.querySelectorAll('.wave div').forEach((el,j)=>{for(let i=0;i<31;i++){let x=document.createElement('i');x.style.height=3+Math.abs(Math.sin(i*.43+j)*Math.cos(i*1.86+j))*34+'px';el.append(x)}})
render()
// Prices read on each shop's own page on 29 and 30 December 2026. Recheck before publishing.
// name, fit, price, shop, description, link, picture, another shop's price
const stock=[
 ['Belkin SoundForm ClearFit','Ear hook','£24.99','Argos','Up to 26 hours with the case. IPX5.','https://www.argos.co.uk/product/4543350','belkin','£26.99 at Belkin'],
 ['Amazfit Up','Ear clip','£39.99','Currys','Up to 24 hours with the case. IPX4.','https://www.currys.co.uk/products/amazfit-up-wireless-bluetooth-openear-earbuds-black-10285421.html','amazfit'],
 ['Skullcandy Push 540 Open','Ear hook','£39.99','Argos','Up to 42 hours with the case. IP44.','https://www.argos.co.uk/product/8962054','push540','£44.99 at Skullcandy'],
 ['JLab Flex Open','Ear clip','£49.99','hmv','Over 21 hours with the case. IPX4.','https://hmv.com/store/technology/headphones/jlab-flex-black-open-ear-clip-true-wireless-blueto','flex','£49.99 at Sports Direct'],
 ['Soundcore AeroFit 2','Ear hook','£69','Anker','Adjustable hooks. IP55.','https://www.anker.com/uk/products/a3874-aerofit-2-open-earbuds','aerofit2','£69.99 at Currys'],
 ['Skullcandy Push 720','Ear clip','£69.99','hmv','Up to 24 hours with the case. IP67.','https://hmv.com/store/technology/headphones/skullcandy-push-720-cement-grey-open-ear-true-wire','push720','£99.99 at Currys'],
 ['JLab Epic Open Sport','Ear hook','£79.99','Currys','Up to 30 hours with the case. IP55.','https://www.currys.co.uk/products/jlab-epic-open-sport-wireless-bluetooth-earbuds-black-10287254.html','epic','£79.99 at Argos'],
 ['Beyerdynamic Amiron Zero','Ear clip','£85','Richer Sounds','Up to 20 hours with the case. IP54.','https://www.richersounds.com/beyerdynamic-amiron-zero-black/','amiron','£129 at Currys'],
 ['Shokz OpenFit Air','Ear hook','£94','Argos','Light hooks for all-day wear.','https://www.argos.co.uk/product/3632190','openfitair'],
 ['Shokz OpenDots Air','Ear clip','£96','Currys','Up to 36 hours with the case. IP55.','https://www.currys.co.uk/products/shokz-opendots-air-wireless-bluetooth-earbuds-black-10307430.html','dots'],
 ['Shokz OpenFit Air 2','Ear hook','£109','Currys','Up to 36 hours with the case.','https://www.currys.co.uk/products/shokz-openfit-air-2-wireless-bluetooth-earbuds-black-10310261.html','openfitair2'],
 ['Shokz OpenFit 2+','Ear hook','£134','Currys','Up to 48 hours with the case. IP55.','https://www.currys.co.uk/products/shokz-openfit-2-wireless-bluetooth-earbuds-black-10292114.html','openfit2'],
 ['Huawei FreeClip 2','Ear clip','£139.99','Argos','Up to 38 hours with the case.','https://www.argos.co.uk/product/7948206','freeclip2'],
 ['Soundcore AeroClip 2','Ear clip','£142.99','Anker','Open clip in midnight black.','https://www.anker.com/uk/products/d1105-aeroclip-2-clip-on-earbuds-with-clearest-calls','aeroclip2','£159 at Currys'],
 ['Bose Sport Open','Ear clip','£149','Currys','Up to 29 hours with the case. IP54.','https://www.currys.co.uk/products/bose-sport-open-wireless-bluetooth-earbuds-black-10312011.html','bose']
]
function read(key){try{return localStorage.getItem(key)}catch{return null}}
function save(key,v){try{localStorage.setItem(key,v)}catch{}}
function group(id,names,initial,change){
 function choose(n){Array.from($(id).children).forEach(el=>el.setAttribute('aria-pressed',el.textContent===n));change(n)}
 names.forEach(n=>{let el=document.createElement('button');el.textContent=n;el.onclick=()=>choose(n);$(id).append(el)})
 choose(names.includes(initial)?initial:names[0])
}
const look=read('look')
group('skins',['Dark','Light'],look&&look!=='Midnight'?'Light':'Dark',n=>{
 const skin=n==='Light'?'Vanilla':'Midnight'
 document.documentElement.dataset.look=skin;save('look',skin);document.querySelector('meta[name=theme-color]').content=getComputedStyle(document.body).backgroundColor
})
group('filters',['All','Ear hook','Ear clip'],null,filter=>{
 $('grid').innerHTML=stock.filter(([,fit])=>filter==='All'||filter===fit).map(([name,fit,price,shop,desc,url,pic,also])=>
  '<article><img class="pic" src="buds-'+pic+'.webp" width="900" height="600" loading="lazy" alt="Illustration of '+name+'"><div><small>'+fit+'</small><h3>'+name+'</h3><p>'+desc+'</p><strong class="price">'+price+'</strong><span class="also">'+(also?'Also '+also:'')+'</span><a class="primary full" href="'+url+'" target="_blank" rel="noopener">Buy at '+shop+' ↗</a></div></article>').join('')
})
// Illustrations from the original page. No confirmed UK offer, so no price or shop link.
const designs=['Huawei FreeClip','Soundcore AeroFit','Lenovo RS103','Lenovo TA410','Lenovo Earzer X15 Pro II','Lenovo RS119','Lenovo LP25','Lenovo LE302','UGREEN FitBuds 30H','Baseus Eli Sport 2']
$('others').innerHTML=designs.map((name,i)=>'<article><div role="img" aria-label="Illustration of '+name+'" class="studio set'+(1+(i>>2))+' pos'+i%4+'"></div><strong>'+name+'</strong></article>').join('')
window.addEventListener('pagehide',()=>stop())

$('sampleLink').onclick=e=>{e.preventDefault();$('quick').click()}
$('adVideo').onplay=()=>stop()
player.addEventListener('play',()=>$('adVideo').pause())
// App download. While this is empty, the button asks for access by email.
const appFile=''
if(appFile){$('getApp').href=appFile;$('getApp').textContent='Download for Android ↓'}
// Earbuds we sell ourselves. The section stays hidden while this list is empty.
// {name, fit, colours:[], price, desc, img, shop, soon:true}  = shown, cannot be ordered yet
// To sell a pair, remove soon and add days:'2 to 5' and pay:{Black:'payment link'}, one link per colour. Without pay the button orders by email.
const offers=[
 {soon:true,name:'Lenovo TC3403',fit:'Ear clip',colours:['Black','White'],price:'19.99',desc:'Light clip with a pocket charging case. Bluetooth 5.3.',img:'buds-tc3403.webp'},
 {soon:true,name:'Baseus Bass 15 Clip',fit:'Ear clip',colours:['Black','White'],price:'22.99',desc:'Soft, flexible clip. Up to 30 hours with the case.',img:'buds-baseus15.webp'},
 {soon:true,name:'REMAX OpenBuds P5 Pro',fit:'Ear hook',colours:['White'],price:'24.99',desc:'Hook that stays put when you move. About 12 hours of music.',img:'buds-p5pro.webp',shop:'£43.85 at Lux-Case'}
]
const sellable=offers.filter(o=>!o.soon)
if(offers.length)$('buy').hidden=false
if(sellable.length){
 for(const id of ['steps','sellNote','terms','ownSales'])$(id).hidden=false
 $('shopSales').textContent='the'
 $('buyTag').textContent='02　/　ORDER HERE'
 $('buyIntro').textContent='The price includes UK delivery, and the N Translate app comes with every pair.'
 $('payStep').textContent=sellable.every(o=>o.pay&&o.colours.every(c=>o.pay[c]))?'Pay by card on a secure payment page.':'We confirm your order by email and send you a secure payment link. You pay nothing before that.'
}
document.querySelectorAll('main section:not([hidden]) .tag').forEach((t,i)=>{if(/^\d/.test(t.textContent))t.textContent=t.textContent.replace(/^\d+/,String(i+1).padStart(2,'0'))})
$('offers').innerHTML=offers.map((o,i)=>'<article><img src="'+o.img+'" width="900" height="600" loading="lazy" alt="Illustration of '+o.name+'"><div><small>'+o.fit+(o.soon?' · Coming soon':'')+'</small><h3>'+o.name+'</h3><p>'+o.desc+'</p><strong class="price">£'+o.price+'</strong><span class="also">'+(o.soon?'Planned price with UK delivery.':'UK delivery included, '+o.days+' working days.')+(o.shop?' '+o.shop+'.':'')+'</span>'+(o.soon?'<span class="also">'+o.colours.join(' or ')+'</span>':'<label for="colour'+i+'">Colour</label><select id="colour'+i+'">'+o.colours.map(c=>'<option>'+c+'</option>').join('')+'</select>')+'<a class="'+(o.soon?'metal':'primary')+' full" id="order'+i+'"></a></div></article>').join('')
offers.forEach((o,i)=>{
 const link=$('order'+i),colour=$('colour'+i)
 const mail=(subject,body)=>'mailto:hello@nosmo.tech?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body)
 if(o.soon){link.textContent='Tell me when it’s ready ↗';link.href=mail('Tell me when it’s ready: '+o.name,'Please email me when '+o.name+' is ready to order.\n');return}
 function set(){
  const pay=o.pay&&o.pay[colour.value]
  link.textContent=pay?'Buy now ↗':'Order by email ↗'
  link.href=pay||mail('Order: '+o.name,'I would like to order:\n'+o.name+', '+colour.value+', £'+o.price+' with UK delivery\nQuantity: 1\n\nName:\nDelivery address:\nPhone model (Android):\n')
 }
 colour.onchange=set;set()
})
