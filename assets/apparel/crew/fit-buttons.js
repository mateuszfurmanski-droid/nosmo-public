/* NOSMO Slim / Fit / Daddy cut filter — homepage + product subpages.
   Cut = real garment block, category-relative. Evidence and full table:
   docs/apparel/SLIM-FIT-DADDY.md
   Anchors (size L, half-chest): Fruit SS621 slim tee 53.5 cm (pencarrie.html),
   Gildan GD01 fit tee 55.9 cm (pencarrie.html), Uneek UC301 daddy tee 57.0 cm,
   Uneek UC101 daddy polo 58.5 cm, Uneek UX3/UX4/UC509 fit sweat/hoodie 58.0 cm,
   AWDis JH001 daddy hoodie 61.0 cm (pencarrie.html).
   Homepage own-label bases: Bella+Canvas 3001/3501 and Cotton Heritage M2580
   are retail/regular fit; Comfort Colors 1717 and Gildan 18600 are relaxed/
   classic roomy (Daddy). No Slim own-label style is listed on the homepage yet.
   Selecting a cut re-sorts the whole assortment: matching products first and
   fully available; unavailable products stay visible, blacked out at 60%,
   with grey figures showing their real cut and a graphite padlock. */
(function () {
  var CUT = {"GR11": "fit", "GR21": "fit", "GR31": "fit", "GR51": "fit", "P351": "none", "PS20": "none", "PS53": "none", "PS55": "none", "PS57": "none", "PW21": "none", "PW35": "none", "TRA600": "fit", "TRA650": "fit", "TRA651": "fit", "TRF582": "fit", "TRJ510": "fit", "TRS270": "fit", "TRS280": "fit", "UC101": "daddy", "UC102": "daddy", "UC103": "none", "UC104": "daddy", "UC105": "fit", "UC106": "slim", "UC107": "fit", "UC108": "fit", "UC112": "daddy", "UC113": "daddy", "UC114": "fit", "UC115": "slim", "UC116": "none", "UC117": "fit", "UC121": "fit", "UC122": "fit", "UC123": "fit", "UC124": "fit", "UC125": "fit", "UC126": "slim", "UC127": "fit", "UC128": "slim", "UC201": "daddy", "UC202": "none", "UC203": "daddy", "UC204": "daddy", "UC205": "fit", "UC206": "none", "UC207": "none", "UC211": "slim", "UC212": "fit", "UC217": "fit", "UC301": "daddy", "UC302": "daddy", "UC306": "none", "UC314": "daddy", "UC315": "fit", "UC316": "slim", "UC317": "daddy", "UC318": "slim", "UC319": "slim", "UC320": "fit", "UC402": "daddy", "UC410": "none", "UC501": "daddy", "UC502": "daddy", "UC503": "none", "UC504": "daddy", "UC505": "slim", "UC506": "none", "UC507": "fit", "UC508": "fit", "UC509": "fit", "UC510": "slim", "UC517": "fit", "UC521": "none", "UC522": "fit", "UC601": "daddy", "UC602": "daddy", "UC603": "none", "UC604": "daddy", "UC605": "daddy", "UC606": "none", "UC608": "slim", "UC611": "fit", "UC612": "daddy", "UC613": "slim", "UC617": "fit", "UC620": "daddy", "UC621": "fit", "UC630": "fit", "UC640": "daddy", "UC701": "fit", "UC702": "fit", "UC703": "slim", "UC704": "slim", "UC709": "fit", "UC710": "fit", "UC711": "slim", "UC712": "slim", "UC713": "slim", "UC714": "slim", "UC801": "daddy", "UC802": "daddy", "UC803": "daddy", "UC804": "daddy", "UC805": "daddy", "UC806": "none", "UC807": "daddy", "UC808": "daddy", "UC810": "daddy", "UC812": "daddy", "UC850": "none", "UC851": "none", "UC852": "none", "UC853": "none", "UC901": "fit", "UC902": "daddy", "UC903": "daddy", "UC904": "daddy", "UC905": "slim", "UC906": "fit", "UC907": "daddy", "UX1": "fit", "UX10": "fit", "UX3": "fit", "UX4": "fit", "UX5": "fit", "UX7": "none", "UX8": "none", "UX9": "fit"};
  var NAME_CUT = [
    ['Mandatory 09', 'fit'], ['NOSMO Core Tee', 'fit'],
    ['WorkSuit Heavy Tee', 'daddy'], ['NOSMO Long Sleeve', 'fit'],
    ['NOSMO System Hoodie', 'fit'], ['NOSMO Zip Hoodie', 'daddy']
  ];
  var CUTS = [
    { id: 'slim', label: 'Slim', hint: 'narrow / tailored' },
    { id: 'fit', label: 'Fit', hint: 'regular / muscular' },
    { id: 'daddy', label: 'Daddy', hint: 'roomy / relaxed' }
  ];
  var picker = document.getElementById('shop-cut-picker');
  var selectedPerson = '', corner = document.getElementById('cut-corner');
  var choice = 'all', cards = [], buttons = {}, counts = { slim: 0, fit: 0, daddy: 0 };
  var nextIndex = 0, applying = false, scanQueued = false, statusKey = '';

  function figure(id) {
    var body = {
      slim: 'M15 9 L19 9 L18.4 20 L16.6 20 L16.4 27 L15.2 27 L15 21 L14.8 27 L13.6 27 L13.4 20 L11.6 20 Z',
      fit: 'M10 9 L20 9 L18.6 15 L17.4 20 L16.8 27 L15.4 27 L15 21.4 L14.6 27 L13.2 27 L12.6 20 L11.4 15 Z',
      daddy: 'M10.5 9 L19.5 9 C22 13 22.4 18 20.6 20.6 L17 20.6 L16.8 27 L15.4 27 L15 21.6 L14.6 27 L13.2 27 L13 20.6 L9.4 20.6 C7.6 18 8 13 10.5 9 Z'
    }[id];
    return '<svg viewBox="0 0 30 30" width="18" height="18" aria-hidden="true" focusable="false">' +
      '<circle cx="15" cy="5.2" r="3.1" fill="currentColor"/>' +
      '<path d="' + body + '" fill="currentColor"/></svg>';
  }
  var LOCK = '<svg viewBox="0 0 24 24" width="30" height="30" aria-hidden="true" focusable="false">' +
    '<path d="M7 10V8a5 5 0 0 1 10 0v2" fill="none" stroke="#4a4d45" stroke-width="2.4"/>' +
    '<rect x="5" y="10" width="14" height="10" rx="2" fill="#4a4d45"/>' +
    '<circle cx="12" cy="14.6" r="1.8" fill="#11130f"/><rect x="11.2" y="14.6" width="1.6" height="3" fill="#11130f"/></svg>';

  var style = document.createElement('style');
  style.textContent = [
    '.fit-bar{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:14px 0 6px;padding:10px;border:1px solid #62685b;border-radius:8px;background:#141612}',
    '.fit-bar-label{font-weight:900;letter-spacing:.02em;margin-right:2px}',
    '.fit-bar button{display:inline-flex;align-items:center;gap:7px;min-height:44px;padding:8px 14px;border:1px solid #62685b;border-radius:999px;background:#171914;color:#f2f4ed;font:inherit;font-weight:800;cursor:pointer}',
    '.fit-bar button[aria-pressed="true"]{background:#deff22;color:#171914;border-color:#deff22}',
    '.fit-bar button:focus-visible,.cut-btn:focus-visible{outline:3px solid #deff22;outline-offset:3px}',
    '.cut-figure{position:absolute;top:6px;left:6px;z-index:4;display:grid;place-items:center;width:28px;height:28px;border-radius:2px;color:#11130f;background:#deff22;border:1px solid #deff22;outline:1px solid #080908;pointer-events:none}',
    '.cut-figure svg{width:22px;height:22px;stroke:#080908;stroke-width:1.3;stroke-linejoin:round;paint-order:stroke}',
    '[data-cut].fit-locked .cut-figure{filter:none;background:#252822;border-color:#62685b;color:#b2b6ac}',
    '.fit-status{color:#b2b6ac;font-size:14px;margin:4px 0 10px}',
    '.fit-status a{color:#deff22;font-weight:800}',
    '.cut-row{display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin-top:8px}',
    '.cut-btn{display:inline-flex;align-items:center;gap:4px;padding:5px 9px;border:1px solid #62685b;border-radius:999px;background:transparent;color:#b2b6ac;font:inherit;font-size:12px;font-weight:800}',
    '.cut-btn.is-cut{background:#deff22;color:#171914;border-color:#deff22}',
    '.cut-btn[disabled]{opacity:.38;cursor:not-allowed}',
    '.cut-note{color:#b2b6ac;font-size:12px}',
    '.card,.crew-product,.supplier-preview-card,.catalogue-entry-card{position:relative}',
    '.supplier-preview-card .cut-row{position:absolute;left:8px;bottom:8px;z-index:4;margin:0;background:rgba(23,25,20,.92);border-radius:999px;padding:3px}',
    '.supplier-preview-card .cut-btn{padding:3px 7px}',
    '[data-cut].fit-locked>*{filter:grayscale(1)}',
    '[data-cut] .fit-shade{position:absolute;inset:0;background:rgba(0,0,0,.6);z-index:3;pointer-events:none}',
    '[data-cut] .fit-lock{position:absolute;top:12px;right:12px;z-index:4;background:rgba(23,25,20,.92);border:1px solid #4a4d45;border-radius:10px;padding:7px;display:grid;place-items:center}',
    '[data-cut].fit-locked .cut-row{position:relative;z-index:4}',
    '.supplier-preview-card.fit-locked .cut-row{position:absolute}',
    '[data-cut].fit-locked .cut-btn{color:#9a9e94;border-color:#4a4d45;background:rgba(23,25,20,.92);opacity:1}',
    '[data-cut].fit-locked .cut-btn.is-cut{background:#3a3d36;color:#c9ccc2;border-color:#62685b}',
    '.fit-locked a,.fit-locked button:not(.cut-btn),.fit-locked select,.fit-locked input{pointer-events:none}',
    'a.fit-locked{pointer-events:none}'
  ].join('');
  document.head.append(style);

  function cutFor(card) {
    if (card.dataset.sku && CUT[card.dataset.sku]) return CUT[card.dataset.sku];
    var text = (card.getAttribute('aria-label') || '') + ' ' + card.textContent;
    card.querySelectorAll('[aria-label],[title]').forEach(function (el) {
      text += ' ' + (el.getAttribute('aria-label') || '') + ' ' + (el.getAttribute('title') || '');
    });
    var code = text.match(/\b(UC\d+|UX\d+|TRA\d+|TR[FAJ]\d+|GR\d+|P351|PS\d+|PW\d+)\b/);
    if (code && CUT[code[1]]) return CUT[code[1]];
    for (var i = 0; i < NAME_CUT.length; i++) {
      if (text.indexOf(NAME_CUT[i][0]) !== -1) return NAME_CUT[i][1];
    }
    return 'none';
  }

  function decorate(card) {
    if (card.dataset.fitReady) return;
    card.dataset.fitReady = '1';
    card.dataset.fitIndex = nextIndex++;
    var fit = cutFor(card);
    card.dataset.cut = fit;
    if (picker) {
      var cut = CUTS.find(function (c) { return c.id === fit; });
      if (cut) {
        var badge = document.createElement('span');
        badge.className = 'cut-figure';
        badge.setAttribute('role', 'img');
        badge.setAttribute('aria-label', cut.label + ' cut');
        badge.innerHTML = figure(fit);
        card.append(badge);
      }
      return;
    }
    var isLink = card.tagName === 'A';
    var row = document.createElement(isLink ? 'span' : 'div');
    row.className = 'cut-row';
    row.setAttribute('role', 'group');
    row.setAttribute('aria-label', 'Cut: ' + (fit === 'none' ? 'no Slim, Fit or Daddy cut' : fit));
    CUTS.forEach(function (c) {
      var b = document.createElement(isLink ? 'span' : 'button');
      if (!isLink) b.type = 'button';
      b.className = 'cut-btn' + (c.id === fit ? ' is-cut' : '');
      b.innerHTML = figure(c.id) + c.label;
      if (c.id === fit) {
        b.setAttribute('aria-pressed', 'true');
        b.title = 'This product is cut ' + c.label + ' (' + c.hint + ')';
        if (!isLink) b.addEventListener('click', function () { select(c.id); });
      } else {
        if (!isLink) b.disabled = true;
        b.setAttribute('aria-pressed', 'false');
        b.title = 'Not available in ' + c.label + ' cut';
      }
      row.append(b);
    });
    if (fit === 'none' && !isLink) {
      var note = document.createElement('span');
      note.className = 'cut-note';
      note.textContent = card.dataset.sku ? 'One size / kids — no cut' : 'Cut not confirmed';
      row.append(note);
    }
    var sale = card.querySelector('.card-sale');
    var body = card.querySelector('.body');
    if (sale) {
      var name = sale.querySelector('.card-sale-name');
      if (name && name.nextSibling) sale.insertBefore(row, name.nextSibling);
      else sale.prepend(row);
    } else if (body) {
      var anchor = body.querySelector('.sku');
      if (anchor && anchor.nextSibling) body.insertBefore(row, anchor.nextSibling);
      else body.prepend(row);
    } else {
      card.append(row);
    }
  }

  var status = document.createElement('p');
  status.className = 'fit-status';
  status.setAttribute('aria-live', 'polite');
  var ready = document.querySelector('#shop-ready');

  if (picker) {
    picker.querySelectorAll('button[data-cut-choice]').forEach(function (button) {
      var id = button.dataset.cutChoice;
      if (!button.classList.contains('hero-person')) button.insertAdjacentHTML('beforeend', figure(id));
      button.addEventListener('click', function () {
        if (button.dataset.dragged) { delete button.dataset.dragged; return; }
        var person = button.dataset.person || id;
        if (selectedPerson === person) { selectedPerson = ''; select('all'); }
        else { selectedPerson = person; select(id); }
      });
      (buttons[id] = buttons[id] || []).push(button);
      var spin = button.querySelector('.person-spin');
      if (spin) {
        var startX = 0, angle = 0, base = 0, dragging = false;
        button.addEventListener('pointerdown', function (e) { dragging = true; startX = e.clientX; base = angle; });
        button.addEventListener('pointermove', function (e) {
          if (!dragging) return;
          var dx = e.clientX - startX;
          if (Math.abs(dx) > 6) button.dataset.dragged = '1';
          angle = base + dx * 1.4;
          spin.style.transform = 'rotateY(' + angle + 'deg)';
        });
        ['pointerup','pointercancel','pointerleave'].forEach(function (ev) {
          button.addEventListener(ev, function () { dragging = false; });
        });
      }
    });
    ready.after(status);
  } else {
    var bar = document.createElement('div');
    bar.className = 'fit-bar';
    bar.id = 'fit-filter';
    bar.setAttribute('role', 'group');
    bar.setAttribute('aria-label', 'Choose your cut — the whole assortment changes');
    var label = document.createElement('span');
    label.className = 'fit-bar-label';
    label.textContent = 'Your cut:';
    bar.append(label);
    [{ id: 'all', label: 'All cuts' }].concat(CUTS).forEach(function (c) {
      var button = document.createElement('button');
      button.type = 'button';
      button.dataset.cutChoice = c.id;
      button.setAttribute('aria-pressed', c.id === 'all' ? 'true' : 'false');
      button.addEventListener('click', function () { select(c.id); });
      buttons[c.id] = button;
      bar.append(button);
    });
    var anchor = ready || document.querySelector('.sub');
    if (anchor) anchor.after(bar, status);
    else (document.querySelector('main') || document.body).prepend(bar, status);
  }

  function setHTML(el, html) { if (el.innerHTML !== html) el.innerHTML = html; }
  function updateLabels() {
    if (picker) return;
    setHTML(buttons.all, 'All cuts (' + cards.length + ')');
    CUTS.forEach(function (c) {
      setHTML(buttons[c.id], figure(c.id) + c.label + ' (' + counts[c.id] + ')');
    });
  }

  function apply() {
    Object.keys(buttons).forEach(function (id) {
      (Array.isArray(buttons[id]) ? buttons[id] : [buttons[id]]).forEach(function (b) {
        var on = picker && b.dataset.person ? b.dataset.person === selectedPerson : id === choice;
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
    });
    if (corner) {
      if (choice === 'all') { corner.hidden = true; }
      else {
        corner.hidden = false;
        corner.innerHTML = figure(choice) + '<span>' + choice[0].toUpperCase() + choice.slice(1) + ' cut</span>';
        corner.setAttribute('aria-label', 'Selected cut: ' + choice);
      }
    }
    var grids = new Map();
    cards.forEach(function (card) {
      var grid = card.parentElement;
      if (grid) {
        if (!grids.has(grid)) grids.set(grid, []);
        grids.get(grid).push(card);
      }
      var locked = choice !== 'all' && card.dataset.cut !== choice;
      card.classList.toggle('fit-locked', locked);
      var shade = card.querySelector(':scope > .fit-shade');
      var lock = card.querySelector(':scope > .fit-lock');
      if (locked && !shade) {
        shade = document.createElement('span'); shade.className = 'fit-shade';
        lock = document.createElement('span'); lock.className = 'fit-lock';
        lock.innerHTML = LOCK;
        lock.title = 'Locked — not available in ' + choice + ' cut';
        card.append(shade, lock);
      }
      if (!locked && shade) { shade.remove(); if (lock) lock.remove(); }
      if (picker) {
        card.querySelectorAll('a,button').forEach(function (control) { control.inert = locked; });
      }
      card.querySelectorAll('select,input').forEach(function (el) { el.disabled = locked; });
      card.querySelectorAll('.order,.card-buy').forEach(function (el) {
        if (locked) { el.setAttribute('aria-disabled', 'true'); el.tabIndex = -1; }
        else { el.removeAttribute('aria-disabled'); el.removeAttribute('tabindex'); }
      });
    });
    grids.forEach(function (list, grid) {
      list.sort(function (a, b) {
        var am = choice === 'all' || a.dataset.cut === choice ? 0 : 1;
        var bm = choice === 'all' || b.dataset.cut === choice ? 0 : 1;
        return am - bm || a.dataset.fitIndex - b.dataset.fitIndex;
      });
      var current = list.slice().sort(function (a, b) {
        return Array.prototype.indexOf.call(grid.children, a) -
          Array.prototype.indexOf.call(grid.children, b);
      });
      if (current.some(function (card, i) { return card !== list[i]; })) {
        list.forEach(function (card) { grid.append(card); });
      }
    });
    var key = choice + ':' + counts[choice] + ':' + cards.length;
    if (key !== statusKey) {
      statusKey = key;
      if (picker) status.classList.toggle('sr-only', choice === 'all' || counts[choice] > 0);
      if (choice === 'all') {
        status.textContent = picker ? 'All cuts shown.' : 'Slim, Fit or Daddy — pick a cut and the whole assortment changes.';
      } else if (counts[choice] === 0) {
        status.textContent = 'No ' + choice + ' styles on this page yet — everything here is locked. ';
        var link = document.createElement('a');
        link.href = './uneek.html';
        link.textContent = 'See ' + choice + ' styles in Mandatory Uneek →';
        status.append(link);
        if (choice === 'slim') {
          status.append(document.createTextNode(' '));
          var slimLink = document.createElement('a');
          slimLink.href = './pencarrie.html';
          slimLink.textContent = 'See the Slim SS621 tee in Slim / Fit / Daddy essentials →';
          status.append(slimLink);
        }
      } else {
        status.textContent = counts[choice] + ' products in ' + choice +
          ' cut, shown first. The rest are locked (blacked out) — their grey figures show the cut they really come in.';
      }
    }
  }

  function scan() {
    if (applying) return;
    applying = true;
    cards = Array.prototype.slice.call(document.querySelectorAll(
      '.card,.crew-product,.supplier-preview-card,.catalogue-entry-card'
    )).filter(function (card) { return !card.closest('dialog,template'); });
    cards.forEach(decorate);
    counts = { slim: 0, fit: 0, daddy: 0 };
    cards.forEach(function (c) { if (counts[c.dataset.cut] !== undefined) counts[c.dataset.cut]++; });
    updateLabels();
    apply();
    applying = false;
  }

  function select(next, fromExternal) {
    choice = next;
    if (fromExternal && next === 'all') selectedPerson = '';
    applying = true; apply(); applying = false;
    if (!fromExternal) document.dispatchEvent(new CustomEvent('nosmo:cut', { detail: { cut: next, source: 'people' } }));
  }
  document.addEventListener('nosmo:cut', function (e) {
    if (e.detail && e.detail.source === 'line-range' && e.detail.cut !== choice) select(e.detail.cut, true);
  });

  scan();
  /* Homepage cards are rendered by a module after this script, and footwear /
     catalogue cards re-render on range changes — keep the filter in sync. */
  new MutationObserver(function () {
    if (applying || scanQueued) return;
    scanQueued = true;
    requestAnimationFrame(function () { scanQueued = false; scan(); });
  }).observe(document.body, { childList: true, subtree: true });
})();
