// One line per app, in swipe order, dark screens first so a dark and a light one rarely meet.
// key, name, logo colour. The picture is studio/previews/<key>.webp, 780 by 1432.
{
const apps=[
['sos','SOS','#c9302c'],
['photo','Photo AI','#8d4fa8'],
['marketing','Marketing AI','#8a4fb8'],
['translate','Translate','#7a5fc4'],
['electrical','Electrical Commissioning','#2c4f8f'],
['ride','Ride','#2f6fd0'],
['fire','Fire Inspection','#b5404a'],
['site','Site Mode','#b98a1c'],
['infocard','InfoCard','#2a88ad'],
['calls','VoIP Calls','#5d7286'],
['agency','Agency','#2f8a68'],
['sms','SMS Translate','#48843c'],
['control','Control Centre','#638821'],
['morphskin','MorphSkin','#6f9a2e'],
['capture','3D Capture','#b08a3c'],
['nexus','Nexus Explorer','#b9741c'],
['anatomia-live','Anatomia Live','#a8452f'],
['workshop','Workshop','#7f9420'],
['crew','Crew Builder','#8a9c18'],
['fleet','Fleet GPS','#7a9a1c'],
['anatomia','Anatomia','#b5703a'],
['reception','Reception','#2f7a56'],
['packcheck','Pack Check','#5f8a3a'],
['shelving','Shelving','#9a7b2c'],
['system','System','#b1863a'],
['travel','Spotkajmy się','#b34a48'],
['flights','Flights','#8f3f52'],
['denta','Denta Base','#3f8fc9'],
['doors','WorkSuit Doors','#1f55cf'],
['worker','Worker','#3764b1'],
['jobs','Job Finder','#2456b8']
]
// The bridge is the way in: one picture, twelve strips. Each strip opens an app picked to suit its material
// (lime Control Centre, circuits for Electrical, red SOS). Swiping there reaches all apps, like the Websites.
const get=id=>document.getElementById(id),bridge=get('appBridge'),view=get('appView'),reel=get('appReel'),title=get('appTitle'),go=get('appTry')
for(const key of ['worker','control','workshop','site','fleet','nexus','calls','electrical','agency','packcheck','doors','sos']){
 const [,name,tint]=apps.find(a=>a[0]===key),b=document.createElement('a'),logo=document.createElement('i'),label=document.createElement('span')
 b.href='#apps/'+key;b.draggable=false;logo.style.background=tint;label.className='mark';label.append(logo,name);b.append(label);get('bridgeDeck').append(b)
}
for(const [key,name] of apps){
 const img=new Image(780,1432);img.loading='lazy';img.alt=name+' screen';img.draggable=false;img.src='previews/'+key+'.webp?v=63';reel.append(img)
}
let now=-1,opened=false
const mark=n=>{now=n;title.textContent=apps[n][1]+' · '+(n+1)+' / '+apps.length;go.href='/software.html#'+apps[n][0]
 for(const i of [n-1,n,n+1])if(reel.children[i])reel.children[i].loading='eager'}
// #apps is the bridge, #apps/<key> is that app on the whole screen.
const show=()=>{
 const n=location.hash.startsWith('#apps/')?apps.findIndex(a=>a[0]===location.hash.slice(6)):-1
 view.hidden=n<0;if(n<0){now=-1;return}
 document.body.style.overflow='hidden';mark(n);reel.scrollTo({left:n*reel.clientWidth,behavior:'instant'})
}
const step=n=>reel.scrollTo({left:Math.max(0,Math.min(apps.length-1,now+n))*reel.clientWidth,behavior:'smooth'})
const close=()=>{if(opened){opened=false;history.back()}else{history.replaceState(null,'','#apps');document.body.style.overflow='';show()}}
reel.addEventListener('scroll',()=>{
 const n=Math.round(reel.scrollLeft/reel.clientWidth)
 if(!view.hidden&&n!==now&&apps[n]){mark(n);history.replaceState(null,'','#apps/'+apps[n][0])}
},{passive:true})
new ResizeObserver(()=>{if(now>=0)reel.scrollTo({left:now*reel.clientWidth,behavior:'instant'})}).observe(reel)
get('bridgeDeck').addEventListener('click',e=>{if(e.target.closest('a'))opened=true})
get('appBack').onclick=close;get('appPrev').onclick=()=>step(-1);get('appNext').onclick=()=>step(1)
addEventListener('keydown',e=>{if(view.hidden)return;if(e.key==='Escape')close();if(e.key==='ArrowRight'){e.preventDefault();step(1)}if(e.key==='ArrowLeft'){e.preventDefault();step(-1)}})
get('portfolio').addEventListener('click',show);addEventListener('hashchange',show);addEventListener('popstate',show);show()
get('appsBack').onclick=()=>bridge.scrollBy({left:-bridge.clientWidth*.7,behavior:'smooth'})
get('appsNext').onclick=()=>bridge.scrollBy({left:bridge.clientWidth*.7,behavior:'smooth'})
}
