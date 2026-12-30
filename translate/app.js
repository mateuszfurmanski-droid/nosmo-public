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
window.addEventListener('pagehide',()=>stop())

$('sampleLink').onclick=e=>{e.preventDefault();$('quick').click()}
$('adVideo').onplay=()=>stop()
player.addEventListener('play',()=>$('adVideo').pause())
// App download. While this is empty, the button asks for access by email.
const appFile=''
if(appFile){$('getApp').href=appFile;$('getApp').textContent='Download for Android ↓'}
// The shop. Every pair is sold by us. soon:true = shown, cannot be ordered yet.
// top:true = shown large, with a light and a dark picture. colours: [name, picture].
// To start selling a pair: remove soon, add days:'2 to 5' and pay:{Black:'payment link'} (one link per colour). Without pay the button orders by email.
const offers=[
 {soon:true,top:true,eta:'about 7 to 10 days',name:'Baseus BC1',fit:'Ear clip',colours:[['Black','bc1'],['White','bc1-white']],price:'24.99',desc:'Up to 38 hours with the case. IP55.'},
 {soon:true,top:true,eta:'about 7 to 10 days',name:'Baseus BF1 Lite',fit:'Ear hook',colours:[['Black','bf1lite'],['White','bf1lite-white']],price:'32.99',desc:'Up to 60 hours with the case.'},
 {soon:true,name:'Lenovo TC3403',fit:'Ear clip',colours:[['Black','lenovo'],['White','lenovo-white']],price:'19.99',desc:'Light clip with a pocket charging case. Bluetooth 5.3.'},
 {soon:true,name:'REMAX OpenBuds P5 Pro',fit:'Ear hook',colours:[['White','remax'],['Navy','remax-navy']],price:'24.99',desc:'Hook that stays put when you move. About 12 hours of music.'},
 {soon:true,name:'Baseus Bass 15 Clip',fit:'Ear clip',colours:[['Black','baseus']],price:'22.99',desc:'Soft, flexible clip. Up to 30 hours with the case.'},
 {soon:true,name:'Belkin SoundForm ClearFit',fit:'Ear hook',colours:[['Black','belkin']],price:'34.99',desc:'Up to 26 hours with the case. IPX5.'},
 {soon:true,name:'Amazfit Up',fit:'Ear clip',colours:[['Black','amazfit']],price:'36.99',desc:'Up to 24 hours with the case. IPX4.'},
 {soon:true,name:'Skullcandy Push 540 Open',fit:'Ear hook',colours:[['Black','push540']],price:'49.99',desc:'Up to 42 hours with the case. IP44.'},
 {soon:true,name:'JLab Flex Open',fit:'Ear clip',colours:[['Black','flex']],price:'59.99',desc:'Over 21 hours with the case. IPX4.'},
 {soon:true,name:'Soundcore AeroFit 2',fit:'Ear hook',colours:[['Black','aerofit2']],price:'79.99',desc:'Adjustable hooks. IP55.'},
 {soon:true,name:'Skullcandy Push 720',fit:'Ear clip',colours:[['Grey','push720']],price:'79.99',desc:'Up to 24 hours with the case. IP67.'},
 {soon:true,name:'JLab Epic Open Sport',fit:'Ear hook',colours:[['Black','epic']],price:'89.99',desc:'Up to 30 hours with the case. IP55.'},
 {soon:true,name:'Beyerdynamic Amiron Zero',fit:'Ear clip',colours:[['Black','amiron']],price:'94.99',desc:'Up to 20 hours with the case. IP54.'},
 {soon:true,name:'Shokz OpenFit Air',fit:'Ear hook',colours:[['Black','openfitair']],price:'89.99',desc:'Light hooks for all-day wear.'},
 {soon:true,name:'Shokz OpenDots Air',fit:'Ear clip',colours:[['Black','dots']],price:'106.99',desc:'Up to 36 hours with the case. IP55.'},
 {soon:true,name:'Shokz OpenFit Air 2',fit:'Ear hook',colours:[['Black','openfitair2']],price:'119.99',desc:'Up to 36 hours with the case.'},
 {soon:true,name:'Shokz OpenFit 2+',fit:'Ear hook',colours:[['Black','openfit2']],price:'144.99',desc:'Up to 48 hours with the case. IP55.'},
 {soon:true,name:'Huawei FreeClip 2',fit:'Ear clip',colours:[['Black','freeclip2']],price:'149.99',desc:'Up to 38 hours with the case.'},
 {soon:true,name:'Soundcore AeroClip 2',fit:'Ear clip',colours:[['Black','aeroclip2']],price:'152.99',desc:'Open clip in midnight black.'},
 {soon:true,name:'Bose Sport Open',fit:'Ear clip',colours:[['Black','bose']],price:'158.99',desc:'Up to 29 hours with the case. IP54.'}
]
const sellable=offers.filter(o=>!o.soon)
if(sellable.length){
 for(const id of ['steps','sellNote','terms'])$(id).hidden=false
 $('buyIntro').textContent='The price includes UK delivery, and the N Translate app comes with every pair.'
 $('whoSells').textContent='We do, NOSMO Technology Limited. For delivery, returns or a faulty pair, email us.'
 $('payStep').textContent=sellable.every(o=>o.pay&&o.colours.every(([c])=>o.pay[c]))?'Pay by card on a secure payment page.':'We confirm your order by email and send you a secure payment link. You pay nothing before that.'
}
const mail=(subject,body)=>'mailto:hello@nosmo.tech?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body)
function card(o){
 const el=document.createElement('article')
 el.innerHTML='<img width="1200" height="800" loading="lazy"><div><small>'+o.fit+(o.soon?' · Coming soon':'')+'</small><h3>'+o.name+'</h3><p>'+o.desc+'</p><div class="colours" role="group" aria-label="Colour"></div><strong class="price">£'+o.price+'</strong><span class="also">'+(o.soon?'Planned price with UK delivery. '+(o.eta?'Delivery: '+o.eta+'.':'Delivery time to be confirmed.'):'UK delivery included, '+o.days+' working days')+'</span><a class="'+(o.soon?'metal':'primary')+' full"></a></div>'
 const link=el.querySelector('a'),img=el.querySelector('img'),box=el.querySelector('.colours')
 function choose(n){
  const [colour,pic]=o.colours[n],pay=o.pay&&o.pay[colour]
  img.src='pic-'+pic+'.webp';img.alt=o.name+' in '+colour.toLowerCase()+', 3D illustration'
  Array.from(box.children).forEach((b,i)=>b.setAttribute('aria-pressed',i===n))
  link.textContent=o.soon?'Tell me when it’s ready ↗':pay?'Buy now ↗':'Order by email ↗'
  link.href=o.soon?mail('Tell me when it’s ready: '+o.name,'Please email me when '+o.name+' in '+colour.toLowerCase()+' is ready to order.\n'):pay||mail('Order: '+o.name,'I would like to order:\n'+o.name+', '+colour+', £'+o.price+' with UK delivery\nQuantity: 1\n\nName:\nDelivery address:\nPhone model (Android):\n')
 }
 if(o.colours.length>1)o.colours.forEach(([c],n)=>{const b=document.createElement('button');b.type='button';b.className='metal';b.textContent=c;b.onclick=()=>choose(n);box.append(b)})
 else box.textContent=o.colours[0][0]
 choose(0)
 return el
}
$('offers').append(...offers.filter(o=>o.top).map(card))
group('filters',['All','Ear hook','Ear clip'],null,filter=>$('grid').replaceChildren(...offers.filter(o=>!o.top&&(filter==='All'||filter===o.fit)).sort((a,b)=>a.price-b.price).map(card)))
