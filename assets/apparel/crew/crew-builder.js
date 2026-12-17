import { outfit, render as renderPortrait, slot, stepPose } from './crew-fit.js?v=1'
import { bindPortrait, mountWardrobe, portraitFor, starterCrew } from './crew-wardrobe.js?v=4'

// NOSMO Crew. Money is always stored as integer pence. All totals are planning estimates.
const presets={"knee-fade8-0.3":{"name":"Knees / Hex Fade / 0.3 mm","part":"knee","mg":2690,"zones":2},"knee-fade8-0.45":{"name":"Knees / Hex Fade / 0.45 mm","part":"knee","mg":4036,"zones":2},"knee-leaf8-0.3":{"name":"Knees / Ripple / 0.3 mm","part":"knee","mg":1219,"zones":2},"knee-leaf8-0.45":{"name":"Knees / Ripple / 0.45 mm","part":"knee","mg":1828,"zones":2},"elbow-fade8-0.3":{"name":"Elbows / Hex Fade / 0.3 mm","part":"elbow","mg":809,"zones":2},"elbow-fade8-0.45":{"name":"Elbows / Hex Fade / 0.45 mm","part":"elbow","mg":1213,"zones":2},"elbow-leaf8-0.3":{"name":"Elbows / Ripple / 0.3 mm","part":"elbow","mg":345,"zones":2},"elbow-leaf8-0.45":{"name":"Elbows / Ripple / 0.45 mm","part":"elbow","mg":518,"zones":2},"chest-fade8-0.3":{"name":"Chest / Hex Fade / 0.3 mm","part":"chest","mg":271,"zones":1},"chest-fade8-0.45":{"name":"Chest / Hex Fade / 0.45 mm","part":"chest","mg":406,"zones":1},"chest-leaf8-0.3":{"name":"Chest / Ripple / 0.3 mm","part":"chest","mg":146,"zones":1},"chest-leaf8-0.45":{"name":"Chest / Ripple / 0.45 mm","part":"chest","mg":218,"zones":1}}
const $=id=>root.getElementById(id),gbp=n=>Number.isFinite(n)?'£'+(n/100).toFixed(2):'Quote',
 price=s=>{const m=String(s).match(/£([\d,]+)\.(\d\d)/);return m?Number(m[1].replaceAll(',',''))*100+Number(m[2]):null},
 positive=n=>Number.isSafeInteger(n)&&n>0&&n<=10000000?n:null
