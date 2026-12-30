// The train (Websites) and the bridge (Apps) play like a piano. Each part is a solid block that comes forward under
// the mouse or a finger, and plays the next white key, low on the left to high on the right, in the sound of its material.
{
// ---- Sound. Everything is synthesised here, so there are no audio files to load.
// The first number of each partial is a multiple of the note. 1 is always the loudest, so every material is in tune.
const partials={ // multiple, level, seconds
 crystal:[[1,.6,1.9],[2,.12,1.4],[4.02,.2,1],[6.7,.1,.5]],
 steel:[[1,.55,1.2],[2,.2,.9],[2.76,.22,.7],[5.4,.2,.45],[8.9,.08,.2]],
 bronze:[[1,.6,1.2],[2,.28,.8],[2.4,.16,.5],[3,.18,.5],[4.5,.1,.3]],
 iron:[[1,.65,.6],[1.5,.2,.25],[2.63,.3,.2],[4.2,.16,.12]],
 gold:[[1,.6,1.8],[2,.34,1.4],[3,.2,1],[4.17,.12,.6]],
 stone:[[1,.8,.38],[2.7,.25,.1],[5.1,.15,.05]],
 wood:[[1,.8,.5],[3.93,.22,.12],[9.2,.07,.04]],
 carbon:[[1,.7,.3],[3,.3,.09],[6.3,.2,.04]],
 vinyl:[[1,.65,1],[2,.22,.6],[3,.08,.3]],
 paper:[[1,.6,.35],[2,.12,.15]]
}
const trim={crystal:.8,steel:1,bronze:1,iron:1.4,gold:.8,stone:1.7,wood:1.5,carbon:2,vinyl:1.05,paper:1.7,ball:1.4,pencil:2,neon:1.6,jelly:1.7,piston:1.2} // evens the materials out
const player=(ctx,master)=>{
 let out
 const noise=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate),data=noise.getChannelData(0)
 for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
 const env=(t,level,length,attack=.002)=>{
  const g=ctx.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(level,t+attack)
  g.gain.exponentialRampToValueAtTime(.0001,t+attack+length);g.connect(out);return g}
 const tone=(t,from,to,level,length,type='sine',glide=.05)=>{
  const o=ctx.createOscillator();o.type=type;o.frequency.setValueAtTime(from,t)
  if(to!==from)o.frequency.exponentialRampToValueAtTime(to,t+glide)
  o.connect(env(t,level,length));o.start(t);o.stop(t+length+.1)}
 const hiss=(t,type,from,to,level,length,q=1,attack)=>{
  const s=ctx.createBufferSource(),f=ctx.createBiquadFilter();s.buffer=noise;f.type=type;f.Q.value=q
  f.frequency.setValueAtTime(from,t);if(to!==from)f.frequency.exponentialRampToValueAtTime(to,t+length)
  s.connect(f).connect(env(t,level,length,attack));s.start(t,Math.random()*.3);s.stop(t+length+.1)}
 const strike=(t,name,hz)=>{for(const [n,level,length] of partials[name])tone(t,hz*n,hz*n,level,length)}
 const sounds={
  crystal(t,hz){strike(t,'crystal',hz);hiss(t,'highpass',7000,7000,.12,.03)},
  steel(t,hz){strike(t,'steel',hz);hiss(t,'bandpass',4200,4200,.35,.04,2)},
  bronze(t,hz){strike(t,'bronze',hz);hiss(t,'bandpass',2200,2200,.4,.05,1.5)},
  iron(t,hz){strike(t,'iron',hz);hiss(t,'bandpass',900,900,.7,.1,1.2)},
  gold(t,hz){strike(t,'gold',hz)},
  stone(t,hz){strike(t,'stone',hz);hiss(t,'lowpass',1400,400,1,.07)},
  carbon(t,hz){strike(t,'carbon',hz);hiss(t,'bandpass',3000,3000,.7,.03,3)},
  wood(t,hz){strike(t,'wood',hz);hiss(t,'bandpass',1500,1500,.3,.03)},
  vinyl(t,hz){strike(t,'vinyl',hz);for(const d of [.02,.09,.21,.3])hiss(t+d,'bandpass',3500,3500,.25,.008)},
  paper(t,hz){strike(t,'paper',hz);hiss(t,'bandpass',1800,5200,.7,.1,.8,.02);hiss(t+.12,'bandpass',4800,2200,.4,.08,.8,.02)},
  ball(t,hz){tone(t,hz*2.2,hz,1,.45,'sine',.045);hiss(t,'bandpass',750,750,.6,.04);hiss(t+.05,'bandpass',900,1300,.2,.5,.8,.2)},
  pencil(t,hz){for(const d of [0,.07])hiss(t+d,'bandpass',5200,6200,.6,.035,2);tone(t,hz,hz,.6,.4,'triangle')},
  jelly(t,hz){tone(t,hz*.55,hz,.8,.4,'sine',.09);tone(t+.13,hz*1.1,hz*2,.25,.12,'sine',.06)},
  neon(t,hz){for(const d of [.996,1.004]){const o=ctx.createOscillator(),f=ctx.createBiquadFilter();o.type='sawtooth';o.frequency.value=hz*d
    f.type='lowpass';f.Q.value=2;f.frequency.setValueAtTime(hz*6,t);f.frequency.exponentialRampToValueAtTime(hz*.9,t+.2)
    o.connect(f).connect(env(t,.3,.6,.005));o.start(t);o.stop(t+.75)}},
  piston(t,hz){tone(t,130,52,.6,.1);strike(t,'iron',hz);hiss(t+.08,'highpass',3000,5000,.16,.22)}
 }
 return (name,t,hz,level=1,side=0)=>{ // side: -1 left ear, 1 right ear
  const g=ctx.createGain();g.gain.value=trim[name]*level;out=g
  if(ctx.createStereoPanner){const p=ctx.createStereoPanner();p.pan.value=side;g.connect(p).connect(master)}else g.connect(master)
  sounds[name](t,hz)}
}
const chain=ctx=>{ // a little room around the sound, and a limiter so a fast slide never gets loud
 const input=ctx.createGain(),limit=ctx.createDynamicsCompressor(),room=ctx.createConvolver(),wet=ctx.createGain(),level=ctx.createGain()
 const n=ctx.sampleRate*.9|0,echo=ctx.createBuffer(2,n,ctx.sampleRate)
 for(const c of [0,1]){const d=echo.getChannelData(c);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*(1-i/n)**4}
 room.buffer=echo;input.gain.value=1;wet.gain.value=.2;limit.threshold.value=-20;limit.ratio.value=20;limit.attack.value=.001;level.gain.value=.7
 input.connect(limit);input.connect(room).connect(wet).connect(limit);limit.connect(level).connect(ctx.destination);return input}
