(()=>{const studio=!!document.getElementById('appsPanel'),prefix=studio?'#apps/':'#'
document.getElementById('appLinks').innerHTML="<section class=\"studio-tools\" id=\"studio-ai\" aria-label=\"NOSMO Studio AI previews\">\n<a id=\"marketing-ai\" href=\"https://nosmo-nexus-cloud-staging.vercel.app/marketing\"><span>STUDIO UK · OPEN BETA</span><b>NOSMO Marketing AI</b><small>Plan campaigns and prepare ad scripts. Copy a brief for free. Generate ad drafts without signing in. The beta shares 30 requests a day.</small></a>\n<a id=\"photo-ai\" href=\"https://nosmo-nexus-cloud-staging.vercel.app/photo-ai.html\"><span>STUDIO UK · PREVIEW</span><b>NOSMO Photo AI</b><small>Try the photo editor with a sample image. AI edits require a private test pass.</small></a>\n</section>"
document.body.insertAdjacentHTML('beforeend',"<dialog aria-labelledby=\"name\"><div class=\"controls\"><strong id=\"name\"></strong><button aria-label=\"Close preview\" id=\"close\">×</button></div>\n<img id=\"screen\" alt=\"\"><section id=\"example\"><strong id=\"question\"></strong><div id=\"choices\"></div><output id=\"outcome\" aria-live=\"polite\"></output></section><div class=\"controls\"><button aria-label=\"Previous app\" id=\"prev\">←</button><span id=\"kind\"></span><button aria-label=\"Next app\" id=\"next\">→</button></div></dialog>")

const examples={
translate:['Pick a phrase',[['Good morning','Dzień dobry'],['Where is the entrance?','Gdzie jest wejście?'],['Thank you','Dziękuję']]],
nexus:['Explore linked records',[['Site','Riverside · Block A · 12 doors'],['Door A04','Level 1 · Assigned to Sam'],['Evidence','A04 · 2 photos · Review pending']]],
travel:['Pick a meeting point',[['York','Leeds 25 min · Manchester 80 min'],['Huddersfield','Leeds 22 min · Manchester 35 min'],['Leeds','Leeds 0 min · Manchester 55 min']]],
tools:['Open a tool',[['Timesheet','Mon–Thu · 32 hours logged'],['Documents','2 current · 1 to renew'],['Site','Riverside · Gate B · 07:30']]],
site:['Try a shift',[['Clock in','07:30 · Shift started'],['Start break','12:00 · 4 h 30 min worked'],['Resume','12:30 · Break ended'],['Clock out','16:00 · 8 paid hours · 30 min break']]],
documents:['Filter files',[['All','Site induction · CSCS card · Timesheet'],['Renew soon','CSCS card · 14 days left'],['Awaiting approval','Friday timesheet · 8 hours']]],
control:['Inspect a service',[['Uploads','2 queued · 14 complete'],['Sync','Last sync 2 minutes ago'],['Storage','1.2 GB used of 5 GB']]],
sms:['Translate a sample message',[['English','Meet at gate B at 7:30.'],['Polski','Spotkajmy się przy bramie B o 7:30.'],['Español','Nos vemos en la puerta B a las 7:30.']]],
emergency:['View a sample incident · No calls',[['Site','Demo site · Block A'],['Access','Gate B · Ground floor'],['Team','Site lead · Alex · On shift']]],
jobs:['Compare a sample shift',[['Leeds','£22 × 8 h − £6 travel = £170 before tax'],['Bradford','£24 × 8 h − £12 travel = £180 before tax'],['York','£25 × 8 h − £36 travel = £164 before tax']]],
worker:['Set your availability',[['Available','Available for work · Leeds · Joiner'],['Busy','Busy · Hidden from new matches'],['Off duty','Off duty · Notifications paused']]],
agency:['Fill a shift · Leeds, Friday',[['Sam','Sam assigned · Joiner · 07:30–16:00'],['Alex','Alex assigned · Joiner · 07:30–16:00'],['Unassign','Open shift · 1 joiner needed']]],
sos:['Preview an alert · Nothing is sent',[['English','Assistance requested at Gate B.'],['Polski','Potrzebna pomoc przy bramie B.'],['Español','Se necesita ayuda en la puerta B.']]],
doors:['Update door A04',[['Delivered','A04 · Delivered · Waiting for fitting'],['Fitted','A04 · Fitted · Review pending'],['Snag','A04 · Handle adjustment requested']]],
electrical:['Select a block',[['Block A','12 circuits · 10 records complete'],['Block B','8 circuits · 3 records complete'],['Overview','13 of 20 records complete · 65%']]],
fire:['Explore an inspection record',[['Door ID','FD-024 · Stairwell · Level 2'],['Photos','3 attached · 1 missing'],['Follow-up','Closer fault · Reinspection pending']]]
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
['translate','Translate','Two-way conversation','#168380'],
['nexus','Nexus Explorer','Project connections','#59704f'],
['travel','Spotkajmy się','Travel planning','#965337'],
['tools','Worker · Apps','Work tools','#887335'],
['site','Site Mode','Shift workspace','#326275'],
['documents','Worker · Documents','Files & timesheets','#3764b1'],
['control','Control Centre','Service status','#638821'],
['sms','SMS Translate','Message translations','#48843c'],
['emergency','Emergency Mode','Scene safety','#aa392c'],
['jobs','NOSMO Job Finder','Bradford · Sample results','#305a9a',1],
['worker','Worker','Profile & availability','#66802c'],
['agency','Agency','Weekly rota','#3764b1',1],
['sos','NOSMO SOS','Emergency dashboard','#913335'],
['doors','WorkSuit Doors','Catania · Door details','#247b94',1],
['electrical','Electrical Commissioning','Block view · Demo','#34795e',1],
['fire','Fire Register','Door inspections','#624a96',1]]
const el=id=>document.getElementById(id),dialog=document.querySelector('dialog')
let i=-1,start,opened=false
data.forEach(([key,title,desc,tint],index)=>{
 const b=document.createElement('button')
 b.innerHTML='<span class="frame" style="--t:'+tint+'"><img loading="lazy" alt="" src="/previews/'+key+'.webp?v=55"></span><b>'+title+'</b><small>'+desc+'</small>'
 b.onclick=()=>{opened=true;history.pushState(null,'',prefix+key);show()}
 ;(el('appGrid') || el('apps')).append(b)
})
function show(){
 i=data.findIndex(row=>prefix+row[0]===location.hash)
 if(i<0){dialog.close();return}
 const [key,title,desc,,demo]=data[i]
 el('name').textContent=title
 el('screen').src='/previews/'+key+'.webp?v=55'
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