let host,root,db=new Map(),team=[],current=0,notice='',removed=null
async function catalogue(ctx){
 const result=new Map(),messages=[]
 function add(key,name,cat,p,img,note='',etc={}){
 if(!key||!name||result.has(key))return
 let src=''
 try{let u=new URL(img,location.href);if(img&&['https:','http:'].includes(u.protocol))src=u.href}catch{}
 result.set(key,{key,name,cat,price:positive(p),img:src,note,...etc})
 }
 const read=async url=>{const r=await fetch(url,{cache:'no-cache',signal:AbortSignal.timeout(11000)});if(!r.ok)throw Error(url);return r}
 const gallery=read('./multibrand.html').then(r=>r.text()).catch(()=>null)
 const state=read('https://nosmo-crew-quotes.mateusz-furmanski.chatgpt.site/api/catalogue?gallery=1').then(r=>r.json()).catch(()=>null)
 const packs=read('./crew-packs.html').then(r=>r.text()).catch(()=>null)
 const [text,override,packText]=await Promise.all([gallery,state,packs])
 if(!override?.changes)messages.push('Live listing changes unavailable. Check stock before ordering.')
 const changes=override?.changes||{}
 const source=document.createElement('template')
 if(text)source.innerHTML=text
 if(!source.content.querySelector('#products article'))messages.push('Gallery unavailable. The catalogue is incomplete.')
 for(let card of source.content.querySelectorAll('#products article[data-key]')){
  const d=card.dataset,key=d.key,change=changes[key]||{}
  if(change.hidden)continue
  const label=card.querySelector('.price')?.textContent||'',notes=Array.from(card.querySelectorAll('.small'),e=>e.textContent.trim().replace(/(\d)(Guide|Colours:)/g,'$1 $2')).join(' ')
  const tiers=Array.from(notes.matchAll(/(\d+)\+\s*(£[\d,.]+)\/item/g),m=>[Number(m[1]),price(m[2])]).sort((a,b)=>b[0]-a[0])
  const pack=/5 pairs/i.test(label)?[price(label),price(notes.match(/10 pairs\s*(£[\d,.]+)/)?.[1])]:null
  add(key,card.querySelector('.meta').textContent+' · '+card.querySelector('h2').textContent,change.category||d.category,pack?pack[0]:Number(d.price),card.querySelector('img')?.getAttribute('src'),notes,{pack,tiers,hi:change.hi??(d.hivis==='1'),sizes:change.sizes||d.sizes||'',search:d.search,brand:d.brand})
 }
 function manual(x){
 const key='item:'+x.id,p=changes[key]||{}
 if(!x.id||p.hidden||!ctx.isPublicReference(x))return
 add(key,[x.brand,x.sku,x.name].filter(Boolean).join(' · '),p.category||x.category||'Other',x.route==='quote'?null:x.pricePence,x.photos?.[0],'Current listing',{hi:p.hi??(x.category==='Hi-vis'),sizes:p.sizes||x.sizes||''})
 }
 for(const x of override?.products||[])manual(x)
 if(await ctx.publicCatalogueReady){
 const ids=new Set(ctx.publishedCatalogue.searchItems().map(x=>new URL(x.href,location.href).searchParams.get('listing')))
 if(ids.size){
 const listings=await read('https://nosmo-crew-quotes.mateusz-furmanski.chatgpt.site/api/catalogue').then(r=>r.json()).catch(()=>null)
 if(!listings)messages.push('Some partner listings missing.')
 for(let x of listings?.products||[])if(ids.has(String(x.id)))manual(x)
 }
 }
 else messages.push('Partner feed unavailable.')
 for(const m of ctx.models)add('shop:'+m.id,m.name,m.group,Math.round(ctx.retailPence[m.id]*1.2),m.image,'From · UK VAT estimate, delivery extra',{sizes:m.sizes.join(', ')})
 for(const card of document.querySelectorAll('#hivis-grid article,#order-grid article')){
 const hv=card.hasAttribute('data-hivis'),key=hv?'sku:'+card.querySelector('.order-by-email').hash.slice(1):'shop:'+card.id
 if(!changes[key]?.hidden)add(key,card.querySelector('h3').textContent,hv?'Hi-vis':'T-shirts',price(card.querySelector('.tile-price').textContent),card.querySelector('img').getAttribute('src'),card.querySelector('.order-description p:last-of-type').textContent,{hi:hv})
 }
 for(const v of ctx.trouserVariants){
 let st=ctx.trouserStyles.find(t=>t.key===v.styleKey)
 if(st&&ctx.isPublicReference(st))add(v.id,st.brand+' '+st.key+' · '+st.name+' · '+v.detail,'Trousers',v.price,ctx.outfitTrouserPhoto(st,v).querySelector('img')?.getAttribute('src'),'Indicative unprinted price incl. VAT',{tone:v.tone,hi:/hi-vis/i.test(st.purpose)})
 }
 for(const f of ctx.footwearProducts.filter(ctx.isPublicReference))add('shoe:'+ctx.footwearSlug(f),f.name,'Footwear',Math.round(ctx.footwearGuidePrices[f.name]*100),ctx.supplierImages[f.name]?.[0],'UK retail guide per pair · confirm availability')
 const sheet=packText?.match(/const packPrices\s*=\s*\{([^;]+)\};/)?.[1]||''
 if(!sheet)messages.push('Printed packs require a quote.')
 for(const [key,a] of Object.entries(ctx.crewProducts)){
 const row=sheet.split(key+':')[1]?.split('}')[0]||''
 const pack=[price(row.match(/\b5:\s*'([^']+)'/)?.[1]),price(row.match(/\b10:\s*'([^']+)'/)?.[1])]
 add('printed:'+key,'Uneek '+a.code+' · '+a.title,'Printed packs',pack[0],ctx.crewProductImage(a),'Left chest print · back extra',{pack})
 }
 notice=messages.join(' ');return result
}
function cost(p,qty){
 if(!p?.price)return {total:null,note:'Quote required'}
 if(p.pack){
  const [five,ten]=p.pack
  if(!five)return {total:null,note:'Confirm pack price'}
  let packs=Math.ceil(qty/5),tens=ten&&ten<2*five?Math.floor(packs/2):0,fives=packs-2*tens
  if(ten&&ten<five&&fives){tens++;fives--}
  const extra=10*tens+5*fives-qty
  return {total:tens*(ten||0)+fives*five,note:[tens?tens+' × 10':'',fives?fives+' × 5':'',extra?extra+' spare':''].filter(Boolean).join(' · ')}
 }
 const unit=p.tiers?.find(([min])=>qty>=min)?.[1]||p.price
 return {total:unit*qty,note:gbp(unit)+' each'}
}
function bill(g){
 let total=0,missing=0,pieces=0
 const lines=g.items.map(i=>{
  const p=db.get(i.key),n=g.n*i.qty,c=cost(p,n)
  let pendingTPU=false
  if(i.tpu){
   const q=i.layers?quote23(p,i):tpuPrice(p,i.tpu,i.scale)
   pendingTPU=q?.unit==null
   if(pendingTPU)missing++
   else if(c.total!==null)c.total+=q.unit*n
   c.note+=' · '+(q?q.note+(i.layers?'':' · '+label19(i)):'TPU unavailable')+(pendingTPU?' · TPU quote required':' · +'+gbp(q.unit)+' each / +'+gbp(q.unit*n)+' total')
  }
  if(c.total===null)missing++
  else total+=c.total
  if(i.extra)missing++
  pieces+=n
  return {p,i,n,pendingTPU,...c}
 })
 return {total,missing,pieces,lines,avg:total/g.n}
}
const money=(n,m)=>m?(n?gbp(n)+' + quote':'Quote'):gbp(n)
const part=key=>({key,qty:1,variant:'',extra:false})
function example(){
 const samples=[['Installation',15,'sku:DX413','tr-t803-black'],['Service',3,'shop:nosmo-core-tee-black','tr-6251-black-black'],['Transport',3,'sku:ES478','tr-t803-black'],['Warehouse',4,'shop:original-sport-tee','tr-6251-black-black'],['Supervisors',5,'shop:nosmo-long-sleeve-black','tr-t803-black']]
 return samples.map(([name,n,...keys],id)=>({name,n,angle:[.2,-.14,0,.15,-.2][id],items:keys.map(part)}))
}
// A fitting-room preview belongs to one group and is independent of its estimate.
const previews = new WeakMap()
function lookFor(group) {
 const draft = previews.get(group) || {}
 const look = outfit([...group.items.map(item => db.get(item.key)), ...Object.values(draft)])
 if (draft.vest === null) delete look.vest
 return look
}
function tryProduct(group, product) {
 const draft = previews.get(group) || {}
 const category = slot(product)
 if (category === 'helmet') delete draft.cap
 if (category === 'cap') delete draft.helmet
 if (category === 'top' && lookFor(group).vest) draft.vest = null
 draft[category] = product
 previews.set(group, draft)
}
function renderCrewPortrait(index) {
 const group = team[index]
 const control = $('crew-lineup').children[index]
 if (!group || !control) return
 const canvas = control.querySelector('canvas')
 renderPortrait(canvas, lookFor(group), portraitFor(group, index), group.angle).then(() => {
  control.classList.toggle('unavailable', canvas.dataset.view === 'Image unavailable')
 })
}
let fittingView
function markPortraits() {
 for (const [index, person] of Array.from($('crew-lineup').children).entries()) {
  person.setAttribute('aria-expanded', String(!$('crew-workspace').hidden && index === current))
 }
}
function closeFitting() {
 $('crew-workspace').hidden = true
 fittingView?.dispose()
 fittingView = undefined
 $('fitting-view').replaceChildren()
 $('wardrobe-host').replaceChildren()
 markPortraits()
}
function showFittingTab(tab) {
 for (const control of $('person-tabs').querySelectorAll('button[data-panel]')) {
  const selected = control.dataset.panel === tab
  control.setAttribute('aria-pressed', String(selected))
  $(control.dataset.panel).hidden = !selected
 }
}
function openFitting(index, tab = 'wardrobe-host') {
 const group = team[index]
 const sameGroup = current === index && !$('crew-workspace').hidden
 current = index
 $('crew-workspace').hidden = false
 markPortraits()
 $('crew-workspace').setAttribute('aria-label', 'Fitting room for ' + group.name)
 $('group-name').value = group.name
 $('group-people').replaceChildren(quantity(group, 'n', 'People in group', totals))
 $('move-left').disabled = index === 0
 $('move-right').disabled = index === team.length - 1
 $('copy').disabled = team.length >= 9
 $('previous-person').disabled = $('next-person').disabled = team.length < 2
 renderKit()
 totals()
 if (!sameGroup || !fittingView) {
  fittingView?.dispose()
  fittingView = mountWardrobe({
   viewHost: $('fitting-view'), catalogueHost: $('wardrobe-host'), group,
   portrait: portraitFor(group, index), catalogue: db.values(),
   estimate: product => product.price ? gbp(product.price) + ' guide' : 'Price on quote',
   look: () => lookFor(group),
   preview: product => tryProduct(group, product),
   clearPreview: () => previews.delete(group),
   updatePortrait: () => renderCrewPortrait(current),
   addToKit(product) {
    const existing = group.items.find(item => item.key === product.key)
    if (existing) existing.qty = Math.min(999, existing.qty + 1)
    else {
     if (group.items.length >= 1500) return false
     group.items.push(part(product.key))
    }
    renderKit()
    totals()
    remember20()
    return true
   },
   supportsPrint: product => optionsFor(product).length > 0,
   editPrint: itemIndex => $('kit').children[itemIndex]?.querySelector('.design20')?.click(),
  })
 }
 showFittingTab(tab)
 $('crew-workspace').scrollIntoView({ block: 'start' })
}
const rings=[["body", "head", "555962", [[1510, 0, 59, 63, 0], [1570, 0, 63, 65, 0], [1582, 0, 51, 68, -28], [1620, 0, 74, 97, -11], [1670, 0, 83, 101, -7], [1727, 0, 81, 95, 0], [1760, 0, 67, 78, 0], [1782, 0, 38, 51, 0], [1789, 0, 6, 10, 0]], 1, 0], ["pants", "waist", "24262b", [[800, 0, 148, 97, 0], [868, 0, 170, 115, 1], [980, 0, 168, 111, 0], [1040, 0, 156, 109, 0]], 1, 0], ["tee", "jersey", "e8fc28", [[862, 0, 191, 140, 0], [875, 0, 190, 138, 0], [906, 0, 186, 136, 0], [946, 0, 193, 138, 0], [970, 0, 188, 136, 0], [983, 0, 180, 129, 0], [1009, 0, 185, 130, 0], [1050, 0, 176, 121, 0], [1140, 0, 169, 118, 0], [1240, 0, 183, 129, 0], [1330, 0, 205, 141, -4], [1390, 0, 213, 146, -5], [1445, 0, 208, 129, -3], [1490, 0, 186, 105, 0], [1533, 0, 93, 86, 0]], 1, 0.023], ["tee", "neck", "3c4045", [[1519, 0, 100, 91, 0], [1536, 0, 89, 83, 0], [1547, 0, 82, 78, 0]], 1, 0], ["tee", "sleeve", "e8fc28", [[1240, 265, 75, 82, 0], [1300, 253, 77, 89, 0], [1400, 220, 83, 103, 0], [1453, 202, 69, 86, 0], [1490, 177, 42, 54, 0], [1506, 148, 12, 22, 0]], -1, 0.029], ["tee", "sleeve", "e8fc28", [[1240, 265, 75, 82, 0], [1300, 253, 77, 89, 0], [1400, 220, 83, 103, 0], [1453, 202, 69, 86, 0], [1490, 177, 42, 54, 0], [1506, 148, 12, 22, 0]], 1, 0.029], ["long", "jersey", "e8fc28", [[862, 0, 191, 140, 0], [875, 0, 190, 138, 0], [906, 0, 186, 136, 0], [946, 0, 193, 138, 0], [970, 0, 188, 136, 0], [983, 0, 180, 129, 0], [1009, 0, 185, 130, 0], [1050, 0, 176, 121, 0], [1140, 0, 169, 118, 0], [1240, 0, 183, 129, 0], [1330, 0, 205, 141, -4], [1390, 0, 213, 146, -5], [1445, 0, 208, 129, -3], [1490, 0, 186, 105, 0], [1533, 0, 93, 86, 0]], 1, 0.023], ["long", "neck", "3c4045", [[1519, 0, 100, 91, 0], [1536, 0, 89, 83, 0], [1547, 0, 82, 78, 0]], 1, 0], ["long", "sleeve", "e8fc28", [[932, 330, 49, 52, 0], [1040, 313, 58, 61, 0], [1140, 290, 64, 65, 0], [1190, 276, 69, 71, 0], [1240, 265, 75, 82, 0], [1300, 253, 77, 89, 0], [1400, 220, 83, 103, 0], [1453, 202, 69, 86, 0], [1490, 177, 42, 54, 0], [1506, 148, 12, 22, 0]], -1, 0.029], ["long", "sleeve", "e8fc28", [[932, 330, 49, 52, 0], [1040, 313, 58, 61, 0], [1140, 290, 64, 65, 0], [1190, 276, 69, 71, 0], [1240, 265, 75, 82, 0], [1300, 253, 77, 89, 0], [1400, 220, 83, 103, 0], [1453, 202, 69, 86, 0], [1490, 177, 42, 54, 0], [1506, 148, 12, 22, 0]], 1, 0.029], ["body", "arm", "555962", [[722, 341, 22, 29, -26], [755, 340, 40, 48, -24], [827, 339, 45, 54, -17], [910, 333, 36, 37, -10], [965, 326, 40, 42, -5], [1100, 298, 54, 58, 0], [1150, 286, 55, 58, 0], [1220, 267, 56, 61, 0], [1320, 238, 61, 70, 0]], -1, 0], ["pants", "leg", "24262b", [[108, 139, 64, 76, 0], [138, 140, 70, 82, 0], [187, 138, 64, 78, 0], [220, 132, 67, 83, 0], [373, 120, 71, 86, 0], [427, 119, 75, 89, -5], [448, 118, 70, 86, -7], [483, 114, 77, 90, -9], [561, 111, 78, 92, -8], [702, 105, 88, 104, 0], [828, 92, 93, 117, 0], [858, 91, 92, 106, 0]], -1, 0.043], ["body", "boot", "16171b", [[9, 142, 77, 149, -61], [31, 142, 79, 152, -61], [67, 141, 77, 145, -58], [89, 140, 73, 118, -33], [112, 140, 66, 90, -9], [175, 140, 60, 71, 0]], -1, 0], ["body", "arm", "555962", [[722, 341, 22, 29, -26], [755, 340, 40, 48, -24], [827, 339, 45, 54, -17], [910, 333, 36, 37, -10], [965, 326, 40, 42, -5], [1100, 298, 54, 58, 0], [1150, 286, 55, 58, 0], [1220, 267, 56, 61, 0], [1320, 238, 61, 70, 0]], 1, 0], ["pants", "leg", "24262b", [[108, 139, 64, 76, 0], [138, 140, 70, 82, 0], [187, 138, 64, 78, 0], [220, 132, 67, 83, 0], [373, 120, 71, 86, 0], [427, 119, 75, 89, -5], [448, 118, 70, 86, -7], [483, 114, 77, 90, -9], [561, 111, 78, 92, -8], [702, 105, 88, 104, 0], [828, 92, 93, 117, 0], [858, 91, 92, 106, 0]], 1, 0.043], ["body", "boot", "16171b", [[9, 142, 77, 149, -61], [31, 142, 79, 152, -61], [67, 141, 77, 145, -58], [89, 140, 73, 118, -33], [112, 140, 66, 90, -9], [175, 140, 60, 71, 0]], 1, 0]]
// Weight in mg from TPU Lab 15. Recompute guide prices from trusted presets on every load.
const rates={small:300,large:500,gram:20}
const fits=new Map([
 ['tr-t803-black',['T803','knee']],['tr-t803-metal-grey',['T803','knee']],
 ...['black-black','grey-black','navy-black'].map(c=>['tr-6251-'+c,['6251','knee']]),
 ['sku:JC001',['awdis-jc001-black','chest']],
 ['shop:nosmo-long-sleeve-black',['nosmo-long-sleeve-black','elbow','chest']]
])
function optionsFor(p){
 const fit=p&&!p.hi&&fits.get(p.key)
 return fit?Object.keys(presets).filter(k=>fit.includes(presets[k].part)):[]
}
function tpuPrice(p,key,scale=100){
 if(!optionsFor(p).includes(key))return null
 const d=presets[key],n=d.zones
 const zones=rates[d.part==="knee"?"large":"small"]*n
 const a=region22(key,scale),mg=Math.round(d.mg*(scale/100)**2),material=Math.round(mg*rates.gram/1000)
 return {unit:zones+material,zones,material,mg,
 note:'TPU '+d.name.replace('Chest','Torso')+' · '+a.w+' × '+a.h+' mm · '+n+(d.part==='knee'?' large':' small')+' zone'+(n>1?'s':'')+' · '+(mg/1000).toFixed(3)+' g × '+gbp(rates.gram)+'/g'}
}
const thumbs19={"knee-fade8": "data:image/png;base64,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", "knee-leaf8": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAKUAAAEICAYAAAA+3jReAAAQAElEQVR4AeydC3LiPNO2JTPfCt6qZJiaGa+KLBJWRZIKk6l6VvBPrP++ZExs44N8CNhgCmHr1Gp132oJ1DKRWV6LBCYmgQWUE1PIwo4xCygXFExOAgsoJ6eShaEFlAsGJieBBZSTU8nC0PVBuehgkUBJAgsoSwJZoteXwALK6+tg4aAkgQWUJYEs0etLYAHl9XWwcFCSwALKkkCW6PUlsIDSmOtrYeGgIIEFlAVxLJEpSGAB5RS0sPBQkMACyoI4lsgUJLCAcgpaWHgoSGABZUEcS2QKElhAOQUttPCwPxw2+8P7dn/4u2kpehPZCygnrsaXt/etNZGC2UTOLaA0y6uTBF5lybBmqVU7DAbQ8+HdOWtOdKy1u04MzbTwzVtKQIJy80GgcS+aDgmvmhqH6k70NLW+u8Q4WTSC2VhZN9o2PV/Pb++uWNWZn+uHBZRFocwzVjXlWXVFGt8QEg+e962SOr9fBGzALnoCYbG60nZxTxDt3/44IwJ5is64p3z8lu9v3lL++vH4FBn75Bq0KP1v9lq7NRQ5ywKMonmaWrMCorVzJnn6tX7sBSKArmk6I+evakcAX9+FlaTDER+3Hpj24vWjdQInoCE4Y3anqzM7Y5NdqByqpmUnGk70AWO87geg/eE/b73zfDjxKd57ATxPp+V+Utl3AcpM4rGmU0BDiGXJTldZ0y5AikUnWtmjBf729FuAjz2NYWu+yPzbZLxyvUdA0u+7AiUdHiv8fHjYpRb4f8EWtkvbTlY31sDpUudWyi6gnJAmE5PsIoHRW15Z4wmxdlFWoou2tjTWKAGWEFjfxkJ3kLmA8g6UPLcuLqCcm8Zuld9cvxZQ5oSx3E5DAgsop6GHhYucBBZQ5oSx3E5DAgsop6GHhYucBBZQ5oSx3E5DAgsop6GH0bh4PaRe6jgHvxzm6a1+JVCOowMEX+UcMQ71+VB5BYhv71s8lxKTeqnjHOwMfp1u+yJwzqc3Zt7PPE+M21jjts9vfxxe30MFj1KzkDrujncmhsGTBqzX+xZ+iXPty3fKI87FAmLOQ70vvanUm7WljLLjAdYaAXSwRXBGtuWoGXu0MlK84+DWMbnT5fXv3w1WCqBbDZ40YL3MBn6JcyWfcnuVD2ng9fDfhjopj+01EjOvYxSzBiWuZ1LMyUtHkNoIRNt2NdWUWEVnfouib6ymREBjOrywgsmH28JTSDXKWZVvK+vpmn/BfRT/u3hmzh2zBiUKLANTSvDWibyuIX542Dljn4xzZ1WV4q3TWUZNgnVJMHAyEhFtZ5GKK4DEulZkVSZJFjvkU5k54cRowrwFs4bgUUBWAQDttfjP4l2uWJXfP75b0ThZ4Hz9UEsc2egpz1Oexvk9C4fkqclDiLVnOCCdvizY3kcyzvm7bMpNgBKRAUyXszTWRY2WijpNIV4/eo9ygOVyBRUveIfnsgq3AAye8I104stGZiekyxLrqntnzC4yyRMe7L/X3y1uawUCpYgLPPMt/nbQo/0SidlEbwaUSDzW2ikFgdnpJ5FKS0e5LgFgxetHYYrDZ+kRiC71KRuLr1+Pj08cYosFdu65/lyvd3iwU6YtJEJbUxllC4yPFn6bys0h76ZAmQkchROy+BhXLE8scHEdg15XGrHADPDywWFpFRiItwDGTCY3Ccqsc7d2BXj5wJSPtb21fi6gvDWN3kB/FlDegBJvrQsLKK+m0aXhOgksoKyTzJJ+NQksoLya6JeG6yRwN6DEkyh1dftvUyeMLuk4W3Qpv5QNl8BdgNI7U1ht0uHe5f7flj3kcBEVS7Ldh4cOzhbacvTPuSyWWGJDJXAXoExyUrLWGsGz9xZkfrvPiq62C/FMcq+HcSywSN79e5KgzCzQWFNkVSe99RxJ/YAzMf+2rz2dQPaqx9KCoL6Lzl8BfTwH47puTjW9Sl+T4BULxBTJdDmYIREr01DSpg9tmzkWlwkqnpio89JAINQ2fbTVx4YggJ8cgFkm7N/enYKAOvwZ6mJxFu9JglJMnZwp8MzGkgyRZh2QPozrPI2z9+2Mq2WHpUHomlWA3AqEtbTIsCqgIKAC+D+uryyoxyCkzfQqaxzo6Q4flwzS/yWbC2uL/d18SetsZwuUrw+Q8vHsXvo2KCuLh15XJjrzUM/XDQXmyoQ/PRj6VqthizV+C39GO0sCLC71GODWfB7FwNOdvD4yMF/4ir6Q9iDSEt7JWhqZCtPDkzvPgGzbJ718hpRciAZEAHk9vZRAiOc5zhTO2EaAp9SKnxKH1px/XDH1PMa0z5LgPKecsionXDU+WVBiLa0zJyBZa2XVhiz+7YlWXuICv+h2X6/hStY0jTOQXgKOtsbr7AhGnqv2e2useXn/u20qySOvbWR3Qi+hUNQ5s7POeh9MeChkXjkyWVAiF5xiER73hMi43j98I3iUA53z0M9SxOvv9pzWZ4raC+IX3n7/SP8o4LN2+12SmF1bqV+PD0/x+pFg8bvMAoD99eOhs5Vua69bfnXpSYMSlhGeNO+FH6pk6lUFlFOVPgTsKFm/XVaR9WmhX3ooHMtqQo/gNK07Y7Bwu/L3KgaqM4mANuzB/7Q5xTB5UCI0pvJISiIQHxKc6AypX1U3bjho1hfwADROLdwTVhSgpud5Hi0DNV73+1uUKv6nlhZNjaE6fvhyQajLD02PZY0yyxtaJ6RcLABVAT5xIbXDyoSe5wmjNt1SswHlmCLE8jIFZjRtx59msnrlayzAY9GcrLHli4Sm35X95pce5bJLvF4CdwlKxMEUGGldFglA/DRD2lgBcP768ejPXf9cf83/7IzF6xTpRFNk6lI8AcYxlgSX4vde2rkkKO9Fpks/B0pg9qBkL5cfqdnPHSiLQvVnHCEO79prHvKDfYHkEgmUwKxByZ6tvklv3HE/l3hgvxuLsV+sDRPeZuj2Jg2NPWCgecth1qCMTLTJK8dqH3sMAOT3i63V9mYHBwhTemHFcYTA8eHlrXlbsFT1bqOzBiUWsqy5j8AHQZXrZfGqHRjhcvN66L4/Dk399HQaOM66DU4SpC+hXgIXAyVKrVJ4PWv9cgDQWNN4ngNXssr5vKZ78VP4nVLxjV8eNFW6YB4zC/ywNicQx+OfcEE2Ck1dDJQo1Rq3ZRqj4wUuekZkKStrRq44rZ8KBd1UO31oZ+Zk8YLINBRieTDUYiLDocB5ObxvWVrAD2tzAnE8/gnPhz8uBexlv+xdDJRJTkl0fAyrGWnXJEf2dIuQT5GON3UCkYUzfXi2Nc8bF71N6DPOy10A0MjQA+ctBU65TEhcg7ploMmMWJ7R7rZ7AfQrZqAqPut0UFV2UFqsveE8AXV3y2jPp415/9pzDZgfPOf8fJwntaQ0/jj/0f0R1DS3+uZ9JLk1RuhmED77n6/CPdKNXmyF6hL01uAyVl8kGRDmi18XAyX9cKuilzWjvS94oJc0HOIyZkWRzmFVY9lSQqv00vHTaSuzqoqVmvtYXxwzNMhtmaYSNs+ynKGDna1QV/aLKxMtxTUGNgyAUvKo0YuC8vSg+1wXEme3uWin21UD8FzPb+Efpt4aRj1pxuuHnfip7Jt13Q+vZYR+rx+FkZKjr1IY7KFgj9f1z3fP2qm6Mp1XpY+RFo1BpAsNryCTfHo8S4ihAiy389M7O7hyso8n+vnF33T8WK3qrWEiU9SR3Kn4ytYcNhPNvmtLiOPx9FvglBR2IpX7pl/9hY065RBraeVkzYv1y6WKcSsrX0wZL3ZxUMJ6vF77syH6DS8VYk8LBC0JM6VBZITA1Fg3o+mLVe8WWFtaZ6p5/RcOoDoGAFYG0EjLJOJ1ZavSY1nzrL6T0bCmZIFLlVxLfql4p+hVQJlxmLqP2aeV7XbUNKvPdbWqOxAmsVKgR5DxrgRPMoBP2GANV/nloj+rkD0LfmCdpYYnYDTyAHWyomlInjJ3v1jWNZxit5JXBSWsYkFwIeO+T0ABrmLUygr3IefrWPN1jrkAU7wVQC+gbnzDE/wAoLGsaBrWO3SFzr6S1auDcozOrSq+MUe2efppaven1qpVQEdBTfVC85ghZBxPwKxqK5TWLZa7CVAycp2mmLyCkgqg5vPb7mNNT/lvzLJmJxC11Q3Jz6bHSHwD0pA691ImupWOxppi/ALdGf8tlPjgvukbMxaNwLQ7mF4FAQZURfJdJ90MKNEi0yvgwQoRHxoANrQIQ2lNpv4MGLkpUM5A3guLARKYHChfDu/ekyjdLuvnw9jU74w+16ZyXfP6bgB0beceyk8KlLhiOWPSn0f0Y2GCA8BhPLcpgOOO9LmO5fWCkwIOJmMD/R4AWNXHSYHyo2LbGWW/jvQ8cWjlhTDM7zKl9Ho4bDR+/EAC6Gnq9T/3mnHwhXx5f/9Sb6yv6OmkQFnXwcT929blDUnH5WtIfeo6U3Qo3gukpPcNePjghYNV70vjRYDULwYb+ueS9CGp0CQd+n3pwpMHuuhzJd6XVlO9QaBkuoUxrk2NhOdVmEoqS8KMfG77hjplvA4EUSLzmOcpKoE0nxdyn3kpYdXreG6lU+IpK6/kjfcg6nkQzppk64GuJRBXa9yWtX/HgZixU3sdBEr34TYwhge0HzkDn6HNTzoSXCWzwqWfIiszAxJr4N7gqBZAVEXU/wJfboBzicgV3gDotcfSxTb6mRpjrdnsD39c1wFpXYWfgYhZrf3HBOcgUOZ/v/Mj58NtWcOYAS8xVLtz8qJpoz9pVwDPJ53i9PuZHngnpRRKluOFzPZIeWA686+G73pa/CCvQVwrR2paY00iMDHTEQ8J/AZcW079tqKHcTIDX8LAMAp4jbgcCdYwQ8CTmIrReKSvdnqfazmSmMfFmROg6HOfaRyDobonOnUdt5qC9x2WMJG2RetokY5xwmpy3zdEfStm9fAaiddFD2gJw08PWZku19hvF4pCTaVIS4aarJtJZi88L4HE9TvLE2v/3ppPgNcJyMrChVpMrHDUAkwjqzkEmJEZ6ZWOzOQpE6Y11nQZgXk2Vg1/CZL0fu55nc9mvWXO83T5+9x5Jik5FDRlPtFL1AYiKnUAPsD8XTJEkCgEeO75hSoqEBoYYT2k0WmdhOD8CF31okin0/rn1QH7eeqAlH4snhos8+nq3NZPNcJuYs0YEmTr9BtCLZVnDuQVlay1puuyC8C7k66riB43QiqympJGBWXWEAKNNXXE64ddltb1Gqt+XZ0+aywGTBU9DrNVpYemRWcSHM/y8sXC+cEdyk19uVggz6ybaFYXrM2oLk4qdGPpiiMYtsSrRNNrUKkepKcZnEZhFWd1P+9Ulc2nuXyEe3eWQmqnYM9+fhkPlDDiFS45xAIV8aEB6xZr6vUg0hcqRIAUABSDoC99TgBAG+BngXgfepMGZSxFIKw+HauuU5zCIltzwrC6cmUqysh4RLnwXFlwQCLT74DqlVXhGxDqS5WNBdK+AKokPjBx0qCkbwjLyVJwTwAAscDKfdfg67ljLZmIsZQNj/BlZdoWQwAAEABJREFUzLfPo8PHZpZLdwlE3atcvgZgYkqIBE4AMIQD/pMGOr9/fBeOhlAq1oWveL08dL8olX6xqF+169Qay7KNRec6Urj9VmcFyn7qWGrNTQKzB+Wrtsj6/EQ0N0XdE7+zBiW7HIm2yLTLs90Pcta4J5VPv6+zBmX+KWj61jKpxzbXqb7v1muZ3ng+rGXK149fBJQvsmKcY8GyjdnlxBS3sfBQmfJUDm9Wlh15mIGvj3/JNvMmH0IKcDPLwFMWSBtCc2jdLwcllsEJPNaaTeom9T7aHyZVPZpFe8+boUL5qvrZP1cgj6FtWKu5QUSgpQGviyI93sk/txWljQicAk7bAqpjEPUgWaiCISIUElsilaBkpIipLdeW+q3Z5T1nCcAAzmf/j17jnVTMGEG4YwgzozfG9UQj98zMroo60Tje6Lf/074y+OwLTMnrROdI2l/QE2t19DREnuia0MWqV4IyPeZgNowYmMLaeU57fuQFeCKhXsPsIOVIoid6uZuP3u5tOSJfcGtz/EYDeSw/PjEF5p9cC4Ed+NayVy89AU6BfhtIsVBMM9cpLuY2z4c/mikPjbNZJSh/rR+fxEs6gnRjtQ6S5ZQ5byZmal7aX/2kVyozBJjJmTNESlwsN3Y6LXWFT5CTNSsNZbd9rjhXl0lY2939DC8pZ3JPVq5hRqQ3rDlrshuS/+/JyCp9FrCaKSP9WlKPpUpQQgBgRtrW455g9ZF4cPabcqFX4E30src1fT2rH3bFDmcUjRlkgT/JjHrnzKcXuBtoKVPGzsGkNjZpXvgnSyyX03VdTafvBsycdflV6bG2XtnSFX5SI3csZIWlumVBZBpebMex5yww5ZRfdwCrgdAxSxZTA+5TMcdkXazpe+DI1ljLodOjmBr9nX88tbNS08AWAFNUAaY+Fg3/AmgJeM1cie0+9H9p9hXtAjBZFlQ1FlUlltMEpifQDkBjES/nd4lXMUd9p2/nfR5ILytb6Ci0COXz2KRdOyS59ZsEX8l3Vx4xHBXK7mwtaRda0q+1UfM6U0aqF33R9o+nhl/NFKZulpNsYOeyIWXOnq8ze3jvHtdWZwrWgO4luK+URLp+G78F5CmgnGRgjS010i366/HhCQPkZIX15exEN6Mi6mdpWV7bFX3Bb7z+bjF0VeWvAkoYYVRiNbPORxJA3NtP8vHMj9GZqmUCLV87WM9rYpqtUVcumc2cZOhUUaE3aFT99EYfOAKjI/QT6QuRUxuknQp9wU30BTQ7k6TzgLRzxVyFSMLKRU2Uj0zonr6iZK5jswXNeP2IJ7kH/pj00U9q5fTlckzCFbSmqrsKVpuTEBqj2JfSXFb3c5HPXz4mLYGbASVSjjX9Y4VYq3BP2hLmJ4GbAuX8xL9wXCWBBZRVUlnSRpdAF4ILKLtIayl7EQksoLyImJdGukjgbkDJ1tjz4d319XZpEuoeJ2aFpjJLXrgE7gaU+pVog1i05bx5fuvh4kXlioBTgXY4NgTAWVHkKkn7w3/eqwefAviCz6sw0qPRuwGlNlo/xSNkvoxk2TJvcojbkR4tfQSS6+MLAB9p+Jd6kls8/s0G5wc/U4z4FzBpO+N/3g0obcmbyBmzGcV6yESe1GKtGYumJ/vRz6UPflamehvTGrcF9JSZahgESjzSmQqf8SZ+e9++vP9NvZOn2tsSX24En8a8Oxrks2UC931Dti9uDQ+e7ee/6ne4NPKqePAeWVpfjzKAqhoYmDYIlMasjJF10AeXjUvc5lmdZWp8PdR7FpsrvGyF5ZDO/DpzEDu2XFtUy0kd44XdqCFLAps6f1Q1D9tM6RiWqvxrpg0CJcLjOYdSQ8ErRXGtYaJJ/dMVlqNK0GNbiwRtVzXUMU0W18tUY773wEE/blUPTFiyDR7g5kqvQaCE558PD7t4/ej973AOTYWpidG4wf9RA/0xgwaLV3Se5tD/vUnyxHQ/WKCi4d+5NfCQWQcfzsjY07PoPe3SR98H/ZfIjBaNRqMkQjiH4tf3e/3d4sQZr7/ezUnNBr9Xpu5h/MEkzgquyssCIf+sUI8EZMfQpqozw/7rh1kiXj/qx4EaH1OZ4ymdaRoVlAhwygF/QM2uBWvpcmex+/COwgv1VoXYwEiUWrixgP7jUfSwmucE84/AGcj04Oq3CspaweDtnj8b4vRVtLZwYEYe6ElS/VNMIKlCsVgzTSwLN6and+xpfrdROqXvOO4A/4n9VhisBUYuHIku3N4kmsPf0rl0Kqt69EtXJgG6bM8O5aL0rvWvUR4LH+u7AICH/3g9nacQ3yUoAUG69n20v6QY4kODV/BItIbyMvf6dwvKuSvulvlfQHnL2p1p3xZQzlRxt8z2Asqv0u5Ct7cEFlDmRIer2Ff5Ho69nZlj++ZuF1DmVfqRPtU2MW67P/xxYwFpf3jfpjTf3RgPos2zfIv3swQlYEnDeJ5IgEW/M550bI01AIn0U2LPG2uMd6rQ1ST/EgG+nztaz+ZnV21WoMQxQVbHAZY0RP5h9EqTot+3Q6SPY0lVfUBUld47TfvMRpa4d/1jxVQW4w1Kli7pQP87jvPzkc8+l1mBkoeyYW3KHVXahpD5cvZ1LtCuTJm0MQLRfuCZHvFW2MJT3Ozfhg0i5yL1Odq+aGkwxJrjhY6jttXSJR3ozi81kCVhr2WMb+OCxyjOQIlCYXQvRTyLoefDu3t+e3djMIZDKfT3EmQa/m5IM4GvEF8HAUvKclv6EEj2VGyl/eBTJHdjrR0EosSc74eLpJ/Sc810urU29XiivzybHv2UCLRG99Kvtv43DLy6wtZY49uQdd8LC+ivruxY6QVQ0qBY2MKotVZtENJLxhgg7SoAylPPmmgLfVHdpIEvFpGfgkNAhJdPtmdtWl704VkDiz61FD1lsx98ipRuJI7e01q8rnbhk5J7LzmQhWR4ssDoZ9/V+rrzwVLqdiGq9oDoFn0WMkaOFECJ8NS51iZURhYufLGeuHSh30TYmbDHVrNnrfZPymiiaYQkBkEXYOI1U0fzQ9aiLq8tXQo95zlALk102beX3E5F1F3pJXxZsOLJwhrlJwKBN5K/P74bWLxzsQIoqR2vH6WX5Ekf50KkgAICjmtGv7LP3gKSyNkn9d970lA/C6Q5TZt47pxVrEmI16lfYE32ebJzwRYJr5lzAmmKeDZdAJ7WSj8Tc+4aJhANPv2IM7X4OulK98EWnS93yB0dpFyGfw712G9q6QyUFI7X6x3K4bF6ACZ7gqu/X9knRijluoRYIBY4fV3qZ4E08rrQoix14EtoPymE9KqA8ruAKTLfah862tcZNl7/zw9IU3rlz42XsoKjvzRIBcaTHGTRN8GVVRAdpLo2O6d461sojmxUK6PW+i0FKkGZr4PyWb9wJTC68vnXvIcvBo8/vOZS/8g6flZ1GRXpPwUgJ+tdkWVYq1alh6QBnryDMXW0vOgEIOpUBWhHGkwpOLutFc3xFQvcCtbLU/1nwPtgjB9QkdI4iIZ1bVp/H8n1vkS9a06oIgPlc7RrmXAUojtd7VNXIcay7Chk7G66soXBjI/UCIMJcML7EJJenuo/A94HgRW6yJCDaMG0exa8CVDm+45C4qMQP6/V337z9aruUQjArsrrmxZL2U4WJ6ufWrYstlyRwM2Bkk6NGWIB/Le+/HmrqbWU7fgzShUvsYAZCZhOlhwLVFXmntOie+58l75jNVlL/frxMMoC30+FAnwXHu6l7ALKe9H0jPq5gHJGyroXVhdQ3oumZ9TPEUE5o14vrE5aAgsoO6oHrybC68QeddixG5MuvoCyg3peDu9b6z2dom2iK55PId5NpuWFc+3+8Me7B9IG8ZYqN539ZaBkrxnhEqYiwVdZtyEOscad94RtRw9OAfY8NyyF/W9rtOFozEZNbHC2BeyDeA1rerRSmec6swgBvXPt08CooHx5f98+v707lCQRy5qkXsz7AQrLOkUH046Gu8yhWLXt+YGnRNYNh1ju9+JTYTTfQCdAPcvaAfyM5yFXwA6vLyPIbggfTXXRCTJ+Pry7zHPdSsYEBhZX8k3H1yiglOK3MOYSs9GAP2PBSmFniQEJWFuAA22rzqYddVvSTMML8FIHxartypJsOSt4y0RZhEd7lYWPib9+PLb8cG5NIj6Rx7FK0GWVe0BquYKT7OCtnB4aRxbwA7j9VYajrZ9ttF/5O5S3dCmDjJvKJz0etTgIlHRu//ZHfAmMDZw5k7Qos1j5KEjRdVuAU8xV7HgUQHeFdxbp4+unxjbWtB+jEMhPLmJZe+WrynRygmV3R3Vq6cLbXpa93E5bnMGWDuR0WaA2NhgO+kkeIEXWbXTy+YA7Mf+28JRPr7/v7uLWG5R0iM5Zq67Wc6RlmH3CP7OhSCELukdBFtJ9RHvPTnvGbfRsg+XxdBo+EDaDra4Ie9XqcS2AsnpOFk5A2mbxtmsbXatGn2UA2ujk8yPJSnzkkwr3IunXr6HAxGKL3qZApCEi+jv2+RuKVGZFlaktiYwWNdjInPCzc+abABnuoQMg6+gqfcfec0gnsTyRFNLSjfrsln9kAED0r55AmiMgbVBkGmv/bKUrgsi+nVJaAjnEOJMYs9PskSZWfDrTfhSFAcaArah+liTgemNEf84yAxKigDJnRdTo5iwxlxAJEPg3xuv/tVqUXDVz9p80dM2YHV46vzo6L6AQ6jnx4vKNtNxLQQbeW4r5Mi5gWYIiu3yLpu0mwKsvmyZLXsU3sot/fLepPJLjI6YFVPHvJB/yq+oV0mzzEo2yAN86I+v4aON1uDGibj5E+UjovRNQ8mURog/qJB0HEPn80Hu+SFA/koXlGq+/D36oKcKJZS0AENYWoaW8GoMQjV6k0ye8qmlTSUHveL3ecSQjo1NXyX20W6J8XQ9MgUUM5pNP99a57SnS8QaeYwEm1iDP7sNI1P/1CfKMxC/AR4dh9OpLRfVZ9Tl0CNBkASH6ICXV1wrP+dnRwoZQRgFYBISW8qrRfLQepNOnPl7VHMlAGU5KcSGMBJaJBRyWKwyiMjhlfTvNQIFNNhbz/Ghw/1Zg8HJkgnsC8uxriKoa7QXKKkL3nobS4jUnQa0/CZq3ntb0OzODTBlEgNMJ9FYzFCCNZeXIu1Zg8P586D89t/G9gLJNQh3zY1k4gIT1xIoQxrAinq7ACO2OLM2u+ALK2ans9hleQHn7Op5dDxdQzk5lt8/wAsrb1/HseriAcnYqa2b4FnIXUN6CFm+sD1cHJfvdCm5/GO9RyTemo7vrztVAyf4t7lP6QXijYKyJem+dmdIL2lMB+asGW5e971JX7jJ6FVC+HHAQLe7fOu1WDNUAQNwf8O90WyuQA04z8AWNvfjNQoibFyCkjwy6RHzgQc49YS/+8NAPoVPH+uvhP/8Myr0AT3j113CP/Dq6denIAH5pq67MmOkXB+VeCnamwuNk1X8rDoHgImYFACuba44vdkGOt8EXFAwt8emPUXifUfFrjwFfz0e0j4cAAAs/SURBVBRc9csN/lGiso/iwoo/HG2hs39LD4sBYmW1vl/e/m6pk5h//qiJ9f1ND7HBJ3wRXiRjM/AFT5KBP1EAbfi1au8SwLwoKBlxVso1pRdeJuynlpKDoyjBlVyrbGQ6OS3Am5QgvERbaInPxvatFGRqXk7Aq8kqJFsrdUseWNL923vj8mUv6+is21jbxpkxTjT7ghPQPcuaw5Na2uQZFl2DY0s+7fx+eMpFQSkVVAq+6YxKWxcFpK2EVRCehLn79fgYfAQDQMCb6rU1d8pXm/Wgt/Yp75BxqtRwI6xt1Bf3qqm4qliM55RGb1VeXZp47ORk/CILa/1gO5eEUryfpLnA62KgpMNV/aGzfR0WXt7/au1YXApIb7tf63BAwhOA4Boa2jx1/LLBuieHzQolqnKShWpEhQGm5NMbbyGVqR8Mp5KfN1h9ZoHPlOo7BiYgLufSB3xGu8q0TKdL/CKgZEqo6jDKHdJZl7iCAlEYvn1dBEDZyNggqwp9vH5CPHWY5uL1d3URqxm+lEg09cJTXUBe8GCjsDU4PPtBUkdQ6XstDcoDU/ra4TNJH/AZVbGLvaNLtBSZ89GPsEKUW8cf3wazPKbKIaMZS42iI4ETZWQBmk5p5BEARNZm6BVAMFAy2vS7qe5K7TXlZ3m/Hh+e4IkAj85wzIEjDlmwPj+E51hLA+qnPKb1Ys02P7/QZzLrR9U1qkocO03f3IoWzZnOU2yZpw8j9RkUYJ/wXRxjNANOlJEFaMbrcZxZM9q/pGyAFAl8WQBUpBEoV+5rWxwe4/WaNd9TLPppeOg0zVOftuOR+tvGc1N+1JQ5Vl5kPqcarM8QC5nxFGt0//IK6Cb8rP61rwAgC1MAwrXlkW8/ykd63AdVATysT1JLsO40goMaWArdlAQuAkokdq31CW0vYV4SuBgo5yWWhdtrSmAB5TWlv7RdKYEFlJViWRKvKYEFlNeU/tJ2pQTmD8rKbi2Jc5bALED5cngf7Ym7c1bWvfA+eVDuBUin/WDCmEphP35/SP0Zx6S70BougUmDEu8W7RVvhnezSCGlG22tsSYR2ou5w2LsyRP2Gky005UaD7TPZgZ/fUtniaPj8RaaOOB2pVtVfn/4bzTZwhM8VrXTNW3SoDQtDy/t2lnKIzxr3JZ7whgCACjPb+kfEGif/+gVbja0A0Bppy28eBCnD7TXONmcgk0fDY0LmtWMAU0ccGmPvrTRLecDHNp65uH55p/3LO9LK6NN/+EJHhlUWXrf6xg66dt2Yz2m17w7lZTUWD408+MjOQGSOsmAR1EDChQKUGR0IVcIzjjD/nYhsRQBtHsBWv0TiEuZTVEhtNyXuuK+DYEeIAIc2iqU9bQKKcERAOn7f6wx5ATBkYSZLCjNubvb4D1zLITNoQfQ9HWGYHrGOhhrMlkWrlK8idffbSGxFHk9HPwzxzX4Sjmh0U9Hl7oaWEastxipnaojY5/6yiEPSGe6/eFCHc9RXcb104sOvMa0K8C0vASUomJW3f+5gCZQdJOS1Q5uZCpC6fqQuKhgtetLnueIOG00Oifv9UUOy3heO02BBo4ybdY8LX3++SLrm6WmfR7H2WayoLQFi2ZkdYa5qDHNZALkaiOz6zPVQKdJ0ZG3Oo+NYKF9gjXhHumUJ+DQbF27Pyp82pwMqZsFq3Z5Gi/eWz8HOPIKiBtP0znp5zGoz758y0fUkj+J7EhKGM7Ip+WVDDsdLMu3vVopJm3o07+9gsWfExhT17zwwYNfKf6l0NCXOk+v7gMg0gYOzdSrK5elMx1Tnr46Y3bUj448AsY+AzKjzRXQc4U2Z4e4HytEYxH6MjqSaogS2tqXUjaUkRANxxO47xN+yrL8/vHo/2kBEHoF/3jsvSbDux0aKBZ6BIBK4D4LyACgdeGZ8vQ1Xj8+Ub/vNF3VZrx+8H9CEIt2Vf6QtOmCUmCkY872W/dRNx8cx15lKSREGaZ8zvTuASphepwVOfoqHicLSsAYeRCFT4dFkRVjsUY2oZh6I7Eb60Y01f4AoDGnm6n2c+HrXAKTBeU5q0vKvUhgAeW9aHpG/VxAOSNl3QurCyjvRdMz6ucCyhkpa8KsjsraAsoAcbJ78Xqof0hqAImlSAcJ3Awo92/vWxwQOvQ9qCiAxBPmwz+3MahKcCF8D6GPm15wpZaCqZvaX551KXkgk6977HQLK72zbwKUWDFrcaq1BiX3lkapIrQAZCl5cBTgvBzet/bDbaFvBXjipscLn04/IN/++Mdhp25q0EUeBCdw/mF3tQf161S5CVB+GLwkUgFG5tPxIk0Z8plzCHZmsD8nnAA+gCOU+L140ggJHx3Cq5YTgBGfTj8g9VFfffI7qwXWbwKUUTQmEFP5pFYyp8zcbVqi2yf0nmXNymCECu5ocQfHhhdZ2UTWVTgsABtaVUFKHmVAVdH+ijTx+xVkL0zzI9eey90PuLUuZyVFZ2W+9VYsa0amaSMUidTZe/Ut3OkEQKqLQWCkIZUd/CxQ6Fwy9ALlJRkMaSs/9eXvQ+pWlQFEeQCh2J/r//UCJbSsrJqpejlnImOfcIeryi6n8UVOvAQD0hrT6p1ebmMK8WgKTAzlIZL0Mxr5+yyt6zUy5cdhJ70AyZcQWwNIZwRIWchQpxMspDXWhL2gbp/w0wwrP61SNwFKmZuTVJMRzvKciOlGxkzWpt/ZE/dRvdYVtETzuw21kGLDJCHHjcWs1Rey3+vvNl6P4/JH25cONwFKm3xasjGUoS8em0wRQ/7jR8YwI+OvgDEySS8LFjUcBdaUvnNaBuC9joe5b2zGHzcBSu8BjZUw4/xsY47TJIoOnV5NxQuAQAMg/l4/WqZTz2tF2bYk6npaK/vkrwIhV+jG+uYez9gylvt+E6CkU95KSDncDw2cweHo6RiKhkZfIJb74Wk9PGjqf9gxWIiXy9xCfKag/HrRd1nvfT0399XCAsr70vcseruAchZqui8mF1Del75n0dsFlLNQ030xuYDyvvQ9i97eJSh5atpQ7VTV955Ah3fHlmBV/hhpryM+fXcMfr6Cxt2BEsA4azYAaEyBQs97AomoM2ajyyhv6MIzDzwlJObfdi/g47U+SgMTJHJ3oDwBxrntWPoAOBkgx6KJdzrgg+6J5yNxbVca85H31ztm3MjlrkCJojO94dqIF08WH3YtAlwgGkROYNzine7BV0tpVZsz94y7AmXZtoxhbPaHw6YMniHP0+SIg+g1Tv/a5vdbjXMHXx3/dwXKcyGUYXpeoj3l/BHRSYNHTxM91o6y4M2ANM7wzMkmOnPPu3NQDpsCWQ7IqhUxIDPWx1GCKVvTfiMgedrv58P9i83eUuyuQFmGYDneVbGu4uSk7WElAaTA3QhIAdZE9v9Ge654175esvxdgbIs2A8zbPpOKn76we+x3E5bPACQWkM+2p89zwm1tT+1/LsCJT6IeQXE63WvszcZDYEpu/VXZ2xnS4aV9JWrPrQUiEQzHslPtKqJKaZFU2TqK3kSkDwQpe9Rm3GGk4Pdz8WsTMX/A4k5763+47usY3eao3bsCsTuDpRMrwBzZYf/O5aA6FXGYa2+1gzr/Xv9KBLpMQf+3wYv+rG81T2DM/u4O1CiH4A5htIFRA8mzuJAd0iI1w9aNyo8zMcyDulvU927BGWTQLrmAaaudZbyzRJYQNksnyX3ChJYQHkFoS9NNktgAWWzfJbcK0hgAeUVhL402SyBBZTN8llyryCBcFBegbmlyfuUwALK+9T7pHu9gHLS6rlP5hZQ3qfeJ93rBZSTVs99MreA8j71PulezwmUkxbkwtx4ElhAOZ4sF0ojSWAB5UiCXMiMJ4EFlOPJcqE0kgT+PwAAAP//21zfJgAAAAZJREFUAwA7deUfbXO0KQAAAABJRU5ErkJggg==", "elbow-fade8": "data:image/png;base64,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", "elbow-leaf8": "data:image/png;base64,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", "chest-fade8": "data:image/png;base64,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", "chest-leaf8": "data:image/png;base64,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"}
// Coordinates in the garment map, X positive to the right in the selected view.
const regions19={
 chest:{x:78,y:440,face:0,w:96,h:64,low:398,high:825},
 knee:{x:115,y:1310,face:0,w:110,h:176,low:1210,high:1370},
 elbow:{x:295,y:654,face:1,w:66,h:104,low:604,high:694}
}
const designs22=[['kinetic','09 Kinetic'],['pixel','08 Pixel Field'],['lattice','10 Vector Lattice'],['signal','11 Signal Flow'],['wave','20 Contour Wave'],['cuts','18 Diagonal Cuts'],['fade8','Hex Fade'],['leaf8','Ripple']]
designs22.push(...['Bolt','Summit','Pulse','Vortex','Ripple Rings','Orbit','Iris','Check','Dots','Tread','Shards','Stream','Twist','Crest','Drift','Strata'].map(name=>[name.split(' ')[0].toLowerCase(),name]))
const paths22=new Map()
function make22(part,id,name){
 const {w,h}=regions19[part],tile=document.createElement('canvas')
 tile.width=w*4;tile.height=h*4
 const c=tile.getContext('2d'),paths=[]
 c.scale(4,4);c.fillStyle='#e6e9ed'
 // Paths are in physical panel coordinates, including the gaps between islands.
 const f=n=>+n.toFixed(2)
 function poly(pts){
  const d='M'+pts.map(([x,y])=>f(x)+' '+f(y)).join('L')+'Z'
  c.fill(new Path2D(d));paths.push(d)
 }
 function strip(points,width){
  const edge=s=>points.map(([x,y],i)=>{
   const [l,t]=points[Math.max(0,i-1)],[r,b]=points[Math.min(points.length-1,i+1)]
   let k=s*width*(.32+.68*Math.sin(Math.PI*i/(points.length-1)))/2/Math.hypot(r-l,b-t)
   return [x+(b-t)*k,y-(r-l)*k]
  })
  poly([...edge(1),...edge(-1).reverse()])
 }
 const seq=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n))
 const pitch=Math.min(w,h)/10
 if(id==='bolt'||id==='summit'||id==='pulse'){
  for(let j=0;j<7;j++){
   const y=.12+j*.108
   const pts=id==='bolt'?[[.015,y+.09],[.33,y-.054],[.29,y+.034],[.69,y-.09],[.64,y+.02],[.985,y-.055]]:
    id==='summit'?[[.025,y+.18],[.5,y-.095],[.975,y+.18]]:
    [[.015,y],[.22,y],[.32,y-.085],[.42,y+.15],[.55,y-.1],[.67,y],[.985,y]]
   strip(pts.map(([u,v])=>[u*w,v*h]),pitch*(.23+j*.045))
  }
 }else if(['vortex','ripple','orbit','iris'].includes(id)){
  for(let j=0;j<13;j++){
   const k=j/13
   strip(seq(64,t=>{
    const a=(id==='iris'?1.7:1.94)*Math.PI*t+(id==='vortex'?k*4.5:k*.45)
    const r=.07+k*.40
    return [w*(.5+r*Math.cos(a)*(id==='orbit'?.85:1)),h*(.5+r*Math.sin(a)*(id==='ripple'?Math.cos(a*2):id==='iris'?Math.sin(a*3):1))]
   }),pitch*(.12+.14*k))
  }
 }else if(['check','dots','tread','shards'].includes(id)){
  for(let j=0;j<10;j++)for(let i=0;i<14;i++){
   const x=(i+.5)*w/14,y=(j+.5)*h/10,rad=.15+.82*(.5+.5*Math.cos(.58*i+j*.64))
   const p=id==='dots'?seq(12,t=>[Math.cos(t*6.283)*rad,Math.sin(t*6.283)*rad]):
    id==='tread'?[[-1,.95],[.18,-1],[1,-1],[-.18,.95]]:
    id==='shards'?[[-1,1],[1,-1],[.8,rad]]:[[-rad,-rad],[rad,-rad],[rad,rad],[-rad,rad]]
   if(id!=='check'||(i+j)%2)poly(p.map(([a,b])=>[x+a*w/31,y+b*h/22]))
  }
 }else if(['stream','twist','crest','drift'].includes(id)){
  for(let j=0;j<17;j++)strip(seq(60,t=>{
   const k=j/16
   const v=id==='stream'? .48+.28*Math.cos(t*4+k*2)+.19*k :
    id==='twist'?.5+(.44-.88*k)*Math.cos(t*5.5):
    id==='crest'? .88-.78*Math.exp(-((t-.32-.38*k)**2)*14)+.09*k:
    .1+.54*k+.24*t+.09*Math.sin(t*9+k*3)
   return [w*(.02+.96*t),h*v]
  }),pitch*.19)
 }else if(id==='strata'){
  for(let j=0;j<11;j++)for(let i=0;i<4;i++){
   const x=(i*.23+.015)*w,y=(.06+j*.088)*h
   poly([[x,y],[x+.062*w,y-.049*h],[x+.208*w,y-.049*h],[x+.146*w,y]])
  }
 }else if(id==='pixel'||id==='lattice'){

  const r=Math.min(w,h)/(id==='pixel'?19:11)
  for(let i=0,x=r;x<=w-r;i++,x+=r*1.57){
   for(let y=r+(i%2)*r*.91;y<=h-r;y+=r*1.82){
    const fade=.5+.5*Math.cos(y/h*9+x/w*4+1.3*Math.sin(x/w*5))
    const radius=r*(id==='pixel'?.28+.67*fade:.94)
    const vertex=j=>[x+radius*Math.cos(j*Math.PI/3),y+radius*Math.sin(j*Math.PI/3)]
    if(id==='pixel'||fade>.94)poly(Array.from({length:6},(_,j)=>vertex(j)))
    else for(let j of [0,2,4]){
     const p=vertex(j),q=vertex(j+1),m=vertex(j+2)
     const shrink=([a,b])=>[x+.78*(a-x),y+.78*(b-y)]
     poly([p,q,m,shrink(m),shrink(q),shrink(p)])
     strip([[x,y],shrink(p),p],1.15)
    }
   }
  }
 }else if(id==='signal'){
  for(let side of [-1,1])for(let i=0;i<5;i++){
   const x=w/2+side*w*(.055+i*.081),step=side*w*.09
   const y=h*(.14+i*.064),end=h*(.63+i*.073)
   strip([[x,.02*h],[x,y],[x+step,y+.12*h],[x+step,end-.13*h],[x,end]],1.8)
   poly([[x-1.6,end-1.6],[x+1.6,end-1.6],[x+1.6,end+1.6],[x-1.6,end+1.6]])
  }
 }else if(id==='cuts'){
  for(let i=0;i<9;i++){
   const y=(.31+i*.081)*h,x=(.74+.23*Math.sin(i*.62))*w
   poly([[w*.02,y],[x,y-h*.29],[x-w*.11,y-h*.18],[w*.29,y-h*.014]])
  }
 }else if(id==='wave'){
  for(let i=0;i<12;i++)strip(seq(45,t=>[w*(.02+.96*t),h*(.24+.047*i+.17*Math.sin(5.6*t+i*.14)+.05*Math.sin(11*t))]),pitch*.25)
 }else{
  // A swept fan with both line families following the same curved surface.
  const mesh=(t,u)=>{
   const a=t*1.35+.14
   const r=.29+.68*u
   return [w*(.03+.94*((1-t)*(.07+.76*u)*Math.sin(a)+t*(.75+.23*u)+.09*Math.sin(3.14*t))),
     h*(.035+.91*((1-t)*(.30+.66*u)+t*(.33-.30*u)+r*.22*Math.sin(3.9*t)-.17*Math.sin(6.28*t)*(1-u)))]
  }
  for(let i=0;i<=13;i++)strip(seq(55,t=>mesh(t,i/13)),pitch*(.17+.14*i/13))
  for(let i=1;i<14;i++)strip(seq(36,u=>mesh(i/14,u)),pitch*.15)
 }
 const pixels=c.getImageData(0,0,tile.width,tile.height).data
 let sum=0
 for(let i=3;i<pixels.length;i+=4)sum+=pixels[i]
 const area=sum/(255*16),zones=part==='chest'?1:2
 const tag=part+'-'+id
 if(part!=='knee')addTile23(tag,tile)
 thumbs19[tag]=tile.toDataURL()
 paths22.set(tag,paths)
 for(const depth of [0.3,0.45]){
  const label={chest:'Torso',elbow:'Elbows',knee:'Knees'}[part]
  presets[tag+'-'+depth]={part,name:label+' / '+name+' / '+depth+' mm',zones,mg:Math.round(area*depth*1.2*zones)}
 }
}
function prepare22(){
 if(paths22.size)return
 for(const part of Object.keys(regions19))for(const [id,name] of designs22)if(!thumbs19[part+'-'+id])make22(part,id,name)
}
const shirtLimit24=1000
function region22(key,scale=100){
 const part=presets[key].part,b=regions19[part],limit={chest:shirtLimit24,knee:110,elbow:110}[part]
 if(!Number.isInteger(scale)||scale<50||scale>limit)throw Error('Invalid TPU scale')
 const w=+(b.w*scale/100).toFixed(2),h=+(b.h*scale/100).toFixed(2)
 const inset=Math.max(0,Math.ceil((h-b.h)/2))
 return {...b,limit,w,h,low:b.low+inset,high:b.high-inset,maxX:Math.floor(160-w/2)}
}
function fit22(key,scale,pos){
 const a=region22(key,scale)
 return {face:pos.face,x:presets[key].part==='chest'?Math.max(-a.maxX,Math.min(a.maxX,pos.x)):a.x,y:Math.max(a.low,Math.min(a.high,pos.y))}
}
function export22(i){
 const [part,id,depth]=i.tpu.split('-'),tag=part+'-'+id,a=region22(i.tpu,i.scale),b=regions19[part]
 const art=paths22.get(tag)?.map(d=>'<path d="'+d+'"/>').join('')||'<image width="'+b.w+'" height="'+b.h+'" href="'+thumbs19[tag]+'"/>'
 download('NOSMO-'+tag+'-'+a.w+'mm.svg','<svg xmlns="http://www.w3.org/2000/svg" width="'+a.w+'mm" height="'+a.h+'mm" viewBox="0 0 '+b.w+' '+b.h+'"><title>Single motif · '+depth+' mm TPU · design review only</title>'+art+'</svg>','image/svg+xml')
}

