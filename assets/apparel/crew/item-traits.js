// Shop navigation symbols, never safety marks. Only exact catalogue identities
// below are eligible. Product titles, fabric colours and price tiers are ignored.
const icons = {
  flame: ['Heat & flame', 'Gorąco i płomień', 'M13 2c1 7 7 8 7 13a8 8 0 0 1-16 0c0-3 2-6 4-7l1 5c4-3 4-8 4-11Zm-1 12c-5 6 0 8 0 8s5-2 0-8Z'],
  arc: ['Electric arc', 'Łuk elektryczny', 'M14 2 4 14h7l-1 8L20 9h-7Z'],
  chemical: ['Limited liquid chemical splash', 'Ograniczona ochrona przed rozpryskami chemikaliów', 'M9 3h6m-5 0v7L4 20q0 1 2 1h12q2 0 2-1l-6-10V3M8 14h8'],
  cold: ['Cold', 'Zimno', 'M12 2v20M3 7l18 10M3 17 21 7M9 4l3 3 3-3M9 20l3-3 3 3M3 11l4-2-1-4m12 14-1-4 4-2M3 13l4 2-1 4M18 5l-1 4 4 2'],
  rain: ['Rain', 'Deszcz', 'M2 13a10 10 0 0 1 20 0H2Zm10 0v6a2 2 0 0 0 4 0M12 1v2'],
  visibility: ['High visibility', 'Widoczność', 'M2 12Q12-3 22 12 12 27 2 12Zm14 0a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z'],
  static: ['Antistatic', 'Antystatyczność', 'M4 4h6m-3-3v6m7-3h6M12 8v7M5 15h14M8 18h8m-6 3h4'],
  cut: ['Cut resistance', 'Odporność na przecięcie', 'm3 17 5-1L19 3l2 2-9 14H3Zm10-6 4 3M2 22h20'],
  contact: ['Contact heat', 'Ciepło kontaktowe', 'M3 20h18M6 16c-5-5 5-6 0-12m6 12c-5-5 5-6 0-12m6 12c-5-5 5-6 0-12'],
  multi: ['Multiple properties', 'Kilka właściwości', 'm12 2 9 5v10l-9 5-9-5V7ZM3 7l9 5 9-5m-9 5v10'],
  set: ['Crew Pack', 'Zestaw Crew Pack', 'M3 7l9-5 9 5-9 5ZM3 12l9 5 9-5M3 17l9 5 9-5']
};
const portwest = 'https://www.portwest.com/products/view/';
const evidence = new Map([
  ['MASCOT/21019-292-17010', ['https://mascotworkwear.co.uk/product/mascot-accelerate-multisafe-21019-292', {
    chemical:'EN 13034 · Type 6', flame:'EN ISO 11612 · A1 B1 C1 E2 F1',
    arc:'EN 61482-1-2 · APC 2', cold:'EN 342', rain:'EN ISO 24232 · 4-1-X',
    visibility:'EN ISO 20471 · Class 3', static:'EN 1149-5'
  }]],
  ['PORTWEST/PW382', [portwest + 'PW382', {visibility:'EN ISO 20471 · Class 2', rain:'EN 343 · 3:1 X', cold:'EN 342'}]],
  ['PORTWEST/PW381', [portwest + 'PW381', {visibility:'EN ISO 20471 · Class 2'}]],
  ['PORTWEST/S170', [portwest + 'S170/ORR', {visibility:'EN ISO 20471 · Class 2'}]],
  ['PORTWEST/A146', [portwest + 'A146', {cold:'EN 511 · X2X'}]],
  ['PORTWEST/A625', [portwest + 'A625/', {cut:'EN 388 · D', contact:'EN 407 · X1XXXX'}]],
  ['UNEEK/UC810', ['https://www.uneekclothing.com/products/UC810', {visibility:'EN ISO 20471 · Class 2'}]]
]);
for (const [tone, colour] of Object.entries({
  'YELLOW-BLACK':'YBR', 'ORANGE-BLACK':'OBR', 'YELLOW-NAVY':'YNR', 'ORANGE-NAVY':'ONR'
})) {
  evidence.set('PORTWEST/TR-T501-' + tone, [portwest + 'T501/' + colour, {visibility:'EN ISO 20471 · Class 2'}]);
}
const packs = new Set(['UNEEK/UC301','UNEEK/UC101','UNEEK/UC203']);
export function itemTraits({brand, sku, pack}) {
  if (typeof brand !== 'string' || typeof sku !== 'string') return null;
  const key = brand.trim().toUpperCase() + '/' + sku.trim().toUpperCase();
  const [url, standards = {}] = evidence.get(key) || [];
  const traits = Object.keys(standards);
  const frame = traits.length > 1 ? 'multi' : traits[0];
  if (pack === true && packs.has(key)) traits.push('set');
  if (!traits.length) return null;
  return {frame:frame || 'set', traits, standards, url};
}

