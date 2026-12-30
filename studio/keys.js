// The train (Websites) and the bridge (Apps) play like a keyboard: the part under the mouse, or under a finger
// that is held down and then slid, comes forward and makes the sound of its own material.
{
// ---- Sound. Everything is synthesised here, so there are no audio files to load.
const partials={ // frequency ratio, level, seconds
 crystal:[[1,.5,1.9],[2.76,.32,1.4],[5.4,.2,.9],[8.93,.1,.5]],
 steel:[[1,.4,1.1],[1.58,.28,.9],[2.41,.3,.8],[3.77,.22,.6],[5.13,.16,.4]],
 bronze:[[.5,.4,1.1],[1,.45,.8],[1.49,.28,.7],[2.09,.24,.5],[3.3,.14,.3]],
 iron:[[.5,.5,.42],[.93,.4,.3],[1.71,.3,.2],[2.87,.2,.13]],
 gold:[[1,.5,1.8],[2,.32,1.3],[3.01,.2,.9],[4.17,.12,.6]],
 stone:[[.5,.7,.1],[1.37,.35,.06],[2.6,.2,.04]],
 wood:[[1,.7,.32],[3.93,.22,.1],[9.2,.08,.04]],
 carbon:[[2,.5,.07],[5.3,.3,.04]],
 vinyl:[[1,.6,.8],[2,.2,.5],[3,.05,.3]]
}
let noiseData
const trim={ball:2.2,stone:2.6,vinyl:1.7,paper:1.4,pencil:2.2,neon:2,wood:2,carbon:2.4,jelly:1.6,iron:1.5} // evens the materials out
const player=(ctx,master)=>{
 let out=master
 const noise=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate)
 if(!noiseData||noiseData.length!==noise.length)noiseData=Float32Array.from({length:noise.length},()=>Math.random()*2-1)
 noise.getChannelData(0).set(noiseData)
 const env=(t,level,length,attack=.002)=>{
  const g=ctx.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(level,t+attack)
  g.gain.exponentialRampToValueAtTime(.0001,t+attack+length);g.connect(out);return g}
 const tone=(t,from,to,level,length,type='sine',attack)=>{
  const o=ctx.createOscillator();o.type=type;o.frequency.setValueAtTime(from,t)
  if(to!==from)o.frequency.exponentialRampToValueAtTime(to,t+length*.6)
  o.connect(env(t,level,length,attack));o.start(t);o.stop(t+length+.1)}
 const hiss=(t,type,from,to,level,length,q=1,attack)=>{
  const s=ctx.createBufferSource(),f=ctx.createBiquadFilter();s.buffer=noise;f.type=type;f.Q.value=q
  f.frequency.setValueAtTime(from,t);if(to!==from)f.frequency.exponentialRampToValueAtTime(to,t+length)
  s.connect(f).connect(env(t,level,length,attack));s.start(t,Math.random()*.4);s.stop(t+length+.1)}
 const strike=(t,name,hz)=>{for(const [ratio,level,length] of partials[name])tone(t,hz*ratio,hz*ratio,level,length)}
 const sounds={
  crystal(t,hz){strike(t,'crystal',hz*2);hiss(t,'highpass',7000,7000,.1,.03)},
  steel(t,hz){strike(t,'steel',hz*1.5);hiss(t,'bandpass',4200,4200,.35,.04,2)},
  bronze(t,hz){strike(t,'bronze',hz);hiss(t,'bandpass',2200,2200,.4,.05,1.5)},
  iron(t,hz){strike(t,'iron',hz);hiss(t,'bandpass',900,900,.8,.12,1.2)},
  gold(t,hz){strike(t,'gold',hz*2)},
  stone(t,hz){strike(t,'stone',hz*1.1);hiss(t,'lowpass',1400,400,1.3,.09)},
  carbon(t,hz){strike(t,'carbon',hz);hiss(t,'bandpass',3000,3000,.8,.03,3)},
  wood(t,hz){strike(t,'wood',hz);tone(t+.13,hz*2.2,hz*4.4,.22,.1)},
  vinyl(t,hz){strike(t,'vinyl',hz);for(const d of [.02,.09,.21,.3])hiss(t+d,'bandpass',3500,3500,.25,.008,1)},
  ball(t,hz){tone(t,190,62,1.1,.2);hiss(t,'bandpass',750,750,.7,.04);hiss(t+.05,'bandpass',900,1300,.3,.6,.8,.2)},
  paper(t){hiss(t,'bandpass',1800,5200,.9,.11,.8,.03);hiss(t+.13,'bandpass',4800,2200,.7,.09,.8,.02)},
  pencil(t,hz){for(const d of [0,.07])hiss(t+d,'bandpass',5200,6200,.8,.035,2);tone(t+.07,hz*4,hz*4,.18,.16)},
  neon(t,hz){for(const d of [.995,1.005]){const o=ctx.createOscillator(),f=ctx.createBiquadFilter();o.type='sawtooth';o.frequency.value=hz*d/2
    f.type='lowpass';f.Q.value=7;f.frequency.setValueAtTime(3200,t);f.frequency.exponentialRampToValueAtTime(260,t+.4)
    o.connect(f).connect(env(t,.32,.5,.005));o.start(t);o.stop(t+.65)}},
  jelly(t,hz){tone(t,hz*.6,hz*2.1,.8,.13);tone(t+.1,hz*.9,hz*2.8,.45,.1)},
  piston(t,hz){tone(t,130,52,1,.12);hiss(t,'bandpass',1600,1600,.8,.03,1.5);strike(t+.09,'iron',hz);hiss(t+.1,'highpass',3000,5000,.18,.22)}
 }
 return Object.fromEntries(Object.entries(sounds).map(([name,run])=>{
  const g=ctx.createGain();g.gain.value=trim[name]||1;g.connect(master)
  return [name,(t,hz)=>{out=g;run(t,hz)}]}))
}
const chain=ctx=>{ // a little room around the sound, and a limiter so a fast slide never gets loud
 const input=ctx.createGain(),limit=ctx.createDynamicsCompressor(),room=ctx.createConvolver(),wet=ctx.createGain(),level=ctx.createGain()
 const n=ctx.sampleRate*.9|0,echo=ctx.createBuffer(2,n,ctx.sampleRate)
 for(const c of [0,1]){const d=echo.getChannelData(c);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*(1-i/n)**4}
 room.buffer=echo;input.gain.value=.42;wet.gain.value=.22;limit.threshold.value=-20;limit.ratio.value=20;limit.attack.value=.001;level.gain.value=.7
 input.connect(limit);input.connect(room).connect(wet).connect(limit);limit.connect(level).connect(ctx.destination);return input}