function pos19(key,raw,scale=100){
 if(!key)return null
 const a=region22(key,scale)
 const {x,y,face}=raw??fit22(key,scale,a)
 if(![x,y,face].every(Number.isInteger)||y<a.low||y>a.high||
 (presets[key].part==='chest'?Math.abs(x)>a.maxX||![0,1].includes(face):x!==a.x||face!==a.face))throw Error('Invalid print location')
 return {x,y,face}
}
function label19(i){
 const {face,x,y}=i.turn!==undefined?i.place:pos19(i.tpu,i.place,i.scale)
 return (face?'Back':'Front')+' · '+(presets[i.tpu].part==='chest'?'X '+x:'X ±'+x)+' / Y '+y+' mm'
}
let serial19=0
function garment19(part,long){
 const leg=part==='knee',id='cloth'+(++serial19)
 const outline=leg?'M-142 830 Q0 845 142 830 L169 994 180 1280 182 1420 158 1680 51 1680 28 1410 9 1090 0 1070 -9 1090 -28 1410 -51 1680 -158 1680 -182 1420 -180 1280 -169 994Z':
 'M-76 256 Q0 279 76 256 L192 294 Q222 305 239 337 '+(long?'Q350 492 367 706 L390 868 298 892 192 504':'L318 500 204 551 192 501')+' Q169 690 190 924 Q0 945 -190 924 Q-169 690 -192 501 '+(long?'L-298 892 -390 868 -367 706 Q-350 492 -239 337':'L-204 551 -318 500 -239 337')+' Q-222 305 -192 294Z'
 const seams=leg?'M-149 870 Q0 888 149 870 M-150 895 L-73 989 M150 895 L73 989 M0 874 V1024 L22 997 V875 M-145 1647 H-50 M145 1647 H50 M-160 1130 L-65 1145 M160 1130 L65 1145 M-160 1460 L-58 1485 M160 1460 L58 1485':
 'M-192 296 Q-147 366 -192 501 M192 296 Q147 366 192 501 M-188 902 Q0 923 188 902 '+(long?'M-380 835 L-289 859 M380 835 L289 859':'M-308 480 L-201 530 M308 480 L201 530')
 return '<svg class="dress19" role="img" aria-label="Print placement" viewBox="'+(leg?'-310 790 620 930':long?'-418 214 836 762':'-345 214 690 762')+'"><defs><linearGradient id="'+id+'"><stop stop-color="#16181a"/><stop offset=".19" stop-color="#454a51"/><stop offset=".28" stop-color="#22252a"/><stop offset=".52" stop-color="#363a40"/><stop offset=".73" stop-color="#212428"/><stop offset=".86" stop-color="#41464d"/><stop offset="1" stop-color="#131517"/></linearGradient></defs><path d="'+outline+'" fill="url(#'+id+')" stroke="#07090a" stroke-width="4"/><path d="'+seams+'" fill="none" stroke="#737981" stroke-width="2.8"/><path class="neck19" fill="#101114" stroke="#676b71" stroke-width="5"/><g class="ink19"></g></svg>'
}
 function sample23(rows,z){
 const {min,max}=Math
  let i=1
  while(i<rows.length-1&&rows[i][0]<z)i++
  const l=rows[i-1],r=rows[i],a=rows[max(0,i-2)],b=rows[min(i+1,rows.length-1)]
  const length=r[0]-l[0],t=(z-l[0])/length,u=1-t
  return l.map((v,k)=>v+(r[k]-v)*t*t*(1+2*u)+length*t*u*(u*(r[k]-a[k])/(r[0]-a[0])-t*(b[k]-v)/(b[0]-l[0])))
 }
