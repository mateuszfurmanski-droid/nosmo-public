export function mountKitButtons(ctx,add){
 const shoes=new Set(ctx.footwearProducts.filter(ctx.isPublicReference).map(f=>"shoe:"+ctx.footwearSlug(f)))
 // Keep the action outside photo links/buttons. Clothing photos have varying heights.
 const alignKitButtons=new ResizeObserver(entries=>{
  for(const {target} of entries){
   const card=target.closest('.kitCard20')
   const photo=target.querySelector('.tr-photo')||target
   if(card&&photo.offsetHeight)card.style.setProperty('--kit-edge',photo.offsetTop+photo.offsetHeight+'px')
  }
 })
 const link=(card,key)=>{
  if(!card||card.querySelector('.crewAdd20'))return
  const b=document.createElement('button')
  b.textContent='+'
  b.className='crewAdd20'
  b.onclick=e=>{
   e.preventDefault();e.stopPropagation()
   add(typeof key==='function'?key():key)
  }
  b.type='button'
  b.title='Add to kit'
  const image=card.querySelector('.supplier-preview-card,.photo-zoom,.tr-card-open')
  const name=image?.getAttribute('aria-label')||card.querySelector('img')?.alt
  b.setAttribute('aria-label',name?'Add to kit: '+name:b.title)
  card.classList.add('kitCard20')
  if(image&&!card.classList.contains('kitFoot20'))alignKitButtons.observe(image)
  card.append(b)
 }
 const refresh=()=>{
  for(const card of document.querySelectorAll('#order-grid article,#hivis-grid article'))link(card,card.hasAttribute('data-hivis')?'sku:'+card.querySelector('.order-by-email').hash.slice(1):'shop:'+card.id)
  for(const card of document.querySelectorAll('article.tr-card'))link(card,()=>card.querySelector('.colour-dot[aria-pressed=true]')?.dataset.variant)
  for(const card of document.querySelectorAll('.catalogue-entry-card[data-listing]'))link(card,'item:'+card.dataset.listing)
  for(const card of document.querySelectorAll('article.card[data-model]'))link(card,'shop:'+card.dataset.model)
  for(const card of document.querySelectorAll('.crew-product')){
   const key=Object.keys(ctx.crewProducts).find(k=>card.querySelector('a')?.href.endsWith('uneek-'+ctx.crewProducts[k].code.toLowerCase()))
   if(key)link(card,'printed:'+key)
  }
  for(const a of document.querySelectorAll('a.supplier-preview-card')){
   const key='shoe:'+new URL(a.href).searchParams.get('model')
   if(!shoes.has(key)||a.parentElement.classList.contains('kitFoot20'))continue
   const wrap=document.createElement('div');wrap.className='kitFoot20';a.replaceWith(wrap);wrap.append(a);link(wrap,key)
  }
 }
 refresh()
 const observer=new MutationObserver(refresh)
 for(const grid of document.querySelectorAll('#catalogue-entry-grid,.range-grid,#supplier-preview-items'))observer.observe(grid,{childList:true})
}
