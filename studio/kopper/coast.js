(()=>{
const canvas=document.querySelector('#air'),ctx=canvas.getContext('2d');
const motion=matchMedia('(prefers-reduced-motion: reduce)');
let last=0;
function drift(ms){
 requestAnimationFrame(drift);
 if(ms-last<50)return;last=ms;
 const w=innerWidth,h=innerHeight;
 if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
 ctx.clearRect(0,0,w,h);
 if(motion.matches||document.hidden||page!=='Home')return;
 const s=Math.max(w/560,h/422.4),t=ms/1000;
 ctx.save();ctx.translate((w-560*s)*.4,(h-422.4*s)*.6);ctx.scale(s,s);
 for(let i=0;i<100;i++){
 let x=(i*39.52+2*t)%128,y=73+(i*7.631)%48;
 ctx.fillStyle='rgba(255,248,211,'+(.26*Math.max(0,Math.sin(i*4+t*1.8))**4)+')';ctx.fillRect(x,y+Math.sin(t+i)*.4,2+i%5,.5)}
 ctx.restore();
 // Windblown coastal grasses along the near edge of the table.
 for(let i=0;i<22;i++){
 const x=w*(.98+.11*Math.sin(i*6.72)),y=h+8,len=Math.min(152,h*.165)*(.45+.55*(.5+.5*Math.sin(i*13)));
 const bend=len*(.36+.13*Math.sin(t*1.4+i*.24)+.05*Math.cos(t*2.7+i*.15));
 ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x-7,y-len*.74,x-bend,y-len);
 ctx.quadraticCurveTo(x-2,y-len*.76,x+4,y);ctx.fillStyle=i%2?'#5a582faf':'#beb274ad';ctx.fill()
 }
 for(let j=0;j<3;j++){
 let x=((t*.043+.12-j*.038)%1.6-.12)*w,y=h*(.14+j*.022+.011*Math.sin(t*.65+j));let a=3+Math.min(7,w/145)-j*.72,b=a*(.28+.25*Math.sin(3*t+j));
 ctx.beginPath();ctx.moveTo(x-a,y-b);ctx.quadraticCurveTo(x-a*.3,y-b-2,x,y);ctx.quadraticCurveTo(x+a*.3,y-b-2,x+a,y-b);
 ctx.lineWidth=1.15;ctx.strokeStyle='rgba(34,35,31,.56)';ctx.stroke()
 }
}
requestAnimationFrame(drift);
const sea=document.querySelector('#waves'),voice=document.querySelector('#voice');
let audio,playing=false,spoken=false,interval,index=0;
function sound(){
 const ac=new AudioContext(),len=ac.sampleRate*9,buffer=ac.createBuffer(1,len,ac.sampleRate),data=buffer.getChannelData(0);
 for(let i=0;i<len;i++)data[i]=Math.random()*2-1;
 const master=ac.createGain();master.gain.value=0;master.gain.linearRampToValueAtTime(.38,ac.currentTime+2);master.connect(ac.destination);
 function mod(param,f,a){let osc=ac.createOscillator(),gain=ac.createGain();osc.frequency.value=f;gain.gain.value=a;osc.connect(gain).connect(param);osc.start()}
 for(const [freq,vol,hz,pan,rate] of [[240,.52,.063,-.3,.63],[650,.28,.117,.42,.88],[1800,.095,.119,-.25,1],[3400,.038,.153,.22,1.2]]){
 const n=ac.createBufferSource(),filter=ac.createBiquadFilter(),gain=ac.createGain(),stereo=ac.createStereoPanner();
 n.buffer=buffer;n.loop=true;n.playbackRate.value=rate;filter.type='bandpass';filter.frequency.value=freq;filter.Q.value=.62;gain.gain.value=vol;stereo.pan.value=pan;
 mod(filter.frequency,hz*.52,freq*.34);mod(gain.gain,hz,vol*.67);mod(gain.gain,hz*.41,vol*.25);
 n.connect(filter).connect(gain).connect(stereo).connect(master);n.start(0,rate*4)
 }return ac
}
function toggle(b,on){b.setAttribute('aria-pressed',String(on));b.querySelector('span').textContent=on?'On':'Off'}
sea.onclick=async()=>{try{audio??=sound();playing=!playing;if(playing)await audio.resume();else await audio.suspend();toggle(sea,playing)}catch{playing=false;sea.textContent='Audio unavailable'}};
const lines=['On the coast of North Wales, the Great Orme rises above the Irish Sea.','Beneath the limestone, miners once followed narrow veins of copper by hand.','Four thousand years later, those ancient tunnels inspire the curves of our copper mugs.'];
function speak(){if(document.hidden||!spoken||speechSynthesis.speaking)return;
 const u=new SpeechSynthesisUtterance(lines[index++%lines.length]);u.lang='en-GB';u.rate=.88;u.volume=.74;speechSynthesis.speak(u)}
if(!('speechSynthesis'in window))voice.hidden=true;
voice.onclick=()=>{spoken=!spoken;toggle(voice,spoken);clearInterval(interval);if(spoken){speak();interval=setInterval(speak,47000)}else speechSynthesis.cancel()};
document.addEventListener('visibilitychange',()=>{if(document.hidden){audio?.suspend();if(spoken)speechSynthesis.cancel()}else if(playing)audio?.resume()})
})();