const tiles23=new Map(),shapes23=new Map(),costs23=new WeakMap()
const kind23=p=>p.key==='shop:nosmo-long-sleeve-black'?'long':'tee'
const tag23=l=>l.tpu.slice(0,l.tpu.lastIndexOf('-'))
const angle23=l=>(l.turn||0)*Math.PI/180
function bounds23(l){
 const a=region22(l.tpu,l.scale)
 return l.turn%180?{...a,w:a.h,h:a.w}:a
}
function layers23(i){
 return i.layers??(i.tpu?[{tpu:i.tpu,place:i.place||{...regions19[presets[i.tpu].part]},scale:i.scale||100,turn:0,wrap:!!i.wrap}]:[])
}
function map23(p,face){
 const key=kind23(p)+face
 if(shapes23.has(key))return shapes23.get(key)
 const rows=[],paths=[],body=[],arm=[]
 for(const [kind,name,,r,sign] of rings){
  if(kind!==kind23(p)||name==='neck')continue
  const left=[],right=[]
  for(let y=1800-r.at(-1)[0];y<=1800-r[0][0];y++){
   const [,x,w]=sample23(r,1800-y),lo=sign*x-w,hi=sign*x+w
   if(name==='jersey')body[y]=w
   else if(sign>0)arm[y]=[lo,hi]
   left.push([+lo.toFixed(2),y]);right.unshift([+hi.toFixed(2),y])
   ;(rows[y]??=[]).push([lo,hi])
  }
  paths.push('M'+left.concat(right).join('L')+'Z')
 }
 const opening=face?10:64
 const neck='M-82 253 Q0 '+(253+2*opening)+' 82 253V200H-82Z'
 
 const path=paths.join(''), result={path,neck,body,arm,inside(x,y){
  return !(Math.abs(x)<82&&y<253+opening*(1-(x/82)**2))&&rows[Math.round(y)]?.some(([a,b])=>x>=a&&x<=b)
 }}
 shapes23.set(key,result);return result
}
function fractions23(p,l){
 const hash=JSON.stringify([p.key,l.tpu,l.place,l.scale,l.turn,l.wrap])
 const prev=costs23.get(l)
 if(prev?.hash===hash)return prev.f
 const {x,y,face}=l.place,a=region22(l.tpu,l.scale),map=map23(p,face)
 if(presets[l.tpu].part!=='chest')return 1
 const c=Math.round(Math.cos(angle23(l))),s=Math.round(Math.sin(angle23(l)))
 const tile=tiles23.get(tag23(l)),points=tile?.points
 if(!points)return 1
 const reverse=wraps25(l)?map23(p,1-face):null
 let covered=0,total=0,beyond=0
 for(let j=0;j<points.length;j+=3){
  const dx=points[j]*a.w,dy=points[j+1]*a.h,m=points[j+2]
  total+=m
  const u=x+dx*c-dy*s,v=y+dx*s+dy*c
  if(map.inside(u,v))covered+=m
  if(reverse){
   const row=Math.round(v),w=map.body[row],arm=map.arm[row],ax=Math.abs(u)
   if(w&&ax>w){
    const k=w/(420-w),dest=Math.sign(u)*(ax-420)*k
    if(Math.abs(dest)<=w&&reverse.inside(dest,v))beyond+=m*k
   }
   if(arm&&ax>arm[1]&&2*arm[1]-ax>=Math.max(arm[0],w||0))beyond+=m
  }
 }
 const f=total?(covered+beyond)/total:0
 costs23.set(l,{hash,f,other:total?beyond/total:0});return f
}
function quote23(p,i){
 let zones=0,mg=0,notes=[]
 for(const l of layers23(i)){
  const q=tpuPrice(p,l.tpu,l.scale)
  if(!q)return null
  const f=fractions23(p,l),b=bounds23(l)
  if(f)zones+=q.zones
  mg+=Math.round(f*q.mg)
  notes.push(presets[l.tpu].name+(wraps25(l)?' · Wrap':'')+' · '+b.w+' × '+b.h+' mm · '+l.scale+'% · '+l.turn+'° · '+label19(l)+' · '+Math.round(f*100)+'% nominal ink area')
 }
 return {zones,mg,unit:zones+Math.round(mg*rates.gram/1000),note:notes.join(' | ')+' · '+(mg/1000).toFixed(3)+' g'}
}
function addTile23(tag,tile){
 const ctx=tile.getContext('2d'),w=tile.width,h=tile.height
 const pixels=ctx.getImageData(0,0,w,h).data,pts=[]
 const step=Math.max(1,Math.floor(w/105))
 for(let j=0;j<h;j+=step)for(let i=0;i<w;i+=step){
  const m=pixels[(j*w+i)*4+3]
  if(m)pts.push((i+.5)/w-.5,(j+.5)/h-.5,m)
 }
 tiles23.set(tag,{tile,points:new Float32Array(pts)})
}
async function legacy23(){
 await Promise.all(['chest','elbow'].flatMap(part=>['leaf8','fade8'].map(async id=>{
  const tag=part+'-'+id,img=new Image();img.src=thumbs19[tag];await img.decode()
  const c=el('canvas');c.width=img.width;c.height=img.height;c.getContext('2d').drawImage(img,0,0);addTile23(tag,c)
 })))
}
// Unfold the two projected faces at their outer contour. Source +edge
// continues at destination -edge, with unchanged reading direction.
function wraps25(l){return l.wrap===true&&presets[l.tpu].part==='chest'}
let scratch25
function continuation25(p,l,ctx){
 const tile=tiles23.get(tag23(l))?.tile
 if(!tile)return
 const a=region22(l.tpu,l.scale),b=bounds23(l),{x,y,face}=l.place
 const shape=map23(p,face)
 if(!scratch25){
  const c=el('canvas');c.width=1920;c.height=1920
  scratch25=c.getContext('2d')
 }
 const src=scratch25
 src.clearRect(0,0,1920,1920)
 src.save();src.translate(960,960);src.rotate(angle23(l))
 src.drawImage(tile,-a.w,-a.h,2*a.w,2*a.h);src.restore()
 const start=Math.max(0,Math.floor(2*(y-b.h/2-240)))
 const end=Math.min(1440,Math.ceil(2*(y+b.h/2-240)))
 for(let j=start;j<end;j++){
  const row=Math.round(240+(j+.5)/2),w=shape.body[row],arm=shape.arm[row]
  const v=960+j+480-y*2
  // Each torso side reaches the back centre at the same unfolded distance.
  // The sleeve has its own return, so its cuff cannot split the torso image.
  for(const sign of [-1,1]){
   if(w&&sign*x+b.w/2>w){
    const srcX=960+2*(sign*420-x),span=2*(420-w)
    const pad=3*span/(2*w)
    ctx.drawImage(src.canvas,srcX-span-pad,v,2*(span+pad),1,800-2*w-3,j,4*w+6,1)
   }
   if(arm&&sign*x+b.w/2>arm[1]){
    const width=2*(arm[1]-Math.max(w||0,arm[0]))
    if(width<=0)continue
    const dst=sign>0?800-2*arm[1]:800+2*arm[1]-width
    const pad=sign>0?4:0
    ctx.drawImage(src.canvas,dst+160-2*x+sign*4*arm[1]-pad,v,width+4,1,dst-pad,j,width+4,1)
   }
  }
 }
}
function opposite25(p,l,face){
 const c=el('canvas');c.width=1600;c.height=1440
 const ctx=c.getContext('2d')
 continuation25(p,l,ctx)
 ctx.globalCompositeOperation='source-in';ctx.fillStyle='black';ctx.fillRect(0,0,c.width,c.height)
 return '<image x="-400" y="240" width="800" height="720" href="'+c.toDataURL()+'"/>'
}