const pl = () => document.documentElement.lang === 'pl';
const label = code => icons[code][pl() ? 1 : 0];
function el(tag, cls, text) {
  const node = document.createElement(tag);
  node.className = cls;
  if (text) node.textContent = text;
  return node;
}
function symbol(code) {
  const icon = el('span','trait-glyph');
  icon.dataset.tone = code;
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns,'svg');
  svg.setAttribute('aria-hidden','true');
  svg.setAttribute('viewBox','0 0 24 24');
  const path = document.createElementNS(ns,'path');
  path.setAttribute('d',icons[code][2]);
  svg.append(path);
  icon.append(svg);
  return icon;
}
function row(code, standard) {
  const item = el('li','trait-row');
  const title = el('span','',label(code));
  if (standard) title.append(el('small','',standard));
  item.append(symbol(code),title);
  return item;
}
function details(product, info) {
  const dialog = el('dialog','trait-dialog');
  dialog.setAttribute('aria-labelledby','trait-product');
  const heading = el('h2','',product.brand + ' · ' + product.sku);
  heading.id = 'trait-product';
  const close = el('button','trait-close','×');
  close.type = 'button';
  close.setAttribute('aria-label',pl() ? 'Zamknij' : 'Close');
  close.onclick = () => dialog.close();
  const list = el('ul','trait-list');
  for (const code of info.traits) list.append(row(code,info.standards[code]));
  dialog.append(close, heading, list);
  if (info.url) {
    dialog.append(el('p','',pl()
      ? 'Sprawdź rozmiar, kolor, ograniczenia i instrukcję producenta dla danego wariantu. Ikony służą do przeglądania oferty.'
      : 'Check the exact size, colour, limitations and manufacturer instructions. Icons are for browsing only.'));
    const source = el('a','',pl() ? 'Dokumentacja producenta ↗' : 'Manufacturer specifications ↗');
    source.href = info.url;
    source.target = '_blank';
    source.rel = 'noopener noreferrer';
    dialog.append(source);
  } else {
    dialog.append(el('p','',pl() ? 'Pakiety z logo firmy po 5 lub 10 sztuk.' : 'Company logo packs of 5 or 10 garments.'));
  }
  document.body.append(dialog);
  dialog.addEventListener('close', () => dialog.remove(), {once:true});
  dialog.showModal();
}
export function markItem(card, product) {
  card.querySelector(':scope > .trait-button')?.remove();
  delete card.dataset.itemFrame;
  const info = itemTraits(product);
  if (!info) return;
  card.dataset.itemFrame = info.frame;
  const button = el('button','trait-button');
  button.type = 'button';
  button.title = info.traits.map(label).join(' · ');
  button.setAttribute('aria-label', product.sku + ' · ' + button.title);
  button.setAttribute('aria-haspopup','dialog');
  button.append(symbol(info.frame));
  if (info.traits.length > 1) button.append(el('span','trait-count',String(info.traits.length)));
  button.addEventListener('click', event => {
    event.stopPropagation();
    details(product,info);
  });
  card.append(button);
}
export function mountKey(nav) {
  const key = el('details','trait-key');
  const summary = el('summary','', 'Item colours & symbols');
  summary.prepend(symbol('multi'),symbol('set'));
  const list = el('ul','trait-list');
  for (const code of ['multi','set','flame','arc','chemical','cold','rain','visibility','static','cut','contact']) list.append(row(code));
  key.append(summary, list, el('p','', 'Tap a symbol on an item to see its details. A plain frame means no properties are listed here.'));
  nav.after(key);
}
