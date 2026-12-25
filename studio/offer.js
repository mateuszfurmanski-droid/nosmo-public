(() => {
const EMAIL = 'hello@nosmo.tech'
const plans = [
 ['Subscription','£50','+ £20/month','Setup fee, then monthly',['Choose from our website designs','Single-page website','Personalised colours','Mobile and desktop optimisation','Contact form','WhatsApp and social media links','Domain connection','SSL certificate','Hosting included in subscription','Technical maintenance','Minor content updates']],
 ['Standard','£150','','One-off payment',['Choose from our design collection','Up to five website sections','Your branding and content','Mobile and desktop optimisation','Contact form','WhatsApp and social media links','Google Maps','Photo gallery','Basic SEO','Domain connection and SSL','Website handover']],
 ['Custom','£400','','One-off payment',['Bespoke website design','Up to five pages','Professional logo design','Brand colours and typography','Custom animations and effects','Photo gallery','Content writing assistance','Enquiry and quotation forms','Social media integration','Google Analytics setup','Enhanced on-page SEO','Domain connection and SSL','Business email setup','Two revision rounds']],
 ['Immersive 3D','£1,500','','One-off payment',['Bespoke premium design','Interactive 3D environments','3D product models','Product rotation and zoom','Cinematic camera animation','Interactive presentations','Crystal glass effects','Logo and visual identity','Animated transitions','Optional product configurator','Performance optimisation','Mobile and desktop support','Domain connection and SSL','Three revision rounds']]
]
const extras = [['Logo design','£50'],['Animated logo','£75'],['Promotional video','From £50'],['Additional website page','£35'],['Additional language','From £50'],['Google Business Profile setup','£50'],['Hosting and technical maintenance','£20/month'],['E-commerce website','From £500'],['Product configurator','From £250'],['Bespoke web application','Custom quote']]
const el = id => document.getElementById(id)
const price = p => p[1] + (p[2] ? ' ' + p[2] : '')

el('plans').innerHTML = plans.map((p, i) => {
 const soon = i === 3
 return `<article class="plan${soon ? ' soonPlan' : ''}" style="view-transition-name:plan${i}">
 <button type="button" class="tile" data-open aria-expanded="false" aria-controls="planMore${i}"><small>0${i + 1}</small><strong>${p[0]}</strong>
 <span class="price">${p[1]}${p[2] ? ` <i>${p[2]}</i>` : ''}</span><span class="pay">${p[3]}</span>${soon ? '<span class="soon">Coming soon</span>' : ''}</button>
 <div class="more" id="planMore${i}" hidden><ul>${p[4].map(f => `<li>${f}</li>`).join('')}</ul><button type="button" class="cta" data-plan="${i}">${soon ? 'Register interest' : 'Choose ' + p[0]}</button></div></article>`
}).join('')
el('extrasTable').innerHTML = extras.map(e => `<tr><td>${e[0]}</td><td>${e[1]}</td></tr>`).join('')

const form = el('order'), design = form.elements.design, plan = form.elements.plan
design.add(new Option('Not sure yet', ''))
for (const p of pages) design.add(new Option(p.name, p.name))
plans.forEach((p, i) => plan.add(new Option(`${p[0]} – ${price(p)}${i === 3 ? ' (coming soon)' : ''}`, p[0])))
plan.value = 'Standard'
el('extraChoices').insertAdjacentHTML('beforeend', extras.map(e => `<label><input type="checkbox" name="extra" value="${e[0]} (${e[1]})">${e[0]} – ${e[1]}</label>`).join(''))

const summary = () => {
 const f = new FormData(form), v = k => (f.get(k) || '').trim()
 const chosen = plans.find(p => p[0] === v('plan'))
 return ['Website enquiry – NOSMO Studio','',
  `Package: ${chosen[0]} – ${price(chosen)}`, `Design: ${v('design') || 'Not sure yet'}`,
  `Extras: ${f.getAll('extra').join(', ') || 'none'}`, '',
  `Business: ${v('business')}`, `Name: ${v('name')}`, `Email: ${v('email')}`, `Phone: ${v('phone')}`, '',
  `Changes wanted: ${v('changes') || '-'}`].join('\n')
}
const update = () => { el('summary').textContent = summary() }
form.addEventListener('input', update); update()
// Keep the field being typed in centred in the space between the header and the on-screen keyboard.
const typing = f => f && form.contains(f) && f.matches('textarea,input:not([type=checkbox])')
const touch = matchMedia('(pointer: coarse)')
let fullHeight = innerHeight, centreTimer
const centre = () => {
 const field = document.activeElement
 if (!typing(field)) return
 const view = window.visualViewport
 if (view && view.scale > 1.05) return // the visitor is zooming by hand
 const top = view ? view.offsetTop : 0
 let height = view ? view.height : innerHeight
 // Some browsers do not report the keyboard. On touch screens assume it covers the lower half.
 if (touch.matches && height > fullHeight * .85) height = fullHeight * .5
 const from = Math.max(top, document.querySelector('#front>header').getBoundingClientRect().bottom), to = top + height
 const box = field.closest('label').getBoundingClientRect(), room = to - from
 const target = box.height < room ? from + (room - box.height) / 2 : from + 8
 const move = box.top - target
 if (Math.abs(move) > 4) window.scrollBy({top: move, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'})
}
const centreSoon = ms => { clearTimeout(centreTimer); centreTimer = setTimeout(centre, ms) }
form.addEventListener('pointerdown', () => { if (!typing(document.activeElement)) fullHeight = innerHeight })
form.addEventListener('focusin', e => { if (typing(e.target)) centreSoon(300) })
if (window.visualViewport) visualViewport.addEventListener('resize', () => centreSoon(120))
form.addEventListener('submit', e => {
 e.preventDefault()
 location.href = `mailto:${EMAIL}?subject=${encodeURIComponent('Website enquiry – ' + form.elements.business.value)}&body=${encodeURIComponent(summary())}`
 el('status').textContent = `Your email app should open. Attach your logo and photos, then press Send. Nothing is sent until you do. If it did not open, copy the summary and email it to ${EMAIL}.`
})
el('copy').onclick = async () => {
 try { await navigator.clipboard.writeText(summary()); el('status').textContent = 'Summary copied.' }
 catch { el('status').textContent = 'Could not copy. Select the summary text and copy it.' }
}
const toOrder = () => el('orderTitle').scrollIntoView({behavior: 'smooth'})
// One tile is open at a time. Tapping an open tile closes it.
const toggle = card => {
 const opening = !card.classList.contains('open')
 for (const c of el('plans').children) {
  const on = c === card && opening
  c.classList.toggle('open', on)
  c.querySelector('.tile').setAttribute('aria-expanded', on)
  c.querySelector('.more').hidden = !on
 }
 el('plans').classList.toggle('hasOpen', opening)
}
const still = matchMedia('(prefers-reduced-motion: reduce)')
el('plans').onclick = e => {
 const t = e.target.closest('[data-open]')
 if (t) {
  const card = t.parentElement
  if (document.startViewTransition && !still.matches) document.startViewTransition(() => toggle(card))
  else toggle(card)
  return
 }
 const b = e.target.closest('[data-plan]'); if (!b) return; plan.value = plans[b.dataset.plan][0]; update(); toOrder() }
window.chooseDesign = () => {
 design.value = caption.textContent; update(); opened = false
 history.replaceState(null, '', '#prices'); render(); toOrder()
}
})()
