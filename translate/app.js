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
const stock=[
 ['A520','Black','Ear hook','a520.jpg','Curved hooks and a battery display in the charging case.'],
 ['Q80','White','Ear clip','WT.jpg','Compact clips in a pearl-white charging case.'],
 ['Exsulity T01','Purple','Ear hook','t01.jpg','The included translation service requires its own app and account.'],
 ['Q80','Black','Ear clip','BK.jpg','A glossy black finish with a digital case display.']
]
const others=['Huawei FreeClip','Soundcore AeroFit','Lenovo RS103','Lenovo TA410','Lenovo Earzer X15 Pro II','Lenovo RS119','Lenovo LP25','Lenovo LE302','UGREEN FitBuds 30H','Baseus Eli Sport 2','Shokz OpenFit Air T511']
const files=[9,10,0,1,2,3,4,5,6,7,8].map(i=>'ear'+i+'.'+(['webp','png','jpg','jpg','webp'][i]||'jpg'))
function photo(i,label,file){
 const button=document.createElement('button')
 button.className='studio set'+Math.floor(i/4)+' pos'+i%4
 button.setAttribute('aria-label','Enlarge '+label)
 button.onclick=()=>{
  $('large').alt=label
  $('large').src=file
  function showPhoto(original){
   $('preview').className=button.className
   $('preview').hidden=original
   $('large').hidden=!original
   $('swap').textContent=original?'Studio view':'Original photo'
   $('caption').textContent=label+(original?' · Original photo':' · Studio illustration')
  }
  showPhoto(false)
  $('swap').onclick=()=>showPhoto($('large').hidden)
  $('zoom').showModal()
 }
 return button
}
others.forEach((name,i)=>{
 const el=document.createElement('article')
 el.append(photo(i+4,name,files[i]))
 const title=document.createElement('strong')
 title.textContent=name
 el.append(title)
 $('others').append(el)
})
$('back').onclick=()=>$('zoom').close()
function read(key){try{return localStorage.getItem(key)}catch{return null}}
function save(key,v){try{localStorage.setItem(key,v)}catch{}}
function group(id,names,initial,change){
 function choose(n){Array.from($(id).children).forEach(el=>el.setAttribute('aria-pressed',el.textContent===n));change(n)}
 names.forEach(n=>{let el=document.createElement('button');el.textContent=n;el.onclick=()=>choose(n);$(id).append(el)})
 choose(names.includes(initial)?initial:names[0])
}
group('skins',['Midnight','Vanilla','Lavender','Mint'],read('look'),n=>{
 document.documentElement.dataset.look=n;save('look',n);document.querySelector('meta[name=theme-color]').content=getComputedStyle(document.body).backgroundColor
})
let bag=stock.map(()=>0)
try{let b=JSON.parse(read('translate-enquiry-v9'));if(Array.isArray(b)&&b.length===stock.length&&b.every(v=>Number.isInteger(v)&&v>=0&&v<=9))bag=b}catch{}
function update(){
 save('translate-enquiry-v9',JSON.stringify(bag));$('count').textContent=bag.reduce((a,b)=>a+b,0);$('items').replaceChildren()
 let lines=[]
 bag.forEach((q,i)=>{
 if(!q)return
 let [model,colour]=stock[i],name=model+' · '+colour
 lines.push(q+' × '+name)
 let row=document.createElement('div');row.className='qty'
 row.innerHTML='<strong>'+name+'</strong><button class="metal" aria-label="Decrease '+name+'">−</button>'+q+'<button class="metal" aria-label="Increase '+name+'">+</button>'
 row.lastChild.disabled=q===9
 row.querySelectorAll('button').forEach((el,j)=>el.onclick=()=>{bag[i]=Math.min(9,q+(j?1:-1));update()});$('items').append(row)
 })
 if(!lines.length)$('items').append('Choose a pair to start your enquiry.')
 const message='Hello NOSMO, please confirm price, compatibility and UK delivery for the following earbuds.\n\n'+lines.join('\n')+'\n\nThank you.'
 $('ask').hidden=$('copyList').hidden=!lines.length
 $('copied').textContent=''
 $('ask').href='mailto:hello@nosmo.tech?subject=UK%20earbuds%20enquiry&body='+encodeURIComponent(message)
 $('copyList').onclick=async()=>{try{await navigator.clipboard.writeText(message);$('copied').textContent='Copied'}catch{$('copied').textContent=message}}
}
$('cart').onclick=()=>{stop();$('drawer').showModal()}
$('closeBag').onclick=()=>$('drawer').close()
$('continueShop').onclick=()=>{$('drawer').close();location.hash='shop'}
$('dismiss').onclick=()=>$('zoom').close()
group('filters',['All','Ear hook','Ear clip'],null,filter=>{
 $('grid').replaceChildren()
 stock.forEach(([name,col,fit,img,desc],i)=>{
 if(filter!=='All'&&filter!==fit)return
 let card=document.createElement('article')
 card.innerHTML='<div><small>'+fit+'　/　'+col+'</small><h3>'+name+'</h3><p>'+desc+'</p><button class="primary full">Enquire ＋</button></div>'
 card.prepend(photo(i,name+' '+col,img))
 card.querySelector('.primary').onclick=()=>{bag[i]=Math.min(9,bag[i]+1);update();$('cart').click()}
 $('grid').append(card)
 })
})
window.addEventListener('pagehide',()=>stop());update()

$('sampleLink').onclick=e=>{e.preventDefault();$('quick').click()}