function draw23(p,layers,face,ctx){
 ctx.clearRect(0,0,ctx.canvas.width,ctx.canvas.height)
 for(const l of layers){
  const a=region22(l.tpu,l.scale),pos=l.place
  if(pos.face!==face){if(wraps25(l))continuation25(p,l,ctx);continue}
  for(const sign of presets[l.tpu].part==='elbow'?[1,-1]:[1]){
   ctx.save();ctx.scale(2,2);ctx.translate(400, -240);ctx.scale(sign,1)
   ctx.translate(pos.x,pos.y);ctx.rotate(angle23(l))
   const t=tiles23.get(tag23(l))
   if(t)ctx.drawImage(t.tile,-a.w/2,-a.h/2,a.w,a.h)
   ctx.restore()
  }
 }
 return ctx.getImageData(0,0,1600,1440).data
}
function svg23(p,layers,face){
 const {path,neck}=map23(p,face)
 let art=''
 for(const l of layers){
  if(l.place.face!==face){if(wraps25(l))art+=opposite25(p,l,face);continue}
  const tag=tag23(l),b=regions19[presets[l.tpu].part]
  const motif=paths22.get(tag)?.map(d=>'<path d="'+d+'"/>').join('')||'<image width="'+b.w+'" height="'+b.h+'" href="'+thumbs19[tag]+'"/>'
  for(const sign of presets[l.tpu].part==='elbow'?[1,-1]:[1]){
   art+='<g transform="scale('+sign+' 1) translate('+l.place.x+' '+l.place.y+') rotate('+l.turn+') scale('+l.scale/100+') translate('+(-b.w/2)+' '+(-b.h/2)+')">'+motif+'</g>'
  }
 }
 download('NOSMO-'+(face?'back':'front')+'.svg','<svg xmlns="http://www.w3.org/2000/svg" width="800mm" height="720mm" viewBox="-400 240 800 720"><title>Layout for review · illustrative silhouette</title><defs><clipPath id="shirt"><path d="'+path+'"/></clipPath><clipPath id="neck"><path clip-rule="evenodd" d="M-400 200H400V960H-400Z '+neck+'"/></clipPath></defs><g clip-path="url(#shirt)"><g clip-path="url(#neck)">'+art+'</g></g></svg>','image/svg+xml')
}
function studio23(container,p,i){
 const edit=button('',open,'design20 primary')
 const title=()=>{edit.textContent=i.tpu?'Edit TPU · '+layers23(i).length+' × print':'Design TPU print ↗'}
 title();container.append(edit)
 function open(){
  const list=layers23(i).map(l=>({...l,place:{...l.place}}))
  let at=0,face=list[0]?.place.face||0,detail=false,moveMode=false
  const dialog=el('dialog',null,'designer20 studio23'),top=el('div',null,'bar20'),sum=el('strong',null,'lime')
  const viewer=el('div',null,'view20'),canvas=el('canvas'),hint=el('small'),tools=el('div',null,'bar20')
  const panel=el('div',null,'tpu visual19'),toolbar=el('div',null,'layers23')
  const active=()=>list[at]
  const model={get tpu(){return active()?.tpu},get scale(){return active()?.scale},get place(){return active()?.place},get turn(){return active()?.turn},layers:list}
  const orbit=orbit20(canvas,p,model)
  canvas.tabIndex=0;canvas.setAttribute('aria-label','Drag print, pinch to resize or swipe fabric to rotate')
  const done=button('Done ✓',()=>dialog.close(),'primary')
  top.append(el('strong',p.name),sum,done)
  const front=button('Front',()=>view(0)),back=button('Back',()=>view(1))
  const zoom=button('Detail',()=>{detail=!detail;moveMode=false;face=active().place.face;update()})
  const move=button('Move print',()=>{moveMode=!moveMode;face=active().place.face;detail=false;update()})
  tools.append(front,back,zoom,move);viewer.append(canvas,hint,tools)
  dialog.append(top,viewer,panel);root.append(dialog)
  dialog.onclose=()=>{orbit.stop();dialog.remove();title();totals();remember20()}
  const range=el('input'),value=el('strong'),size=el('div',null,'size22'),price=el('small'),notice=el('small')
  range.type='range';range.setAttribute('aria-label','Print scale in percent');range.oninput=()=>resize(+range.value)
  size.append(value,button('Reset',()=>resize(100)),button('−',()=>resize(+range.value-5)),range,button('+',()=>resize(+range.value+5)))
  const row=()=>el('div',null,'pick19')
  const presets24=row()
  for(const n of [100,300,600,900,shirtLimit24]){
   const b=button(n+'%',()=>resize(n))
   b.dataset.scale=n;presets24.append(b)
  }
  function options(label,...nodes){
   const d=el('details');d.open=label===expanded;d.append(el('summary',label),...nodes)
   d.ontoggle=()=>{if(d.open&&d.isConnected){expanded=label;for(const other of panel.querySelectorAll('details'))if(other!==d)other.open=false}}
   return d
  }
  let expanded='Pattern'
  function change(n){
   at=Math.max(0,n);face=active()?.place.face??face;detail=moveMode=false;render()
  }
  function view(n){
   detail=moveMode=false;face=n
   const index=list.findIndex(l=>l.place.face===n)
   if(index>=0&&active()?.place.face!==n&&!active()?.wrap)at=index
   render()
  }
  function add(copy=false,id='kinetic'){
   if(list.length>=12)return
   const l=active()
   list.push(copy?{...l,place:{...l.place,y:presets[l.tpu].part==='elbow'?Math.min(region22(l.tpu,l.scale).high,l.place.y+32):Math.min(915,l.place.y+32)}}:
    {tpu:'chest-'+id+'-0.3',wrap:true,scale:140,turn:0,place:{x:0,y:440+list.filter(t=>t.place.face===face).length%4*115,face}})
   expanded='Pattern';change(list.length-1)
  }
  function resize(n){
   const l=active();if(!l)return
   l.scale=Math.min(+range.max,Math.max(+range.min,n))
   if(presets[l.tpu].part==='elbow')l.place=fit22(l.tpu,l.scale,l.place)
   face=l.place.face;update()
  }
  function place(x,y){
   const l=active();if(!l)return
   if(presets[l.tpu].part==='elbow')l.place=fit22(l.tpu,l.scale,{...l.place,y:Math.round(y)})
   else Object.assign(l.place,{x:Math.max(-390,Math.min(390,Math.round(x))),y:Math.max(245,Math.min(945,Math.round(y)))})
   face=l.place.face;update()
  }
  canvas.movePrint=place;canvas.resizePrint=resize
  canvas.select23=(x,y,side)=>{
   const hit=l=>{
    if(!l||l.place.face!==side)return false
    const b=bounds23(l)
    return Math.abs((presets[l.tpu].part==='chest'?x:Math.abs(x))-l.place.x)<b.w/2+4&&Math.abs(y-l.place.y)<b.h/2+4
   }
   if(!hit(active())){
    for(let j=list.length-1;j>=0;j--)if(hit(list[j])){change(j);break}
   }
  }
  function update(){
   const l=active()
   i.layers=list;i.tpu=list[0]?.tpu||'';i.place=list[0]?.place||null;i.scale=list[0]?.scale||100
   const q=quote23(p,i)
   sum.textContent=list.length?'TPU +'+gbp(q.unit):'No TPU'
   front.setAttribute('aria-pressed',face===0);back.setAttribute('aria-pressed',face===1)
   zoom.disabled=move.disabled=!l;zoom.textContent=detail?'Full view':'Detail'
   move.textContent=moveMode?'Rotate 3D':'Move print';canvas.free23=moveMode
   hint.textContent=detail?'Print detail · illustrative':moveMode?'Drag anywhere to position the selected layer':l&&l.place.face!==face?(wraps25(l)?'Wrap preview · edit from the '+(l.place.face?'back':'front'):'Add a print here or move the selected layer to this side'):'Drag print · pinch to resize · swipe fabric to rotate'
   if(l){
    const a=bounds23(l);range.value=l.scale
    for(const b of presets24.children)b.setAttribute("aria-pressed",Number(b.dataset.scale)===l.scale)
    value.textContent=a.w+' × '+a.h+' mm · '+l.scale+'%'
    const f=fractions23(p,l)
    const other=costs23.get(l)?.other||0
    const percent=n=>n>0&&n<.005?'<1%':Math.round(100*n)+'%'
    notice.textContent=f===0?'Outside fabric · use Centre to recover':wraps25(l)?(l.place.face?'Back ':'Front ')+percent((f-other)/f)+' · '+(l.place.face?'Front ':'Back ')+percent(other/f)+' · ink split':f<.999?'Edge crop · about '+Math.round(100*f)+'% of ink on fabric':''
   }
   price.textContent='Applications '+gbp(q.zones)+' + '+(q.mg/1000).toFixed(3)+' g × £0.20/g = '+gbp(q.unit)+' each. £3 per small application. Wrap is one design. Material on both sides included. Overlaps counted separately. Approximate silhouette and material usage. Decorative only, subject to review.'
   orbit.show(face,detail);totals()
  }
  function render(){
   const l=active(),torso=l&&presets[l.tpu].part==='chest'
   panel.replaceChildren(toolbar);toolbar.replaceChildren()
   const select=el('select');select.setAttribute('aria-label','Active print layer')
   list.forEach((x,j)=>select.add(new Option((j+1)+' · '+(x.place.face?'Back':'Front')+' · '+presets[x.tpu].name.split(' / ')[1],j)))
   select.value=at;select.onchange=()=>change(+select.value)
   const plus=button('+ Add print',()=>add(false,designs22[(list.length+1)%designs22.length][0]),'primary')
   plus.disabled=list.length>=12
   if(l)toolbar.append(select)
   toolbar.append(plus)
   if(l){
    const angles=row(),actions=row(),spots=row(),thickness=row()
    for(const n of [0,90,180,270]){
     const b=button(n+'°',()=>{l.turn=n;face=l.place.face;render()})
     b.setAttribute('aria-pressed',l.turn===n);angles.append(b)
    }
    const copy=button('Duplicate',()=>add(true));copy.disabled=plus.disabled
    actions.append(copy,button('Remove',()=>{list.splice(at,1);change(Math.min(at,list.length-1))}))
    if(torso){
     const toggle=button(wraps25(l)?'Wrap ✓':'Wrap',()=>{l.wrap=!wraps25(l);render()})
     toggle.setAttribute('aria-pressed',wraps25(l))
     toggle.setAttribute('aria-label','Wrap print around sides')
     actions.append(toggle)
     actions.prepend(button(l.place.face?'To front':'To back',()=>{l.place.face=1-l.place.face;change(at)}))
     for(const [label,x,y] of [['Centre',0,535],['Left sleeve',-255,460],['Right sleeve',255,460],['Hem',0,888]]){
      spots.append(button(label,()=>place(x,y)))
     }
    }
    if(kind23(p)==='long')spots.append(button(torso?'Pair on elbows':'Single print',()=>{
     l.tpu=(torso?'elbow':'chest')+l.tpu.slice(l.tpu.indexOf('-'));l.place=pos19(l.tpu);l.scale=100;l.turn=0;change(at)
    }))
    range.min=50;range.max=region22(l.tpu).limit
    for(const h of ['0.3','0.45']){
     const b=button(h+' mm',()=>{l.tpu=tag23(l)+'-'+h;render()})
     b.setAttribute('aria-pressed',l.tpu.endsWith('-'+h));thickness.append(b)
    }
    panel.append(size);if(torso)panel.append(presets24);panel.append(angles,notice,actions,spots)
    panel.append(options('Thickness',thickness))
   }
   const gallery=el('div',null,'pick19 gallery22')
   for(const [id,label] of designs22){
    const b=button(label,()=>{
     if(!l||(l.place.face!==face&&!wraps25(l)))return add(false,id)
     l.tpu=presets[l.tpu].part+'-'+id+'-'+l.tpu.split('-')[2];face=l.place.face;render()
    })
    const img=el('span');img.style.backgroundImage='url('+thumbs19['chest-'+id]+')';b.prepend(img)
    b.setAttribute('aria-pressed',!!l&&l.tpu.split('-')[1]===id);gallery.append(b)
   }
   panel.insertBefore(options('Pattern',gallery),panel.querySelector('details'))
   if(l)panel.append(options('Price breakdown',price),button('Download '+(face?'back':'front')+' layout · SVG',()=>svg23(p,list,face)))
   update()
  }
  dialog.showModal();render()
 }
}

