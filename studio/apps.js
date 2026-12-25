// One line per app, in train order. Neighbours share colours, so one wagon flows into the next.
// key, name, logo colour, picture width, picture height, optional crop {x, y, w, bg}.
// x, y, w are parts of the picture (0 to 1). Pictures are cropped, never squeezed.
// Without a crop the left edge is kept and the far side is cut. bg continues a plain background
// below a picture that is too short.
// The picture is /previews/<key>.webp, or studio/previews/<key>.webp with own:1. A tap opens /software.html#<key>.
{
const apps=[
['sos','SOS','#c9302c',780,1432,{own:1}],
['photo','Photo AI','#8d4fa8',780,1432,{own:1}],
['marketing','Marketing AI','#8a4fb8',780,1432,{own:1}],
['translate','Translate','#7a5fc4',780,1432,{own:1}],
['electrical','Electrical Commissioning','#2c4f8f',780,1432,{own:1}],
['ride','Ride','#2f6fd0',780,1432,{own:1}],
['fire','Fire Inspection','#b5404a',780,1432,{own:1}],
['site','Site Mode','#b98a1c',780,1432,{own:1}],
['infocard','InfoCard','#2a88ad',780,1432,{own:1}],
['calls','VoIP Calls','#5d7286',780,1432,{own:1}],
['agency','Agency','#2f8a68',780,1432,{own:1,skins:['agency-blue','agency-gold','agency-black']}],
['sms','SMS Translate','#48843c',780,1432,{own:1}],
['control','Control Centre','#638821',780,1432,{own:1}],
['morphskin','MorphSkin','#6f9a2e',780,1432,{own:1}],
['capture','3D Capture','#b08a3c',780,1432,{own:1}],
['nexus','Nexus Explorer','#b9741c',780,1432,{own:1}],
['anatomia-live','Anatomia Live','#a8452f',780,1432,{own:1}],
['workshop','Workshop','#7f9420',780,1432,{own:1}],
['crew','Crew Builder','#8a9c18',780,1432,{own:1}],
['fleet','Fleet GPS','#7a9a1c',780,1432,{own:1}],
['anatomia','Anatomia','#b5703a',780,1432,{own:1}],
['reception','Reception','#2f7a56',780,1432,{own:1}],
['packcheck','Pack Check','#5f8a3a',780,1432,{own:1}],
['shelving','Shelving','#9a7b2c',780,1432,{own:1}],
['system','System','#b1863a',780,1432,{own:1}],
['travel','Spotkajmy się','#b34a48',780,1432,{own:1}],
['flights','Flights','#8f3f52',780,1432,{own:1}],
['denta','Denta Base','#3f8fc9',780,1432,{own:1}],
['doors','WorkSuit Doors','#1f55cf',780,1432,{own:1}],
['worker','Worker','#3764b1',780,1432,{own:1}],
['jobs','Job Finder','#2456b8',780,1432,{own:1}]
]
const shape=.545 // wagon width divided by height, same as a phone
const train=document.getElementById('appTrain'),wipes=[]
for(const [key,name,tint,W,H,{x=0,y=0,w=Math.min(1,shape*H*(1-y)/W),bg='',own,skins=[]}={}] of apps){
 const a=document.createElement('a'),pic=document.createElement('div'),mirror=document.createElement('div'),img=new Image(W,H),label=document.createElement('span'),logo=document.createElement('i')
 a.href='/software.html#'+key;a.draggable=img.draggable=false
 img.loading='lazy';img.alt='';img.src=(own?'previews/':'/previews/')+key+'.webp?v=63'
 img.style.cssText=`width:${100/w}%;margin:${-100*y*H/(w*W)}% 0 0 ${-100*x/w}%`
 pic.className='pic';pic.style.background=bg;pic.append(img)
 // The same screen in other colours: a slider wipes from one to the next while the train moves.
 for(const skin of skins){const i=img.cloneNode();i.src='previews/'+skin+'.webp?v=63';i.className='skin';pic.append(i)}
 if(skins.length){const bar=document.createElement('b');bar.className='wipe';pic.append(bar);wipes.push([a,skins.length])}
 mirror.className='mirror';mirror.append(pic.cloneNode(true))
 logo.style.background=tint;label.className='mark';label.append(logo,name)
 a.append(pic,mirror,label);train.append(a)
}
// Pictures wait until the Apps tab is open, then all load so no wagon is blank mid-swipe.
new IntersectionObserver((e,o)=>{if(e.some(x=>x.isIntersecting)){o.disconnect();for(const i of train.querySelectorAll('img'))i.loading='eager'}}).observe(train)
const wipe=()=>{for(const [a,n] of wipes){
 const t=train.getBoundingClientRect(),r=a.getBoundingClientRect(),at=(t.right-r.left)/(t.width+r.width),pos=Math.max(0,Math.min(n,(at-.12)/.76*n))
 for(const pic of a.querySelectorAll('.pic')){
  pic.querySelectorAll('.skin').forEach((s,i)=>s.style.clipPath=`inset(0 0 0 ${100-100*Math.max(0,Math.min(1,pos-i))}%)`)
  const part=pos%1,bar=pic.querySelector('.wipe');bar.hidden=!part;bar.style.left=100-100*part+'%'
 }}}
let waiting=0
const soon=()=>{if(!waiting)waiting=requestAnimationFrame(()=>{waiting=0;wipe()})}
train.addEventListener('scroll',soon,{passive:true});addEventListener('resize',soon);wipe()
const ride=n=>train.scrollBy({left:n*train.clientWidth*.7})
document.getElementById('appsBack').onclick=()=>ride(-1)
document.getElementById('appsNext').onclick=()=>ride(1)
// Old links such as /studio/#apps/worker now open that app on the Apps page.
const old=()=>{if(location.hash.startsWith('#apps/'))location.replace('/software.html#'+location.hash.slice(6))}
addEventListener('hashchange',old);old()
}
