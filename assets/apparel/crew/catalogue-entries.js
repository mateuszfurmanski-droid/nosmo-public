import {markItem} from './item-traits.js';
import { qualityLine } from './quality-lines.js?v=1';

const feed = 'https://nosmo-crew-quotes.mateusz-furmanski.chatgpt.site/api/catalogue';
const partnerOrigin = 'https://nosmo-technology-limited-shop.fourthwall.com';
const clothing = new Set(['T-shirts', 'Polos', 'Long sleeves', 'Hoodies', 'Sweatshirts', 'Vests', 'Jackets']);
const money = new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP' });

function https(value) {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && !url.username && !url.password ? url : null;
  } catch {
    return null;
  }
}

function allowedProduct(item) {
  if (!item || typeof item.name !== 'string' || !Array.isArray(item.photos) ||
      !item.photos.length || !item.photos.every(https)) return false;
  // Quote/no-price catalogue entries are hidden for now; only priced entries are shown.
  if (item.route === 'quote') return false;
  const partner = https(item.purchaseUrl);
  return item.route === 'fourthwall' && partner?.origin === partnerOrigin &&
    /^\/(en-gbp\/)?products\/[a-z0-9-]+\/?$/.test(partner.pathname) &&
    Number.isInteger(item.pricePence) && item.pricePence > 0;
}

function collectionFor(item) {
  const collection = item.collection === 'Essentials' ? 'Mandatory' : item.collection;
  return qualityLine(item.sku, collection);
}

function matches(item, range) {
  return ['Home', 'All'].includes(range) || item.category === range || collectionFor(item) === range ||
    (range === 'Clothing' && clothing.has(item.category)) ||
    (range === 'PPE' && ['Gloves', 'Hi-vis', 'Footwear'].includes(item.category));
}

export function mountCatalogueEntries({ section, grid, dialog, gallery }) {
  let entries = [];
  let trigger;

  function open(item, button) {
    trigger = button;
    const quote = false;
    dialog.querySelector('#catalogue-entry-title').textContent = item.name;
    dialog.querySelector('#catalogue-entry-description').textContent = item.description;
    dialog.querySelector('#catalogue-entry-variants').textContent =
      item.brand + ' · ' + item.sku + ' · Sizes: ' + item.sizes + ' · Colours: ' + item.colours;
    dialog.querySelector('#catalogue-entry-price').textContent = quote
      ? 'Price and availability on request'
      : money.format(item.pricePence / 100);
    const action = dialog.querySelector('#catalogue-entry-action');
    action.textContent = quote ? 'Request a quote' : 'Buy on Fourthwall';
    action.href = quote
      ? 'mailto:hello@nosmo.tech?subject=' + encodeURIComponent('Product enquiry — ' + item.name + ' (' + item.sku + ')')
      : item.purchaseUrl;
    gallery.set(item.name, item.photos);
    dialog.showModal();
    dialog.querySelector('.viewer-body').scrollTop = 0;
  }

  dialog.addEventListener('close', () => trigger?.focus());

  function card(item) {
    const article = document.createElement('article');
    article.className = 'catalogue-entry-card';
    article.dataset.listing = item.id;
    const collection = collectionFor(item);
    if (collection) article.dataset.tier = collection.toLowerCase();
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'photo-zoom';
    button.setAttribute('aria-haspopup', 'dialog');
    button.setAttribute('aria-label', 'View ' + item.name);
    const image = document.createElement('img');
    image.src = item.photos[0];
    image.alt = '';
    image.loading = 'lazy';
    image.decoding = 'async';
    image.referrerPolicy = 'no-referrer';
    const price = document.createElement('span');
    price.className = 'tile-price';
    price.textContent = money.format(item.pricePence / 100);
    button.append(image, price);
    button.addEventListener('click', () => open(item, button));
    article.append(button);
    markItem(article, item);
    return article;
  }

  return {
    render(range) {
      const current = entries.filter(item => matches(item, range));
      grid.replaceChildren(...current.map(card));
      section.hidden = !current.length;
      return current.length > 0;
    },
    searchItems() {
      return entries.map(item => ({
        name: item.name,
        sku: item.sku,
        category: item.category,
        photo: item.photos[0],
        terms: [item.brand, item.description, item.sizes, item.colours].join(' '),
        href: './?' + new URLSearchParams({ listing: item.id })
      }));
    },
    open(id) {
      const article = [...grid.children].find(card => card.dataset.listing === id);
      article?.querySelector('button').click();
    },
    async load(afterLoad) {
      try {
        const response = await fetch(feed, { signal: AbortSignal.timeout(5000) });
        if (!response.ok) return false;
        const data = await response.json();
        if (!Array.isArray(data.products)) return false;
        entries = data.products.filter(allowedProduct);
        afterLoad();
        return true;
      } catch {
        return false; // Keep the existing catalogue visible.
      }
    }
  };
}