// Intersect view rays with elliptic sections. Use the same millimetre map for
// fabric, seams and ink, including a shared depth buffer for overlapping sleeves.
function orbit20(canvas,p,item){
 const kind=p.cat==='Trousers'?'pants':p.key==='shop:nosmo-long-sleeve-black'?'long':'tee'
 const parts=rings.filter(r=>r[0]===kind),leg=kind==='pants'
 const maps=[],hashes=[]
 let buffer
 function texture(face){
  const data=item.layers.filter(l=>l.place.face===face||wraps25(l)),hash=JSON.stringify(data)
  if(hash!==hashes[face]){
   if(!buffer){const c=el('canvas');c.width=1600;c.height=1440;buffer=c.getContext('2d',{willReadFrequently:true})}
   hashes[face]=hash;maps[face]=data.length?draw23(p,data,face,buffer):null
  }
 }
 const ctx=canvas.getContext('2d'), img=new Image()
 let angle=0,drag=null,frame,alive=true,mask,src,detail=false
 const {sin,cos,sqrt,abs,max,min,PI}=Math
 const sample=sample23
 function paint(){
  const w=canvas.width,h=canvas.height
  if(!alive||!w||!h)return
  if(item.layers){texture(0);texture(1)}
  const key=item.tpu,pos=item.place,part=key&&presets[key].part,a=key&&bounds23(item),side=pos?.face?-1:1
  const zoom=detail&&pos,mid=zoom?pos.y:leg?1212:585
  const k=zoom?min(w/(a.w*1.32),h/(a.h*1.32)):min(w/(leg?530:kind==='long'?885:760),h/(leg?1010:775))
  const S=sin(angle),C=cos(angle),cx=w/2-(zoom?pos.x*k:0)
  const frameData=ctx.createImageData(w,h),pixels=frameData.data,depth=new Float32Array(w)
  const base=p.key.includes('grey')?66:p.key.includes('navy')?23:26
  for(let j=0;j<h;j++){
   const y=mid+(j-h/2)/k,z=1800-y
   depth.fill(-Infinity)
   for(const [,name,,rows,sg] of parts){
    if(z<rows[0][0]||z>rows.at(-1)[0])continue
    const [,x,width,d,off]=sample(rows,z),centre=sg*x
    const r=name==='leg' ? width-16*max(0,(z-797)/61) : width
    const radius=sqrt(r*r*C*C+d*d*S*S),shift=(d*d-r*r)*S*C/radius
    const left=cx+(centre*C-off*S)*k
    const print=mask&&pos&&name===({chest:'jersey',elbow:'sleeve',knee:'leg'})[part]&&abs(y-pos.y)<a.h/2
    const hem=z-rows[0][0],body=name==='jersey',neck=name==='neck',sleeve=name==='sleeve'
    const hemHeight=body?19:sleeve&&kind==='tee'?18:name==='waist'?0:30
    const finish=min(w,Math.ceil(left+radius*k))
    for(let i=max(0,Math.ceil(left-radius*k));i<finish;i++){
     const q=(i-left)/(k*radius),v=sqrt(max(0,1-q*q))
     const dist=-centre*S-off*C+shift*q+r*d/radius*v
     if(dist<=depth[i])continue
     const U=(r*C*q-d*S*v)/radius,V=(d*S*q+r*C*v)/radius
     const X=centre+r*U
     let col=base+21*v-14*q+33*q**8
     const seam=abs(U),front=V>0
     const collar=y-253-(front?64:10)*V*V
     if(neck&&collar<0&&y<253+10*V*V)continue
     if(neck&&collar<0)col=12
     else if(body&&y<337&&abs(X)<82&&y<253+(front?64:10)*(1-(X/82)**2))col=9
     else{
      const wave=sin(11*U+y*.018),wrinkle=sin(y*.064+3*wave+U*7)
      const tension=body?max(seam**3,Math.exp(-(((y-835)/70)**2))):.65
      col+=5*wave+3*cos(21*U-y*.02)+tension*(9*wrinkle+4*sin(2*y*.064+4*wave+U*14))
      if(body)col-=20*max(0,(seam-.74)*4)*max(0,1-abs(y-461)/150)
      if(neck||hem<hemHeight)col=col*.69+4*sin(95*U)
      if((abs(hem-hemHeight)<1.6||abs(hem-hemHeight+5)<1.2)&&hemHeight)col+=sin(X*1.2)>-.4?21:-10
      if(body&&y<360&&abs(X)<102){
       const band=y-253-(front?64:10)*max(0,1-(X/82)**2)
       if(band>0&&band<17&&abs(X)<92)col=24+6*sin(X*1.6)
      }
      if(name==='waist'&&y<806)col*=.65
      if(name==='leg'&&abs(y-1150+U*19)<2)col+=14
     }
     const grain=((Math.imul(i*73856093^j*19349663,0x45d9f3b)>>>20)&255)/255-.5
     col+=grain*18+((i+j)%3-1)*2
     let blue=p.key.includes('navy')?22:7
     if(item.layers){
      const tex=maps[V>0?0:1]
      if(tex&&!neck&&!(body&&abs(X)<82&&y<253+(V>0?64:10)*(1-(X/82)**2))){
       const m=(Math.floor((y-240)*2)*1600+Math.floor((400+(V>0?X:-X))*2))*4+3
       const alpha=tex[m]/255
       col=col*(1-alpha)+alpha*(160+62*v-20*q+grain*16)
       blue=blue*(1-alpha)+5*alpha
      }
     }else if(print&&V*side>0){
      const u=((part==='chest'?side:sg)*X-pos.x)/a.w+.5
      if(u>=0&&u<1){
       const fx=u*img.width-.5,fy=((y-pos.y)/a.h+.5)*img.height-.5
       const tx=Math.floor(fx),ty=Math.floor(fy)
       const index=(ty*img.width+tx)*4+3,dx=fx-tx,dy=fy-ty,next=index+img.width*4
       const alpha=(((mask[index]||0)*(1-dx)+(mask[index+4]||0)*dx)*(1-dy)+
         ((mask[next]||0)*(1-dx)+(mask[next+4]||0)*dx)*dy)/255
       const relief=((mask[index+4*img.width]||0)-(mask[index-4*img.width]||0))*.16
       col=col*(1-alpha)+alpha*(150+63*v-23*q+relief+grain*17)
       blue=blue*(1-alpha)+alpha*5
      }
     }
     depth[i]=dist
     const t=(j*w+i)*4
     pixels[t]=col;pixels[t+1]=col+3;pixels[t+2]=col+blue;pixels[t+3]=255
    }
   }
  }
  ctx.putImageData(frameData,0,0)
  if(!zoom){
   ctx.save();ctx.globalCompositeOperation='destination-over'
   ctx.translate(w/2,h/2+(leg?490:372)*k);ctx.scale(k,k*.095)
   const shadow=ctx.createRadialGradient(0,0,2,0,0,248)
   shadow.addColorStop(0,'#11151c88');shadow.addColorStop(1,'#11151c00')
   ctx.fillStyle=shadow;ctx.fillRect(-250,-250,500,500);ctx.restore()
  }
 }
 function scale(){
  const ratio=min(drag?0.85:2,960/max(1,canvas.clientWidth,canvas.clientHeight))
  canvas.width=Math.round(canvas.clientWidth*ratio);canvas.height=Math.round(canvas.clientHeight*ratio)
 }
 const request=()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(paint)}
 img.onload=()=>{
  if(!alive||!src)return
  const tile=document.createElement('canvas');tile.width=img.width;tile.height=img.height
  const c=tile.getContext('2d');c.drawImage(img,0,0);mask=c.getImageData(0,0,img.width,img.height).data;request()
 }
 const touches=new Map()
 let pinch=null,grab=null
 const distance=()=>{
  const [a,b]=touches.values()
  return Math.hypot(a.x-b.x,a.y-b.y)
 }
 canvas.onpointerdown=e=>{
  if(detail||touches.size>=2)return
  touches.set(e.pointerId,{x:e.clientX,y:e.clientY})
  canvas.setPointerCapture(e.pointerId)
  if(touches.size===2){
   grab=null;drag=null
   if(item.tpu)pinch={start:max(distance(),8),size:item.scale||100}
   return
  }
  if(item.layers&&!canvas.free23&&abs(cos(angle))>.999){
   const b=canvas.getBoundingClientRect(),k=min(b.width/(kind==='long'?885:760),b.height/775)
   const x=(e.clientX-b.left-b.width/2)/k,y=(e.clientY-b.top-b.height/2)/k+585
   canvas.select23?.(x,y,cos(angle)<0?1:0)
  }
  const pos=item.place
  if(item.tpu&&pos&&cos(angle-PI*pos.face)>.999){
   const a=bounds23(item),b=canvas.getBoundingClientRect()
   const k=min(b.width/(leg?530:kind==='long'?885:760),b.height/(leg?1010:775))
   const x=(e.clientX-b.left-b.width/2)/k,y=(e.clientY-b.top-b.height/2)/k+(leg?1212:585)
   if(canvas.free23||abs((presets[item.tpu].part==='chest'?x:abs(x))-pos.x)<a.w/2+5&&abs(y-pos.y)<a.h/2+5){
    grab={id:e.pointerId,x:e.clientX,y:e.clientY,k,px:pos.x,py:pos.y}
   }
  }
  drag=[e.pointerId,e.clientX,angle];scale();request()
 }
 canvas.onpointermove=e=>{
  if(!touches.has(e.pointerId))return
  touches.set(e.pointerId,{x:e.clientX,y:e.clientY})
  if(pinch&&touches.size===2){
   canvas.resizePrint?.(Math.round(pinch.size*distance()/pinch.start))
  }else if(grab?.id===e.pointerId){
   canvas.movePrint?.(grab.px+(e.clientX-grab.x)/grab.k,grab.py+(e.clientY-grab.y)/grab.k)
   request()
  }else if(drag?.[0]===e.pointerId){
   angle=drag[2]+(e.clientX-drag[1])*PI*2/canvas.clientWidth;request()
  }
 }
 canvas.onlostpointercapture=canvas.onpointercancel=canvas.onpointerup=e=>{
  if(!touches.delete(e.pointerId))return
  pinch=grab=drag=null;scale();request()
 }
 canvas.onkeydown=e=>{if(!detail&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();angle+=(e.key==='ArrowLeft'?-1:1)*PI/8;request()}}
 const resize=new ResizeObserver(()=>{scale();request()});resize.observe(canvas)
 return {show(face,close=false){
  detail=close;angle=face*PI
  const next=!item.layers&&item.tpu&&thumbs19[item.tpu.split('-').slice(0,2).join('-')]
  if(next!==src){src=next;mask=null;if(src)img.src=src}
  request()
 },stop(){alive=false;resize.disconnect();cancelAnimationFrame(frame)}}
}
const session20='nosmo-current-kit-20'
function remember20(){
 if(!team.length)return
 try{sessionStorage.setItem(session20,JSON.stringify({version:'nosmo-crew-25',groups:team,current}))}catch{}
}
function restore20(){
 try{
  const data=JSON.parse(sessionStorage.getItem(session20))
  if(!data)return false
  const [legacyKit, ...otherGroups] = data.groups || []
  if (legacyKit?.name === 'My kit' && legacyKit.n === 1 && legacyKit.items?.length === 0 && !otherGroups.length) return false
  loadPlan(data)
  if(Number.isInteger(data.current)&&team[data.current])current=data.current
  draw();return true
 }catch{return false}
}
function addShop20(key,variant=''){
 if(!key)return
 const p=db.get(key)
 if(!p){$('status').textContent='That listing is unavailable. Please check the product.';$('crew-menu').open=true;return}
 const item={...part(key),variant:String(variant||'').slice(0,150)}
 const g=team[current]
 if(g.items.length>=1500)return
 g.items.push(item);previews.delete(g);openFitting(current, 'editor');fittingView?.refresh();remember20()
 const row=$('kit').lastElementChild
 row.scrollIntoView({block:'center'})
 row.querySelector('.design20')?.click()
}
function browse20(){
 remember20();root.querySelector('dialog').close()
 const url=new URL(location.href)
 if(url.searchParams.has('crew')){url.searchParams.delete('crew');url.searchParams.delete('tpu');history.replaceState(history.state,'',url)}
}
function bindShopGallery(){
 $('gallery20').onclick=()=>{
  const view=el('dialog'),frame=el('iframe')
  view.style.cssText='width:100vw;height:100dvh;max-width:none;max-height:none;padding:6px;overflow:hidden'
  frame.style.cssText='width:100%;height:calc(100% - 52px);border:0'
  frame.title='Shop by product'
  frame.onload=()=>{
   const doc=frame.contentDocument
   if(!doc)return
   doc.querySelector('header a[href="./index.html"]')?.addEventListener('click',e=>{e.preventDefault();view.close()})
   doc.addEventListener('click',e=>{
    const card=e.target.closest('.tile')?.closest('article[data-key]')
    if(!card||!db.has(card.dataset.key))return
    const b=doc.createElement('button');b.className='quote-add';b.type='button';b.textContent='+ Add to my kit'
    b.onclick=()=>{view.close();addShop20(card.dataset.key,doc.querySelector('#detail .colours [aria-pressed=true]')?.title)}
    doc.getElementById('detail')?.prepend(b)
   })
  }
  view.append(button('Back to kit',()=>view.close()),frame);root.append(view)
  view.onclose=()=>view.remove();view.showModal();frame.src='./multibrand.html'
 }
}

