(()=>{const studio=!!document.getElementById('appsPanel'),prefix=studio?'#apps/':'#'
document.getElementById('appLinks').innerHTML="<section class=\"studio-tools\" id=\"studio-ai\" aria-label=\"NOSMO Studio AI previews\">\n<a id=\"marketing-ai\" href=\"https://nosmo-nexus-cloud-staging.vercel.app/marketing\"><span>STUDIO UK · OPEN BETA</span><b>NOSMO Marketing AI</b><small>Plan campaigns and prepare ad scripts. Copy a brief for free. Generate ad drafts without signing in. The beta shares 30 requests a day.</small></a>\n<a id=\"photo-ai\" href=\"https://nosmo-nexus-cloud-staging.vercel.app/photo-ai.html\"><span>STUDIO UK · PREVIEW</span><b>NOSMO Photo AI</b><small>Try the photo editor with a sample image. AI edits require a private test pass.</small></a>\n</section>"
document.body.insertAdjacentHTML('beforeend',"<dialog aria-labelledby=\"name\"><div class=\"controls\"><strong id=\"name\"></strong><button aria-label=\"Close preview\" id=\"close\">×</button></div>\n<img id=\"screen\" alt=\"\"><section id=\"example\"><strong id=\"question\"></strong><div id=\"choices\"></div><output id=\"outcome\" aria-live=\"polite\"></output></section><div class=\"controls\"><button aria-label=\"Previous app\" id=\"prev\">←</button><span id=\"kind\"></span><button aria-label=\"Next app\" id=\"next\">→</button></div></dialog>")

const examples={
translate:['Pick a phrase',[['Good morning','Dzień dobry'],['Where is the entrance?','Gdzie jest wejście?'],['Thank you','Dziękuję']]],
nexus:['Explore linked records',[['Site','Riverside · Block A · 12 doors'],['Door A04','Level 1 · Assigned to Sam'],['Evidence','A04 · 2 photos · Review pending']]],
travel:['Pick a meeting point',[['York','Leeds 25 min · Manchester 80 min'],['Huddersfield','Leeds 22 min · Manchester 35 min'],['Leeds','Leeds 0 min · Manchester 55 min']]],
site:['Try a shift',[['Clock in','07:30 · Shift started'],['Start break','12:00 · 4 h 30 min worked'],['Resume','12:30 · Break ended'],['Clock out','16:00 · 8 paid hours · 30 min break']]],
control:['Inspect a service',[['Uploads','2 queued · 14 complete'],['Sync','Last sync 2 minutes ago'],['Storage','1.2 GB used of 5 GB']]],
sms:['Translate a sample message',[['English','Meet at gate B at 7:30.'],['Polski','Spotkajmy się przy bramie B o 7:30.'],['Español','Nos vemos en la puerta B a las 7:30.']]],
jobs:['Compare a sample shift',[['Leeds','£22 × 8 h − £6 travel = £170 before tax'],['Bradford','£24 × 8 h − £12 travel = £180 before tax'],['York','£25 × 8 h − £36 travel = £164 before tax']]],
worker:['Set your availability',[['Available','Available for work · Leeds · Joiner'],['Busy','Busy · Hidden from new matches'],['Off duty','Off duty · Notifications paused']]],
agency:['Fill a shift · Leeds, Friday',[['Sam','Sam assigned · Joiner · 07:30–16:00'],['Alex','Alex assigned · Joiner · 07:30–16:00'],['Unassign','Open shift · 1 joiner needed']]],
sos:['Preview an alert · Nothing is sent',[['English','Assistance requested at Gate B.'],['Polski','Potrzebna pomoc przy bramie B.'],['Español','Se necesita ayuda en la puerta B.']]],
doors:['Update door A04',[['Delivered','A04 · Delivered · Waiting for fitting'],['Fitted','A04 · Fitted · Review pending'],['Snag','A04 · Handle adjustment requested']]],
electrical:['Select a block',[['Block A','12 circuits · 10 records complete'],['Block B','8 circuits · 3 records complete'],['Overview','13 of 20 records complete · 65%']]],
fire:['Explore an inspection record',[['Door ID','FD-024 · Stairwell · Level 2'],['Photos','3 attached · 1 missing'],['Follow-up','Closer fault · Reinspection pending']]],
'anatomia-live':['Say a muscle name · Sample',[['Biceps','Biceps brachii · Bends the elbow'],['Deltoid','Deltoideus · Lifts the arm'],['Calf','Gastrocnemius · Points the foot']]],
anatomia:['Choose a layer',[['Outer','Surface muscles'],['Deep','Muscles under the surface'],['Isolate','One muscle on its own']]],
capture:['Follow a sample scan',[['New scan','Choose an object and walk around it'],['Photos','24 photos saved on this device'],['Finish','Scan ready to export']]],
fleet:['Select a sample van',[['Van 01','Leeds · Moving · 28 mph'],['Van 02','Bradford · Parked · 12 min'],['Van 03','Wakefield · Offline since 09:40']]],
morphskin:['Pick a surface',[['DragonScale','Hard scales on a flexible membrane'],['MorphMembrane','Elastic membrane'],['MorphWing','Wing with bending tips']]],
infocard:['Set a sample status',[['Available','Demo Account · Available'],['Busy','Demo Account · Busy'],['Unavailable','Demo Account · Unavailable']]],
marketing:['Pick a tool',[['Script','Prepares a short ad script'],['Daily pack','Prepares posts for one day'],['30-day plan','Plans a month of content']]],
calls:['Take a sample call',[['Answer','Connected to Alex Morgan · Site Manager'],['Answer & Record','Connected · sample recording on'],['Decline','Call declined · saved as missed']]],
denta:['Try a sample order',[['Photo','Take a photo of a product or label'],['Voice','Say what you need'],['Repeat','Order your usual items again']]],
crew:['Pick a garment',[['T-shirt','T-shirt · Your logo on the chest'],['Hi-vis','Hi-vis · Reflective tape'],['Hoodie','Hoodie · Print or embroidery']]],
workshop:['Choose a technique',[['Embroidery','Thread stitched into the garment'],['DTF','Printed film pressed onto the garment'],['All-over print','Print covers the whole garment']]],
photo:['Try a tool',[['Before','Original sample photo'],['Portrait retouch','AI edits need a private test pass'],['Save JPG','Download the finished photo']]],
ride:['Follow a sample trip',[['On board','612 · 8 stops to go'],['Next stop','612 · 7 stops to go'],['Arriving','612 · Get off at the next stop']]],
reception:['Open a sample enquiry',[['Boiler','Boiler not heating · New'],['Bathroom','Bathroom quote · Visit booked'],['Tap','Leaking tap · Answered']]],
packcheck:['Check a sample order',[['Products','8 of 8 items confirmed'],['Cartons','3 of 3 cartons closed'],['Mismatch','1 item belongs to another store']]],
shelving:['Set a bay status',[['To install','Bay 03 · To install'],['In progress','Bay 03 · In progress'],['Complete','Bay 03 · Complete']]],
system:['Open a section',[['Sign in','5 people signed in today'],['Documents','1 document out of date'],['People','3 people on site now']]],
flights:['Pick a trip type',[['Return','Outbound and return flights'],['One way','A single flight'],['Shared trip','Two airports, one destination']]]
}
function drawExample(key){
 const [question,options]=examples[key],list=el('choices'),out=el('outcome')
 el('question').textContent=question;list.replaceChildren()
 options.forEach(([label,result],j)=>{
 const b=document.createElement('button');b.type='button';b.textContent=label
 b.onclick=()=>{for(const other of list.children)other.setAttribute('aria-pressed',String(other===b));out.textContent=result}
 list.append(b);if(j===0)b.click()
 })
}
const data=[
['sos','SOS','Emergency help','#c9302c'],
['photo','Photo AI','Photo editor','#8d4fa8'],
['marketing','Marketing AI','Campaign tools','#8a4fb8'],
['translate','Translate','Two-way conversation','#7a5fc4'],
['electrical','Electrical Commissioning','Block view','#2c4f8f'],
['ride','Ride','Bus stops on a map','#2f6fd0'],
['fire','Fire Inspection','Fire door register','#b5404a'],
['site','Site Mode','Shift workspace','#b98a1c'],
['infocard','InfoCard','People and availability','#2a88ad'],
['calls','VoIP Calls','Caller details on screen','#5d7286'],
['agency','Agency','Recruitment workspace','#2f8a68'],
['sms','SMS Translate','Message translations','#48843c'],
['control','Control Centre','Service status','#638821'],
['morphskin','MorphSkin','Shape-changing surfaces','#6f9a2e'],
['capture','3D Capture','3D scans on your phone','#b08a3c'],
['nexus','Nexus Explorer','Project connections','#b9741c'],
['anatomia-live','Anatomia Live','Offline 3D muscles','#a8452f'],
['workshop','Workshop','Printing and embroidery demo','#7f9420'],
['crew','Crew Builder','Workwear for your team','#8a9c18'],
['fleet','Fleet GPS','Van tracking','#7a9a1c'],
['anatomia','Anatomia','3D muscle explorer','#b5703a'],
['reception','Reception','Enquiries and visits','#2f7a56'],
['packcheck','Pack Check','Packing control','#5f8a3a'],
['shelving','Shelving','Shop fitting plan','#9a7b2c'],
['system','System','Site overview','#b1863a'],
['travel','Spotkajmy się','Trips for two','#b34a48'],
['flights','Flights','Flight search','#8f3f52'],
['denta','Denta Base','Quick dental orders','#3f8fc9'],
['doors','WorkSuit Doors','Door details','#1f55cf'],
['worker','Worker','Work tools','#3764b1'],
['jobs','Job Finder','Jobs and travel','#2456b8']]
// Older links to screens that are now part of another app.
const moved={tools:'worker',documents:'worker',emergency:'sos'}
const el=id=>document.getElementById(id),dialog=document.querySelector('dialog')
let i=-1,start,opened=false
data.forEach(([key,title,desc,tint],index)=>{
 const b=document.createElement('button')
 b.innerHTML='<span class="frame" style="--t:'+tint+'"><img loading="lazy" alt="" src="/studio/previews/'+key+'.webp?v=63"></span><b>'+title+'</b><small>'+desc+'</small>'
 b.onclick=()=>{opened=true;history.pushState(null,'',prefix+key);show()}
 ;(el('appGrid') || el('apps')).append(b)
})
function show(){
 const old=moved[location.hash.slice(prefix.length)]
 if(old)history.replaceState(null,'',prefix+old)
 i=data.findIndex(row=>prefix+row[0]===location.hash)
 if(i<0){dialog.close();return}
 const [key,title,desc,,demo]=data[i]
 el('name').textContent=title
 el('screen').src='/studio/previews/'+key+'.webp?v=63'
 el('screen').alt=title+' — '+desc
 drawExample(key);el('kind').textContent='Interactive preview · '+(i+1)+' / '+data.length
 if(!dialog.open)dialog.showModal()
}
function move(n){history.replaceState(null,'',prefix+data[(i+n+data.length)%data.length][0]);show()}
function back(){if(opened){opened=false;history.back()}else{history.replaceState(null,'',studio?'#apps':location.pathname);show()}}
el('close').onclick=back;dialog.oncancel=e=>{e.preventDefault();back()}
el('prev').onclick=()=>move(-1);el('next').onclick=()=>move(1)
dialog.onkeydown=e=>{if(e.key==='ArrowRight')move(1);if(e.key==='ArrowLeft')move(-1)}
dialog.ontouchstart=e=>start=e.target===el("screen")?e.touches[0]:null
dialog.ontouchend=e=>{if(!start)return;const t=e.changedTouches[0],d=start.clientX-t.clientX;if(Math.abs(d)>Math.max(50,Math.abs(start.clientY-t.clientY)*1.4))move(Math.sign(d));start=null}
addEventListener('popstate',show);addEventListener('hashchange',show);show()
})();