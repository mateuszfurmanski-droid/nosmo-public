import { category, render, sequence, slot, stepPose } from './crew-fit.js?v=1';

const people = [
  ['Labourer', 0],
  ['Joiner', 1],
  ['Plumber', 2],
  ['Manager', 4],
  ['Sparky', 3],
];

export function starterCrew() {
  return people.map(([name, portrait]) => ({ name, portrait, n: 1, angle: 0, items: [] }));
}

export function portraitFor(group, index) {
  return group.portrait ?? people[index % people.length][1];
}

export function bindPortrait(control, rotate, activate) {
  let gesture;

  control.addEventListener('pointerdown', (event) => {
    if (!event.isPrimary || event.button !== 0) return;
    gesture = { start: event.clientX, x: event.clientX, dragged: false };
    control.setPointerCapture(event.pointerId);
  });
  control.addEventListener('pointermove', (event) => {
    if (!gesture || !event.isPrimary || !control.hasPointerCapture(event.pointerId)) return;
    const distance = event.clientX - gesture.x;
    if (Math.abs(distance) < 38) return;
    gesture.dragged = true;
    gesture.x = event.clientX;
    rotate(Math.sign(distance));
  });
  control.addEventListener('pointerup', (event) => {
    if (!gesture || !event.isPrimary) return;
    if (Math.abs(event.clientX - gesture.start) >= 10) gesture.dragged = true;
    if (event.pointerType === 'touch' && !gesture.dragged) {
      gesture = undefined;
      activate();
    }
  });
  control.addEventListener('pointercancel', () => { gesture = undefined; });
  control.addEventListener('click', (event) => {
    if (event.pointerType !== 'touch' && (!gesture?.dragged || event.detail === 0)) activate();
    gesture = undefined;
  });
  control.addEventListener('keydown', (event) => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    rotate(event.key === 'ArrowLeft' ? -1 : 1);
  });
}