function setupTPU(container,p,item){
 const keys=optionsFor(p)
 if(!keys.length)return
 if(keys.some(k=>presets[k].part==='chest'))return studio23(container,p,item)
 const open=button('',()=>{
  const dialog=el('dialog',null,'designer20')
  const top=el('div',null,'bar20'),name=el('strong',p.name),sum=el('strong',null,'lime')
  top.append(name,button('Done ✓',()=>dialog.close(),'primary'))
  const viewer=el('div',null,'view20'),canvas=el('canvas'),stage=el('div',null,'stage19'),tools=el('div',null,'bar20')
  canvas.tabIndex=0;canvas.setAttribute('aria-label','Rotate garment with a swipe or arrow keys')
  let moving=false,closeUp=false
  const orbit=orbit20(canvas,p,item)
  const mode=button('Move print',()=>{moving=!moving;sync()})
  const hint=el('small')
  const zoom=button('Detail',()=>{moving=false;closeUp=!closeUp;sync()})
  tools.append(button('Front',()=>{moving=false;closeUp=false;sync();orbit.show(0)}),button('Back',()=>{moving=false;closeUp=false;sync();orbit.show(1)}),zoom,mode)
  viewer.append(canvas,stage,hint,tools)
  const options=el('div',null,'tpu visual19'),partsMenu=el('div',null,'pick19')
  const section=(name,...nodes)=>{
   const details=el('details');details.open=name===expanded
   details.append(el('summary',name),...nodes)
   details.ontoggle=()=>{if(details.open&&details.isConnected){
    expanded=name;for(const d of options.querySelectorAll('details'))if(d!==details)d.open=false
    if(name==='Placement'&&!moving){moving=true;sync()}
   }}
   return details
  }
  let expanded='Pattern',zoneName=el('span')
  dialog.append(top,viewer,options);root.append(dialog)
  dialog.onclose=()=>{orbit.stop();dialog.remove();title();totals();remember20()}
  function sync(){
   const q=item.tpu&&tpuPrice(p,item.tpu,item.scale)
   if(!q)moving=false
   if(moving||!q)closeUp=false
   zoom.disabled=!q;zoom.textContent=closeUp?'Full view':'Detail'
   zoom.setAttribute('aria-pressed',String(closeUp))
   canvas.style.cursor=closeUp?'default':'grab'
   mode.disabled=!q;mode.textContent=moving?'Rotate 3D':'Move print'
   canvas.style.display=moving?'none':'block';stage.hidden=!moving
   hint.textContent=moving?'Tap or drag in the dotted area':closeUp?'Print detail · '+region22(item.tpu,item.scale).w+' × '+region22(item.tpu,item.scale).h+' mm · illustrative':q?'Drag print · pinch to resize · swipe fabric to rotate':'Swipe to rotate · illustrative fit'
   if(!moving)orbit.show(item.place?.face||0,closeUp)
   sum.textContent=q?'TPU +'+gbp(q.unit):'No TPU'
   top.insertBefore(sum,top.lastChild)
   zoneName.textContent=item.tpu?presets[item.tpu].name.replace('Chest','Torso'):'No print'
  }
  dialog.showModal()
 const menu=partsMenu,body=options
 const parts=[...new Set(keys.map(k=>presets[k].part))]
 const choose=(key)=>{
  if(!key||!item.tpu||presets[key].part!==presets[item.tpu].part){item.place=null;item.scale=100}
  item.tpu=key;render();totals()
 }
 function pick(parent,text,active,fn){
  let b=button(text,fn);b.setAttribute('aria-pressed',String(active));parent.append(b);return b
 }
 function render(){
  menu.replaceChildren();body.replaceChildren()
  body.append(zoneName,section('Print zone',menu))
  let key=item.tpu,d=presets[key],part=d?.part
  pick(menu,'None',!key,()=>choose(''))
  for(let a of parts)pick(menu,({knee:'Knees',elbow:'Elbows',chest:'Torso'})[a],a===part,()=>choose(a+'-'+(key?key.split('-').slice(1).join('-'):'kinetic-0.3')))
  if(!key){
   const examples=el('div',null,'pick19 gallery22')
   for(let [k,name] of designs22){
    const b=pick(examples,name,false,()=>choose(parts[0]+'-'+k+'-0.3'))
    const img=el('span');img.style.backgroundImage='url('+thumbs19[parts[0]+'-'+k]+')';b.prepend(img)
   }
   body.append(section('Pattern',examples,el('small','Select a pattern or zone to add a print.')));sync();return
  }
  const [,pattern,depth]=key.split('-'),a=region22(key,item.scale),torso=part==='chest',q=tpuPrice(p,key,item.scale)
  let pos=item.place=pos19(key,item.place,item.scale)
  const size=el('div',null,'size22'),range=el('input'),value=el('strong'),price=el('small')
  range.type='range';range.min=50;range.max=a.limit;range.step=1;range.value=item.scale||100
  range.setAttribute('aria-label','Print scale in percent')
  const dec=button('−',()=>resize22(+range.value-5)),inc=button('+',()=>resize22(+range.value+5))
  dec.setAttribute('aria-label','Shrink print');inc.setAttribute('aria-label','Enlarge print')
  size.append(value,button('Reset',()=>resize22(100)),dec,range,inc)
  body.insertBefore(size,body.firstChild)
  function resize22(percent){
   range.value=percent;if(item.scale===+range.value)return;item.scale=+range.value
   Object.assign(a,region22(key,item.scale));Object.assign(pos,fit22(key,item.scale,pos))
   repaint(true);update22();sync();totals()
  }
  range.oninput=()=>resize22(range.value);canvas.resizePrint=resize22;canvas.movePrint=move
  function update22(){
   const q=tpuPrice(p,key,item.scale)
   value.textContent=a.w+' × '+a.h+' mm  ·  '+range.value+'%'
   dec.disabled=+range.value<=50;inc.disabled=+range.value>=a.limit
   price.textContent='Zones '+gbp(q.zones)+' + '+(q.mg/1000).toFixed(3)+' g × £0.20/g = '+gbp(q.unit)+' per garment. Estimated at 1.2 g/cm³ for new patterns. Decorative only. Dimensions refer to the print panel. Placement and material subject to review.'
   Array.from(thick.children).forEach((b,j)=>{const h=['0.3','0.45'][j];b.textContent=h+' mm · +'+gbp(tpuPrice(p,part+'-'+pattern+'-'+h,item.scale).unit)})
  }
  const row=()=>el('div',null,'pick19'),styles=el('div',null,'pick19 gallery22'),thick=row(),faces=row(),spots=row(),read=el('small'),reset=button('Reset position',()=>{item.place=fit22(key,item.scale,regions19[part]);render();totals()})
  for(let [k,name] of designs22){
   let b=pick(styles,name,pattern===k,()=>choose(part+'-'+k+'-'+depth))
   const img=document.createElement('span');img.style.backgroundImage='url('+thumbs19[part+'-'+k]+')';b.prepend(img)
  }
  for(let h of ['0.3','0.45']){
   let next=part+'-'+pattern+'-'+h
   pick(thick,h+' mm · +'+gbp(tpuPrice(p,next,item.scale).unit),depth===h,()=>choose(next))
  }
  stage.innerHTML=garment19(part,p.key==='shop:nosmo-long-sleeve-black')
  const svg=stage.firstChild,ink=svg.querySelector('.ink19')
  function repaint(initial=false){
   svg.querySelector('.neck19').setAttribute('d',part==='knee'?'':'M-76 256 Q0 279 76 256 Q0 '+(pos.face?313:408)+' -76 256Z')
   ink.innerHTML=(torso?[1]:[1,-1]).map(s=>'<g transform="scale('+s+' 1)"><rect x="'+(torso?-160:a.x-a.w/2)+'" y="'+(a.low-a.h/2)+'" width="'+(torso?320:a.w)+'" height="'+(a.high-a.low+a.h)+'" rx="10" fill="#dbff4009" stroke="#dbff4080" stroke-dasharray="9 7" stroke-width="2"/><image x="'+(pos.x-a.w/2)+'" y="'+(pos.y-a.h/2)+'" width="'+a.w+'" height="'+a.h+'" href="'+thumbs19[part+'-'+pattern]+'"/><rect x="'+(pos.x-a.w/2-4)+'" y="'+(pos.y-a.h/2-4)+'" width="'+(a.w+8)+'" height="'+(a.h+8)+'" rx="9" fill="none" stroke="#dbff40" stroke-width="3"/></g>').join('')
   read.textContent=label19(item)+' · '+a.w+' × '+a.h+' mm'+(torso?'':' each')
   if(!initial)totals()
  }
  if(torso){
   for(let f of [0,1])pick(faces,f?'Back':'Front',pos.face===f,()=>{pos.face=f;moving=true;render();totals()})
   for(let [label,x,y] of [['Left',-78,440],['Centre',0,440],['Right',78,440],['Lower',0,770]])pick(spots,label,false,()=>{Object.assign(pos,fit22(key,item.scale,{x,y,face:pos.face}));moving=true;repaint();sync()})
  }else for(let [label,y] of [['Higher',a.low],['Standard',a.y],['Lower',a.high]])pick(spots,label,false,()=>{pos.y=y;moving=true;repaint();sync()})
  function move(x,y){
   if(torso)pos.x=Math.max(-a.maxX,Math.min(a.maxX,Math.round(x)))
   pos.y=Math.max(a.low,Math.min(a.high,Math.round(y)));repaint()
  }
  let pointer=null
  function locate(e){return new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse())}
  svg.onpointerdown=e=>{
   if(pointer!==null)return
   let {x,y}=locate(e)
   if(torso?Math.abs(x)>180:Math.abs(Math.abs(x)-a.x)>a.w/2+25)return
   if(y<a.low-a.h/2||y>a.high+a.h/2)return
   pointer=e.pointerId;svg.setPointerCapture(pointer);move(x,y)
  }
  svg.onpointermove=e=>{if(pointer===e.pointerId){let {x,y}=locate(e);move(x,y)}}
  svg.onlostpointercapture=()=>pointer=null
  svg.setAttribute('tabindex','0')
  svg.onkeydown=e=>{let step={ArrowUp:[0,-5],ArrowDown:[0,5],ArrowLeft:[-5,0],ArrowRight:[5,0]}[e.key];if(step){e.preventDefault();move(pos.x+step[0],pos.y+step[1])}}
  body.append(section('Pattern',styles),section('Thickness',thick),section('Placement',faces,el('small',torso?'Tap or drag inside the dotted area. Left and right match this view.':'Drag up or down. Both prints move together.'),spots,read,reset))
  body.append(section('Price breakdown',price),button('Download single motif · SVG',()=>export22(item)))
  update22()
  
  repaint(true);sync()
 }
 render()
 },'design20 primary')
 function title(){open.textContent=item.tpu?'Edit print · '+presets[item.tpu].name.replace('Chest','Torso')+' · '+(item.scale||100)+'%':'Design TPU print ↗'}
 title();container.append(open)
}
function startTPU(){
 const group = team[current]
 const printOption = key => optionsFor(db.get(key)).find(option => option.includes('kinetic-0.3'))
 const existing = group.items.find(item => printOption(item.key))
 const key = existing?.key ?? ['sku:JC001', ...fits.keys()].find(printOption)
 if (!key) {
  $('status').textContent = 'No compatible garments in the current catalogue.'
  $('crew-menu').open=true
  return
 }
 if (!existing && group.items.length >= 1500) return
 const item = existing ?? part(key)
 if (!item.tpu) {
  Object.assign(item, key === 'sku:JC001' ? { scale: 245, wrap: true, place: { x: 0, y: 536, face: 0 } } : {}, { tpu: printOption(key) })
 }
 if (!existing) group.items.push(item)
 openFitting(current, 'editor')
 fittingView?.refresh()
 remember20()
 $('kit').children[group.items.indexOf(item)]?.querySelector('.design20')?.click()
}

