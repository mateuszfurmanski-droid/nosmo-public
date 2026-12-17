import { crewProducts, crewProductImage } from './crew-products.js';

function normalize(value) {
  return String(value ?? '').normalize('NFKD').replace(/\p{M}/gu, '')
    .toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim()
    // Common spellings customers type, applied to queries and listings alike.
    .replace(/\b(?:hi ?vi[sz]|high ?vi[sz](?:ibility)?)\b/g, 'hi vis')
    .replace(/\bknee ?pads?\b/g, 'kneepad')
    .replace(/\bjumpers?\b/g, 'sweatshirt')
    .replace(/\bknives\b/g, 'knife')
    .replace(/\b(?:t shirts?|tshirts?|tee ?shirts?|tees?(?! jays))\b/g,'tshirt');
}

// A plural also finds the singular, matched from the start of a word.
// Not for these: "short" is a sleeve length and "cap" is a boot toe cap.
const pluralOnly = new Set(['shorts', 'caps']);

function has(text, word) {
  return text.includes(word) ||
    (word.length > 3 && word.endsWith('s') && !pluralOnly.has(word) && (' ' + text).includes(' ' + word.slice(0, -1)));
}

function prepare(item) {
  const name = normalize(item.name);
  const sku = normalize(item.sku);
  const identity = [name, sku, normalize(item.category)].join(' ');
  return { item, name, sku, identity, text: identity + ' ' + normalize(item.terms) };
}

function rank(entry, query, words) {
  if (!words.every(word => has(entry.text, word))) return 0;
  if (entry.sku === query || entry.name === query) return 4;
  if (entry.name.includes(query)) return 3;
  if (words.every(word => has(entry.identity, word))) return 2;
  return 1;
}

async function readShopPage(path) {
  const response = await fetch(path, { redirect: 'error', signal: AbortSignal.timeout(6000) });
  if (!response.ok) throw new Error('Shop catalogue unavailable');
  const template = document.createElement('template');
  template.innerHTML = await response.text();
  return template.content;
}

async function multibrandItems() {
  const content = await readShopPage('./multibrand.html');
  return [...content.querySelectorAll('#products article[data-search]')].map(card => {
    const meta = card.querySelector('.meta').textContent;
    const [brand, sku] = meta.split(' · ');
    return {
      name: brand + ' ' + card.querySelector('h2').textContent,
      sku,
      category: card.dataset.category,
      photo: card.querySelector('.product-photo img')?.getAttribute('src'),
      terms: card.dataset.search + ' ' + (card.querySelector('.desc')?.textContent || '') +
        (card.dataset.category === 'Footwear' ? ' boots shoes' : ''),
      href: './multibrand.html?' + new URLSearchParams({ model: card.dataset.search })
    };
  });
}

async function gloveItems() {
  const content = await readShopPage('./gloves.html');
  return [...content.querySelectorAll('#gloves article[id]')].map(card => ({
    name: 'Portwest ' + card.querySelector('h2').textContent,
    sku: card.id,
    category: 'Glove packs',
    photo: card.querySelector('.product-photo img')?.getAttribute('src'),
    terms: card.querySelector('p')?.textContent,
    href: './gloves.html#' + encodeURIComponent(card.id)
  }));
}

// Crew packs live on their own page and are not in any catalogue source.
const crewPacks = [['Cotton T-shirts', 'UC301', 'tee'], ['Piqué polos', 'UC101', 'polo'], ['Crewneck sweatshirts', 'UC203', 'sweatshirt']]
  .map(([garment, sku, key]) => ({
    name: 'Crew pack: ' + garment + ' with your logo',
    sku: 'Uneek ' + sku,
    category: 'Crew packs',
    photo: crewProductImage(crewProducts[key]),
    terms: 'crew pack company logo 5 10 team uniform',
    href: './crew-packs.html?garment=' + key
  }));

function resultTile(item) {
  const row = document.createElement('li');
  const link = document.createElement('a');
  const label = [item.name, item.sku, item.category].filter(Boolean).join(' · ');
  link.href = item.href;
  link.setAttribute('aria-label', label);
  link.title = label;
  const fallback = document.createElement('span');
  fallback.className = 'search-photo-label';
  fallback.textContent = item.name;
  fallback.hidden = Boolean(item.photo);
  link.append(fallback);
  if (item.photo) {
    const photo = document.createElement('img');
    photo.alt = '';
    photo.loading = 'lazy';
    photo.decoding = 'async';
    photo.referrerPolicy = 'no-referrer';
    photo.addEventListener('error', () => {
      photo.remove();
      fallback.hidden = false;
    }, { once: true });
    photo.src = item.photo;
    link.prepend(photo);
  }
  row.append(link);
  return row;
}

export function mountShopSearch({ trigger, dialog, form, list, status, items, loadListings }) {
  const input = form.querySelector('input[type="search"]');
  const entries = [...items, ...crewPacks].map(prepare);
  let phase = 'idle';

  function render() {
    const query = normalize(input.value);
    if (!query) {
      list.replaceChildren();
      status.textContent = '';
      return;
    }

    const words = query.split(' ');
    const matches = entries.map(entry => ({ item: entry.item, score: rank(entry, query, words) }))
      .filter(result => result.score)
      .sort((a, b) => b.score - a.score || a.item.name.localeCompare(b.item.name));
    const seen = new Set();
    const unique = matches.filter(({ item }) => {
      if (seen.has(item.href)) return false;
      seen.add(item.href);
      return true;
    });

    list.replaceChildren(...unique.map(({ item }) => resultTile(item)));

    const count = unique.length + (unique.length === 1 ? ' product' : ' products');
    if (phase === 'loading') {
      status.textContent = 'Searching the shop…';
    } else if (phase === 'partial') {
      status.textContent = (unique.length ? count + '. ' : 'No matches in the available listings. ') +
        'Some listings could not be loaded.';
    } else {
      status.textContent = unique.length ? count : 'No products found.';
    }
  }

  trigger.addEventListener('click', async () => {
    dialog.showModal();
    if (phase !== 'idle') return;
    phase = 'loading';
    render();
    const sources = await Promise.allSettled([multibrandItems(), gloveItems(), loadListings()]);
    for (const source of sources) {
      if (source.status === 'fulfilled') entries.push(...source.value.map(prepare));
    }
    phase = sources.every(source => source.status === 'fulfilled') ? 'ready' : 'partial';
    render();
  });
  input.addEventListener('input', render);
  form.addEventListener('submit', event => {
    event.preventDefault();
    render();
    if (normalize(input.value)) {
      list.scrollTop = 0;
      list.focus({ preventScroll: true });
    }
  });
  list.addEventListener('click', event => {
    if (event.target.closest('a')) dialog.close();
  });
  dialog.addEventListener('close', () => trigger.focus({ preventScroll: true }));
}