export function mountWardrobe({
  viewHost, catalogueHost, group, portrait, catalogue, estimate, look, preview,
  clearPreview, updatePortrait, addToKit, editPrint, supportsPrint,
}) {
  function element(tag, text, className) {
    const node = document.createElement(tag);
    if (text) node.textContent = text;
    if (className) node.className = className;
    return node;
  }
  function action(label, onClick, className) {
    const button = element('button', label, className);
    button.type = 'button';
    button.onclick = onClick;
    return button;
  }

  const view = element('div', '', 'wardrobe-view');
  const canvas = element('canvas');
  canvas.width = 360;
  canvas.height = 845;
  canvas.setAttribute('aria-hidden', 'true');
  const model = element('button', '', 'wardrobe-pose');
  model.type = 'button';
  model.setAttribute('aria-label', 'Zoom portrait. Use arrow keys or swipe to turn.');
  model.setAttribute('aria-pressed', 'false');
  model.append(canvas);
  const caption = element('small');
  caption.setAttribute('role', 'status');
  const reference = element('a');
  reference.target = '_blank';
  reference.rel = 'noopener noreferrer';
  reference.textContent = 'Product photo ↗';
  reference.hidden = true;
  const zoomButton = action('Zoom', toggleZoom);
  const controls = element('div', '', 'wardrobe-controls');
  const left = action('‹', () => turn(-1));
  const right = action('›', () => turn(1));
  left.setAttribute('aria-label', 'Turn left');
  left.title = 'Rotate left';
  right.setAttribute('aria-label', 'Turn right');
  right.title = 'Rotate right';
  controls.append(left, zoomButton, right);
  view.append(model, controls, caption, reference);

  const rail = element('div', '', 'wardrobe-rail');
  const filters = element('div', '', 'wardrobe-filters');
  const search = element('input');
  search.type = 'search';
  search.placeholder = 'Search by name or SKU';
  search.setAttribute('aria-label', 'Search wardrobe');
  const filter = element('select');
  filter.setAttribute('aria-label', 'Clothing category');
  const products = [...catalogue].filter((product) => slot(product) && !product.pack);
  products.sort((a, b) => Number(b.key.startsWith('shop:')) - Number(a.key.startsWith('shop:')) || Number(!!b.img) - Number(!!a.img));
  const categories = new Set(products.map(category));
  filter.add(new Option('All clothing', ''));
  for (const name of new Set([...sequence, ...categories])) {
    if (name && categories.has(name)) filter.add(new Option(name, name));
  }
  filters.append(search, filter);
  const list = element('div', '', 'wardrobe-products');
  const reset = action('Reset preview', () => {
    clearPreview();
    active = undefined;
    zoom = false;
    refresh();
  });
  rail.append(filters, list, reset);

  let active;
  let zoom = false;
  let revision = 0;
  function refresh() {
    reference.hidden = !active?.img;
    if (active?.img) reference.href = active.img;
    else reference.removeAttribute('href');
    zoomButton.textContent = zoom ? 'Full view' : 'Zoom';
    model.setAttribute('aria-pressed', String(zoom));
    for (const card of list.children) {
      const selected = !!active && card.dataset.product === active.key;
      card.classList.toggle('worn', selected);
      card.querySelector('.wardrobe-try')?.setAttribute('aria-pressed', String(selected));
    }
    drawPreview();
    updatePortrait();
  }

  function drawPreview() {
    const request = ++revision;
    const detail = zoom ? slot(active) || true : false;
    render(canvas, look(), portrait, group.angle, detail).then(() => {
      if (request !== revision || !view.isConnected) return;
      caption.textContent = canvas.dataset.view === 'Image unavailable' ? 'Preview unavailable'
        : [canvas.dataset.view, active?.name, 'Illustrative fit'].filter(Boolean).join(' · ');
    });
  }

  function turn(direction) {
    stepPose(group, direction);
    refresh();
  }

  function toggleZoom() {
    zoom = !zoom;
    refresh();
  }

  function tryOn(product) {
    active = product;
    if (product.img) preview(product);
    refresh();
  }

  function populate() {
    list.replaceChildren();
    list.scrollTop = 0;
    const term = search.value.trim().toLowerCase();
    const matches = products.filter((p) => (!filter.value || category(p) === filter.value)
      && [p.key, p.name, p.cat, p.search].join(' ').toLowerCase().includes(term));
    if (!matches.length) list.append(element('p', 'No matching products.'));
    function showBatch(offset) {
      for (const p of matches.slice(offset, offset + 20)) {
        const card = element('article', '', 'wardrobe-product');
        card.dataset.product = p.key;
        const pick = action('', () => tryOn(p), 'wardrobe-try');
        pick.setAttribute('aria-label', 'Try ' + p.name);
        pick.setAttribute('aria-pressed', String(p.key === active?.key));
        if (p.img) {
          const img = element('img');
          img.loading = 'lazy';
          img.alt = '';
          img.referrerPolicy = 'no-referrer';
          img.onerror = () => img.replaceWith(element('small', 'Photo unavailable'));
          img.src = p.img;
          pick.append(img);
        }
        pick.append(element('strong', p.name), element('small', estimate(p)));
        const add = action('Add to kit', () => {
          if (!addToKit(p)) return;
          add.textContent = `In kit ×${group.items.find((item) => item.key === p.key).qty}`;
          tryOn(p);
        });
        add.setAttribute('aria-label', 'Add ' + p.name + ' to kit');
        card.classList.toggle('worn', p.key === active?.key);
        card.append(pick, add);
        if (supportsPrint(p)) {
          card.append(action('Design TPU print', () => {
            const index = group.items.findIndex((item) => item.key === p.key);
            if (index < 0) {
              add.focus();
              caption.textContent = 'Add this garment to the kit to design its TPU print.';
              return;
            }
            editPrint(index);
          }));
        }
        list.append(card);
      }
      if (offset + 20 < matches.length) {
        const more = action('More products', () => {
          more.remove();
          showBatch(offset + 20);
          list.querySelectorAll('.wardrobe-try')[offset + 20]?.focus();
        });
        list.append(more);
      }
    }
    showBatch(0);
  }

  search.oninput = filter.onchange = populate;
  bindPortrait(model, turn, toggleZoom);
  viewHost.replaceChildren(view);
  catalogueHost.replaceChildren(rail);
  populate();
  refresh();
  const resize = new ResizeObserver(([entry]) => {
    const { width, height } = entry.contentRect;
    if (!width || !height) return;
    const scale = Math.min(1800 / width, 1100 / height);
    const pixelWidth = Math.round(width * scale);
    const pixelHeight = Math.round(height * scale);
    if (canvas.width === pixelWidth && canvas.height === pixelHeight) return;
    canvas.width = pixelWidth;
    canvas.height = pixelHeight;
    drawPreview();
  });
  resize.observe(canvas);
  return {
    refresh,
    dispose() {
      revision++;
      resize.disconnect();
    },
  };
}