const scale=[262,294,330,392,440,523,587,659,784,880,1047,1175] // C pentatonic, so any slide sounds like a tune
let ctx,play,on=true
try{on=localStorage.getItem('studioSound')!=='off'}catch{}
// Browsers keep a page silent until its first click or tap.
const wake=()=>{if(!on)return
 if(!ctx){const A=window.AudioContext||window.webkitAudioContext;if(!A)return;ctx=new A();play=player(ctx,chain(ctx))}
 if(ctx.state!=='running')ctx.resume().catch(()=>{})}
const sound=(material,i,delay=0)=>{if(on&&ctx&&ctx.state==='running')play[material](ctx.currentTime+.005+delay,scale[i])}
for(const type of ['pointerdown','pointerup','touchend','click','keydown'])addEventListener(type,wake,{capture:true,passive:true})
window.studioKeys={player,chain,scale} // used by the sound check

const switches=[]
const soundButton=()=>{const b=document.createElement('button');b.type='button';b.className='soundSwitch'
 b.onclick=()=>{on=!on;try{localStorage.setItem('studioSound',on?'on':'off')}catch{}
  if(on)wake();else if(ctx)ctx.suspend();label()}
 switches.push(b);return b}
const label=()=>{for(const b of switches){b.textContent=on?'Sound on':'Sound off';b.setAttribute('aria-pressed',on)}}