const css=`
.tpu{margin:10px 0;padding:10px;background:#101314;border-radius:7px}
.tpu select,.tpu button{width:100%;margin:6px 0;font-size:13px}
.entry>div{min-width:0;overflow-wrap:anywhere}

*{box-sizing:border-box} [hidden]{display:none!important}
dialog{margin:0;max-width:none;max-height:none;width:100%;height:100dvh;padding:0;border:0;background:#101212;color:#f6f7f6;font:14px/1.45 Arial,sans-serif;color-scheme:dark;overscroll-behavior:contain}
header,.line,nav,.tools,.stats{display:flex;align-items:center;gap:10px;flex-wrap:wrap}header,nav{justify-content:space-between}header{padding:14px 3vw;border-bottom:1px solid #343635}
b,h1,h2,p{margin:0}b{font-size:23px;letter-spacing:-1px}em{font:12px monospace;letter-spacing:1.5px;color:#dcff3e}
main{margin:auto;max-width:1580px;padding:26px 3vw 60px}h1{font-size:clamp(26px,3.2vw,47px);line-height:1.1;letter-spacing:-1.4px;margin:6px 0 10px}
button,input,select,.open{border-radius:7px;padding:10px;background:#252929;border:1px solid #434848;color:inherit;font:inherit;min-width:0;max-width:100%}button,.open,summary{cursor:pointer}
button:hover,.open:hover,button.on{border-color:#dafc48}button:disabled{opacity:.4;cursor:default}button.primary{background:#dbff40;color:#111;font-weight:bold;border-color:#dbff40}
p,small{color:#b7bebe}small{display:block;font-size:12px}strong{display:block;line-height:1.3}a{color:#dbff40}
.stats{gap:22px}.stats span{border-left:1px solid #464949;padding-left:18px;color:#b7bebe;font-size:12px}.stats strong{font-size:clamp(20px,2vw,31px);color:#fff}.stats span:last-child strong,.lime{color:#dbff40}
article{border-radius:12px;border:1px solid #393d3e;background:#1c1f20;min-width:0;overflow:hidden}
h2{font-size:20px;overflow-wrap:anywhere;margin:0}
.entry{display:flex;align-items:center;gap:10px;border-top:1px solid #383d3e;padding:12px 0}.entry>div{flex:1;min-width:0;overflow-wrap:anywhere}.entry img{width:58px;height:72px;border-radius:5px;object-fit:contain;background:#fff}.entry button{padding:7px 9px}
.entry input[type=number]{width:62px;padding:6px}.entry label{font-size:12px}.variant{width:100%;padding:6px;margin:7px 0}
#status,#loading{color:#ffcc81}
.cost{margin:12px 0 4px;font-size:18px}
.txt{color:#adb5b9;font-size:12px;margin:12px 0}

`
const html=`<link rel="stylesheet" href="${new URL('./crew-fitting.css?v=4', import.meta.url)}"><style>${css}
.entry:has(.visual19){align-items:flex-start}
.visual19 .pick19{display:flex;gap:5px;margin:7px 0;flex-wrap:wrap}
.visual19 .pick19:empty{display:none}
.visual19 .pick19 button{width:auto;flex:1 1 auto;min-height:38px;font-size:12px;margin:0;padding:7px 5px}
.visual19 button[aria-pressed=true]{color:#e4ff78;background:#292f1b;border-color:#d8fc45}
.visual19 button span{display:block;height:55px;background:no-repeat center/contain;margin:2px auto 6px}
.visual19 small{font-size:12px;line-height:1.45;margin:6px 0}
.stage19{background:radial-gradient(ellipse,#d0d4d5,#84898f);border-radius:8px}
.dress19{display:block;width:100%;height:clamp(235px,33vh,380px);touch-action:none;cursor:crosshair}
@media(max-width:1150px){.entry:has(.visual19){display:block}.entry:has(.visual19)>img{float:right;margin:0 0 4px 5px}.visual19{clear:both}}
#kit .entry img{float:none}
#kit .entry{display:flex;align-items:flex-start}
#kit .design20{margin:12px 0;width:100%;text-align:left}
dialog.designer20{padding:0;width:min(760px,100vw);height:100dvh;max-height:100dvh;background:#101314;color:white;margin:auto;overflow:auto;border:none}
.designer20::backdrop{background:#080909cc}
.designer20 .bar20{display:flex;gap:8px;align-items:center;padding:8px 12px;justify-content:space-between}
.designer20>.bar20{height:58px;background:#121516;position:sticky;top:0;z-index:6;font-size:13px}
.designer20>.bar20 strong:first-child{flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.view20{position:sticky;top:58px;z-index:5;background:#1c2022;text-align:center}
.view20 canvas,.view20 .dress19{width:100%;height:48dvh;object-fit:fill;cursor:grab;touch-action:none;background:radial-gradient(ellipse,#c7cbd1,#757d87)}
.view20 .stage19[hidden]{display:none!important}
.view20 small{padding:6px 0 0}
.view20 button{flex:1;font-size:13px;padding:8px 2px;min-height:42px}.view20 button:last-child{flex:1.4}.view20 button[aria-pressed=true]{color:#dbff40;border-color:#dbff40}
.designer20 .visual19{max-width:610px;margin:0 auto;padding:10px 16px 25vh}
.designer20 details{border-top:1px solid #44494b;padding:0 2px}
.designer20 summary{padding:14px 0;font-weight:bold;list-style:none}
.designer20 summary:after{content:'+';float:right;color:#dbff40}
.designer20 details[open] summary:after{content:'−'}
.designer20 .pick19 button{min-height:43px}
@media(max-height:650px){.view20{position:relative;top:0}}
 .designer20 .size22{display:grid;grid-template-columns:44px minmax(0,1fr) 60px;align-items:center;gap:0 9px;padding-bottom:6px}
.size22 strong{grid-column:span 2;color:#e3ff56;font-size:15px;font-variant-numeric:tabular-nums}
.designer20 .size22 button{margin:2px 0;padding:5px;font-size:13px;min-height:34px}
.designer20 .size22 button:nth-child(n+3){font-size:21px;min-height:42px}
.size22 input{width:100%;min-width:0;height:40px;accent-color:#dfff3a;padding:0;touch-action:pan-y}
.visual19 .pick19.gallery22{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px}
.visual19 .gallery22 button{background:#1b1e21;padding:8px 2px}
.visual19 .gallery22 button[aria-pressed=true]{background:#292f1b;color:#e3ff56}
.designer20 .visual19{padding-top:7px}
.designer20{scroll-padding-top:calc(48dvh + 152px)}
@media(max-height:650px){.designer20{scroll-padding-top:60px}}
@media(max-width:420px){.designer20 .visual19{padding-left:10px;padding-right:10px}}
.studio23 .layers23{display:flex;gap:7px;align-items:center;margin-bottom:6px}
.studio23 .layers23 select{min-width:0;flex:1;height:42px;margin:0}
.studio23 .layers23 button{width:auto;min-height:42px;margin:0}
.studio23 .visual19>.pick19{flex-wrap:nowrap}
.studio23 .visual19>.pick19 button{min-height:38px}
.studio23 .visual19>small:empty{display:none}
.studio23 .visual19>small{color:#e2ff4b}
</style><dialog class="crew-planner" aria-label="Outfit your crew">
<header class="crew-bar">
 <div class="crew-brand"><b>NOSMO</b> <em>CREW</em></div>
 <div class="crew-total"><span>Crew estimate</span><strong id=total aria-live="polite">–</strong></div>
 <details id=crew-menu class="crew-menu">
  <summary>Menu</summary>
  <div class="crew-menu-panel">
   <details><summary>Crew</summary><div class="crew-menu-grid">
    <button id=new>New group</button><button id=spin>Turn all</button><button id=undo disabled>Undo removal</button>
    <button id=example>30-person example</button><button id=starter>Five-person crew</button><button id=empty>Start empty</button>
   </div></details>
   <details><summary>Plan</summary><div class="crew-menu-grid">
    <button id=load-button>Load plan</button><input id=load type=file accept=".json" hidden>
    <button id=save>Save plan</button><button id=csv>Export CSV</button>
   </div></details>
   <details><summary>Estimate</summary><div class="crew-menu-grid">
    <button class="primary quote">Email for a quote</button><button id=tpuStart>Custom TPU kit</button>
   </div><p id=scope></p><small id=info>Guide prices in GBP. Confirm stock, delivery and branding before ordering.</small></details>
   <p id=status role=status></p>
  </div>
 </details>
 <button id=close aria-label="Back to shop" title="Back to shop">×</button>
</header>
<main><p id=loading role=status>Loading shop catalogue…</p><div id=body hidden>
<div id=crew-lineup role="group" aria-label="Crew portraits"></div>
<section id=crew-workspace hidden aria-label="Fitting room">
 <header class="person-heading">
  <div class="person-switcher">
   <button id=previous-person aria-label="Previous person" title="Previous person">←</button>
   <h2 id=title tabindex="-1" aria-live="polite"></h2>
   <button id=next-person aria-label="Next person" title="Next person">→</button>
  </div>
  <strong id=person-estimate></strong>
  <button id=fitting-close aria-label="Close fitting room" title="Back to crew">×</button>
 </header>
 <div id=fitting-view></div>
 <div class="person-panel">
  <div id=person-tabs role="group" aria-label="Selected worker actions">
   <button data-panel=wardrobe-host aria-pressed="true">Try on</button><button data-panel=editor aria-pressed="false">Edit kit</button><button data-panel=group-settings aria-pressed="false">Group</button>
  </div>
  <div id=wardrobe-host></div>
  <div id=editor hidden>
   <div class="kit-links"><button id=add>Browse shop</button><button id=gallery20>Product gallery ↗</button></div>
   <div id=kit></div><div id=amount class=cost></div><small id=detail></small>
  </div>
  <div id=group-settings hidden>
   <label>Group name<input id=group-name maxlength=42></label>
   <label>People<span id=group-people></span></label>
   <div class="group-actions"><button id=move-left>Move left</button><button id=move-right>Move right</button><button id=copy>Copy group</button><button id=remove>Remove group</button></div>
  </div>
 </div>
</section>
</div></main></dialog>`
const el=(tag,text,cls)=>{const a=document.createElement(tag);if(text!=null)a.textContent=text;if(cls)a.className=cls;return a}
function button(text,fn,cls){const a=el('button',text,cls);a.onclick=fn;return a}
function quantity(obj,field,label,onChange,max=9999){
 const n=el('input');n.type='number';n.min=1;n.max=max;n.value=obj[field];n.setAttribute('aria-label',label)
 n.oninput=()=>{if(n.validity.valid&&n.value){obj[field]=Number(n.value);onChange()}}
 n.onchange=()=>{n.value=obj[field]};n.onblur=n.onchange;return n
}
function draw(){
 $('crew-lineup').replaceChildren()
 team.forEach((group,index)=>{
 const canvas = el('canvas')
 canvas.width = 400
 canvas.height = 845
 canvas.setAttribute('aria-hidden', 'true')
 const portrait = el('button')
 portrait.type = 'button'
 portrait.setAttribute('aria-controls', 'crew-workspace')
 portrait.setAttribute('aria-label', 'Open fitting room for ' + group.name)
 portrait.append(canvas, el('span', group.name))
 $('crew-lineup').append(portrait)
 bindPortrait(portrait, direction => {
  stepPose(group, direction)
  if (index === current && fittingView) fittingView.refresh()
  else renderCrewPortrait(index)
  remember20()
 }, () => {
  if (index === current && !$('crew-workspace').hidden) {
   closeFitting()
   remember20()
  } else {
   openFitting(index)
   remember20()
  }
 })
 renderCrewPortrait(index)
 })
 markPortraits()
 $('new').disabled=team.length>=9
 $('remove').disabled=team.length===1
 $('undo').disabled=!removed||team.length>=9
 renderKit()
 totals()
}
function totals(){
 let people = 0, total = 0, missing = 0
 const estimates = team.map(group => {
  const estimate = bill(group)
  people += group.n
  total += estimate.total
  missing += estimate.missing
  return estimate
 })
 const group = team[current], estimate = estimates[current]
 $('title').textContent=group.name
 $('person-estimate').textContent=money(estimate.total,estimate.missing)
 $('amount').textContent=money(estimate.avg,estimate.missing)+' / person'
 $('detail').textContent=estimate.pieces+' items required · '+(estimate.missing?'Partial estimate. Quote needed.':'Guide prices only.')
 estimate.lines.forEach((line,index)=>{
  const subtotal=$('kit').children[index].querySelector('.subtotal')
  subtotal.textContent=line.n+' needed · '+line.note+' · '+money(line.total,line.total===null||line.i.extra||line.pendingTPU)
 })
 $('total').textContent=money(total,missing)
 $('scope').textContent=people+' '+(people===1?'person':'people')+' · '+money(total/people,missing)+' per person'+(missing?' · '+missing+' lines or extras need a quote.':'')
}
function row(p){
 let r=el('div',null,'entry'),d=el('div')
 if(p.img){let img=el('img');img.loading='lazy';img.alt='';img.referrerPolicy='no-referrer';img.onerror=()=>img.remove();img.src=p.img;r.append(img)}
 d.append(el('strong',p.name),el('small',p.cat+(p.sizes?' · '+p.sizes:'')));r.append(d);return [r,d]
}
function renderKit(){
 const g=team[current];$('kit').replaceChildren()
 if(!g.items.length)$('kit').append(el('p','Try on clothes and use Add to kit to build the estimate.','txt'))
 g.items.forEach((i,k)=>{
 const p=db.get(i.key)||{name:i.key,cat:'Unavailable · replace this item'}
 const [r,d]=row(p),line=el('div',null,'line'),n=quantity(i,'qty','Units per person for '+p.name,totals,999)
 line.append(n,el('small','per person'),button('Remove',()=>{g.items.splice(k,1);previews.delete(g);renderKit();totals();fittingView?.refresh();remember20()}))
 let v=el('input');v.className='variant';v.placeholder='Sizes / colours, e.g. 2 M, 3 L';v.maxLength=150;v.value=i.variant;v.setAttribute('aria-label','Sizes and colours for '+p.name);v.oninput=()=>i.variant=v.value
 let label=el('label'),check=el('input');check.type='checkbox';check.checked=i.extra;check.onchange=()=>{i.extra=check.checked;totals()}
 label.append(check,' Extra logo / print · quote')
 d.append(line,v,label);setupTPU(d,p,i);d.append(el('strong',null,'subtotal'));$('kit').append(r)
 })
}
function download(name,text,type){
 const a=el('a');a.href=URL.createObjectURL(new Blob([text],{type}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),20000)
}
function exportCSV(){
 const table=[['Group','People','Product','Key','Each','Required','Sizes / colours','Price basis','Line GBP','Extra print','Average GBP','Group GBP','Status']]
 let sum=0,people=0,missing=0
 for(let g of team){
  let b=bill(g);sum+=b.total;people+=g.n;missing+=b.missing
  for(let l of b.lines)table.push([g.name,g.n,l.p?.name||'Unavailable',l.i.key,l.i.qty,l.n,l.i.variant,l.note,l.total===null?'Quote':(l.total/100).toFixed(2),l.i.extra||l.pendingTPU?'Quote':'','','','Guide'])
  table.push([g.name,g.n,'Group subtotal','','','','','','','',(b.avg/100).toFixed(2),(b.total/100).toFixed(2),b.missing?'Partial':g.items.length?'Estimate':'Empty'])
 }
 table.push(['CREW',people,'Total','','','','','','','',(sum/people/100).toFixed(2),(sum/100).toFixed(2),missing?'Partial':'Estimate'])
 const escape=s=>'"'+String(s).replace(/^\s*[=+@-]/,"'$&").replaceAll('"','""')+'"'
 download('NOSMO-crew.csv','\ufeff'+table.map(r=>r.map(escape).join(',')).join('\r\n'),'text/csv;charset=utf-8')
}
async function emailQuote(){
 const lines=['Hello NOSMO, please quote this crew kit.','','Name / company:','Delivery postcode:','']
 let sum=0,missing=0,people=0
 for(const g of team){
  const b=bill(g);sum+=b.total;missing+=b.missing;people+=g.n
  lines.push(g.name+' - '+g.n+(g.n===1?' person':' people'))
  for(const l of b.lines)lines.push('- '+(l.p?.name||l.i.key)+', '+l.i.qty+' per person ('+l.n+' total)'+(l.i.variant?', sizes/colours: '+l.i.variant:'')+(l.i.extra?', extra logo/print':'')+(l.i.tpu?', '+l.i.tpu+' / '+l.note:''))
  if(!b.lines.length)lines.push('- no items chosen yet')
  lines.push('')
 }
 lines.push('People: '+people,'Site guide estimate: '+money(sum,missing))
 const text=lines.join('\n'),mail=body=>'mailto:hello@nosmo.tech?subject='+encodeURIComponent('Crew kit quote - '+people+(people===1?' person':' people'))+'&body='+encodeURIComponent(body)
 let url=mail(text)
 // Some mail apps cut off long mailto links, so long plans travel by clipboard or file.
 if(url.length>1800){
  let body='Hello NOSMO, please quote my crew kit. I have pasted the plan below:\n\n'
  try{await navigator.clipboard.writeText(text);$('status').textContent='Plan copied. Paste it into the email to hello@nosmo.tech.'}
  catch{download('NOSMO-quote.txt',text,'text/plain;charset=utf-8');body='Hello NOSMO, please quote my crew kit. I have attached NOSMO-quote.txt.';$('status').textContent='Plan downloaded. Attach NOSMO-quote.txt to the email to hello@nosmo.tech.'}
  $('status').scrollIntoView({block:'center'})
  url=mail(body)
 }
 location.href=url
}
function loadPlan(o){
 let rows=o.groups
 if(o.version==='crew-09'){
  const keys={'T803':'tr-t803-black','6251':'tr-6251-black-black','awdis-jc001-yellow':'sku:JC001','awdis-jc001-black':'sku:JC001','nosmo-long-sleeve-black':'shop:nosmo-long-sleeve-black'}
  rows=o.list.map(a=>({name:a.name,n:a.num,angle:a.angle,items:a.items.map(p=>({
   key:keys[p.sku]||'sku:'+p.sku,qty:1,extra:p.image!=null||p.brand||p.values.patch!=='0'||p.values.style!=='0',
   variant:(p.sku==='awdis-jc001-yellow'?'Electric Yellow · ':p.sku==='awdis-jc001-black'?'Jet Black · ':'')+p.counts.map((n,k)=>n?n+' '+['XS','S','M','L','XL','2XL'][k]:'').filter(Boolean).join(', ')
  }))}))
 }else if(!['nosmo-crew-10','nosmo-crew-16','nosmo-crew-19','nosmo-crew-22','nosmo-crew-23','nosmo-crew-25'].includes(o.version))throw Error()
 if(!Array.isArray(rows)||!rows.length||rows.length>9)throw Error()
 const clean=rows.map(a=>{
 if(typeof a.name!=='string'||a.name.length>42||!Number.isInteger(a.n)||a.n<1||a.n>9999||!Array.isArray(a.items)||a.items.length>1500)throw Error()
 return {name:a.name,n:a.n,portrait:Number.isInteger(a.portrait)&&a.portrait>=0&&a.portrait<5?a.portrait:undefined,angle:Number.isFinite(a.angle)?a.angle:0,items:a.items.map(i=>{
 if(typeof i.key!=='string'||!i.key||i.key.length>160||!Number.isInteger(i.qty)||i.qty<1||i.qty>999||typeof i.variant!=='string'||i.variant.length>150)throw Error()
 if(i.tpu!==undefined&&(typeof i.tpu!=='string'||i.tpu&&!optionsFor(db.get(i.key)).includes(i.tpu)))throw Error()
 if(i.layers!==undefined){
  const keys=optionsFor(db.get(i.key))
  if(!Array.isArray(i.layers)||i.layers.length>12||!keys.some(k=>presets[k].part==='chest'))throw Error()
  const layers=i.layers.map(l=>{
   if(!keys.includes(l.tpu)||![0,90,180,270].includes(l.turn)||!Number.isInteger(l.scale))throw Error()
   region22(l.tpu,l.scale)
   const {x,y,face}=l.place
   if(!Number.isInteger(x)||!Number.isInteger(y)||![0,1].includes(face)||Math.abs(x)>390||y<245||y>945)throw Error()
   if(presets[l.tpu].part!=='chest')pos19(l.tpu,l.place,l.scale)
   if(l.wrap!==undefined&&typeof l.wrap!=='boolean')throw Error()
   return {tpu:l.tpu,scale:l.scale,turn:l.turn,place:{x,y,face},wrap:wraps25(l)}
  })
  if((layers[0]?.tpu||'')!==i.tpu)throw Error()
  return {key:i.key,qty:i.qty,variant:i.variant,extra:!!i.extra,tpu:i.tpu,layers,place:layers[0]?.place||null,scale:layers[0]?.scale||100}
 }
 return {key:i.key,qty:i.qty,variant:i.variant,extra:!!i.extra,tpu:i.tpu||'',scale:i.tpu?i.scale??100:100,place:pos19(i.tpu,i.place,i.scale)}
 })}
 })
 closeFitting();team=clean;current=0;removed=null;draw()
 $('status').textContent=notice+(o.version==='crew-09'?' Studio 09 quantities and base references imported. Artwork excluded. Confirm exact base models and print charges.':' Plan re-priced at current catalogue rates.')
}
function launch(){
 $('body').hidden=false;$('loading').hidden=true;$('status').textContent=notice
 for(let p of db.values())p.brand=p.brand||p.name.split(' · ')[0].split(' ')[0]
 $('save').onclick=()=>download('NOSMO-plan.json',JSON.stringify({version:team.some(g=>g.items.some(i=>i.layers?.some(wraps25)))?'nosmo-crew-25':team.some(g=>g.items.some(i=>i.layers))?'nosmo-crew-23':team.some(g=>g.items.some(i=>i.tpu))?team.some(g=>g.items.some(i=>i.tpu&&((i.scale||100)!==100||paths22.has(i.tpu.split('-').slice(0,2).join('-')))))?'nosmo-crew-22':'nosmo-crew-19':'nosmo-crew-10',groups:team}),'application/json')
 $('load').onchange=async e=>{try{let f=e.target.files[0];if(!f||f.size>130000000)throw Error();let o=JSON.parse(await f.text());if(confirm('Replace the current groups with this plan?'))loadPlan(o)}catch{$('status').textContent='Invalid crew plan.';$('crew-menu').open=true}finally{$('load').value=''}}
 $('csv').onclick=exportCSV
 for(const q of root.querySelectorAll('.quote'))q.onclick=emailQuote
 $('load-button').onclick=()=>$('load').click()
 $('fitting-close').onclick=()=>{
  closeFitting()
  $('crew-lineup').closest('dialog').scrollTop=0
  $('crew-lineup').children[current]?.focus({preventScroll:true})
  remember20()
 }
 function switchPerson(direction){
  const tab=$('person-tabs').querySelector('[aria-pressed="true"]').dataset.panel
  openFitting((current+direction+team.length)%team.length,tab)
  remember20()
 }
 $('previous-person').onclick=()=>switchPerson(-1)
 $('next-person').onclick=()=>switchPerson(1)
 for(const tab of $('person-tabs').querySelectorAll('button[data-panel]'))tab.onclick=()=>showFittingTab(tab.dataset.panel)
 $('group-name').oninput=event=>{
  const group=team[current], portrait=$('crew-lineup').children[current]
  group.name=event.target.value.trim()||'Group '+(current+1)
  portrait.querySelector('span').textContent=group.name
  portrait.setAttribute('aria-label','Open fitting room for '+group.name)
  $('crew-workspace').setAttribute('aria-label','Fitting room for '+group.name)
  totals()
 }
 $('group-name').onchange=event=>{event.target.value=team[current].name;remember20()}
 $('spin').onclick=()=>{
  team.forEach((group,index)=>{stepPose(group,1);renderCrewPortrait(index)})
  fittingView?.refresh()
  remember20()
 }
 $('new').onclick=()=>{
  if(team.length>=9)return
  closeFitting();team.push({name:'Group '+(team.length+1),n:1,items:[],angle:0})
  current=team.length-1;draw();openFitting(current,'group-settings');remember20()
 }
 $('copy').onclick=()=>{
  if(team.length>=9)return
  const group=structuredClone(team[current])
  group.portrait=portraitFor(group,current);group.name=group.name.slice(0,34)+' · copy';group.n=1
  group.items.forEach(item=>item.variant='')
  closeFitting();team.splice(++current,0,group);draw();openFitting(current,'group-settings');remember20()
 }
 function moveGroup(direction){
  const next=current+direction
  if(!team[next])return
  team.forEach((group,index)=>{group.portrait=portraitFor(group,index)})
  const group=team[current]
  team[current]=team[next];team[next]=group
  closeFitting();current=next;draw();openFitting(current,'group-settings');remember20()
  const move=$('move-'+(direction<0?'left':'right'))
  const focusTarget=move.disabled?$('group-name'):move
  focusTarget.focus()
 }
 $('move-left').onclick=()=>moveGroup(-1)
 $('move-right').onclick=()=>moveGroup(1)
 $('remove').onclick=()=>{
  if(team.length===1)return
  closeFitting();removed=[current,team.splice(current,1)[0]]
  current=Math.min(current,team.length-1);draw();remember20()
 }
 $('undo').onclick=()=>{
  if(removed&&team.length<9){
   closeFitting();current=Math.min(removed[0],team.length);team.splice(current,0,removed[1]);removed=null;draw();remember20()
  }
 }
 $('crew-menu').addEventListener('click',event=>{
  if(event.target.closest('button'))$('crew-menu').open=false
 },{capture:true})
 $('add').onclick=browse20
 $('gallery20').onclick=()=>{remember20();location.href='./multibrand.html'}
 root.querySelector('dialog').addEventListener('close',remember20)
 window.addEventListener('pagehide',remember20)
 window.addEventListener('pageshow',e=>{if(e.persisted)restore20()})
 for(let k of ['empty','example','starter'])$(k).onclick=()=>{if(confirm('Replace all current groups?')){closeFitting();current=0;removed=null;team=k==='empty'?[{name:'Group 1',n:1,angle:0,items:[]}]:k==='starter'?starterCrew():example();draw()}}
 $('tpuStart').onclick=startTPU
 team=starterCrew()
 draw()
}
function reviewKit() {
 const firstGroupWithItems = team.findIndex(group => group.items.length);
 const index = team[current].items.length || firstGroupWithItems < 0 ? current : firstGroupWithItems;
 openFitting(index, 'editor');
 $('add').focus({preventScroll:true});
}

export async function openPlanner(ctx){
 prepare22()
 const openTPU=ctx.openTPU??(new URLSearchParams(location.search).get('tpu')==='1')
 if(host){
  const dialog=root.querySelector('dialog')
  if(!dialog.open)dialog.showModal()
  if(team.length){
   if(ctx.addKey)addShop20(ctx.addKey)
   else if(ctx.openKit)reviewKit()
   else if(openTPU&&!root.querySelector('.designer20[open]'))startTPU()
  }
  return
 }
 host=el('div');document.body.append(host);root=host.attachShadow({mode:'open'});root.innerHTML=html
 const dialog=root.querySelector('dialog');dialog.showModal()
 $('close').onclick=()=>{if(ctx.snapshot)location.href='https://nosmotechnology.co.uk/assets/apparel/crew/';else dialog.close()}
 try{
 await legacy23()
 if(ctx.snapshot){db=new Map(ctx.snapshot.map(p=>[p.key,p]));notice='Saved catalogue snapshot · check the live store for current prices.'}
 else db=await catalogue(ctx)
 launch()
 if(!ctx.snapshot)bindShopGallery()
 restore20()
 const url=new URL(location.href)
 const key=ctx.addKey||url.searchParams.get('addCrew')
 if(key){
  addShop20(key,url.searchParams.get('crewColour'))
  url.searchParams.delete('addCrew');url.searchParams.delete('crewColour');history.replaceState(history.state,'',url)
 }else if(ctx.openKit)reviewKit()
  else if(openTPU)startTPU()
 }catch(err){console.error(err);$('loading').hidden=false;$('loading').textContent='Catalogue failed to load. Reload the shop to retry.'}
}
