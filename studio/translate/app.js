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
// Prices read from the linked shops on 25 December 2026. Recheck before publishing.
const stock=[
 ['Amazfit Up','Ear clip','£39.99','Currys','Up to 18 hours with the case. IPX4.','https://www.currys.co.uk/products/amazfit-up-wireless-bluetooth-openear-earbuds-black-10285421.html'],
 ['JLab Epic Open Sport','Ear hook','£79.99','Currys','Up to 30 hours with the case. IP55.','https://www.currys.co.uk/products/jlab-epic-open-sport-wireless-bluetooth-earbuds-black-10287254.html'],
 ['Shokz OpenFit Air','Ear hook','£94','Argos','Light hooks for all-day wear.','https://www.argos.co.uk/product/3632190','set3 pos2'],
 ['Shokz OpenDots Air','Ear clip','£96','Currys','Up to 36 hours with the case. IP55.','https://www.currys.co.uk/products/shokz-opendots-air-wireless-bluetooth-earbuds-black-10307430.html'],
 ['Soundcore AeroFit 2','Ear hook','£99.99','Currys','Adjustable hooks. IP55.','https://www.currys.co.uk/products/soundcore-aerofit-2-openear-wireless-bluetooth-earbuds-black-10294635.html'],
 ['Skullcandy Push 720','Ear clip','£99.99','Currys','Up to 24 hours with the case. IP67.','https://www.currys.co.uk/products/skullcandy-push-720-open-ear-wireless-bluetooth-earbuds-white-10311873.html'],
 ['Shokz OpenFit Air 2','Ear hook','£109','Currys','Up to 36 hours with the case.','https://www.currys.co.uk/products/shokz-openfit-air-2-wireless-bluetooth-earbuds-black-10310261.html'],
 ['Beyerdynamic Amiron Zero','Ear clip','£129','Currys','Up to 20 hours with the case. IP54.','https://www.currys.co.uk/products/beyerdynamic-amiron-zero-wireless-bluetooth-openear-earbuds-black-10298568.html'],
 ['Shokz OpenFit 2+','Ear hook','£134','Currys','Up to 48 hours with the case. IP55.','https://www.currys.co.uk/products/shokz-openfit-2-wireless-bluetooth-earbuds-black-10292114.html'],
 ['Huawei FreeClip 2','Ear clip','£139','Currys','Up to 38 hours with the case.','https://www.currys.co.uk/products/huawei--freeclip-2-wireless-bluetooth-openear-earbuds-black-10301834.html'],
 ['Bose Sport Open','Ear clip','£149','Currys','Up to 29 hours with the case. IP54.','https://www.currys.co.uk/products/bose-sport-open-wireless-bluetooth-earbuds-black-10312011.html'],
 ['Soundcore AeroClip 2','Ear clip','£159','Currys','Open clip in midnight black.','https://www.currys.co.uk/products/soundcore-aeroclip-2-wireless-bluetooth-earbuds-midnight-black-10314525.html']
]
const shapes={
 'Ear clip':'<circle cx="38" cy="66" r="13"/><circle cx="66" cy="66" r="10"/><path d="M29 57C22 20 78 14 73 58"/>',
 'Ear hook':'<rect x="28" y="54" width="34" height="20" rx="10"/><path d="M58 57C50 18 88 14 84 48C82 62 78 70 72 80"/>'
}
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
 $('grid').innerHTML=stock.filter(([,fit])=>filter==='All'||filter===fit).map(([name,fit,price,shop,desc,url,pic])=>
  '<article>'+(pic?'<div role="img" aria-label="Illustration of '+name+'" class="studio '+pic+'"></div>':'<svg class="shape" viewBox="0 0 112 96" aria-hidden="true">'+shapes[fit]+'</svg>')+'<div><small>'+fit+'</small><h3>'+name+'</h3><p>'+desc+'</p><strong class="price">'+price+'</strong><a class="primary full" href="'+url+'" target="_blank" rel="noopener">Buy at '+shop+' ↗</a></div></article>').join('')
})
// Illustrations from the original page. No confirmed UK offer, so no price or shop link.
const designs=['Huawei FreeClip','Soundcore AeroFit','Lenovo RS103','Lenovo TA410','Lenovo Earzer X15 Pro II','Lenovo RS119','Lenovo LP25','Lenovo LE302','UGREEN FitBuds 30H','Baseus Eli Sport 2']
$('others').innerHTML=designs.map((name,i)=>'<article><div role="img" aria-label="Illustration of '+name+'" class="studio set'+(1+(i>>2))+' pos'+i%4+'"></div><strong>'+name+'</strong></article>').join('')
window.addEventListener('pagehide',()=>stop())

$('sampleLink').onclick=e=>{e.preventDefault();$('quick').click()}
