// The train (Websites) and the bridge (Apps) play like a piano. Each part is a solid block that comes forward under
// the mouse or a finger, and plays the next piano note, low on the left to high on the right, in the real sound of its material.
{
// ---- Sound. Real recordings, already tuned, one for each part. They sit in sounds.js and load after the page.
const player=(ctx,master)=>{
 const sounds={},ready={}
 const load=name=>ready[name]||=new Promise((done,fail)=>{ // older Safari only knows the callback form
  const text=atob(window.studioSounds[name]),bytes=new Uint8Array(text.length);for(let i=0;i<text.length;i++)bytes[i]=text.charCodeAt(i)
  ctx.decodeAudioData(bytes.buffer,done,fail)}).then(buffer=>{
   const d=buffer.getChannelData(0);let start=0;while(start<d.length&&Math.abs(d[start])<.01)start++ // the silence an MP3 starts with
   sounds[name]={buffer,start:Math.max(0,start-40)/buffer.sampleRate}})
 const play=(name,t,level=1,side=0)=>{ // side: -1 left ear, 1 right ear
  if(!sounds[name]){load(name).then(()=>{if(ctx.currentTime<t+.25)play(name,Math.max(t,ctx.currentTime),level,side)},()=>{});return}
  const s=ctx.createBufferSource(),g=ctx.createGain();s.buffer=sounds[name].buffer;g.gain.value=level;s.connect(g)
  if(ctx.createStereoPanner){const p=ctx.createStereoPanner();p.pan.value=side;g.connect(p).connect(master)}else g.connect(master)
  s.start(t,sounds[name].start)}
 play.load=load;return play}
const chain=ctx=>{ // a little room around the sound, and a limiter so a fast slide never gets loud
 const input=ctx.createGain(),limit=ctx.createDynamicsCompressor(),room=ctx.createConvolver(),wet=ctx.createGain(),level=ctx.createGain()
 const n=ctx.sampleRate*.7|0,echo=ctx.createBuffer(2,n,ctx.sampleRate)
 for(const c of [0,1]){const d=echo.getChannelData(c);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*(1-i/n)**4}
 room.buffer=echo;input.gain.value=1.2;wet.gain.value=.12;limit.threshold.value=-9;limit.knee.value=6;limit.ratio.value=14;limit.attack.value=.002;limit.release.value=.12;level.gain.value=.7
 input.connect(limit);input.connect(room).connect(wet).connect(limit);limit.connect(level).connect(ctx.destination);return input}
let ctx,play,on=true
try{on=localStorage.getItem('studioSound')!=='off'}catch{}
const recordings=new Promise(done=>{const add=()=>{const s=document.createElement('script');s.src='sounds.js?v=3';s.onload=done;document.head.append(s)}
 document.readyState==='complete'?add():addEventListener('load',add)})
// Browsers keep a page silent until its first click or tap.
const wake=()=>{if(!on)return
 if(!ctx){const A=window.AudioContext||window.webkitAudioContext;if(!A)return;ctx=new A();play=player(ctx,chain(ctx));recordings.then(()=>{for(const name in window.studioSounds)play.load(name)})}
 if(ctx.state!=='running')ctx.resume().catch(()=>{})}
for(const type of ['pointerdown','pointerup','touchend','click','keydown'])addEventListener(type,wake,{capture:true,passive:true})
window.studioKeys={player,chain,recordings} // used by the sound check

const switches=[]
const soundButton=()=>{const b=document.createElement('button');b.type='button';b.className='soundSwitch'
 b.onclick=()=>{on=!on;try{localStorage.setItem('studioSound',on?'on':'off')}catch{}
  if(on)wake();else if(ctx)ctx.suspend();label()}
 switches.push(b);return b}
const label=()=>{for(const b of switches){b.textContent=on?'Sound on':'Sound off';b.setAttribute('aria-pressed',on)}}

// ---- Movement.
const still=matchMedia('(prefers-reduced-motion:reduce)')
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n))
const keyboard=(scroller,board,parts,picture,materials,widths,names)=>{
 const total=widths.reduce((a,b)=>a+b),starts=widths.map((_,i)=>widths.slice(0,i).reduce((a,b)=>a+b,0)),count=parts.length
 const keys=parts.map((part,i)=>{
  const block=document.createElement('i');block.className='block';block.setAttribute('aria-hidden','true')
  block.innerHTML='<i class="left"></i><i class="right"></i><i class="top"></i><i class="bottom"></i><i class="front"></i>'
  if(names){const n=document.createElement('em');n.textContent=names[i];block.lastChild.append(n)}
  block.style.setProperty('--picture',`url(${picture})`)
  part.classList.add('key');part.prepend(block)
  const [left,right,top,bottom]=block.children
  return {part,block,sides:{left,right,top,bottom},z:0,v:0,turn:0,tip:0}})
 // The sides of a block carry on the picture from its own edge, so they need the size in pixels.
 const measure=()=>{const full=board.clientWidth;if(!full)return
  keys.forEach((k,i)=>{const w=full*widths[i]/total,x=full*starts[i]/total,s=k.block.style
   s.setProperty('--full',full+'px');s.setProperty('--x',-x+'px');s.setProperty('--end',-(x+w-Math.min(w*.5,62))+'px')
   s.setProperty('--deep',Math.min(w*.5,62)+'px')})}
 new ResizeObserver(measure).observe(board);measure()
 // at: where the pointer is, counted in parts (2 is the middle of the third part). tall: -1 top, 1 bottom.
 let at=null,tall=0,active=-1,wave=null,frame=0,last=0
 const run=()=>{if(!frame){last=performance.now();frame=requestAnimationFrame(tick)}}
 const tick=now=>{
  const dt=Math.min(.032,(now-last)/1000);last=now;let moving=at!==null||wave!==null
  if(wave!==null){wave+=dt*9;if(wave>count+2)wave=null}
  keys.forEach((k,i)=>{
   const from=at!==null?at:wave,d=from===null?9:from-i,size=at!==null?1:.42
   const goal=Math.exp(-d*d*1.15)*size
   for(let n=0;n<2;n++){k.v+=((goal-k.z)*300-k.v*13)*dt/2;k.z+=k.v*dt/2} // a spring, so it overshoots and settles
   const ease=1-Math.exp(-dt*14)
   k.turn+=((from===null?0:-75*d/(1+1.9*Math.abs(d)))-k.turn)*ease
   k.tip+=((at===null?0:tall*21)-k.tip)*ease
   if(Math.abs(k.z)<.004&&Math.abs(k.v)<.03&&goal<.004){k.z=k.v=0;if(k.shown){k.shown=false;k.block.style.visibility='hidden';k.part.style.zIndex=''}return}
   moving=true;k.shown=true
   const calm=still.matches,lift=Math.max(0,k.z)
   k.block.style.visibility='visible';k.part.style.zIndex=1+Math.round(lift*20)
   k.block.style.transform=calm?`scale(${1+lift*.03})`:`perspective(1400px) translateZ(${(k.z*125).toFixed(2)}px) rotateY(${(k.turn*Math.min(1,lift)).toFixed(2)}deg) rotateX(${(k.tip*Math.min(1,lift)).toFixed(2)}deg)`
   // Show a side only when it really faces the viewer.
   const {left,right,top,bottom}=k.sides,w=board.clientWidth*widths[i]/total,a=k.turn*Math.min(1,lift),b=k.tip*Math.min(1,lift),wa=w/2800*57.3,ha=k.block.clientHeight/2800*57.3
   left.hidden=a<wa;right.hidden=a>-wa;top.hidden=b>-ha;bottom.hidden=b<ha
   k.block.style.setProperty('--lift',clamp(lift,0,1).toFixed(3))
   k.block.style.setProperty('--light',clamp(50+d*60,-40,140).toFixed(1)+'%')
  })
  frame=moving?requestAnimationFrame(tick):0}
 const hit=(i,delay,level)=>{
  if(on&&ctx&&ctx.state==='running'&&window.studioSounds)play(materials[i],ctx.currentTime+.005+delay,level,(i/(count-1)-.5)*1.2)
  setTimeout(()=>{keys[i].v+=4;run()},delay*1000)}
 let when=0
 const reach=i=>{ // a quick slide still plays every part it passed
  if(i===active)return
  const now=performance.now(),level=clamp(1.15-(now-when)/1500,.7,1.1);when=now
  if(i>=0){const step=active<0?0:Math.sign(i-active)
   for(let n=active<0?i:active+step,d=0;;n+=step,d+=.032){hit(n,d,level);if(n===i)break}}
  if(active>=0)parts[active].classList.remove('up')
  if(i>=0)parts[i].classList.add('up')
  active=i}
 const point=(px,py)=>{
  const r=board.getBoundingClientRect(),x=clamp((px-r.left)/r.width,0,.9999)*total
  let i=count-1;while(i>0&&starts[i]>x)i--
  at=i+(x-starts[i])/widths[i]-.5;tall=clamp((py-r.top)/r.height*2-1,-1,1);wave=null;reach(i);run()}
 const leave=()=>{at=null;reach(-1);run()}

 // Mouse and pen.
 board.addEventListener('pointermove',e=>{if(e.pointerType!=='touch'){wake();point(e.clientX,e.clientY)}})
 board.addEventListener('pointerleave',e=>{if(e.pointerType!=='touch')leave()})
 // Finger: sliding sideways plays. The picture is wider than a phone, so it moves along with the finger, and a slide
 // that reaches the edge of the screen has passed every part. Moving up or down still scrolls the page.
 let finger=null,skipClick=false
 const begin=()=>{if(finger&&!finger.playing){finger.playing=true;point(finger.x,finger.y)}}
 board.addEventListener('pointerdown',e=>{if(e.pointerType!=='touch'||!e.isPrimary)return
  skipClick=false
  finger={x0:e.clientX,y0:e.clientY,x:e.clientX,y:e.clientY,scroll:scroller.scrollLeft,time:performance.now(),playing:false,hold:setTimeout(begin,110)}})
 addEventListener('pointermove',e=>{if(!finger||e.pointerType!=='touch'||!e.isPrimary)return
  finger.x=e.clientX;finger.y=e.clientY
  const dx=e.clientX-finger.x0
  if(!finger.playing&&Math.abs(e.clientY-finger.y0)>Math.max(7,Math.abs(dx))){clearTimeout(finger.hold);finger=null;return} // scrolling the page
  if(Math.abs(dx)>7){finger.moved=true;clearTimeout(finger.hold);begin()}
  if(!finger.playing)return
  const box=scroller.getBoundingClientRect(),edge=26,most=scroller.scrollWidth-scroller.clientWidth
  if(finger.moved&&most>0)scroller.scrollLeft=dx>0
   ?finger.scroll+(most-finger.scroll)*clamp(dx/Math.max(30,box.right-edge-finger.x0),0,1)
   :finger.scroll*(1-clamp(-dx/Math.max(30,finger.x0-box.left-edge),0,1))
  point(e.clientX,e.clientY)})
 const lift=e=>{if(!finger||e.pointerType!=='touch'||!e.isPrimary)return
  clearTimeout(finger.hold)
  if(finger.playing){if(finger.moved||performance.now()-finger.time>450){skipClick=true;setTimeout(()=>skipClick=false,350)}leave()}
  finger=null}
 addEventListener('pointerup',lift);addEventListener('pointercancel',lift)
 board.addEventListener('touchmove',e=>{if(finger&&finger.playing&&e.cancelable)e.preventDefault()},{passive:false})
 board.addEventListener('contextmenu',e=>{if(finger||e.pointerType==='touch')e.preventDefault()})
 board.addEventListener('dragstart',e=>e.preventDefault())
 board.addEventListener('click',e=>{ // letting go after a slide does not open anything
  if(skipClick){skipClick=false;e.preventDefault();e.stopImmediatePropagation();return}
  const i=parts.findIndex(p=>p.contains(e.target));if(i>=0&&active!==i)hit(i,0,1)
  leave()},true)
 parts.forEach((part,i)=>{
  part.addEventListener('focus',()=>{if(part.matches(':focus-visible')){at=i;tall=0;reach(i);run()}})
  part.addEventListener('blur',()=>{if(active===i)leave()})})
 // Nobody touching it: a quiet ripple runs through now and then, so it looks alive and shows that it moves.
 let seen=false
 new IntersectionObserver(([e])=>{seen=e.isIntersecting;if(seen)setTimeout(ripple,500)},{threshold:.5}).observe(board)
 const ripple=()=>{if(seen&&at===null&&wave===null&&!still.matches&&!document.hidden){wave=-2;run()}}
 setInterval(ripple,8000)
}
const id=n=>document.getElementById(n),train=id('train'),deck=id('bridgeDeck')
keyboard(train.parentElement,train,[...train.children],'rail.webp',
 ['ball','concrete','vinyl','comic','bronze','crystal','blueprint','neon','wood','gold','jelly'],
 [55,55,53,51,50,50,49,50,46,45,46],groups.map(g=>g.title))
keyboard(id('appBridge'),deck,[...deck.querySelectorAll('a')],deck.querySelector('img').getAttribute('src'),
 ['pylon','painted','iron','limestone','piston','carbon','steel','copper','terrazzo','glass','drafting','poster'],Array(12).fill(1))
document.querySelector('#intro .line').after(soundButton());id('allApps').after(soundButton());label()
}