const scale=[262,294,330,349,392,440,494,523,587,659,698,784] // the white piano keys from middle C up to G
let ctx,play,on=true
try{on=localStorage.getItem('studioSound')!=='off'}catch{}
// Browsers keep a page silent until its first click or tap.
const wake=()=>{if(!on)return
 if(!ctx){const A=window.AudioContext||window.webkitAudioContext;if(!A)return;ctx=new A();play=player(ctx,chain(ctx))}
 if(ctx.state!=='running')ctx.resume().catch(()=>{})}
for(const type of ['pointerdown','pointerup','touchend','click','keydown'])addEventListener(type,wake,{capture:true,passive:true})
window.studioKeys={player,chain,scale} // used by the sound check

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
  if(on&&ctx&&ctx.state==='running')play(materials[i],ctx.currentTime+.005+delay,scale[i],level,(i/(count-1)-.5)*1.2)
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
 ['ball','stone','vinyl','paper','bronze','crystal','pencil','neon','wood','gold','jelly'],
 [55,55,53,51,50,50,49,50,46,45,46],groups.map(g=>g.title))
keyboard(id('appBridge'),deck,[...deck.querySelectorAll('a')],deck.querySelector('img').getAttribute('src'),
 ['stone','stone','iron','stone','piston','carbon','steel','bronze','stone','crystal','pencil','paper'],Array(12).fill(1))
document.querySelector('#intro .line').after(soundButton());id('allApps').after(soundButton());label()
}
