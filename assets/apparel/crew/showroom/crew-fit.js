// NOSMO Crew 13 renderer from assets/apparel/crew/crew-fit.js in NOSMO-website.
// The standalone showroom uses its local image paths and the outlines for its catalogue.
(() => {
'use strict';
const fitContours = {
 "tr-trj334-black": [
  [
   126,
   124,
   125
  ],
  "AL//AL//AL//AL//AL//AL//AL//AL//AL//AL//AL//AL//AL//AL//AL//AL//AL//AL//AL//AL//AL//AK6wv/8Av/8Apam//wChqr//AJyrrrG//wCbrK+xv/8AmrG//wCdsr//AJegpLK//wCMkJaZo6+//wBhY4qYorG//wBhY4ePk5mhsr//AGFkh42isr//AIeLoKWqsr//AIeKmZujpq2yv/8Aoaiwsr//AJmbo6ewsr//AKKlsLO//wCcnqGnsLO//wCgorCzv/8An6Gws7//AKGjsLO//wCjpbCzv/8AiI+bnaSmsLO//wCHnbCzv/8Aiaixs7//AIqzv/8Ai62wtL//AIutsLS//wCMtL//AIu0v/8Ai6yxtL//AIutsbS//wCKrrG0v/8Ai7S//wCKtL//AIq0v/8AibS//wAyNIm0v/8AMDKIm560v/8AiJuftL//AIi0v/8AQ0WIqKu0v/8ALS+InaGoq62xtb//ACwuiZ6ip6y1v/8AKy2Jmb//ACosv/8Av/8Av/8AYGK//wATHCcrYWS//wC//wC//wCPor//ABMkv/8AHCgsSr//AL//AL//AL//AL//AL//AL//AL//AL//ADU7P0xtcYKHv/8AMjRNT1VZYmS//wC//wC//wC//wC//wC//wC//wC//wC//wC/"
 ],
 "tr-6241-black": [
  [
   52,
   50,
   51
  ],
  "/zGH/xWo/xSr/xOr/xKr/xKr/xGr/xeo/xWn/wyo/wqt/wq0/wq0/wm0/wm0/wi2/wa5/wa5/we5/wi5/wi5/wi5/wi5/we5/we4/we3/wdeYLf/B11itv8KXWK0/wldYrT/Cl1itP8NXWO0/w1cZLT/DVtltf8OWma2/w1ZZ7b/DVhot/8NWGm2/w1Yabf/Blhpt/8GV2m3/w1Xabf/DVdqt/8NV2q3/w1Warf/DVZqtP8NVWqx/w5VarL/DlVrrP8UVWut/xRVbKz/FFVsrP8UVWyt/xRVbK3/FFVsrf8UVG6s/xVUbaz/FlRsrP8XVG2t/xZTbqz/FlNurP8VU26t/xVUb63/FVVurf8WVW6t/xdTbq3/F1NvrP8XVW6s/xhVbqz/F1VurP8XVW6s/xhWbar/GVVtqv8ZVW6q/xlWbqv/GlZuq/8aVm6q/xpWbqr/GlZuqv8aVW6q/xpWbqv/G1Vuq/8bVm6r/xtWbqz/HFZuq/8bVm6q/xtWbqr/G1Zuqv8cVW6q/xxVbqr/HFVuqv8cVW6q/x1Vbqj/KFB0o/8="
 ]
};
// Snap radians from saved four-view plans to their original physical angles.
const angles=[0,1,2,4,6,7].map(n=>n*Math.PI/4)
function poseIndex(a){
 return angles.reduce((best,v,k)=>Math.cos(v-a)>Math.cos(angles[best]-a)?k:best,0)
}
function stepPose(g,d){
 g.angle=angles[(poseIndex(g.angle)+d+angles.length)%angles.length]
}
const legacy={"sku:RX301": 0, "sku:RX350": 1, "sku:RX151": 2, "sku:S889": 3, "sku:UC203": 4, "sku:JH001": 5, "sku:UC301": 6, "sku:KS18": 7, "sku:JH030": 8, "sku:RX305": 9, "sku:SS270": 10, "sku:JH123": 11, "sku:SS240": 12, "sku:J262M": 13, "sku:TJ018": 14, "sku:UC502": 15, "sku:UC504": 16, "sku:J270M": 17, "sku:RX310": 18, "sku:JH046": 19, "sku:KK339": 20, "sku:UC501": 21, "sku:UX3": 22, "sku:KK335": 23, "sku:NB130": 24, "sku:1270": 25, "sku:PR808": 26, "sku:UC201": 27, "sku:UC509": 28, "sku:KK334": 29, "sku:SS444": 30, "sku:UC507": 31, "sku:GD066": 32, "sku:HB842": 33, "sku:SS200": 34, "sku:7620M": 35, "sku:GD057": 36, "sku:SS224": 37, "sku:TJ016": 38, "sku:AM001": 39, "sku:SS925": 40, "sku:JH003": 41, "sku:J265M": 42, "sku:JH101": 43, "sku:AM003": 44, "sku:RX351": 45, "sku:JH120": 46, "sku:AM002": 47, "sku:KK333": 48, "sku:JH050": 49, "sku:SS442": 50, "sku:GD058": 51, "sku:BA434": 52, "sku:J575M": 53, "sku:JH01F": 54, "sku:GD067": 55, "sku:TJ015": 56, "sku:JH201": 57, "sku:47101": 58, "sku:KK336": 59, "sku:JH053": 60, "sku:SS222": 61, "sku:SX707": 62, "sku:SS241": 63, "sku:SS048": 64, "sku:JC001": 65, "sku:SS044": 66, "sku:JC005": 67, "sku:GD001": 68, "sku:AM010": 69, "sku:JT120": 70, "sku:GD002": 71, "sku:SS008": 72, "sku:UC302": 73, "sku:S287X": 74, "sku:J180M": 75, "sku:JC003": 76, "sku:CO100": 77, "sku:TR010": 78, "sku:KK530": 79, "sku:J010M": 80, "sku:SX701": 81, "sku:SS422": 82, "sku:J215M": 83, "sku:SS035": 84, "sku:GD007": 85, "sku:SS430": 86, "sku:CV011": 87, "sku:AM012": 88, "sku:KK504": 89, "sku:UC315": 90, "sku:SF202": 91, "sku:R471X": 92, "sku:TX14": 93, "sku:LV817": 94, "sku:R328X": 95, "sku:RG646": 96, "sku:R311X": 97, "sku:JC080": 98, "sku:CD882": 99, "sku:RG234": 100, "sku:RX605": 101, "sku:S797": 102, "sku:JC072": 103, "sku:WB903": 104, "sku:AQ051": 105, "sku:J002M": 106, "sku:HL241": 107, "sku:SS955": 108, "sku:S780M": 109, "sku:TL800": 110, "sku:BY184": 111, "sku:AL761": 112, "sku:AL734": 113, "sku:AL967": 114, "sku:AL962": 115, "sku:AL714": 116, "sku:AB857": 117, "sku:93515": 118, "sku:15251": 119, "sku:AE700": 120, "sku:35218": 121, "sku:37285": 122, "sku:70134": 123, "sku:AH671": 124, "sku:AG837": 125, "sku:AB797": 126, "sku:69704": 127, "sku:AH741": 128, "sku:AH730": 129, "sku:AD597": 130, "sku:AL583": 131, "sku:PS55": 132, "sku:PW33": 133, "sku:PW40": 134, "sku:P301": 135, "sku:KP20": 136, "sku:B029": 137, "sku:B133": 138, "sku:B121": 139, "sku:SK11": 140, "sku:SK33": 141, "sku:S440": 142, "sku:S441": 143, "sku:A140": 144, "sku:A145": 145, "sku:T602": 146, "sku:DX443": 147, "sku:C701": 148, "sku:PW305": 149, "sku:CD886": 150, "sku:T601": 151, "sku:PW380": 152, "sku:CD870": 153, "sku:DX431": 154, "sku:RG122": 155, "sku:F205": 156, "sku:DX417": 157, "sku:UC101": 158, "sku:FT50": 159, "sku:FC14": 160, "sku:FW95": 161, "sku:FW14": 162, "sku:FW43": 163, "sku:DX416": 164, "sku:ES478": 165, "sku:ES477": 166, "sku:PW310": 167, "sku:DX413": 168, "sku:S178": 169, "sku:RT23": 170, "sku:S478": 171, "sku:PW345": 172, "sku:A120": 173, "sku:A625": 174, "sku:A350": 175, "sku:A146": 176, "sku:A320": 177, "sku:A340": 178, "sku:A622": 179, "sku:A700": 180, "sku:C374": 181, "sku:C470": 182, "sku:2500": 183, "sku:RX600": 184, "sku:PR565": 185, "sku:2560": 186, "sku:R308X": 187, "sku:J001M": 188, "sku:UC902": 189, "sku:RG170": 190, "sku:UC906": 191, "sku:UC903": 192, "sku:2200R": 193, "sku:TX11": 194, "sku:UC901": 195, "sku:2800": 196, "sku:2900": 197, "sku:UC905": 198, "sku:UC904": 199, "sku:2300R": 200, "sku:R303X": 201, "sku:L711": 202, "sku:R473X": 203, "sku:RX760": 204, "sku:SH056": 205, "sku:SH054": 206, "sku:SN130": 207, "sku:RX500": 208, "sku:RG152": 209, "sku:R121A": 210, "sku:R231M": 211, "sku:R237X": 212, "sku:PR810": 213, "sku:ST200": 214, "sku:RX530": 215, "sku:J140M": 216, "sku:R911M": 217, "sku:SN131": 218, "sku:R901M": 219, "sku:R911F": 220, "sku:RG073": 221, "sku:RG150": 222, "sku:R900X": 223, "sku:RG160": 224, "sku:ST201": 225, "sku:RG089": 226, "sku:J040M": 227, "sku:RG594": 228, "sku:J140F": 229, "sku:4200": 230, "sku:R124A": 231, "sku:SH026": 232, "sku:4280": 233, "sku:YK040": 234, "sku:ST171": 235, "sku:R907X": 236, "sku:R903X": 237, "sku:RG649": 238, "sku:RX402": 239, "sku:8700M": 240, "sku:R114X": 241, "sku:RG134": 242, "sku:R905X": 243, "sku:RX401": 244, "sku:RG123": 245, "sku:R220X": 246, "sku:8740M": 247, "sku:55000": 248, "sku:RG362": 249, "sku:R330X": 250, "sku:RG120": 251, "sku:RG352": 252, "sku:RG138": 253, "sku:54500": 254, "sku:PR832": 255, "sku:RG545": 256, "sku:PR830": 257, "sku:3200": 258, "sku:3260": 259, "sku:SH073": 260, "sku:SS402": 261, "sku:HB475": 262, "sku:SS255": 263, "sku:TJ001": 264, "sku:KK403": 265, "sku:HB400": 266, "sku:KK475": 267, "sku:RX102": 268, "sku:HB476": 269, "sku:UX1": 270, "sku:NB52M": 271, "sku:SS029": 272, "sku:UC102": 273, "sku:UC106": 274, "sku:AQ010": 275, "sku:J577M": 276, "sku:TJ009": 277, "sku:RG663": 278, "sku:KK703": 279, "sku:SS204": 280, "sku:UC105": 281, "sku:LV370": 282, "sku:J599M": 283, "sku:10571": 284, "sku:JC043": 285, "sku:RG524": 286, "sku:SS212": 287, "sku:KK460": 288, "sku:RG579": 289, "sku:R460X": 290, "sku:B1500": 291, "sku:B1007": 292, "sku:FC32": 293, "sku:FT46": 294, "sku:FD18": 295, "sku:FT08": 296, "sku:FC72": 297, "sku:R456X": 298, "sku:FW34": 299, "sku:B1051A": 300, "sku:RG481": 301, "sku:R413": 302, "sku:UC810": 303, "sku:YK034": 304, "sku:YK033": 305, "sku:YK025": 306, "sku:RG475": 307, "sku:SH034": 308, "sku:2050": 309, "sku:R309X": 310, "sku:RG366": 311, "sku:2000R": 312, "sku:EV444": 313, "sku:RG237": 314, "sku:SH080": 315, "sku:SH031": 316, "sku:YK001": 317, "sku:ES470": 318, "sku:C370": 319, "sku:C475": 320, "sku:ES474": 321, "sku:PA70": 322, "sku:CS21": 323}
const palette=['#b9bdbd','#383c43','#28477a','#426451','#e6f731','#ff742a','#c4393e','#bd996b']
const cx=[[312,638,979,1340,1672],[290,620,964,1341,1691],[299,627,963,1308,1663],[282,628,968,1337,1700],[292,629,979,1355,1732]]
const half=[[160,122,155,143,161],[144,133,151,143,146],[102,109,105,101,108],[155,130,159,148,156],[188,120,148,136,151]]
const altX=[[281,640,983,1339,1700],[283,621,957,1340,1695],[296,626,960,1305,1665],[278,625,970,1332,1703],[292,629,979,1355,1730]]
function combine(i,j,base,alt,ids){
 const w=half[j][i],W=w*2
 function layer(im,center){
 const c=document.createElement('canvas');c.width=W;c.height=793
 const g=c.getContext('2d',{willReadFrequently:true})
 g.drawImage(im,center-w,0,W,793,0,0,W,793)
 return g
 }
 const layers=[layer(base,cx[j][i]),alt&&layer(alt,altX[j][i])]
 const out=document.createElement('canvas');out.width=W;out.height=793
 const g=out.getContext('2d',{willReadFrequently:true})
 const seam=i===3&&j!==4?532:478
 function edge(l,y){
 const d=l.getImageData(0,y,W,1).data
 let a=0,b=W-1
 while(a<b&&d[a*4+3]<125)a++
 while(b>a&&d[b*4+3]<125)b--
 return [a,b]
 }
 function part(n,y,end){
 const src=layers[ids[n]]
 if(n&&ids[n]!==ids[n-1]){
 const old=layers[ids[n-1]],a=edge(old,y-1),b=edge(src,y)
 const span=n===1?32:13
 const scale=Math.max(.74,Math.min(1.3,(a[1]-a[0])/Math.max(1,b[1]-b[0])))
 for(let r=0;r<span;r++){
 const f=1-r/span,dx=(a[0]-scale*b[0])*f
 g.drawImage(src.canvas,0,y+r,W,1,dx,y+r,W*(1+(scale-1)*f),1)
 }
 y+=span
 }
 g.drawImage(src.canvas,0,y,W,end-y,0,y,W,end-y)
 }
 const ankle=ids[1]&&!ids[2]?705:691;part(0,0,seam);part(1,seam,ankle);part(2,ankle,793)
 const topItem=getTop(i),legItem=entry(chosen[i].leg),footItem=entry(chosen[i].foot)
 const parts=[topItem,legItem,footItem]
 for(const x of parts)if(x?.photo)photo(x.n)
 const tones=outfits[i].map(a=>a[1]?palette[a[1]].slice(1).match(/../g).map(k=>parseInt(k,16)):null)
 if(!tones.some(Boolean)&&ids[0]===ids[1])return out
 const pixels=g.getImageData(0,0,W,793),d=pixels.data
 // Match the brightness of the two textile samples through the thigh.
 if(ids[0]!==ids[1]){
  function lum(y0){
   const values=[]
   for(let y=y0;y<y0+8;y++)for(let x=0;x<W;x++){
    const p=(y*W+x)*4
    if(d[p+3]>200&&d[p]<125&&Math.abs(d[p]-d[p+2])<22)values.push(d[p+1])
   }
   values.sort((a,b)=>a-b)
   return values[values.length>>1]||45
  }
  const ratio=Math.min(2.15,Math.max(.42,lum(seam+2)/lum(seam-10)))
  for(let y=347;y<seam;y++)for(let x=0;x<W;x++){
   const p=(y*W+x)*4
   if(d[p+3]<30||d[p]>139||d[p+2]>d[p]*1.4+9||d[p]>d[p+2]*1.2+8)continue
   const gain=1+(ratio-1)*Math.min(1,(y-347)/65)
   for(let t=0;t<3;t++)d[p+t]*=gain
  }
 }
 for(let off=0;off<d.length;off+=4){
 if(d[off+3]<32)continue
 const y=Math.floor(off/4/W),r=d[off],b=d[off+2],v=d[off+1],gray=(r+v*2+b)/4
 const hoodie=ids[0]&&y<440&&b>v*1.24&&b>r*1.42&&b>27
 if(!hoodie&&y<[115,152,99,138,109][i])continue
 const top=ids[0]?hoodie:y<[381,348,363,390,390][i],cat=top?0:y>=ankle?2:1,tone=tones[cat]
 if(!tone||(j===0&&cat<2&&flat(parts[cat])&&pattern.has(parts[cat].n)))continue
 let shade=1
 if(hoodie)shade=b/144
 else if(cat===2&&(ids[2]||i===0))shade=gray/135
 else if(top&&[0,2,3].includes(i)){
 if(i===2?!(r>125&&r>v*1.35&&v>b*1.5):!(v>b*1.2&&v>95&&v>r*.79))continue
 shade=gray/(i===2?121:193)
 }else{
 if(cat===1&&(y<(ids[0]?380:330)||(ids[1]&&y>548)))continue
 if(gray>145||r>b*1.30+7||r>v*1.26+6)continue
 shade=gray/(cat===1&&(i===1||ids[1])?80:51)
 }
 const product=parts[cat],map=pattern.get(product?.n),xx=(off/4)%W-w
 if(map&&product){
  const u=cat===0?xx/265+.5:cat===1?xx/305+.5:.5
  const front=j===0||j===4
  const sleeve=cat===0&&(Math.abs(xx)>[86,65,84,75,87][i]||j===2)
  const sampleX=cat!==0?.43:sleeve?(xx<0?.105:.895):front?u:.61
  const v0=cat===0?(y-[122,167,105,143,120][i])/(ids[0]?282:249):cat===1?(y-350)/(ids[1]?205:350):.55
  const U=Math.max(1,Math.min(190,Math.floor(192*sampleX)))
  const V=Math.max(24,Math.min(165,Math.floor(v0*168+12)))
  let p=(V*192+U)*4
  if(sleeve){
   const step=xx<0?1:-1
   const idx=(Math.min(155,Math.max(53,V))*192+(xx<0?15:176))*4
   for(let n=0;n<54;n++){
    const q=idx+n*step*4
    if(map[q+3]>200&&Math.min(map[q],map[q+1],map[q+2])<180){p=q+step*24;break}
   }
  }
  const R=map[p],G=map[p+1],B=map[p+2]
  if(map[p+3]>150&&Math.min(R,G,B)<218&&!(R>120&&R>G*1.17&&G>B*1.13&&R<230)){
   for(let q=0;q<3;q++)d[off+q]=(map[p+q]*.86+tone[q]*.14)*Math.min(1.42,.26+shade*.74)
   continue
  }
 }
 for(let q=0;q<3;q++)d[off+q]=tone[q]*Math.min(1.48,shade)+Math.max(0,gray-90)*.09
 }
 g.putImageData(pixels,0,0)
 return out
}
// Images and selected garments belong to the planner catalogue, keyed by shop ID.
const frames=[],pattern=new Map(),chosen=[],outfits=[],catalog=new Map(),pictures=new Map()
const entry=n=>catalog.get(n),photo=n=>pictures.get(n)
const getTop=i=>entry(chosen[i].top)
const pending=new WeakMap(),loads=new Map()
function loadImage(url,timeout=6500){
 const im=new Image()
 if(new URL(url,document.baseURI).origin!==location.origin)im.crossOrigin='anonymous'
 im.referrerPolicy='no-referrer'
 return new Promise((resolve,reject)=>{
  const fail=()=>{clearTimeout(timer);reject(new Error('Unable to load image: '+url))}
  const timer=setTimeout(fail,timeout)
  im.onload=()=>{clearTimeout(timer);resolve(im)}
  im.onerror=fail
  im.src=url
 })
}
function slot(p){
 if(!p)return ''
 const cat=p.cat
 if(/measures|guns|tools/i.test(cat))return ''
 return ({'sku:PS55':'helmet','sku:PW33':'eyes','sku:PW40':'ears','sku:P301':'mask','sku:KP20':'knee'})[p.key]||
 ({'Headwear':'cap','Head torches':'lamp','Footwear':'foot','Gloves':'hand','Belts':'belt','Socks':'sock','Vests':'vest','Trousers':'leg','Shorts':'leg'})[cat]||
 (/thermal trousers/i.test(p.name)?'leg':'top')
}
const crop={
 'shop:nosmo-core-tee-black':[51,36,75,72],
 'shop:worksuit-heavy-tee-black':[47,36,81,73],
 'shop:nosmo-long-sleeve-black':[48,36,84,76],
 'shop:nosmo-system-hoodie-black':[44,31,86,82],
 'shop:nosmo-zip-hoodie-black':[48,31,84,82],
 'shop:original-sport-tee':[21,17,138,148]
}
function material(p){
 const id=p.key,n=legacy[id]??id
 const part=slot(p)==='top'?(/jacket|fleece|softshell/i.test(p.cat+' '+p.name)?'coat':/hood|sweat|long sleeve|base layer/i.test(p.cat+' '+p.name)?'sweat':'tee'):slot(p)
 const x={...p,n,part,type:p.cat,model:p.name,photo:!!p.img}
 catalog.set(n,x)
 return x
}
async function sampleProduct(p){
 if(!p.photo||pattern.has(p.n))return
 if(loads.has(p.n))return loads.get(p.n)
 const task=(async()=>{
 const src=p.img
 if(p.contour||(!src.startsWith('data:')&&new URL(src,location.href).origin!==location.origin)){
 const measurements=fitContours
 if(measurements[p.key])return fromContour(p,src,measurements[p.key])
 }
 const url=src
 const im=await loadImage(url)
 const c=document.createElement('canvas');c.width=c.height=192
 const g=c.getContext('2d')
 if(crop[p.key]){
  const [x,y,w,h]=crop[p.key],r=im.width/180
  g.drawImage(im,r*x,r*y,r*w,r*h,0,0,192,192)
 }else g.drawImage(im,0,0,192,192)
 const buf=g.getImageData(0,0,192,192),d=buf.data
 if(p.key==="shop:nosmo-mandatory-09-carbon-flow-tee"||p.key==="shop:quantum-carbon-lime")for(let q=0;q<d.length;q+=4)if(Math.min(d[q],d[q+1],d[q+2])>190)d[q+3]=0
 if(crop[p.key]){
  for(let y=0;y<192;y++)for(let x=0;x<192;x++){
   const q=(y*192+x)*4,edge=Math.abs(x-96)
   const printZone=edge<64&&y>=41&&y<=75
   if(printZone){for(let k=0;k<3;k++)d[q+k]=Math.min(d[q+k],231)}
   if(!printZone&&(edge>43||y<40||y>161)&&(p.key==='shop:original-sport-tee'?d[q+2]>109||d[q+1]<114:Math.min(d[q],d[q+1],d[q+2])>84||d[q]>d[q+2]*1.5+23))d[q+3]=0
  }
 }
 if(pattern.size>=32){const oldest=pattern.keys().next().value;pattern.delete(oldest);pictures.delete(oldest);cutCache.delete(oldest)}
 capturePrint(p,im,d)
 pattern.set(p.n,d)
 if(p.part==='vest')pictures.set(p.n,im)
 })().finally(()=>loads.delete(p.n))
 loads.set(p.n,task)
 return task
}
const frameJobs=new Map()
const compactFrames=matchMedia('(max-width: 920px), (pointer: coarse)')
async function loadFrame(n){
 const name='./assets/fitting-'+['front','quarter','side','back'][n%5]+(n>=5?'-layers':'')
 const original=()=>loadImage(name+'.webp',compactFrames.matches?6500:3500)
 const compact=()=>loadCompactAtlas(name)
 return compactFrames.matches?compact().catch(original):original().catch(compact)
}
async function loadCompactAtlas(name){
 const sections=await Promise.all([0,1,2].map(part=>loadImage(name+'-view-'+part+'.webp',compactFrames.matches?3500:6500)))
 // The garment and pose masks are measured on the original atlas grid.
 const atlas=document.createElement('canvas')
 atlas.width=1983;atlas.height=793
 const context=atlas.getContext('2d'),width=atlas.width/sections.length
 sections.forEach((image,index)=>context.drawImage(image,index*width,0,width,atlas.height))
 return atlas
}
function frame(n){
 if(!frameJobs.has(n))frameJobs.set(n,loadFrame(n).then(im=>frames[n]=im).catch(e=>{frameJobs.delete(n);throw e}))
 return frameJobs.get(n)
}
function toneOf(x){
 if(!x)return 0
 const q=(x.name+' '+x.tone).toLowerCase()
 return /orange|es478/.test(q)?5:/yellow|lime/.test(q)||x.hi?4:/blue|navy/.test(q)?2:/green|olive/.test(q)?3:/red\b|burgundy/.test(q)?6:/sand|stone|khaki|brown/.test(q)?7:1
}
function outfit(items){
 const result={}
 for(const p of items){
 const s=slot(p)
 if(!s||!p.img)continue
 if(s==='helmet')delete result.cap
 if(s==='cap')delete result.helmet
 result[s]=p
 }
 return result
}
// Keep only the six views of the current outfit. Reversing a drag should
// show the previous photo immediately, even on a low-power device.
const rendered=new WeakMap()
async function render(canvas,look,index,angle){
 const token={};pending.set(canvas,token)
 const i=index%5,side=poseIndex(angle),j=[0,1,2,3,2,1][side]
 const key=JSON.stringify([i,look])
 if(rendered.get(canvas)?.key!==key)rendered.set(canvas,{key,views:[]})
 const views=rendered.get(canvas).views
 function present({image,meta}){
  const g=canvas.getContext('2d')
  g.clearRect(0,0,canvas.width,canvas.height)
  g.drawImage(image,0,0)
  Object.assign(canvas.dataset,meta)
  return meta.fitted
 }
 if(views[side])return present(views[side])
 const selected=Object.fromEntries(Object.entries(look).map(([k,v])=>[k,material(v)]))
 const {top,leg,foot}=selected
 const ids=[+(!!top&&(knit(top)||longSleeve(top))),+(leg?.cat==='Shorts'),+(/boot|ankle|hiker/i.test(foot?.name))]
 const preview=[top,leg,selected.vest].filter(Boolean)
 try{
 const needsLayer=ids.some(Boolean)
 const [,,layer,shoes,rearImage]=await Promise.all([
  frame(j),frame(0),needsLayer?frame(5+j):null,
  j===3?null:shoePhoto(foot),j===3&&top?.key===carbonKey?carbonView(2):null,
  ...preview.map(p=>sampleProduct(p).catch(()=>{}))
 ])
 if(pending.get(canvas)!==token)return
 // Load neighbouring views before the next pointer event. A failed
 // speculative request is retried when the user actually turns.
 if(!j)for(const n of [1,2,3]){
  frame(n).catch(()=>{})
  if(needsLayer)frame(n+5).catch(()=>{})
 }
 chosen[i]=Object.fromEntries(Object.entries(selected).map(([k,v])=>[k,v.n]))
 outfits[i]=[top,leg,foot].map((p,k)=>[ids[k],toneOf(p)])
 const rear=rearImage
 const body=combine(i,j,frames[j],layer,ids)
 if(!j)trousers(body,i,leg,top)
 if(!j){
  if(top?.part==='tee'&&!ids[0]&&pattern.has(top.n)&&top.cat!=='Polo shirts')teeFit(body,i,top)
  else dressFront(body,i,ids)
 }else if(j===1)quarter(body,i,top,side===5);else angleShirt(body,i,j,top,rear)
 drape(body,i,j,top,leg)
 if(!j&&surface.has(body)){
  const vest=chosen[i].vest
  if(vest==null)project(body)
  else{
   const overlay=document.createElement('canvas');overlay.width=body.width;overlay.height=body.height
   const g=overlay.getContext('2d');g.drawImage(body,0,0)
   const before=g.getImageData(0,0,body.width,430)
   addVest(overlay,i,j,ids[0])
   const after=g.getImageData(0,0,body.width,430)
   for(let n=0;n<after.data.length;n+=4)if([0,1,2].every(k=>after.data[n+k]===before.data[n+k]))after.data[n+3]=0
   g.clearRect(0,0,body.width,body.height);g.putImageData(after,0,0)
   project(body);body.getContext('2d').drawImage(overlay,0,0)
  }
 }else addVest(body,i,j,ids[0])
 // Composite offscreen and swap atomically. Full screen scales the finished
 // portrait with CSS, keeping the head and both shoes inside the canvas.
 const image=document.createElement('canvas')
 const w=image.width=canvas.width, h=image.height=canvas.height
 const g=image.getContext('2d')
 const scale=Math.min(w/(body.width+2),h/845)
 const y=(h-781*scale)*.55
 g.save()
 g.translate(w/2,y);g.scale(side>3?-scale:scale,scale);g.translate(-body.width/2,0)
 if(shoes){
  // In the oblique view the far foot is higher, with the toes pointing right.
  // Clip the two original shoes separately, retaining each trouser cuff.
  const split=j===1?half[j][i]:body.width
  const cut=j===2?726:735
  g.drawImage(body,0,0,split,cut,0,0,split,cut)
  if(j===1)g.drawImage(body,split,0,split,714,split,0,split,714)
 }else g.drawImage(body,0,0)
 equip(g,i,j,half[j][i]);footwear(g,foot,shoes,i,j,body);g.restore()
 const meta={
  shoes:shoes?foot.key:'',reference:rear?carbonKey:'',
  view:['Front','Right ¾','Right side','Back','Left side','Left ¾'][side],
  pose:String(side+1),
  fitted:preview.filter(x=>!j&&x.part!=='vest'&&flat(x)&&outline(x)).map(x=>x.key).join(' ')
 }
 const result={image,meta}
 if(preview.every(p=>pattern.has(p.n))&&(!foot||j===3||shoes))views[side]=result
 return present(result)
 }catch(e){console.warn('Crew preview unavailable',e);if(pending.get(canvas)===token)canvas.dataset.view='Image unavailable'}
}
// Flat product shots are fitted only in the matching, straight-on pose.
const nonFlat=new Set([189,192,199,"tr-trj334-black","tr-trj500-black","tr-6241-grey-black"])
function flat(x){return x?.photo&&!nonFlat.has(x.n)&&['tee','sweat','coat','leg','vest'].includes(x.part)}
function longSleeve(x){return x.part==='coat'||x.part==='sweat'||/long[ -]sleeve/i.test(x.name)}
const clamp=(v,l,h)=>Math.max(l,Math.min(h,v))
const cutCache=new Map()
function outline(item){
 if(!flat(item))return
 if(cutCache.has(item.n))return cutCache.get(item.n)
 const d=pattern.get(item.n)
 if(!d)return
 const rows=[]
 let l=192,r=0,t=192,b=0
 for(let y=0;y<192;y++){
  const runs=[];let s=-1
  for(let x=0;x<=192;x++){
   const p=(192*y+x)*4
   const inside=x<192&&d[p+3]>120&&Math.min(d[p],d[p+1],d[p+2])<239
   if(inside&&s<0)s=x
   if(!inside&&s>=0){
    if(x-s>=4)runs.push([s+1,x-2])
    s=-1
   }
  }
  rows.push(runs)
  if(!runs.length)continue
  l=Math.min(l,runs[0][0]);r=Math.max(r,runs.at(-1)[1]);t=Math.min(t,y);b=Math.max(b,y)
 }
 if(b-t<50||r-l<20)return
 const m=(r+l)/2,w=(r-l)/2,h=b-t
 const sizes=[]
 for(let y=t+Math.floor(h*.48);y<t+h*.82;y++){
  const mid=rows[y].find(([a,z])=>a<m&&z>m)
  if(mid)sizes.push((mid[1]-mid[0])/2)
 }
 sizes.sort((a,b)=>a-b)
 const torso=clamp(sizes[Math.floor(sizes.length*.33)]||w*.62,.48*w,.73*w)
 let hem=b
 while(hem>t+.74*h&&!rows[hem].some(([a,z])=>a<m&&z>m))hem--
 const result={l,r,t,b,w,h,m,torso,hem,rows,d}
 if(cutCache.size>24)cutCache.delete(cutCache.keys().next().value)
 cutCache.set(item.n,result)
 return result
}
function dressFront(body,i,ids){
 const top=getTop(i),leg=entry(chosen[i].leg),shirt=knit(top)?null:outline(top),pants=ids[1]||tailored(leg)?null:outline(leg)
 if(!shirt&&!pants)return
 const W=body.width,g=body.getContext('2d'),image=g.getImageData(0,0,W,793),d=image.data
 const ox=W/2,waist=[367,340,352,381,370][i]
 const spans=[]
 function paint(p,s,x,y,light){
  if(s===pants&&shirt&&Math.floor(p/4/W)<waist+(longSleeve(top)?27:6))return
  const im=textures.get(s.d)
  if(im){
   const dx=p/4%W,dy=Math.floor(p/4/W),last=spans.at(-1)
   if(last&&last.im===im&&last.y===dy&&last.end===dx-1&&last.line===y&&x>=last.to&&x-last.to<=2){
    last.end=dx;last.to=x
   }else spans.push({im,x:dx,y:dy,end:dx,line:y,from:x,to:x})
  }
  const ix=clamp(Math.round(x),0,191)
  let q=4*(192*y+ix)
  const run=s.rows[y].find(([l,r])=>ix>=l-1&&ix<=r+1)
  if(run&&run[1]-run[0]>5){
   const dist=Math.min(ix-run[0],run[1]-ix)
   if(dist<2){
    const inside=4*(192*y+clamp(ix,run[0]+2,run[1]-2))
    if(s.d[q]+s.d[q+1]+s.d[q+2]>s.d[inside]+s.d[inside+1]+s.d[inside+2]+65)q=inside
   }
  }
  for(let k=0;k<3;k++)d[p+k]=s.d[q+k]*light
  d[p+3]=255
 }
 if(pants){
  const s=pants,short=!!ids[1],start=waist-19
  const end=short?clamp(start+Math.round(202*s.h/(s.w*2)),494,557):696
  const hip=[88,76,84,77,85][i],slim=/slim|thermal|legging/i.test(leg.name)
  const ratio=clamp(s.w/s.h*(short?2:4.9),.78,1.14)
  for(let y=start;y<end;y++){
   if(knit(top)&&y<425)continue
   const v=(y-start)/(end-start),sy=Math.round(s.t+v*s.h)
   const f=clamp((v-(short?.48:.19))/.16,0,1)
   const spread=(short?48:47+26*v)*f
   const radius=hip*(1-.46*f)*(1+(ratio-1)*.45)*(slim?.87:1)
   const runs=s.rows[sy]
   for(let x=0;x<W;x++){
    const p=(y*W+x)*4,z=x-ox,a=Math.abs(z)
    if(i!==1&&a>hip-6&&y<(i===3&&z<0?530:446)&&d[p+3]>40)continue
    if(y<450&&a>hip-10&&d[p+3]&&((d[p]>d[p+2]*1.18+4&&d[p+1]>d[p+2]*1.065&&d[p]<215)||(i===4&&z<0&&y<432)))continue
    if(y<waist&&a>hip)continue
    if(y<450&&a>hip+15&&z<0)continue
    const sid=z<0?-1:1
    let sx=s.m+sid*((a-spread)/radius*s.w*(1-.5*f)+s.w*.5*f)
    if(f===1&&runs.length===2&&(!short||v>.85)){
     const run=sid>0?runs.at(-1):runs[0]
     if(run[1]-run[0]>.25*s.w){
      const size=radius*clamp((run[1]-run[0])/s.w+.09,.64,1.08)
      const local=(a-spread)/size
      sx=Math.abs(local)>1?-1:(run[0]+run[1]+sid*local*(run[1]-run[0]))*.5
     }
    }
    if(leg.n===95&&v>.52){
     const inner=3+4*(v-.52),edge=hip*(1.04-.21*(v-.52))
     if(a>inner&&a<edge){
      const f=(a-inner)/(edge-inner)
      paint(p,s,s.m+sid*s.w*(.085+.78*f),Math.min(sy,s.b-8),1-.12*f**4)
     }else if(a<inner||y<535&&a<hip+19)d[p+3]=0
     continue
    }
    const inLeg=short?(sx>s.l+3&&sx<s.r-3&&a>spread-radius+4&&(v<.84||runs.some(([l,r])=>sx>=l&&sx<=r))):runs.some(([l,r])=>sx>=l-1&&sx<=r+1)
    if(inLeg&&(!f||a>spread-radius+1)&&a<spread+radius+2)paint(p,s,sx,sy,1-.14*Math.pow(Math.min(1,Math.abs(a-spread)/radius),4))
    else if(y>waist+10&&y<end-5&&v<.985&&runs.length&&(!short||y<529)){
     if(a>spread+radius-6||a<spread-radius+12||a<7||short&&v>.85)d[p+3]=0
    }
   }
  }
 }
 if(shirt){
  const s=shirt,long=longSleeve(top),hood=top.type==='Hoodies'||/hood/i.test(top.name)
  const neck=[124,170,112,147,126][i],chin=[116,158,104,136,113][i]
  const start=neck-(hood?19:top.part==='coat'?13:4)
  const base=document.createElement('canvas');base.width=W;base.height=450
  const bg=base.getContext('2d')
  bg.drawImage(frames[0],cx[0][i]-ox,0,W,450,0,0,W,450)
  const original=bg.getImageData(0,0,W,450).data
  for(let y=0;y<450;y++)for(let x=0;x<W;x++){
   const p=(y*W+x)*4,a=Math.abs(x-ox)
   if(y<neck+12||(!long&&a>radiusForArm(i)&&y>neck+63&&y<433)){
    for(let k=0;k<4;k++)d[p+k]=original[p+k]
      if(y>=chin-3&&a>36&&y<neck+12)d[p+3]=0
   }else if(long&&y<waist+58&&(!pants||y<=waist+32||a>90)&&d[p+3]>0&&d[p+2]>d[p+1]*1.20){
    const q=(Math.round(s.m+.44*s.torso)+192*Math.round(s.t+.73*s.h))*4
    const light=clamp(d[p+2]/159,.42,1.12)
    for(let k=0;k<3;k++)d[p+k]=s.d[q+k]*light
   }
  }
  function radiusForArm(i){return [85,61,82,74,80][i]}
  const radius=[86,68,83,76,85][i]+(top.part==='coat'?6:hood?4:0)
  const center=ox+[-1,0,-4,-5,-1][i]
  const torsoEnd=waist+clamp((s.hem-s.t)/s.torso*19-51,-4,15)+(long?36:10)
  const sleeveEnd=long?[400,345,379,403,398][i]:torsoEnd
  const reach=[129,98,128,117,132][i]+(long?4:0)
  const armCenter=[112,74,104,92,109][i]
  const ref=long?null:g.getImageData(0,[268,246,258,274,284][i],W,1).data
  for(let y=start;y<Math.max(torsoEnd,sleeveEnd);y++){
   const v=(y-start)/(torsoEnd-start)
   const width=radius*(.99+.035*Math.cos(5.6*v)+.035*Math.sin(3.14*v))
   for(let x=0;x<W;x++){
    const p=4*(y*W+x),z=x-center,a=Math.abs(z),sign=Math.sign(z)
    if(y<chin+5&&a<35)continue
    if(y<neck+87&&a>36)d[p+3]=0
    if(!long&&i!==1&&i!==4&&y>=neck+87&&y<neck+139&&a>width-3&&d[p+3]>0){
     const highVis=i===2?d[p]>154&&d[p+2]<92:d[p+1]>d[p+2]*1.23&&d[p+1]>126
     if(highVis||Math.min(d[p],d[p+1],d[p+2])>124){
      const q=4*clamp(Math.round(ox+sign*armCenter),0,W-1)
      for(let k=0;k<4;k++)d[p+k]=ref[q+k]
     }
    }
    if(crop[top.key]&&a<width&&y>=neck-3&&y<torsoEnd&&i!==1&&d[p]>145&&d[p+2]<90){
     d[p]=24;d[p+1]=24;d[p+2]=26
    }
    if(long&&a>width&&y<waist-12&&i!==1)d[p+3]=0
    if(y<neck+19&&a<=36&&y>chin+1&&a>26&&d[p]>140&&d[p+2]<80)d[p+3]=0
    const skin=!(i===2&&d[p]>153&&d[p+2]<85)&&d[p]>d[p+1]*1.075&&d[p+1]>d[p+2]*1.035&&d[p]<224
    if(i===1&&y>227&&y<314&&!long&&original[p]>original[p+2]*1.18&&original[p+3]>120){
     for(let k=0;k<4;k++)d[p+k]=original[p+k]
     continue
    }
    if(i===1&&long&&y>250+.1*z&&y<312+.06*z&&a<91&&d[p+3]>100)continue
    if(i===4&&y>341&&z<-46)continue
    if(i===4&&!long&&a>width&&y>neck+137)continue
    if(!long&&i!==1&&a>width+2&&y>[246,249,236,253,258][i]&&skin)continue
    const sleeve=a>width,arm=clamp((a-width)/(reach-width),0,1)
    const drift=long?clamp((v-.42)*.7,0,1):0
    const outer=reach+drift*(i===2&&sign>0?-36:-9)
    const sx=s.m+sign*(sleeve?s.torso+(a-width)/(outer-width)*(s.w-s.torso):a/width*s.torso)
    const sy=Math.round(s.t+(y-start)*(sleeve&&long?s.h/(sleeveEnd-start):(s.hem-s.t)/(torsoEnd-start)))
    const runs=s.rows[sy]||[]
    const visible=runs.some(([l,r])=>sx>=l-.5&&sx<=r+.5)
    if(long&&a>outer+1&&y<sleeveEnd-5){d[p+3]=0;continue}
    if(long&&a>width&&y>neck+26&&y<sleeveEnd-8&&!visible&&!(i===1&&y>241)){
     if(a<outer-9&&a>width+3&&sy<s.hem&&v>.32&&v<.9&&d[p+3]>80&&s.d[4*(192*sy+Math.round(s.m+sign*s.torso*.68))]<236){
      paint(p,s,s.m+sign*s.torso*.68,clamp(sy,s.t,s.hem-2),.72)
     }else if(a>width+1)d[p+3]=0
     continue
    }
    if(!long&&!visible&&i===2&&a>width-3&&y>neck+70&&y<neck+138&&d[p]>151&&d[p+2]<85){
     const q=4*clamp(Math.round(ox+sign*armCenter),0,W-1)
     if(Math.abs(a-armCenter)<19){for(let k=0;k<4;k++)d[p+k]=ref[q+k]}
     else d[p+3]=0
     continue
    }
    if(y<neck+9&&a<Math.min(26,(neck+9-y)*(hood?.84:1.35)))continue
    if(visible&&(sleeve||y<torsoEnd-6*(a/width)**2)){
     const rawLum=(original[p]+original[p+1]*2+original[p+2])/4
     const normal=[196,32,132,202,37][i]
     const folds=original[p+3]>150&&(!skin||i===2)?clamp(.55+.45*rawLum/normal,.68,1.34):1
     const shadow=folds*(1-.16*(sleeve?arm**3:(a/width)**5)+.028*Math.sin(v*35+z*.033))
     paint(p,s,sx,sy,shadow)
    }else if(y>neck+3&&a>width-3&&y<waist-2){
     if(long&&a>outer-1){d[p+3]=0;continue}
     if(!long&&i===4&&y>neck+65)continue
     if(!long&&y>neck+87&&i!==1&&i!==4&&Math.abs(a-armCenter)<19&&y<neck+125){
      const q=4*clamp(Math.round(ox+sign*armCenter+(a-armCenter)*sign*.7),0,W-1)
      if(ref[q+3]>140)for(let k=0;k<4;k++)d[p+k]=ref[q+k]
     }else if(!long&&i!==1&&i!==4&&y>neck+115&&a>width+1){
      for(let k=0;k<4;k++)d[p+k]=original[p+k]
      if(i===2&&d[p]>150&&d[p+1]<160&&d[p+2]<85)d[p+3]=0
     }else if(long&&y>neck+54&&a<outer-7&&a>width+5&&d[p+3]&&a<armCenter+16&&sy<s.hem){
      paint(p,s,s.m+sign*s.torso*.76,clamp(sy,s.t,s.hem-2),.8)
     }else if(y<neck+63||long||y<neck+130&&i!==1&&!skin)d[p+3]=0
    }
   }
  }
 }
 if(shirt&&longSleeve(top)){
  for(let y=320;y<439;y++)for(let x=0;x<W;x++){
   const p=(y*W+x)*4
   if(y<waist+48&&d[p+2]>d[p+1]*1.55&&d[p+2]>d[p]*2&&d[p+2]>44&&d[p+3]){
    const k=(d[p+1]+d[p+2])*.26
    d[p]=d[p+1]=d[p+2]=k
   }
  }
 }
 g.putImageData(image,0,0);if(spans.length)surface.set(body,spans)
}
// Project the catalogue vest onto the torso, leaving the underlying sleeves intact.
const vestMaps=new Map()
function vestMap(n){
 if(vestMaps.has(n))return vestMaps.get(n)
 const img=photo(n)
 if(!img)return null
 const c=document.createElement('canvas');c.width=c.height=192
 const g=c.getContext('2d');g.drawImage(img,0,0,192,192)
 const d=g.getImageData(0,0,192,192).data
 let l=192,r=0,t=192,b=0
 for(let y=0;y<192;y++)for(let x=0;x<192;x++){
  const p=(y*192+x)*4
  if(d[p+3]<150||Math.min(d[p],d[p+1],d[p+2])>205)continue
  l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y)
 }
 const map={l,r,t,b,d};vestMaps.set(n,map);return map
}
function addVest(body,i,j,long){
 const n=chosen[i].vest
 if(n==null)return
 const map=vestMap(n),side=j===2,back=j===3,quarter=j===1
 const g=body.getContext('2d'),w=body.width
 const raw=g.getImageData(0,0,w,430),d=raw.data
 const y0=[119,161,106,138,118][i]+(j===4?9:0)
 const y1=long?[387,373,378,394,390][i]:[376,345,355,385,378][i]
 const center=w/2+[[0,3,0,-1,-3],[9,6,13,14,12],[2,2,1,2,0],[0,0,1,0,0],[1,3,4,-2,-4]][j][i]
 const radius=[86,64,84,74,86][i]+(long?5:0)
 for(let y=y0;y<y1;y++){
  const v=(y-y0)/(y1-y0)
  const width=radius*(side?.79:quarter?.93:1)*(1-.14*Math.sin(v*3.4)+.04*Math.sin(7*v))
  for(let x=0;x<w;x++){
   const u=(x-center)/width,a=Math.abs(u)
   if(a>1||v<.105*a*a||v>1-.026*a*a)continue
   const p=(y*w+x)*4
   if(d[p+3]<180)continue
   const R=d[p],G=d[p+1],B=d[p+2]
   if(!back&&!side&&Math.abs(u-(quarter?.33:0))<(1-v/.29)*.38)continue
   if(back&&a<.45&&v<.06)continue
   if(side&&Math.abs(u+.08)<.45&&v<.87)continue
   if(quarter&&u<-.58&&v<.68)continue
   if(i===1&&!back&&v>.26&&v<.75){
    if(!long&&R>G*1.1&&R>B*1.22)continue
    if(long&&v>.39&&v<.69)continue
   }
   if(j===4&&((i===2&&u<.15&&v>.19&&v<.61)||(i===4&&v>.43&&a<.88)))continue
   if(!back&&i===4&&v>.78&&u<-.55)continue
   let rgb=[51,54,57]
   if(map){
    const {l,r,t,b,d:tex}=map
    const s=back&&a<.32&&v<.32?.31:side?.83:quarter?.5+(u-.33)*.39:.5+.47*u
    const X=Math.round(l+(r-l)*Math.max(.067,Math.min(.932,s)))
    const Y=Math.round(t+(b-t)*(.055+.902*v-.018*a*a+.006*Math.sin(u*6+v*9)))
    const f=4*(Y*192+X)
    if(tex[f+3]<140||Math.min(tex[f],tex[f+1],tex[f+2])>235)continue
    rgb=[tex[f],tex[f+1],tex[f+2]]
   }
   const fold=1+.035*Math.sin(14*u+v*8)+.024*Math.sin(40*v-4*u)
   const local=(R+G+B)/3
   const light=fold*(1-.28*a**4)*(.91+.16*local/(local+60))*(a>.976?.59:1)
   for(let k=0;k<3;k++)d[p+k]=rgb[k]*light
  }
 }
 g.putImageData(raw,0,0)
}
const heads=[
 [[-7,67],[0,110],[7,49],[-4,82],[-6,67]],
 [[2,65],[6,112],[30,51],[1,83],[20,71]],
 [[24,68],[15,106],[39,49],[30,81],[14,70]],
 [[3,62],[0,101],[2,56],[1,80],[0,71]],
 [[-27,79],[-18,114],[-5,60],[-20,84],[-20,85]]]
function equip(g,i,j,w){
 const o=chosen[i],side=j===2,back=j===3,skew=j===1,base=!!outfits[i][0][0]
 let [x,y]=heads[j][i]
 if(base&&j===0){x=[-5,-7,3,0,-12][i];y=[64,104,43,77,64][i]}
 const dx=side?-30:skew?-17:0
 function shape(path,color,stroke,line=1){const p=new Path2D(path);g.fillStyle=color;g.fill(p);if(stroke){g.lineWidth=line;g.strokeStyle=stroke;g.stroke(p)}}
 function grad(a,b,...cols){const z=g.createLinearGradient(a,0,b,0);cols.forEach((c,k)=>z.addColorStop(k/(cols.length-1),c));return z}
 function box(x,y,w,h,r,fill,stroke){g.beginPath();g.roundRect(x,y,w,h,r);g.fillStyle=fill;g.fill();if(stroke){g.strokeStyle=stroke;g.lineWidth=1.4;g.stroke()}}
 const dark=grad(-42,43,'#121418','#42464a','#191a20','#090a0c')
 g.save();g.translate(w+x,y);if(j===4)g.rotate([-.22,.12,0,-.22,-.12][i])
 if(i===1)g.scale(.9,.9)
 if(o.neck!=null){
 g.save();g.translate(dx,57)
 shape('M-46 -7 Q-20 8 3 6 Q32 5 44 -9 L51 24 Q7 49 -50 24Z',dark)
 for(let n=0;n<4;n++){g.beginPath();g.moveTo(-46,n*6);g.quadraticCurveTo(8,29+n*3,46,n*6-4);g.strokeStyle=n%2?'#0007':'#fff2';g.stroke()}
 g.restore()
 }
 g.save();g.translate(dx,0)
 if(o.helmet!=null){
 g.save();if(side)g.scale(1.18,1)
 const white=grad(-45,50,'#afb2b5','#fff','#f4f5f6','#adb0b6')
 shape('M-48 -11 Q-46 -60 0 -61 Q42 -60 47 -14 L54 -8 L55 -5 Q-5 -14 -52 -6Z',white,'#96989c')
 shape('M-13 -59 L-9 -63 L10 -63 L14 -59 L15 -25 L11 -55 L-9 -55 L-14 -21Z','#e6e7e8','#c6c7c9')
 shape('M-52 -8 Q0 -17 56 -9 L58 -4 Q0 -10 -52 -5Z',white,'#8c8e90')
 g.restore()
 }
 if(o.cap!=null){
 shape('M-48 -2 Q-52 -64 -15 -68 Q36 -78 46 -31 L48 -3 Q0 -26 -48 -2Z',dark)
 box(-48,-31,96,23,6,dark,'#18191b')
 for(let k=-44;k<45;k+=3){g.fillStyle='#ffffff12';g.fillRect(k,-29,1,18)}
 }
 if((o.lamp!=null||o.cap!=null)&&!back){
 if(o.lamp!=null)box(-46,-25,92,12,5,'#15181c')
 const xx=side?40:skew?21:0
 box(xx-13,-31,26,21,6,'#171a20','#494c4f');box(xx-9,-28,18,15,4,'#c2d2d5');box(xx-4,-25,8,8,4,'#e8faff')
 }
 if(o.ears!=null){
 shape('M-43 10 C-65 -86 65 -86 43 10 L39 9 C54 -77 -54 -77 -39 9Z','#1c1f22')
 for(const s of side?[0]:[-1,1]){const a=side?-9:s*40;box(a-10,-6,20,40,9,'#111');box(a-7,-4,15,35,7,'#cb3627','#531716')}
 }
 g.restore()
 if(!back&&o.eyes!=null){
 g.save();if(side)g.translate(0,0);if(skew)g.scale(.9,1)
 if(side||skew)shape('M-64 -8 L0 -6 L0 -2 L-63 -4Z','#222831')
 if(side)g.scale(.43,1)
 shape('M-37 -6 L-3 -5 L0 0 L3 -5 L37 -6 L34 7 Q20 17 6 9 L0 4 L-6 9 Q-20 17 -34 7Z','rgba(171,211,231,.28)','#d7e9f0',1.1)
 box(-38,-7,76,4,2,'#171d26')
 shape('M-29 -4 L-21 -4 L-28 8 L-32 6Z M10 -4 L17 -4 L9 8 L6 6Z','#ffffff66')
 g.restore()
 }
 if(o.mask!=null&&!back){
 g.save();g.translate(0,10);if(side)g.scale(.65,1)
 shape('M-34 6 L0 -5 L34 6 L27 31 Q0 49 -27 31Z',grad(-35,35,'#aaa','#fcfcfb','#b5b9bb'),'#e2e2de')
 box(-8,9,16,16,4,'#c5c9cb','#fefefe');g.restore()
 }
 g.restore()
 if(o.belt!=null){
 g.save();g.translate(w,[382,353,367,399,390][i]+(base?33:0));g.globalCompositeOperation='source-atop'
 const a=side?61:80
 box(-a,-6,a*2,15,3,'#1d2022','#4e5150')
 if(!back&&!side)box(skew?20:-14,-8,28,19,3,'#424448','#8c9094');g.restore()
 }
 if(o.knee!=null){
 for(const s of side?[0]:[-1,1]){
 const a=w+(side?39:s*73)+(skew?10:0)
 box(a-33,531,66,11,4,'#101112');box(a-33,569,66,11,4,'#101112')
 if(!back){box(a-29,520,58,70,17,dark,'#414446');box(a-21,528,42,50,15,'#202328','#606364')}
 }
 }
 if(o.sock!=null){g.save();g.globalCompositeOperation='source-atop';g.fillStyle='#252936';g.fillRect(0,642,w*2,44);g.fillStyle='#828792';g.fillRect(0,648,w*2,4);g.restore()}
 if(o.hand!=null){
 const hand=entry(o.hand),colour=hand?.hi||/viz|hi-vis/i.test(hand?.model)?'#c9ec44':'#3b4248'
 const pts=[[[ -106,413],[109,413]],[[52,260],[-44,285]],[[-97,413]],[[-71,431]],[[-91,407]]][i]
 if(!j||back||side||skew)for(let [xx,yy] of pts){
 if(i===1&&j!==0)continue
 if(side)xx=[32,0,25,28,22][i]
 if(skew)xx=[-65,0,-40,-55,-35][i]
 if(back&&i>=2)xx=-xx
 g.save();g.translate(w+xx,yy);g.globalCompositeOperation='source-atop';if(i===1)g.rotate(1.25)
 box(-19,-32,38,51,11,colour,'#14171a');box(-18,-34,35,9,2,'#111')
 for(let k=-14;k<18;k+=8)box(k-4,5,8,26,4,'#171a1b','#434646')
 g.restore()
 }
 }
}
// The supplier can serve an image without CORS. Use only its measured outline
// for the pixel pass, then draw the live photo into the fitted spans.
const textures=new WeakMap(),surface=new WeakMap()
async function fromContour(p,src,shape){
 const [colour,encoded]=shape
 const d=new Uint8ClampedArray(192*192*4)
 const rows=poseCorrection(p,atob(encoded).split(String.fromCharCode(255)))
 rows.forEach((row,i)=>{
  for(let j=0;j<row.length;j+=2){
   for(let x=row.charCodeAt(j);x<=row.charCodeAt(j+1);x++){
    for(let y=2*i;y<=2*i+1;y++)d.set([...colour,255],4*(192*y+x))
   }
  }
 })
 try{const im=await loadImage(src);let source=im
 if([41,60,155,195].includes(p.n)){
 const bounds=({41:[20,94],60:[21,94],155:[22,83],195:[24,84]})[p.n]
 source=document.createElement('canvas');source.width=source.height=256
 source.getContext('2d').drawImage(im,0,im.height*bounds[0]/96,im.width,im.height*(bounds[1]-bounds[0])/96,0,0,256,256)
 }
 textures.set(d,source)}catch{}
 if(pattern.size>=32){const n=pattern.keys().next().value;pattern.delete(n);cutCache.delete(n);pictures.delete(n)}
 pattern.set(p.n,d)
 if(p.part==='vest'){
 const c=document.createElement('canvas');c.width=c.height=192
 c.getContext('2d').putImageData(new ImageData(d,192,192),0,0);pictures.set(p.n,c)
 }
}
function project(body){
 const spans=surface.get(body)
 if(!spans?.length)return
 const ctx=body.getContext('2d')
 ctx.save();ctx.globalAlpha=.92;ctx.imageSmoothingEnabled=true
 for(const r of spans){
 const {im,x,y,from,to,line,end}=r
 const sx=im.width/192,sy=im.height/192
 ctx.drawImage(im,from*sx,line*sy,(to-from+1)*sx,sy,x,y,end-x+1,1)
 }
 ctx.restore()
}
// Keep the actual chest and straight sleeve on bent-arm studio shots.
// Only the sleeve turned across the front is reconstructed.
function poseCorrection(p,rows){
 if(![35,41,60,155,190,195,212,217,219,220,223,236,237,241,246,250].includes(p.n))return rows
 const mirror=[35,212,219,220,223,236,237,246,250].includes(p.n)
 const [start,stop]=({41:[20,94],60:[21,94],155:[22,83],195:[24,84]})[p.n]||[0,95]
 return Array.from({length:96},(_,y)=>{
  const value=rows[Math.round(start+(stop-start)*y/95)]
  if(!mirror||y<31||!value)return value
  const left=value.charCodeAt(0),right=value.charCodeAt(value.length-1)
  if(right<136||left>65)return value
  const edge=Math.min(right,192-left)
  return value.slice(0,-1)+String.fromCharCode(Math.max(value.charCodeAt(value.length-2),edge))
 })
}
// Use the clean base to separate sleeves, hands and waist from the kit.
const carbonKey='shop:nosmo-mandatory-09-carbon-flow-tee'
const carbonViews=new Map()
function carbonView(v){
 const id=[5,2,6,3][v]
 if(!carbonViews.has(id))carbonViews.set(id,loadImage(id===5?'./assets/carbon-photo.webp':'./assets/carbon-back-photo.webp').catch(()=>null))
 return carbonViews.get(id)
}
function angleShirt(body,i,j,top,rear){
 if(!top||longSleeve(top)||!j)return
 const src=document.createElement('canvas')
 const w=src.width=body.width;src.height=410
 const c=src.getContext('2d'),ctx=body.getContext('2d')
 c.drawImage(frames[j],cx[j][i]-w/2,0,w,410,0,0,w,410)
 const clean=c.getImageData(0,0,w,410).data
 const view=ctx.getImageData(0,0,w,410),d=view.data
 const panelMask=i===0&&j===2?installerPanel(c,w,2):null
 const side=j===2,hi=[0,2,3].includes(i)
 const neck=[125,161,108,142,118][i],end=[385,351,374,383,391][i]+(side?5:0)
 const sleeve=[253,250,237,253,250][i]
 const isBrand=!!crop[top.key]||top.key===carbonKey
 const plain=isBrand&&top.key!=='shop:original-sport-tee'
 const m=pattern.get(top.n)
 const vals=[0,0,0];let count=0
 if(m)for(let r=80;r<150;r+=3)for(let k=62;k<128;k+=3){
  const p=(r*192+k)*4
  if(m[p+3]<140||Math.min(m[p],m[p+1],m[p+2])>210)continue
  for(let q=0;q<3;q++)vals[q]+=m[p+q];count++
 }
 const colour=plain?[28,28,32]:vals.map(v=>v/(count||1))
 if(!count&&!plain)return
 let ref
 if(rear&&!side){
  c.clearRect(0,0,w,410)
  const size=(end-neck)*1.09
  c.drawImage(rear,(w-size)/2,neck-11,size,size)
  ref=c.getImageData(0,0,w,410).data
 }
 for(let y=panelMask?120:neck-5;y<end+5;y++)for(let x=0;x<w;x++){
  const p=(y*w+x)*4
  if(clean[p+3]<80)continue
  const r=clean[p],g=clean[p+1],b=clean[p+2],lum=(r+2*g+b)/4
  if(panelMask){
   if(!panelMask[p+3]&&!(g>85&&g>r*.92&&g>b*1.28)){
    if(y<378||r>b*1.15){d[p]=r;d[p+1]=g;d[p+2]=b}
    continue
   }
   if(plain||!top.hi){
    const gain=clamp(.62+.38*lum/195,.77,1.18)
    for(let k=0;k<3;k++)d[p+k]=colour[k]*gain
    continue
   }
  }
  const a=Math.abs(x-w/2)
  if(hi&&y>sleeve){
   if(i===2&&!side&&a>75&&g<104)continue
   if(!side&&a>[83,67,80,79,81][i])continue
   if(side&&r>g*1.09&&b>g*.45)continue
  }
  const cloth=hi?(i===2?r>136&&g>42&&g<r*.85&&b<g*.8:g>85&&g>b*1.22&&r>90&&g>r*.87):lum<115&&r<b*1.27+8
  const strip=hi&&lum>99&&Math.max(r,g,b)-Math.min(r,g,b)<36
  if(!cloth&&!strip&&!(plain&&hi&&!side&&a<77&&y>neck+7&&y<end-6))continue
  if(y<sleeve&&y<neck+5&&a<32&&!hi)continue
  if(i===4&&y>sleeve&&a>81)continue
  const gain=clamp(.45+.55*lum/(hi?(i===2?130:201):42),.65,1.35)
  if(ref&&ref[p+3]>150&&Math.min(ref[p],ref[p+1],ref[p+2])<209){
   for(let q=0;q<3;q++)d[p+q]=ref[p+q]*gain
  }else if(plain||strip||y>end-18||isBrand||!top.hi){
   for(let q=0;q<3;q++)d[p+q]=colour[q]*gain
  }
 }
 ctx.putImageData(view,0,0)
}

const shoeShapes={"sku:FT50": [4, 25, 155, 94, 1, 100, "BEJIBjpLCDRMCiVNDCBNDh9OEB5PEh5PFB1PFhxPGBtQGhpRHBpRHhpSIBtSIhxSJB1SJh9TKCBUKh5ULB5VLh1VMBxWMhxWNBtXNhpXOBpYOhlZPBlZPhpaQBtaQhtbRBtbRhtcSBxcShxdTB9dTiBdUCFeUiJdVCRdVideWCheWipeXCpeXiteYC1eYjBeZDBeZjJdaDRdajVebDVebjZecDhdcjlddDlddjtdeDtcejxcfDxcfj1cgDxbgjxbhD1bhj1aiD5aij5ZjD9Zjj9YkEBYkkFXlEJWlkRVmEhUmktS"], "sku:FC14": [8, 31, 152, 90, 1, 100, "CD1GCjdIDDVKDiZKECFLEiFKFCBMFiBMGCFNGiJMHCJNHiNOICNOIiROJCVOJiZOKCdNKidMLChLLihLMClMMidNNCZONiNQOCFROiBTPB9UPh9UQCBVQiBVRCFWRiJWSCFXSiJXTCRXTiVYUCVYUiZZVChZVilZWClZWilZXCxaXixaYCxaYi5aZC9aZjBaaDJaajRabDVabjZacDZacjdadDdZdjhZeDhZejlZfDlYfjlYgDpYgjpYhDpXhjtXiDtWijxWjDxVjj1UkD5TkkBSlEFRlkRPmEhN"], "sku:FW95": [34, 7, 125, 113, 1, 100, "IgcnJAdcJgdkKAdlKgdmLAdmLgdnMAdnMgdoNAdoNgdoOAdoOgdoPAdpPgdpQAhqQghqRAhrRghsSAhsSgltTAluTgluUApvUgpvVApvVgtwWAtwWgxwXAxwXldxYFhxYllxZFpxZlpxaFtxaltxbFxxblxxcFxxcl1wdF1wdl5weF5vel9tfGJr"], "sku:FW14": [12, 26, 147, 93, 1, 100, "DD9EDjdGEDRIEi1JFCNJFiBKGB5LGh1MHBxMHhxMIBtNIhtOJBpOJhpPKBpOKhtOLB1OLh5OMB9PMiFPNCJQNiNROCNSOiRTPCRTPiRWQCRXQiNXRCFYRiFYSB9ZSh1aTB5aTh9bUB5bUh5cVCNcViRcWCZdWihdXClcXixdYC1dYi5dZDBdZjJdaDRdajddbDhdbjhdcDldcjpddDpddjtceDtcejxcfDxcfjxcgD1bgj1ahD1Zhj5YiD9XikBXjEFWjkNVkEZUkkpT"], "sku:FW43": [10, 28, 152, 93, 1, 100, "CjtDDDNGDiFIEB9JEh1JFBxKFhxKGBxLGh1MHB1MHh5MIB9NIiBNJCFOJiFOKCJNKiNMLCNMLiRMMCVNMiVNNCNONh9POB1QOhxRPBxTPhxUQB1VQh9WRB9XRh9YSB5ZSh5ZTB5aTiBaUCFbUiNaVCVbVidcWClcWitcXCxcXi5dYC9cYjBcZDFdZjJdaDRdajRdbDVdbjZdcDddcjhcdDlddjpdeDpcejtcfDxcfjxcgDxbgj1bhD1ahj5aiD5aij9ZjD9YjkBYkEFXkkNWlEVVlkdTmEtQ"], "sku:R460X": [2, 21, 157, 94, 1, 83, "AlBTBE5XBktYCBZZChZZDBlZDiJYECNaEiRaFCVaFiZaGCZaGiZaHCZaHiZaICZaIiZbJCZbJiZbKCZbKiZbLCZbLiZbMCZYMiZYNCNYNiBZOCBYOh9ZPB1ZPh1ZQB1ZQh1bRB5bRh5bSB9bSiFcTDJcTjNcUDRcUjZdVDddVjhbWDhcWjldXDpdXjtdYDxdYjxdZD1dZj5daD5daj9cbD9dbkBdcEFdckFddEJddkJdeENdekNcfENbfkRbgERcgkRchERbhkRbiERbikRajERajkVYkEVZkkVYlEZYlkhXmEpWmktVnExU"], "sku:B1007": [12, 32, 150, 85, 1, 100, "DEdNDkBPEDtQEjNQFC9RFihRGCZRGiZRHCVRHiRRICRRIiVSJClSJitRKC1SKi1SLC1SLi1SMC1SMixSNCxSNitSOCpSOilSPCZSPiNSQCFSQiBSRCBTRiFTSCJTSiFTTCFTTiJUUCNUUiRUVCVUVipUWCtUWitVXCxVXi5VYC9VYjFVZDFVZjJVaDJVajNVbDVVbjVVcDZVcjZVdDZUdjdUeDhUejlUfDlUfjlUgDlTgjlThDlThjlTiDlSijlSjDlSjjlRkDlQkjpNlDxMlkJK"], "sku:FC32": [8, 29, 151, 90, 1, 100, "CEFICjpKDCBLDiBMECBMEh9NFCFNFiJOGCFOGiFOHCBOHiBPICFPIiJQJCRQJiZQKCdPKihRLCRRLiNRMCJSMiFSNCBTNh9TOB5TOh1UPB1UPh5VQB9WQiFWRCJXRiVXSCVWSiZXTChYTilYUCpZUipZVC1ZVi5ZWC9YWjBZXDBaXjJaYDNaYjRaZDRaZjZaaDdaajdZbDhZbjlacDlacjpadDtZdjtZeDtZejxZfDxYfjxYgDxYgj1YhD1Xhj1XiD1Wij5WjD5Vjj9VkEBUkkFTlERSlkdQ"], "sku:FT46": [8, 29, 151, 90, 1, 100, "CERKCj9NDB5NDh1OEB1PEh9PFCRPFiRQGCNQGiNQHCNRHiRRICVPIidQJClRJipRKCpRKihQLCZRLiRSMCJSMiFSNCBRNh9TOB9TOh9UPB9UPiBWQCFWQiFWRCJXRiNYSCRYSiRZTCZZTidZUChZUipaVCtaVixaWCxaWi5aXC9aXjBaYDBaYjJaZDJaZjNaaDNZajRYbDVZbjZZcDZZcjhYdDlYdjlXeDpYejpXfDpXfjtXgDtWgjtWhDtVhjtUiDxUijxTjDxTjjxTkD1Skj5RlEBQlkRP"], "sku:FD18": [14, 32, 146, 89, 1, 100, "DjpEEDVGEiZHFCRIFiJIGCFJGiFKHCFKHiJKICJLIiNLJCNMJiRMKCRNKiVMLCVLLiZMMCZNMiZONCVPNiNQOCJQOiFRPCFSPiBTQCBUQiBURCFVRiFWSCJWSiNWTCNXTiZXUCdYUidYVCpYVitYWCtZWi5YXC9ZXi9ZYDJZYjNZZDVZZjZZaDdYajhZbDhYbjlYcDpYcjtYdDpXdjtXeDxXejxWfDxWfjxWgD1Vgj1VhD1Vhj1UiD5Tij9TjEBSjkNRkEhQkkpP"], "sku:FT08": [13, 29, 146, 87, 1, 100, "DTpFDyBHER9IEx9JFSBKFyJKGSFLGyFLHSBKHyBMISBMIyBMJSBNJyJNKSNMKyVOLSZOLyVOMSNPMyJPNSFQNyBQOR9ROx5RPR5SPx1TQR1TQx1URR5URx9USSBVSyFVTSJWTyRWUSVWUyZWVSdWVylWWSpXWytXXS5XXy5XYS5XYzBXZTFWZzRWaTVWazZWbTZWbzdWcTdWczhWdThVdzlUeTlUezlUfTlUfzpUgTpTgzpThTtShztSiTxRiz1QjT5Qj0BPkURN"], "sku:FC72": [10, 33, 147, 86, 1, 100, "CiMnDCNJDiRKECZLEihMFCZNFiVNGCRNGiNOHCNOHiNOICVOIiZPJCdPJihPKClPKilQLClQLidPMCZQMiVQNCNRNiJROCFROiFRPCFRPiJSQCJSQiJSRCJTRiRTSCZUSiZUTCdUTilUUCpUUipVVCxVVi1VWC1VWi5WXC9VXjBVYDFVYjFVZDJVZjNVaDRVajRVbDVVbjVUcDZTcjZUdDZUdjZTeDZTejdTfDdSfjdSgDdRgjdRhDdQhjdQiDhPijhOjDlNjjtMkD5LkkFJ"], "sku:R456X": [2, 17, 156, 104, -1, 83, "AlhcBFVfBlJiCE9jCk5kDExkDktlEEplEklmFElmFkhmGEdmGkZmHEVnHkRnIERnIkNnJEJnJkFnKEBnKj9oLD1oLjxoMDtoMjhoNDZoNjZoODRoOjNoPDBoPjBoQC9oQixoRCtoRipoSCloSidoTCRoTiNoUCJoUiFoVCBoVh9nWB9nWiBnXCBnXiFnYCFnYiJnZCJmZiJmaCJmaiFlbCFlbiBlcB9kch5kdBxkdhpkeBljehhjfBdjfhZigBVighVhhBVghhVgiBZFihREjBJEjhFDkBJCkhNClCdAlipAmCw/mi89nDQ7"], "sku:FW34": [6, 26, 154, 92, 1, 100, "Bj1ECDpICixJDCBKDh9LEB9LEiBMFCFMFiFMGCFNGiBOHCBOHh9NIB9OIiBOJCBOJiJOKCROKiVOLCdOLidPMCNPMiFPNCBQNhtROBtROhtSPB5UPh5VQB5WQh9XRB9YRh5YSB9ZSiBZTCFaTiNaUCNbUiVbVCdbVidbWCpcWitcXCxbXi1bYC9cYjBbZDFbZjJbaDJbajVbbDZbbjdbcDdacjhadDlZdjlaeDpZejpZfDpZfjpYgDtXgjtXhDpXhjtXiDtWijxVjDxVjjxUkD1Ukj5TlD9SlkBRmERPmkdO"], "sku:B1051A": [20, 44, 137, 87, 1, 100, "FEtQFjlSGC1TGi1UHC1UHi1UIC5UIi9UJDFUJjVUKDZVKjZVLDZVLjVVMDVVMjRVNDRUNjNUODNUOjFUPC5UPi1UQC1UQi1URC5URixVSCxVSi1VTC5VTi9WUDBWUjNWVDRWVjVWWDZWWjZXXDdXXjlXYDlXYjtXZDxXZjxXaDxXaj1WbD1Wbj5WcD5Wcj9WdD9Wdj9VeD9Vej9VfD9Vfj9UgD9Ugj9ShEBRhkFQiEJO"], "shoe:skechers-tilido-fletchit-ct": [5, 20, 158, 94, 1, 100, "BUhNB0VQCT1RCzhSDS9TDytTER1TExtUFRpUFxpUGRpUGxpUHRpVHxpVIRtVIxtVJRxVJx1WKR5WKx9WLSBWLyJWMSNXMxlXNRdXNxZYORVYOxVZPRRZPxRaQRRaQxRaRRRbRxRbSRVbSxZcTRZcTxlcURtcUxxcVR1dVx9dWR9dWyBdXSFdXyRdYSVdYyddZShdZyldaStday1dbS5dby9dcS9dcy9edS9edzBeeTJdezNdfTRdfzVdgTZdgzZdhTZdhzZdiTZcizZcjTZVjzdVkTdUkzdUlThTlzpTmTxSmz9RnUdQ"], "shoe:albatros-lift-impulse-low": [0, 29, 158, 98, 1, 100, "AE1QAkpSBEZTBkFTCDlTCjBVDCtVDiVWECJWEiFWFCBWFiBXGCBXGiBXHCBYHiBYICBYIh9YJB9YJiBYKCFZKiNZLCJaLiJaMCJcMiFcNCBdNh9eOB9eOh5ePB5fPh1fQB1gQh1gRB1gRh5hSB5hSh9hTCBiTiBiUB9iUh9iVCBiViNiWCViWiZiXCpiXixiYC1iYjBiZDFhZjJhaDNhajVhbDZgbjZgcDdgcjlgdDtfdjxfeDxfej1efD1efj5egD5dgj5dhD5dhj5diD5cij5cjD5bjj9bkD9akkBalEFZlkNZmEVZmklYnE1XnlJV"], "shoe:puma-iconic-low": [14, 56, 146, 111, 1, 125, "DlhrEEpsEkFtFEBuFkBuGEBuGkFuHEJuHkRuIEZuIkhuJEluJkpuKEpuKkpuLEluLkhuMEduMkZuNERtNkJuOD9tOjxtPDltPjhtQDltQjptRDttRj5tSD1uSj1uTD9uTkFuUEJuUkJuVENuVkRuWEVuWkZuXEdvXkhuYElvYkpvZEpuZktvaExvak5ubE5vbk9vcFBuclBvdFFudlFueFFuelJufFJuflJugFJtglJthFJshlNtiFNsilNsjFRrjlVqkFdpklxo"], "shoe:puma-vivid-green-heart-low": [12, 52, 146, 111, -1, 125, "DFtkDlhmEFRoElJpFFFqFlBqGFBrGlBsHFBtHlBtIFBtIk9uJE9uJk9uKE9tKk9uLE9uLk5vME5vMk1vNE1vNkpuOElvOklvPEhvPkduQEdvQkZuRERuRkNtSENuSkFuTD5uTj1tUDxtUj1tVDttVjptWDlsWjdsXDZsXjVsYDRsYjRsZDdsZjpsaDxsaj5tbD9tbkFtcEJtckRtdERudkVueERuekRtfENufj9ugD1tgj1thD1uhj1tiD1tij9tjEFtjj9skD9rkkFq"], "shoe:puma-fuse-tech-womens": [2, 57, 157, 117, 1, 100, "AmVqBFdsBlNuCE1uCkhvDEFvDj9wED9wEj5xFD5xFj9xGD9xGkBxHEJxHkNxIEVxIkVxJEVxJkVxKERxKkNxLENxLkJwMEFuMkBtND1tNjptODlsOjltPDttPjttQDtuQjxuRDxvRjxvSDxwSj1wTD9xTkByUEFyUkFzVEJ0VkZzWEZ0Wkd1XEl0Xkp1YEp1Ykt0ZEx1Zk11aE11ak11bE11bk11cFB1clF1dFJ1dlJ1eFN1elN0fFR0flR0gFV0glV0hFVzhlVyiFVyilVyjFVxjlVxkFVvklZvlFZulldtmFhsmltqnFxn"], "shoe:puma-airtwist-low": [11, 48, 148, 108, -1, 125, "C1lgDVVjD1FlEVBmE09mFU9nF09nGU5pG05pHU5qH05qIU1qI01rJU1rJ0xrKUxrK0trLUtsL0prMUprM0hsNUhsN0ZsOUVsO0VsPURsP0JrQUFrQ0JrRUBrRz9rST5rSzxqTTtqTzpqUTpqUzhqVThpVzhpWTRpWzJpXTFpXzBpYTFpYzNpZTZpZzhpaTpoaztobTxpbz5pcT9pc0FpdUFpd0FpeUBpez9pfTxpfzppgTlpgzlphTlphzlpiTlpizlpjTxoj0dokVVnk1tm"], "shoe:dewalt-krypton": [7, 32, 155, 87, -1, 100, "Bz5LCTxMCzpNDTpODzlPETlQEzlQFTlRFzlMGTpRGzpTHTpNHzlUITlUIzlVJTlVJzhWKThWKzdWLTZQLzVVMTRWMzNWNTNWNzJQOTJQOzFXPTBWPy9WQS5WQy5WRSxWRytVSSlTSyhTTSVTTyNTUSJTUyFSVSBSVyFRWSJRWyNSXSNSXyVRYSdOYylNZSpLZyxWaS1Way9WbTBWbzFWcTJLczNVdTNVdzNWeTNVezJMfTBWfy1WgStWgypWhSpWhypWiSpWiypQjStVjy1UkS1Uky1UlSxIlys1mSw0my4y"], "shoe:dewalt-mclaren-torque-boa": [3, 3, 156, 116, 1, 140, "A0JIBTVOBxJQCQ1RCwtRDQhUDwZUEQVVEwVWFQRVFwRWGQRYGwRZHQRZHwNaIQNaIwNZJQRZJwVaKQhbKwtdLQxeLwpgMQpjMwlkNQhmNwdnOQdoOwlrPQlsPwltQQluQwluRQpuRwtwSQxxSw1xTQ9yTxJyURRyUxhxVRtzVxxzWR10Wx90XSR0XyZ0YSh0YylzZSpzZyt0aS10azF0bTJzbzRzcTVzczZydTdxdzhyeTlxezpxfTtxfztwgTxvgz1vhT1uhz5uiT9tiz9sjUBrj0FqkUJpk0NolUZnl0llmU5km1Vi"], "shoe:apache-motion": [6, 5, 154, 116, 1, 153, "Bi9WCA1XCgtYDApZDgpaEAtbEhFbFBBcFhBdGBBeGhFeHBNfHhZfIBpfIhtgJBxgJh1gKBhhKhNhLBBiLg5iMAtjMgljNAdkNgZlOAVmOgVnPAZpPghqQAtqQg1rRBBsRhBtSA9uShBvTBVvThdwUBhwUhlxVB1xVh5yWB9yWiBzXCRzXiZzYCZzYiZ0ZCh0Zit0aC10ai50bC90bi90cDB0cjZ0dDdzdjlzeDpzejtzfDxyfjxygD1xgj5whD5whj5viD9uij9tjEBsjkFqkEFnkkJmlENllkVjmEhimk5h"], "shoe:dewalt-cutter": [16, 1, 144, 118, 1, 100, "EC9jEgZoFAZrFgZsGAVtGgZuHAhvHghvIAhwIgdwJAdwJgdwKAdwKghwLAlwLgtwMA5wMg9xNA9xNg1xOAxxOgtxPApxPglxQAJxQgFxRAFxRgJxSAhxSgpxTAtyTgxyUAxyUg9yVBByVhFyWBJyWhZzXBdzXhhzYBl0Yht0ZB50Zh91aCB1aiB2bCF2biN2cCV2ciV2dCZ2did2eCd2eih1fCh1fil1gCl1gil0hClzhipziCpyiitxjC1vjjBtkDNp"], "shoe:dewalt-phoenix": [22, 20, 140, 94, 1, 100, "FkBFGDhHGjRJHBhKHhdLIBdLIhhMJBhNJhhNKBdOKhdOLBdPLhdPMBhPMhdQNBZRNhZROBZSOhZTPBVUPhVVQBZWQhZXRBZYRhVYSBRZShVZTBdaThhaUBxbUiJbVCdcVipcWCtcWi1cXC9cXjFdYDNdYjReZDVeZjheaDleajpebDtebjxecD1ecj5edD9edj9eeEBeekFefEFefkNegENdgkRdhERchkVXiEdWiktVjFBT"], "shoe:rock-fall-rf4500-titanium": [18, 9, 143, 110, 1, 100, "EiFlFBtmFhlmGBhmGhZnHBVnHhRnIBJnIhJnJBBoJhBoKA5oKg5oLA1pLg1pMAxpMgtpNAppNgppOAppOglpPAlqPglqQAlrQglrRApsRgtsSA1sShNtTB1tTjNtUDVtUjhuVDtuVj5uWD9uWkFuXERuXkZuYEduYkluZEtuZkxuaE1uak9ubFBublFucFFuclJtdFJtdlJteFJtelJtfFJsflJsgFJsglJrhFNrhlNriFRqilVqjFdpjltl"], "shoe:rock-fall-rf910-surge": [10, 23, 149, 100, 1, 100, "ClBXDCZaDiZbECpbEiZcFCJcFiFcGCJcGiJdHCFdHiFdICFdIiJdJCFdJiBeKCBdKh5dLB1dLhxdMBtdMhpdNBleNhheOBhfOhdgPBdgPhlhQBthQh1hRB5iRiBiSCBjSidjTC1jTjJjUDNjUjZkVDZkVjdkWDpkWjtkXDtkXjxkYD5kYj5kZD5kZkBkaEBkakFkbEJkbkJkcENkckRjdERjdkRjeEVjekVjfEVjfkZigEZigkZihEZhhkZhiEZgikZgjEZejkdckElbkkxalE9Z"], "shoe:rock-fall-rf420-noir": [12, 33, 147, 93, 1, 100, "DERSDjdTEDBTEitUFCpUFipUGCpVGipVHCpVHipVICpVIipWJCtWJixWKChWKiVWLCNXLiJXMCFXMiFYNCFYNiFYOCJZOiNZPCRaPiVaQCZbQidbRClbRipbSCxcSi1cTC5cTi9cUDBdUjFdVDJdVjJdWDNdWjNdXDRdXjVdYDZdYjZdZDddZjhdaDldajpcbDpcbjtccDxccjxcdDxcdj1beD1bej1bfD1bfj1agD1agj1ahD1Zhj5ZiD5Yij9WjEBVjkFUkENSkkhR"], "shoe:rock-fall-rf603-sirius": [12, 21, 147, 102, 1, 100, "DCZZDiVcECVdEiVdFCNdFiJeGCBeGh9eHB5eHh1eIB1fIh1fJBxfJhxfKBxfKhxfLBteLhpeMBlfMhhfNBdgNhZgOBZhOhViPBViPhZjQBhjQhpjRB9jRiJkSChkSi9kTDJlTjNlUDZlUjZlVDhlVjplWDxlWjxlXD1mXkBmYEFmYkFmZERmZkVmaEZmakZmbEdmbkhmcEhmcklldElldklleEllekllfElkfkhkgEhkgkljhEljhkpiiEphikthjExfjk5fkFFeklNd"], "shoe:rock-fall-rf140-volta": [14, 37, 146, 88, 1, 100, "DkdMEENOEiVOFCVPFiVQGCVQGiZQHCpRHitRICtRIipRJCpRJipSKCtSKixSLC1SLi9SMDFRMjFRNDBRNi5ROC1ROixSPCtTPilUQCdUQiZVRCVVRiVWSCZWSidXTCZXTidXUCdYUihXVCpYVi9YWDBYWjFYXDJYXjRYYDVYYjdYZDdYZjhXaDlYajpYbDtXbjxXcDtXcjxXdDxWdj1WeD1Wej1VfD5Vfj1VgD1Ugj1UhD1Thj5TiD5Tij5SjD9RjkFQkEVPkkhN"], "shoe:rock-fall-rf120-tesladri": [15, 6, 150, 96, -1, 100, "D1RYEU5aEypaFSlcFypcGSpcGypdHSpdHypdISpdIyldJShdJyddKSddKyZdLSRdLyNdMSNdMyJdNSFdNyFeOSFeOyBePSBePx9eQR9fQx9fRSBfRyJfSSNgSyVgTSpgTy1gUS5gUzFgVTVgVzVgWTVgWzhgXTlgXzlgYTtgYzxgZT1gZzxgaQlgaz1gbT5gb0FfcUJfc0JfdUNfdwleeUNeewlefURefwldgQldg0RchURch0RciUVbi0VbjQpbjwdakQlZkwtZlQtY"], "shoe:puma-frontcourt-low": [15, 54, 146, 110, 1, 125, "D1tqEU9rE0psFUFsFz9sGT5tGz5tHT5tHz5tIT9tI0JtJUVtJ0dtKUhtK0htLUdtL0ZtMUVtM0RtNUJtNz9tOTxtOzltPTdtPzZtQTdtQzhtRTptRzptSTxtSz1tTT5tTz5tUT9uU0FuVUFuV0NuWURuW0VuXUZuX0duYUhuY0luZUluZ0tuaUxua01ubU1ub05ucU9tc09tdU9td09teVBte1BsfVBsf1BsgVBrg1FrhVFqh1FqiVFpi1FojVNnj1VmkWJl"], "shoe:puma-elevate-knit-black-low": [12, 51, 147, 110, 1, 125, "DGFkDltlEFhmEkxnFEVnFkBoGDxoGjpoHDloHjhpIDhpIjlpJDtpJkBpKEJpKkNpLENpLkRqMENqMkNqNEJpNkFpOD9pOj1pPDppPjhpQDZpQjRqRDNqRjVrSDdrSjlsTDpsTjpsUDtsUj5sVD5sVj9rWEBtWkJtXENtXkRsYEVtYkduZEhuZkhuaEluakpubEtubkxucE1uck5udE5tdk5ueE9uek9ufE9ufk9tgFBtglBshFBshlFqiFFqilFqjFJojlNokFZnklpk"], "shoe:albatros-ultimate-impulse-low": [11, 49, 148, 110, -1, 125, "C1xkDVhnD1ZoEVNoE1JqFVFqF1FrGVFrG1FsHVFsH1FsIVBtI1BtJVBtJ1BsKVBtK1BuLU9tL09tMU5uM05tNU1sN01uOUtuO0ttPUttP0puQUhrQ0dsRUZtR0VtSURsS0NtTUFsTz9qUT9rUz1rVTtqVzdqWTRqWzRpXTVpXzdpYTdpYzhpZThqZzhqaTlqazlpbTlrbzlscTlsczlsdThsdzhseTdrezZrfTVqfzRqgTFqgzFqhTpqhz5qiUNpi0dpjUxpj1NnkV1nk15l"], "shoe:albatros-levitate-low": [14, 50, 146, 109, 1, 125, "DmBnEF5pEjppFDhqFjhrGD1qGjxpHDxrHjxrIEBrIkBqJEJqJkVsKEZsKkZsLEZrLkZpMEVrMkRrNENrNkJrOEFoOjVqPDJqPjJqQDJqQjNqRDdrRjZrSDdrSjhrTDlrTjpsUDptUjxtVD1rVj5rWEBtWkFsXEJsXkNsYERsYkVrZEVsZkZsaEdsakhsbElsbkpqcEpqckprdEtrdktqeEtqektofEtpfktpgEtogktohEtmhkxliE1mik5ljE9kjlJjkFVhklhe"], "shoe:reebok-fe4-adventure-boa": [18, 28, 146, 87, 1, 100, "EihOFCdOFidPGCdPGidQHCdQHidQICdRIihSJClSJipSKCxSKi1TLC5TLi1TMCxTMiVTNCNTNiNTOB1UOhxUPB1UPiNUQCRUQiZVRCdVRihVSClVSipVTCtWTixWUCxWUi1WVC5WVi9WWDBWWjBWXDFWXjJWYDJXYjNXZDNXZjNXaDVXajVXbDZXbjdXcDhXcjhXdDlXdjpXeDpXejtXfDtXfjtXgDtSgjtShDxRhjxRiDxQijxQjD1Pjj5OkD9NkkNM"], "shoe:diadora-glove-hyperform-low-s1ps": [21, 60, 138, 97, 1, 89, "FVlfF0pgGUJgGz5gHT1gHz1gIT5gI0JhJUNhJ0NhKURhK0RhLURhL0NgMUNgM0JgNUFgN0BgOT1gOzxgPTxgPzxgQTxgQz1gRT5gRz5gST9gS0BgTUBgT0FgUUJgU0JhVUJhV0NhWUNhW0RgXURgX0RgYUVgY0VgZUZgZ0dgaUdga0dgbUhfb0lfcUlfc0lfdUlfd0leeUlee0lefUldf0hdgUhcg0lYhUlXh0pWiU5V"], "shoe:diadora-glove-hyperform-low-s3s": [21, 59, 138, 96, 1, 89, "FVpeF1ZfGUpfG0NgHUBgHz9gIUBgI0JgJUdgJ0dgKUZgK0hgLUhgL0ZgMUVgM0VgNURgN0JgOURgOz5gPTxfPzxfQTxfQz1fRT5fRz5fST9fS0BgTUFgT0FgUUJgU0NgVURgV0RgWUVgW0ZgXUZgX0dgYUdgY0hgZUhgZ0lgaUtga0pgbUtfb0tfcUtfc0tfdUtfd0peeUpee0pefUpef0pdgUpdg0pahUtZh0xYiU9W"], "shoe:diadora-vortex-da2-low": [22, 62, 138, 96, 1, 89, "FlZaGFNfGlBfHEpfHkJfIEBfIkBfJEBfJkFfKERfKkZfLEZfLkZfMEZfMkZfNEZfNkVfOERfOkFfPD9fPj5fQD9fQj9fREBfRkBfSEFfSkJgTEJgTkNgUERgUkRgVEVgVkZgWEZgWkdgXEdgXkhgYEhgYklgZElgZkpgaEpgaktgbEtgbktgcEtgcktfdEtfdktfeEtfekpefEpefkpcgEpbgkpahEtZhktYiExXik5U"], "shoe:diadora-run-net-airbox-low": [22, 54, 135, 96, 1, 89, "FktdGEVfGkBfHEBgHkNgIEVgIkZgJENgJkRgKERgKkRgLERgLkNgMENgMkJgNEFgNkBgOD9gOj9gPDlgPjdgQDZgQjdgRDhgRjlgSDpgSjxgTDxgTj9gUERgUkBgVEJgVkBgWEJgWkRgXERgXkhgYEVgYkdgZElgZkVgaEVgaklgbElfbklfcEpfckpfdElfdkleeEheekhdfEhdfkhcgElcgklbhEpahktU"], "shoe:jalas-zenit-evo-7138": [9, 5, 150, 113, -1, 95, "CV5hD0xkEUhkE0RlFT1lFzplGTlmGzhmHT1mHzlnIThnIzhnJTlnJzlmKTtmKzxmLT1mLzxmMThnMzZoNTVpNzRrOTRsOzNsPTJtPzJtQTJuQzJuRTJuRzNuSTNvSzNvTTRwTzRwUTVwUzdwVTtwVz1xWRZxWxFxXQ1xXwtwYQlwYwhxZQdwZwZwaQZwawVwbQVwbwVwcQVwcwVvdQZvdwZveQZuewdufQhufwltgQptgwtshQ1shw9riRFrixRqjRlqjx1qkVdpk1polWFo"], "shoe:skechers-tilido-ombray": [5, 48, 154, 103, 1, 113, "BV1gB1thCVpkC1BlDUdlD0NmETVmEzZnFTZnFzhnGTlnGzpnHTtnHzxnIT1nIz5nJT9nJz9nKUBnK0BnLUFnL0FnMUFnM0FnNUJmN0JmOUFmO0BmPTFmPzBmQTFmQzFmRTJmRzNmSTNmSzNmTTNmTzZmUTZnUzhnVTdnVzhnWTtnWztnXTxnXz5nYT9nYz1nZT9nZ0BnaUJna0BnbUBnb0JncUNnc0NndUNnd0RneUVme0ZmfUZmf0ZmgUZlg0ZlhUZkh0ZkiUZki0ZjjUZij0ZikUZhk0dglUhfl0temU5c"], "shoe:cat-inductor-mesh": [24, 34, 142, 90, 1, 100, "GEhLGkFNHD1OHjdPICRPIiNPJCJQJilQKChQKihRLChRLihRMChRMipRNC1SNi9SOC9SOi9SPC5TPixTQCpTQilURClURilVSCpVSitWTCtWTitWUCxXUi1XVC5YVi9YWDBYWjFYXDJZXjRZYDVZYjZZZDdZZjlZaDlZajpabDxabjxacD1acj5adD5adj9ZeD9ZekBZfEBZfkFZgEFZgkFZhEFYhkJYiEJXikNSjEZRjkhO"], "shoe:apache-ap306": [14, 26, 145, 94, 1, 100, "DjpGEDNIEitJFB9KFhxKGBtLGhpMHBpNHhpOIBpOIhtPJB5PJh9PKB9OKiBOLCFNLiFOMCJPMiNQNCRRNiVSOCVWOiZXPCZYPiVYQCVZQiRaRCRaRiNbSCNbSiNbTCNcTiFdUCJdUiNdVCRdViZdWCZdWiddXCpeXipdYCpdYi1dZC1cZi1daDFdajJdbDRdbjddcDlccjpcdDtcdjxceD1bej5bfD5bfj9agD9agkBahEBZhkFZiEJYikNYjEVXjklWkExV"], "shoe:cat-holton": [22, 22, 137, 97, 1, 100, "FkhQGBxSGhtSHBtTHhlTIBhVIhdVJBdWJhhWKBhXKhdWLBdWLhZWMBZVMhZWNBZXNhZaOBZbOhZbPBZcPhZdQBZdQhZeRBdeRhdfSBdfShdfTBtgTh5gUCZgUi9gVDJgVjNgWDZgWjdhXDdhXjphYDxgYj1gZEBhZkFhaEJhakJgbENgbkNgcERgckRgdEVfdkVfeEZfekZefEZefkdegEddgkhdhEpchk5ciFdb"], "shoe:amblers-fs161": [4, 24, 156, 117, 1, 100, "BFpjBlBjCEllCiNlDCRmDiRlECVlEilnFChnFidnGCZnGiVnHCRoHiNoICJnIiJnJCFmJiFmKCFmKiJmLB1mLhtnMBtoMhppNBpsNhptOBpvOhpwPBpwPhpyQBpyQhhzRBhzRhh0SCB0SiZ0TCtzTi90UDJ1UjZ1VDh1Vjt1WD11Wj91XD91XkF0YEJ0YkR0ZEV1ZkV1aEZ0akh0bEp0bkp0cEp0ckt0dE9zdk9yeFByelBxfFBxflFxgFFxglFxhFFwhlJwiFJvilJvjFJvjlNukFNtklRtlFVsllZrmFlqmltpnF5m"], "shoe:strauss-3002-mid": [14, 16, 145, 102, 1, 129, "DlNdEE1fEkJgFDhhFi9hGCFiGiBiHB9iHh5iIB1jIhtiJBhjJhZjKBVjKhRkLBRiLhNkMBNkMhNkNBNjNhNeOBNfOhNfPBJfPhFgQBFgQhFhRBBgRhBiSBViShtkTCJkTillUCxlUjBkVDJlVjNlWDVkWjZmXDdmXjllYDlmYjtmZDtkZj5laD9lakBkbEBkbkFkcEJjckJjdEJidkNheENgekNhfENgfkNfgENfgkNehENdhkRdiERcikVbjEdbjktakFBZ"], "shoe:strauss-omaha-mid": [3, 10, 156, 104, 1, 111, "AxNfBRJhBxJhCRJiCxdjDRVjDxVjERVkExRlFRRkFxRlGRNlGxNlHRNlHxJmIRJlIxJmJRFlJxFmKRBlKxBlLRBlLw9mMQ9mMw9mNQ9mNwxmOQtmOwpkPQpkPwplQRJmQxtmRRxmRyJmSStnSy1nTTBnTzJnUTJnUzRnVTVnVzVnWTZnWzZnXThoXzhoYTloYzloZTpoZztoaTpnazxnbT1nbz1ncUFnc0FndUJnd0JneUJme0JlfUJlf0NkgUNkg0NkhUNjh0NjiUNii0NhjUNgj0NhkURgk0RelUVel0ddmUlcm09Z"], "shoe:strauss-kastra-ii": [3, 14, 157, 98, 1, 111, "A1FVBSFbByBdCSBeCyJfDSVgDyJgESBgEx1gFRtgFxpfGRhgGxdhHRZhHxVhIRRhIxNgJRNgJxJfKRFgKxFhLRBhLxBhMQ9hMw5hNQ5fNw5cOQ5bOw5bPRBbPxJbQRBcQxBcRRBcRxNcSRZdSxpgTSdhTyliUSpiUypiVSthVyxhWS1hWy5iXTJiXzRiYTNiYzNiZTRiZzRgaTVgazZibTlibzpicTticztidTxhdz1feT1gez5gfT5hfz5ggT5ggz5ghT9ehz9eiT9eiz9djT9djz9ckT9ak0BalUBal0FZmUNYm0VWnUhN"], "shoe:strauss-nembus-high": [3, 4, 157, 117, 1, 111, "Ax0uBRxoBxtvCRtxCxpyDRlzDxhzERdzExZ0FRV0FxR0GRNzGxNzHRJ0HxF0IRB0IxB0JQ90Jw90KQ5zKwt0LQh0Lwd0MQd0MwR0NQZ0NwlzOQxyOxBvPRtvPyVvQSlvQy1vRTBvRzBvSTdvSzhwTTxxTz50UUB0U0B0VUB0V0R0WUR0W0VzXUZ0X0l1YUl1Y0p1ZUx1Z0x0aU1za05zbU50b090cVB0c1J0dVJ0d1NzeVNye1NzfVNzf1NzgVNyg1RyhVRyh1RwiVRwi1VwjVRwj1RvkVRvk1RulVVtl1VtmVdsm1lqnVxl"], "shoe:strauss-okomu-mid": [3, 6, 157, 105, 1, 111, "A1dfBVFjB0dlCSRmCyJmDSBnDx1nERxnExtnFRloFxloGRdoGxZoHRZoHxRoIRRoIxNnJRFnJxJoKRFoKxFoLRFoLxBnMRBoMw9nNRBlNw9kOQxiOwliPQdiPwZiQQZjQwhjRQxkRw9mSRVmSxxnTSVnTypoUS9oUzFoVTJpVzRnWTdpWzlpXTppXzppYTxpYzxpZT5oZz9paT9pa0FnbUNpb0RpcUVoc0ZpdUZod0doeUdoe0hofUlmf0lngUpng0pnhUpnh0pmiUlmi0lkjUlkj0pkkUpjk0pjlUtil0xhmU5gm1BenVZb"], "shoe:strauss-spes-ii": [1, 33, 158, 95, 1, 111, "ASYrAyRYBSRZByZaCSpaCylbDSpbDytbESxbEy5bFTBcFzJcGTNcGzRcHTVcHzVcITZcIzZcJTZcJzZcKTZcKzVcLTVcLzRdMTNdMzJdNTFdNzBdOSldOyZcPSRdPyJdQSFdQyJdRSJdRyNeSSVeSyZdTSdeTyheUSpeUyteVS9eVzBeWS5eWzBeXTJeXzNfYTRfYzVfZTdfZzhfaTdeazhfbTpfbzxecTteczxedT1edz1eeT5dez5efT9dfz9dgT9dgz9chT9chz9biUBbi0BbjUBaj0BakUBZk0BYlUFXl0JXmURWm0ZVnU9U"]}
const shoeCache=new Map()
async function shoePhoto(item){
 if(!item||!shoeShapes[item.key]||item.key==='shoe:jalas-zenit-evo-7138')return
 const k=item.img
 if(!shoeCache.has(k)){
  if(shoeCache.size>10)shoeCache.delete(shoeCache.keys().next().value)
  shoeCache.set(k,loadImage(k).catch(()=>{shoeCache.delete(k);return null}))
 }
 return shoeCache.get(k)
}
function footwear(g,foot,im,i,j,body){
 if(!im||j===3)return
 const [l,t,r,b,sign,aspect,encoded]=shoeShapes[foot.key]
 const points=atob(encoded)
 if(r-l<45||b-t<15)return
 const side=j===2
 const height=clamp(134*(b-t)*160/(120*(r-l)*aspect/100),62,165)
 const mid=body.width/2
 const draw=(x,direction,width,heel)=>{
  g.save()
  g.translate(x,heel)
  g.scale(direction*sign*width/(r-l),height/(b-t));g.translate(-(l+r)/2,-b)
  g.beginPath()
  for(let n=0;n<points.length;n+=3)g.lineTo(points.charCodeAt(n),points.charCodeAt(n+1))
  for(let n=points.length-3;n>=0;n-=3)g.lineTo(points.charCodeAt(n),points.charCodeAt(n+2))
  g.closePath();g.clip();g.drawImage(im,0,0,160,120)
  g.restore()
 }
 if(side)draw(mid+[9,6,10,18,12][i],1,139,778)
 else if(j===1){
  draw(mid+[55,55,70,57,70][i],1,121,759)
  draw(mid-[64,57,63,58,46][i],1,101,779)
 }else{
  draw(mid-[72,76,84,70,76][i],-1,81,777)
  draw(mid+[68,70,66,72,79][i],1,81,777)
 }
}

// The paired studio exposures give us a separate fold field for each pose.
// Use the catalogue for fabric and markings, never for the outside silhouette.
function knit(p){return !!p&&p.part!=='leg'&&(longSleeve(p)||p.key==='ref:Portwest:F301')}
function fabric(p){
 const s=outline(p),base=palette[toneOf(p)].slice(1).match(/../g).map(h=>parseInt(h,16))
 if(!s)return {base}
 const samples=[[],[],[]]
 for(let y=s.t+Math.floor(.22*s.h);y<s.t+.78*s.h;y+=3){
  for(let x=Math.round(s.m-.74*s.torso);x<s.m+.74*s.torso;x+=3){
   const q=4*(y*192+x)
   if(s.d[q+3]>150&&Math.min(...s.d.subarray(q,q+3))<235)
    samples.forEach((v,k)=>v.push(s.d[q+k]))
  }
 }
 samples.forEach((v,k)=>{if(v.length)base[k]=v.sort((a,b)=>a-b)[v.length>>1]})
 return {base,s}
}
function drape(body,i,j,top,leg){
 const upper=knit(top),short=leg?.cat==='Shorts'
 if(!upper&&!short)return
 const W=body.width,H=620,g=body.getContext('2d'),buf=g.getImageData(0,0,W,H),d=buf.data
 const tmp=document.createElement('canvas');tmp.width=W;tmp.height=H
 const ctx=tmp.getContext('2d',{willReadFrequently:true})
 ctx.drawImage(frames[5+j],W/2-altX[j][i],0)
 const raw=ctx.getImageData(0,0,W,H).data
 const shirt=upper&&fabric(top),pants=short&&fabric(leg)
 if(top?.key==='sku:RG122'){shirt.s=null;shirt.base=[30,30,32]}
 const hood=top?.cat==='Hoodies'||/hooded|hoodie/i.test(top?.name)
 const shell=top?.part==='coat',zip=shell||/zip|¼|1\/4|zoodie/i.test(top?.name)
 const slim=/women|fitted|slim|thermal/i.test(top?.name)
 const loose=/loose|heavyweight|oversized/i.test(top?.name)
 const neck=[151,187,139,167,151][i],mid=[-4,-1,1,3,-5][i],hem=[409,414,396,415,411][i]
 let soft
 if(upper&&!hood){
  ctx.filter='blur(9px)'
  ctx.drawImage(frames[5+j],W/2-altX[j][i],0)
  soft=ctx.getImageData(0,0,W,470).data
 }
 const open=top?.key==='sku:RG122'
 const radius=[88,79,86,76,86][i]
 for(let y=upper?74:390;y<H;y++){
  for(let x=0;x<W;x++){
   const p=4*(y*W+x),r=raw[p],v=raw[p+1],b=raw[p+2],alpha=raw[p+3]
   const z=x-W/2-mid,a=Math.abs(z)
   const blue=y<446&&b>1.11*v&&b>1.21*r&&b>17
   if(!upper&&(blue||y<408))continue
   if(!short&&!blue&&y>=390){
    if(y<463&&a>65&&alpha&&(r>b*1.18+4||i===4&&z<-51&&y<445))d.set(raw.subarray(p,p+4),p)
    continue
   }
   if(alpha&&!j&&upper&&!hood&&!zip&&!blue&&a<33&&y>neck-5-14*(a/37)**2&&y<neck+5){
    for(let k=0;k<3;k++)d[p+k]=Math.max(29,shirt.base[k])*.55
    continue
   }
   if(!blue){
    if(y<390||!alpha||r>b*1.18+4||y>576||(i===3&&z<-57&&y<535)||(i===4&&z<-51&&y<447)){
     if(short||y<390){d[p]=r;d[p+1]=v;d[p+2]=b;d[p+3]=alpha}
     continue
    }
   }
   if(!alpha)continue
   const {base,s}=blue?shirt:pants
   let light,u,t,detail=0,shine=0,sleeve=false
   if(blue){
    let L=(v*.56+b*.44)
    const chest=neck-30
    const arm=a>radius||i===1&&y>244&&y<328
    const edge=hem-6*(a/radius)**2-y
    if(!hood){
     const slope=neck-20+Math.max(0,a-30)*.37
     if(!j&&y<slope-(zip&&a<45?13:0)&&a>30){d[p+3]=0;continue}
     if(j===3&&y<neck-25+Math.max(0,a-36)*.33&&a>36){d[p+3]=0;continue}
     // Borrow unbroken fabric from the same shoulder, retaining natural grain.
     if(!arm&&!j&&y<neck+112){
      const mix=clamp((neck+32-y)/12,0,1)*clamp((81-a)/16,0,1)
      const ties=clamp((32-a)/6,0,1)*clamp((neck+111-y)/8,0,1)
      const weight=Math.max(mix,ties)
      const q=4*(W*Math.round(Math.max(y,neck+23+(y-neck)*.25))+Math.round(W/2+mid+(z<0?-1:1)*(29+.45*a)))
      if(weight&&raw[q+2]>raw[q+1]*1.1)L=L*(1-weight)+weight*(raw[q+1]*.56+raw[q+2]*.44)
     }
    }
    if(!hood&&!arm){
     const smooth=soft[p+1]*.56+soft[p+2]*.44
     const pocket=clamp((y-hem+130)/16,0,1)*clamp((edge-18)/18,0,1)*clamp((radius-a)/24,0,1)
     const back=j===3?clamp((neck+108-y)/28,0,1)*clamp((85-a)/23,0,1):0
     L+=(smooth-L)*.97*Math.max(pocket,back)
     if(back)L+=(99-L)*back*.74
    }
    light=clamp((L/102)**1.42,.19,1.94)
    if(!hood&&!j&&!arm){
     // Suppress hood ties and pouch seams on a crew neck.
     if(a<29&&y>neck+6&&y<neck+94||y>hem-108&&edge>25)light=.61*light+.39
     const collar=y-neck+4+15*(a/37)**2
     if(!zip&&a<38&&collar<9)light*=collar<7?.63:1.13
    }
    shine=Math.max(0,L-74)*.19
    const f=(y-chest)/(hem-chest)
    t=.08+.89*f-.032*(a/radius)**2+.012*(light-1)
    u=z/radius*(.94+.07*Math.sin(f*3))+.014*(light-1)
    if(!j&&!arm&&t>.1&&t<.97&&Math.abs(u)<.95)detail=1
    sleeve=!j&&arm&&!(i===1&&y>232)&&t>.14&&t<.96
    if(sleeve)detail=.85
    if(!hood&&zip&&t<.12)detail=0
    if(!j&&top.cat==='Polo shirts'){
     const drop=y-neck
     if(a<39&&drop<26&&drop>-.54*a&&drop<a*.95&&drop>2.15*a-58){
      light*=1.16
      shine+=drop>a*.95-3||drop<2.15*a-55?14:4
     }
     if(a<7&&drop>0&&drop<60){
      light*=a>5?.45:.81
      if(Math.hypot(z,drop-14)<2.7||Math.hypot(z,drop-39)<2.7)shine+=40
     }
    }
    if(zip&&!hood&&y<neck+7&&a<44)light*=.69
    if(zip&&!j&&!open&&Math.abs(z-1.8*Math.sin(f*8))<2&&y>neck&&f<(/¼|quarter|1\/4/i.test(top.name)?.44:.94)&&!arm)shine+=22
   }else{
    light=clamp((v/57)**1.12,.22,1.7)
    t=clamp((y-376)/190,.05,.95)
    u=clamp(z/105,-.97,.97)
    if(!j&&a<105)detail=.82
   }
   let q=-1
   if(detail&&s){
    const line=Math.round(s.t+t*((blue?s.hem:s.b)-s.t))
    let ix=Math.round(s.m+u*(blue?s.torso:s.w))
    if(sleeve){
     const run=z<0?s.rows[line]?.[0]:s.rows[line]?.at(-1)
     if(run&&run[1]-run[0]>5)ix=Math.round(run[0]+(run[1]-run[0])*(run[1]-run[0]>s.w?(z<0?.1:.9):.5))
     else ix=-1
    }
    if(s.rows[line]?.some(([l,h])=>ix>=l+2&&ix<=h-2))q=4*(line*192+ix)
    if(q>=0&&blue&&s.d[q]>100&&s.d[q]<225&&s.d[q]>s.d[q+1]*1.15&&s.d[q+2]>s.d[q+1]*.54&&base[0]<90)q=-1
    if(q>=0&&Math.min(s.d[q],s.d[q+1],s.d[q+2])>217&&base[1]<140)q=-1
   }
   for(let k=0;k<3;k++){
    const lining=blue&&open&&!j&&a<12+9*(1-t)&&y>=neck-3&&y<hem-24&&!(i===1&&y>238&&y<330)
    const c=lining?205:q<0?base[k]:base[k]+detail*(s.d[q+k]-base[k])
    d[p+k]=Math.max(blue?29:21,c)*light+shine
   }
   d[p+3]=alpha
  }
 }
 // Change ease gradually between shoulders and ribbing. Hands stay anchored.
 if(upper&&!j&&(slim||loose||shell)){
  const row=new Uint8ClampedArray(W*4)
  for(let y=neck;y<hem-8;y++){
   const phase=(y-neck)/(hem-neck-8)
   const ease=1+(slim?-.058:loose?.046:.025)*Math.sin(Math.PI*phase)
   const start=y*W*4
   row.set(d.subarray(start,start+W*4))
   for(let x=0;x<W;x++){
    const from=Math.round(W/2+(x-W/2)/ease)
    if(from>=0&&from<W)d.set(row.subarray(4*from,4*from+4),start+4*x)
   }
  }
 }
 g.putImageData(buf,0,0)
}

// Use the two legs of each portrait as separate coordinates. The source gap
// between trouser legs and the studio background never become material.
function tailored(p){return p?.part==='leg'&&p.cat!=='Shorts'&&pattern.has(p.n)}
function trousers(body,i,p,upper){
 if(!tailored(p))return
 let {s,base}=fabric(p)
 const white=p.key==='tr-s817-white'
 // On-model and lifestyle shots: sample only a clean panel, never the scene.
 const panel=({'sku:UC901':[.47,.42],'sku:UC902':[.47,.32],'sku:UC903':[.51,.55],'sku:UC904':[.46,.59]})[p.key]
 if(panel){
  const data=pattern.get(p.n),k=4*(192*Math.round(panel[1]*192)+Math.round(panel[0]*192))
  base=Array.from(data.subarray(k,k+3),v=>clamp(v,20,68))
  s=null
 }
 if(white)base.splice(0,3,232,232,229)
 const W=body.width,o=W/2,g=body.getContext('2d'),img=g.getImageData(0,0,W,713),d=img.data
 const c=document.createElement('canvas');c.width=W;c.height=713
 const ctx=c.getContext('2d');ctx.drawImage(frames[0],o-cx[0][i],0)
 const src=ctx.getImageData(0,0,W,713).data
 const waist=[369,340,355,386,378][i],end=[701,703,699,706,700][i]
 const taper=/slim|jogger|thermal|stretch fit/i.test(p.name)
 for(let y=waist;y<end;y++){
  const f=(y-waist)/(end-waist),split=clamp((f-.14)*9,0,1)
  const sy=s&&Math.round(s.t+(.035+.93*f)*s.h)
  const rows=s?.rows[sy]?.filter(([l,r])=>r-l>s.w*.29)||[]
  for(let sign of [-1,1]){
   const at=a=>4*(W*y+o+sign*a)
   let lo=1,hi=o-1
   while(lo<hi&&src[at(lo)+3]<60)lo++
   while(hi>lo&&src[at(hi)+3]<60)hi--
   if(y<456||i===3&&sign<0&&y<532)hi=Math.min(hi,[90,89,89,82,84][i])
   const run=sign===1?rows.at(-1):rows[0]
   const inset=taper?Math.round(5*split*Math.sin(f*Math.PI*.96)):0
   for(let a=sign<0?1:0;a<o;a++){
    const k=at(a),r=src[k],v=src[k+1],b=src[k+2]
    if(y<455&&(a>hi||r>b*1.25+7||v>120)||i===3&&sign<0&&a>56&&y<535)continue
    if(y<waist+14&&(v>110||r>135))continue
    if(a<lo+inset&&lo>1||a>hi-inset||!src[k+3]){
     if(y>=455||a<=hi)d[k+3]=0
     continue
    }
    const u=clamp((a-lo-inset)/Math.max(1,hi-lo-2*inset),.04,.96)
    let q=-1
    if(run&&!white){
     const [l,h]=run
     const x=rows.length>1?(sign===1?u:1-u):.5+sign*u*.5
     q=4*(192*sy+Math.round(l+1+(h-l-2)*x))
     if(s.d[q+3]<120||Math.min(s.d[q],s.d[q+1],s.d[q+2])>214)q=-1
    }
    const shade=clamp(.45+.55*v/(i===1?67:42),.42,1.48)
    for(let t=0;t<3;t++)d[k+t]=Math.max(21,q<0?base[t]:s.d[q+t])*shade
    d[k+3]=src[k+3]
   }
  }
 }
 g.putImageData(img,0,0)
}

// Source coordinates are in a 192-square reference space. For lifestyle photos
// use only the front panel inside the seams. De-skew lettering independently
// of the portrait's pose. The y delta is measured from left to right.
const panels={
 'shop:nosmo-core-tee-black':[102,22.4,35.4,82,.94,96,18],
 'shop:worksuit-heavy-tee-black':[93.2,20.7,34,85,-.65,94,19.5],
 'shop:original-sport-tee':[96,43,30,151,.25,95,50],
 'shop:nosmo-mandatory-09-carbon-flow-tee':[96,54,34,182,0,96,54],
 'shop:quantum-carbon-lime':[96,54,50,157,0,96,54],
 'sku:DX413':[97,46,22,183,0,96,46]
}
const prints=new WeakMap()
function capturePrint(p,im,d){
 if(!panels[p.key])return
 const c=document.createElement('canvas');c.width=c.height=576
 const ctx=c.getContext('2d')
 ctx.imageSmoothingQuality='high';ctx.drawImage(im,0,0,576,576)
 prints.set(d,ctx.getImageData(0,0,576,576).data)
}
// Silhouette coordinates on each unscaled front portrait, origin at row 71.
// The second path subtracts the forearms folded across the chest.
const silhouettes=[
 [160,70,303,84,'M0 0H124 V49 Q131 70 160 70 Q188 70 191 49 V0H320V167 L292 175 Q264 186 237 192 L243 273 L249 301 Q169 307 76 300 L85 191 Q52 187 20 173 H0Z'],
 [124,115,267,66,'M0 0H100V88 Q124 145 147 88V0H244V189 L212 189 L195 188 L193 270 Q127 263 53 270 L58 180 L32 190 H0Z M38 184 Q48 163 76 176 L79 200 C99 188 136 204 165 192 Q184 157 201 169 Q215 189 201 227 Q177 229 157 232 Q104 250 54 236 Q40 227 38 184Z'],
 [156,55,291,81,'M0 0H123V31 C128 60 190 62 191 31V0H310V150 L290 159 L233 176 L230 192 Q247 239 229 266 Q159 297 66 289 L80 171 L18 157 H0Z'],
 [141,94,320,73,'M0 0H110V71 Q117 100 143 94 Q170 95 172 72V0H286V181 L257 184 L206 196 Q219 260 218 310 Q144 331 62 308 L78 194 L21 183H0Z'],
 [159,78,308,80,'M0 0H126V43 L159 80 L186 41V0H322V181 L288 189 L246 199 L241 302 L119 309 L119 273 L74 272 L72 200 L26 184 H0Z']
]
function teeFit(body,i,top){
 const map=pattern.get(top.n),hi=prints.get(map),panel=panels[top.key]
 const {s,base}=fabric(top)
 const [center,neck,end,radius,path]=silhouettes[i]
 const W=body.width,H=405,g=body.getContext('2d'),img=g.getImageData(0,0,W,H),d=img.data
 const tmp=document.createElement('canvas');tmp.width=W;tmp.height=H
 const ctx=tmp.getContext('2d',{willReadFrequently:true})
 ctx.drawImage(frames[0],W/2-cx[0][i],0)
 const src=ctx.getImageData(0,0,W,H).data
 ctx.clearRect(0,0,W,H);ctx.translate(0,71);ctx.fill(new Path2D(path),'evenodd')
 const mask=ctx.getImageData(0,0,W,H).data
 const dx=top.key==='sku:DX413',lime=top.key==='shop:original-sport-tee'
 const dark=panel&&!dx&&!lime
 const neutral=dark?[27,27,29]:lime?[224,240,20]:dx?[236,239,47]:base
 for(let y=0;y<H-71;y++)for(let x=0;x<W;x++){
  const p=((y+71)*W+x)*4,alpha=src[p+3]
  if(!alpha)continue
  const z=x-center,a=Math.abs(z),r=src[p],v=src[p+1],b=src[p+2]
  const f=(y-neck)/(end-neck)
  const colour=i===2?r>137&&r>v*1.29&&v>b*1.28&&b<102:v>100&&v>b*1.32&&v>r*.925
  const safety=i===0||i===2||i===3
  const edge=y>neck-24&&y<end+5&&safety&&colour&&(a<radius+5||f<.41)&&!(a<35&&y<neck-7)
  if(y<neck-26&&a>34&&!edge&&i!==4)continue
  if(y<neck-40&&!edge)continue
  let amount=mask[p+3]/255
  if(edge&&y<end+4)amount=1
  if(a<36&&y<neck-25&&!edge)continue
  if(i===1&&x<70&&y>181&&y<218&&r>65)continue
  if(i===1&&y>=167&&y<245&&r<75&&v<65&&b<63)amount=1
  if(safety&&a<radius+5&&y>neck+15&&y<end+2&&r>105&&v>107&&b<.72*v&&v>.87*r)amount=1
  // Clean spill from the neon base at the sleeve seam and trouser line.
  if(safety&&dark&&y>neck-20&&y<end+9&&!edge){
   const close=a<radius+10||f<.54
   if(close&&v>87&&v>1.23*b&&v>.9*r&&a>34)amount=1
   if(i===0&&a>75&&a<88&&y>186&&y<292&&r>85&&v>.9*r)amount=1
   if(i===0&&y>294&&a<87&&v>b*1.18&&v>r*.88)amount=1
  }
  if(!amount){
   if(safety&&y>neck&&y<end+8&&a>radius-8&&v>b*1.34&&r>v&&r<227){d[p+1]=Math.min(v,r*.80);d[p+2]=Math.max(b,r*.56)}
   continue
  }
  // Exclude exposed skin even where a sleeve and its shadow touch the arm.
  if(a<34&&y<neck-4-13*(a/34)**2&&i!==4)continue
  if(i===1&&y>160&&y<246&&r>b*1.14&&r>v*1.07)continue
  if(!edge&&y>neck+15&&!(i===2&&y<169)&&!(i===0&&a<88&&v>.90*r)&&a>radius-6&&r>v*1.14&&v>b*1.08&&i!==4&&!(i===2&&colour))continue
  const arm=a>radius&&f<.49
  const u=z/(radius*(1+.035*Math.cos(f*6)))
  const t=clamp(f+.010*u*u,.002,.996)
  let light
  if(safety){
   const band=Math.max(r,v,b)-Math.min(r,v,b)<52
   light=band?clamp((v+20)/183,.79,1.11):clamp((i===2?(v+85)/207:(v+18)/248)**1.8,.49,1.14)
  }else light=clamp(.47+.53*v/(i===1?30:41),.45,1.54)
  // Suppress reflective strips / zipper shadows from the original uniform.
  if(i===0&&f<.85||i===2&&f<.75)light=.77+.23*light
  if(i===4&&a<64||i===1&&a<23&&f<.38)light=.93+.07*light
  light*=1-.13*Math.min(1,Math.abs(u))**4+.023*Math.sin(y*.121+x*.028)
  let q=-1,tex=map,mix=0,fx=0,fy=0
  if(panel&&hi&&!arm){
   const [cx,hw,sy,ey,skew,bx,bw]=panel
   const l=clamp((t-.25)*2.5,0,1)
   const sx=cx+(bx-cx)*l+clamp(u,-1,1)*(hw+(bw-hw)*l)
   const yy=sy+t*(ey-sy)+skew*u*(1-l)
   const X=sx*3,Y=yy*3
   fx=X%1;fy=Y%1
   q=4*(Math.floor(Y)*576+Math.floor(X))
   tex=hi;mix=clamp((1.04-Math.abs(u))*9,0,1)*clamp((1-t)*23,0,1)
   if(dx)mix=1
   if(dark&&top.key!==carbonKey&&a>radius*.84)mix*=clamp((.98-Math.abs(u))*8,0,1)
   if(tex[q+3]<145||dark&&tex[q]>68&&tex[q]>tex[q+2]*1.3||lime&&tex[q+2]>145)mix=0
  }else if(!panel&&s){
   const sy=Math.round(s.t+(.065+.9*t)*(s.hem-s.t))
   let sx=Math.round(s.m+clamp(u,-.92,.92)*s.torso)
   if(arm)sx=Math.round(s.m+Math.sign(z)*s.w*.77)
   if(s.rows[sy].some(([l,h])=>sx>l+1&&sx<h-1)){q=4*(sy*192+sx);mix=1}
  }
  const seam=y-neck+14*(a/35)**2
  const rib=a<39&&seam<7&&top.cat!=='Polo shirts'
  if(y>neck+5&&arm&&Math.abs(y-([190,185,175,195,199][i]-.35*(a-radius)))<4)light*=.78
  if(rib)light*=seam<5?.61:.94
  if(y>end-6&&i!==2)light*=.78
  for(let k=0;k<3;k++){
   const n=q+k
   let sample=tex[n]
   if(mix&&hi)sample=(1-fy)*((1-fx)*sample+fx*tex[n+4])+fy*((1-fx)*tex[n+2304]+fx*tex[n+2308])
   let col=mix?neutral[k]+(sample-neutral[k])*mix:neutral[k]
   if(dx&&rib)col=22
   if(dark&&a>radius*.94&&y>neck+106&&v>.89*r)col=Math.min(col,28)
   const val=Math.max(11,col)*light+Math.max(0,light-.88)*(dark?20:4)
   d[p+k]=d[p+k]*(1-amount)+val*amount
  }
  d[p+3]=alpha
 }
 g.putImageData(img,0,0)
}

// The near arm crosses the left part of the shirt in the three-quarter plate.
// Project chest graphics in product coordinates before the final reflection.
function quarter(body,i,top,mirror){
 if(!top||knit(top))return
 const W=body.width,g=body.getContext('2d'),img=g.getImageData(0,0,W,410),d=img.data
 const c=document.createElement('canvas');c.width=W;c.height=410
 const ctx=c.getContext('2d');ctx.drawImage(frames[1],W/2-cx[1][i],0)
 const raw=ctx.getImageData(0,0,W,410).data
 const mask=i===0?installerPanel(ctx,W,1):null
 const {base,s}=fabric(top),panel=panels[top.key],tex=prints.get(pattern.get(top.n))
 const [neck,end,offset,radius]=[[143,379,20,56],[185,345,23,45],[131,367,27,56],[158,390,19,52],[145,371,22,55]][i]
 const dx=top.key==='sku:DX413',sport=top.key==='shop:original-sport-tee'
 const dark=panel&&!dx&&!sport
 const tone=dark?[27,27,30]:sport?[225,240,31]:dx?[236,239,47]:base
 for(let y=neck-34;y<end+7;y++)for(let x=0;x<W;x++){
  const p=(y*W+x)*4,r=raw[p],v=raw[p+1],b=raw[p+2],z=x-W/2
  if(!raw[p+3])continue
  if(y<end||r>b*1.18){d[p]=r;d[p+1]=v;d[p+2]=b}
  const f=(y-neck)/(end-neck),u=(z-offset-7*(1-f))/radius*(mirror?-1:1)
  const orange=i===2,bright=i!==1&&i!==4
  const band=bright&&Math.min(r,v,b)>97&&Math.max(r,v,b)-Math.min(r,v,b)<45
  const cloth=bright?(orange?r>130&&v<r*.88&&v>b*1.43&&b<116:v>90&&v>r*.89&&v>b*1.23):(v<112&&r<b*1.25+8)
  if(mask?(!mask[p+3]&&!(v>85&&v>r*.92&&v>b*1.28)):!(cloth||band)||bright&&y<neck&&r>v*1.12&&b>v*.52||!bright&&(f<-.02&&Math.abs(z)<32||f>1))continue
  if(!mask&&bright&&f>.35&&r>v*1.09&&b>v*.5)continue
  const light=bright?clamp(.52+.48*(band?v/165:orange?r/248:v/222),.7,1.13):clamp(.57+v/82,.56,1.32)
  let src=null,q=0
  if(Math.abs(u)<.99&&f>.01&&f<.98&&!(i===1&&y>236&&y<320)){
   if(panel&&tex){
    const [cx,w,sy,ey,skew,ex,ew]=panel,l=clamp((f-.25)*2.5,0,1)
    const X=cx+(ex-cx)*l+u*(w+(ew-w)*l)
    const Y=sy+f*(ey-sy)+skew*u*(1-l)+.045*(ey-sy)*z/70
    q=4*(576*Math.round(3*Y)+Math.round(3*X))
    if(tex[q+3]>150&&!(dark&&tex[q]>65&&tex[q]>tex[q+2]*1.3))src=tex
   }else if(s){
    const row=Math.round(s.t+(.09+f*.87)*(s.hem-s.t)),col=Math.round(s.m+u*s.torso)
    if(s.rows[row]?.some(([l,h])=>col>l+1&&col<h-1)){q=4*(row*192+col);src=s.d}
   }
  }
  for(let k=0;k<3;k++)d[p+k]=Math.max(12,src?src[q+k]:tone[k])*light
 }
 g.putImageData(img,0,0)
}

// Trace the collar and arm opening where skin and hi-vis fabric share yellow light.
function installerPanel(ctx,w,j){
 const paths=[
  'M0 36 H99 Q138 62 156 54 L157 46 H288 V153 L225 158 L217 170 L211 173 L215 287 Q159 291 92 286 Q77 250 74 194 L84 171 Q47 152 38 153 L27 161 H0Z',
  'M0 34 H68 Q95 42 119 58 H204 V291 L140 293 Q121 240 111 191 L111 173 Q91 153 59 174 Q73 240 103 292 L0 296 Z'
 ]
 ctx.clearRect(0,0,w,410);ctx.save();ctx.translate(0,90)
 ctx.fill(new Path2D(paths[j-1]));ctx.restore()
 return ctx.getImageData(0,0,w,410).data
}
window.nosmoFitting = { outfit, render, stepPose };
})();