// ---- Movement.
const keyboard=(scroller,board,parts,picture,materials,widths,names)=>{
 const total=widths.reduce((a,b)=>a+b)
 let start=0,up=-1,playing=false,hold,x,y,frame
 parts.forEach((part,i)=>{
  const face=document.createElement('i');face.className='face';face.setAttribute('aria-hidden','true')
  face.style.cssText=`background-image:url(${picture});background-size:${100*total/widths[i]}% 100%;background-position:${100*start/(total-widths[i])}% 0`
  start+=widths[i]
  if(names){const n=document.createElement('em');n.textContent=names[i];face.append(n)}
  part.classList.add('key');part.prepend(face)
  part.addEventListener('focus',()=>{if(part.matches(':focus-visible'))lift(i)})
  part.addEventListener('blur',()=>{if(up===i)lift(-1)})
 })
 const lift=i=>{
  if(i===up)return
  parts.forEach((p,n)=>{p.classList.toggle('up',n===i);p.classList.toggle('near',i>=0&&Math.abs(n-i)===1)})
  if(i>=0){ // a quick slide still sounds every part it passed
   const step=up<0?0:Math.sign(i-up),from=up<0?i:up+step
   for(let n=from,d=0;;n+=step,d+=.035){sound(materials[n],n,d);if(n===i)break}}
  up=i}
 const under=(px,py)=>{const el=document.elementFromPoint(px,py);return parts.findIndex(p=>p.contains(el))}
 board.addEventListener('pointermove',e=>{if(e.pointerType!=='touch'){wake();lift(parts.findIndex(p=>p.contains(e.target)))}})
 board.addEventListener('pointerleave',e=>{if(e.pointerType!=='touch')lift(-1)})
 // Touch: a swipe scrolls as before. Hold for a moment first, and the finger plays instead.
 const edge=()=>{if(!playing)return
  const r=scroller.getBoundingClientRect(),l=Math.max(0,r.left),w=Math.min(innerWidth,r.right),zone=44
  const by=x<l+zone?-(l+zone-x)/6:x>w-zone?(x-w+zone)/6:0
  if(by){scroller.scrollLeft+=by;const i=under(x,y);if(i>=0)lift(i)}
  frame=requestAnimationFrame(edge)}
 const stop=()=>{clearTimeout(hold);cancelAnimationFrame(frame);scroller.classList.remove('playing');if(playing)lift(-1)}
 let skipClick=false
 board.addEventListener('touchstart',e=>{stop();playing=false;skipClick=false;if(e.touches.length>1)return
  x=e.touches[0].clientX;y=e.touches[0].clientY
  hold=setTimeout(()=>{playing=true;scroller.classList.add('playing');lift(under(x,y));edge()},170)},{passive:true})
 board.addEventListener('touchmove',e=>{const t=e.touches[0]
  if(!playing){if(Math.hypot(t.clientX-x,t.clientY-y)>9)clearTimeout(hold);return}
  if(e.cancelable)e.preventDefault()
  x=t.clientX;const r=board.getBoundingClientRect();y=Math.max(r.top+2,Math.min(r.bottom-2,t.clientY))
  const i=under(x,y);if(i>=0)lift(i)},{passive:false})
 board.addEventListener('touchend',e=>{if(playing){skipClick=true;if(e.cancelable)e.preventDefault()}stop();playing=false},{passive:false})
 board.addEventListener('touchcancel',()=>{stop();playing=false})
 board.addEventListener('contextmenu',e=>{if(playing||e.pointerType==='touch')e.preventDefault()})
 board.addEventListener('click',e=>{ // letting go after a slide does not open anything
  if(skipClick){skipClick=false;e.preventDefault();e.stopImmediatePropagation();return}
  const i=parts.findIndex(p=>p.contains(e.target));if(i>=0&&up!==i)sound(materials[i],i)
  lift(-1)},true)
}
const id=n=>document.getElementById(n),train=id('train'),deck=id('bridgeDeck')
keyboard(train.parentElement,train,[...train.children],'rail.webp',
 ['ball','stone','vinyl','paper','bronze','crystal','pencil','neon','wood','gold','jelly'],
 [55,55,53,51,50,50,49,50,46,45,46],groups.map(g=>g.title))
keyboard(id('appBridge'),deck,[...deck.querySelectorAll('a')],deck.querySelector('img').getAttribute('src'),
 ['stone','stone','iron','stone','piston','carbon','steel','bronze','stone','crystal','pencil','paper'],Array(12).fill(1))
document.querySelector('#intro .line').after(soundButton());id('allApps').after(soundButton());label()
}
