/* NOSMO personalisation per garment.
   Menu mirrors the fulfilling decorator's formula for each model:
   the positions, methods and print areas change per garment.
   Range: Uneek clothing + PenCarrie basics. Menu changes per garment type
   (tee / polo / hoodie / fleece / softshell / shirt / trousers / hi-vis /
   beanie), mirroring decorator position formulas. PPE masks: none.
   Prices are gross (NOSMO is not VAT-registered). Delivery £7.99 per order. */
(function () {
  'use strict';
  var DELIVERY = 7.99;
  var SMALL = 7.99;        /* chest / nape / sleeve, up to 12 x 12 cm, per garment */
  var EMB_SMALL = 9.99;    /* embroidered small position, per garment */
  var A4 = 9.99;           /* A4 front or back print, per garment */
  var A3 = 12.99;          /* A3 back print where the garment size allows, per garment */
  var EMB_SETUP = 24.99;   /* one-off embroidery digitising for a new logo */

  var POS = {
    leftChest:  { label: 'Left chest',  area: 'up to 12 × 12 cm', price: SMALL, small: true },
    rightChest: { label: 'Right chest (name / small logo)', area: 'up to 12 × 12 cm', price: SMALL, small: true },
    nape:       { label: 'Nape (below collar, back)', area: 'up to 12 × 12 cm', price: SMALL, small: true },
    sleeve:     { label: 'Sleeve', area: 'up to 12 × 12 cm', price: SMALL, small: true },
    frontA4:    { label: 'Front print', area: 'A4', price: A4, small: false },
    backA4:     { label: 'Back print', area: 'A4', price: A4, small: false },
    backA3:     { label: 'Large back print', area: 'A3, where garment size allows', price: A3, small: false },
    backSmall:  { label: 'Upper back', area: 'up to 20 cm wide, clear of reflective tape', price: SMALL, small: true },
    leftThigh:  { label: 'Left thigh', area: 'up to 12 × 12 cm', price: SMALL, small: true },
    rightThigh: { label: 'Right thigh', area: 'up to 12 × 12 cm', price: SMALL, small: true },
    capFront:   { label: 'Front of beanie', area: 'embroidered, up to 10 cm wide', price: EMB_SMALL, small: true },
    cuff:       { label: 'Cuff / sleeve', area: 'up to 8 × 8 cm', price: SMALL, small: true }
  };

  /* Per-garment menus — deliberately different, like the decorator's own menu.
     Formula mirrored from the fulfilling decorators: small chest/nape/sleeve
     positions, A4/A3 large prints only where the garment allows, embroidery
     for small positions, hi-vis kept clear of reflective tape with no solid
     back block, waterproof/fleece embroidery-led. Exact placement and area
     are confirmed on the visual proof before payment. */
  var MENU = {
    tee: { methods: ['dtf'], positions: ['leftChest', 'rightChest', 'nape', 'sleeve', 'frontA4', 'backA4', 'backA3'],
      note: 'T-shirt: full print menu. For the back, choose A4 or a larger A3 print where the size allows.' },
    teeKids: { methods: ['dtf'], positions: ['leftChest', 'rightChest', 'nape', 'sleeve', 'frontA4', 'backA4'],
      note: 'Childrens T-shirt: print menu with smaller areas — exact size confirmed on the proof for the size ordered.' },
    polo: { methods: ['dtf', 'embroidery'], positions: ['leftChest', 'rightChest', 'nape', 'sleeve', 'backA4'],
      note: 'Polo shirt: chest, nape and sleeve logos plus an A4 back print. No large front print — the placket and buttons sit in the print area. Embroidery is the classic polo finish.' },
    sweat: { methods: ['dtf', 'embroidery'], positions: ['leftChest', 'rightChest', 'nape', 'sleeve', 'frontA4', 'backA4'],
      note: 'Sweatshirt: chest, nape and sleeve logos plus A4 front or back print, in DTF print or embroidery (small positions).' },
    zipTop: { methods: ['dtf', 'embroidery'], positions: ['leftChest', 'rightChest', 'nape', 'sleeve', 'backA4'],
      note: 'Zip-through top: chest, nape and sleeve logos plus an A4 back print. No front print — the zip runs through the print area.' },
    hoodie: { methods: ['dtf', 'embroidery'], positions: ['leftChest', 'rightChest', 'sleeve', 'frontA4', 'backA4', 'backA3'],
      note: 'Hoodie: chest and sleeve logos, front print above the kangaroo pocket, A4/A3 back print. No nape logo — the hood sits there.' },
    zipHoodie: { methods: ['dtf', 'embroidery'], positions: ['leftChest', 'rightChest', 'sleeve', 'backA4', 'backA3'],
      note: 'Zip hoodie: chest and sleeve logos plus A4/A3 back print. No front print (zip) and no nape logo (hood).' },
    fleece: { methods: ['embroidery'], positions: ['leftChest', 'rightChest', 'nape', 'sleeve'],
      note: 'Fleece: embroidered logos only — print does not sit well on fleece pile. Chest, nape or sleeve.' },
    softshell: { methods: ['embroidery', 'dtf'], positions: ['leftChest', 'rightChest', 'nape', 'sleeve', 'backA4'],
      note: 'Softshell: embroidered chest/nape/sleeve logos, or DTF print including an A4 back print where the fabric allows — confirmed on the proof.' },
    outdoor: { methods: ['embroidery'], positions: ['leftChest', 'rightChest', 'nape'],
      note: 'Outdoor jacket / bodywarmer: small embroidered logos only, so the weatherproof finish is not covered by a large print. Placement confirmed on the proof.' },
    shirt: { methods: ['embroidery', 'dtf'], positions: ['leftChest', 'rightChest', 'cuff'],
      note: 'Shirt: small chest logo or cuff logo, embroidered or printed. No large prints on a formal shirt.' },
    trousers: { methods: ['dtf', 'embroidery'], positions: ['leftThigh', 'rightThigh'],
      note: 'Trousers / shorts: thigh logo, printed or embroidered, clear of pockets and knee-pad pockets.' },
    hivisTop: { methods: ['dtf'], positions: ['leftChest', 'rightChest', 'sleeve', 'backSmall'],
      note: 'Hi-vis top: small printed logos kept clear of the reflective tape, no solid back block — placement confirmed on the proof. The maker’s class rating covers the plain garment, not the printed one.' },
    hivisVest: { methods: ['dtf'], positions: ['leftChest', 'rightChest', 'backSmall'],
      note: 'Hi-vis waistcoat / jacket: small printed logos kept clear of the reflective tape, no solid back block — placement confirmed on the proof. The maker’s class rating covers the plain garment, not the printed one.' },
    tabard: { methods: ['dtf', 'embroidery'], positions: ['leftChest', 'frontA4', 'backA4'],
      note: 'Tabard: chest logo or A4 front/back print.' },
    beanie: { methods: ['embroidery'], positions: ['capFront'],
      note: 'Beanie: embroidered front logo.' }
  };

  function menuFor(name) {
    var n = name.toLowerCase();
    if (/mask/.test(n)) return null;                       /* PPE: no personalisation */
    if (/beanie/.test(n)) return MENU.beanie;
    var kids = /children/.test(n);
    if (/hi-vis/.test(n)) {
      if (/trouser/.test(n)) return MENU.trousers;
      if (/polo|t-shirt/.test(n)) return MENU.hivisTop;
      return MENU.hivisVest;
    }
    if (/tabard/.test(n)) return MENU.tabard;
    if (/trouser|shorts|jog bottoms/.test(n)) return MENU.trousers;
    if (/oxford|poplin|tailored fit shirt/.test(n)) return MENU.shirt;
    if (/fleece/.test(n)) return MENU.fleece;
    if (/soft ?shell/.test(n)) return MENU.softshell;
    if (/outdoor jacket|body ?warmer|active jacket/.test(n)) return MENU.outdoor;
    if (/hood/.test(n)) return /zip/.test(n) ? MENU.zipHoodie : MENU.hoodie;
    if (/polo|rugby/.test(n)) return MENU.polo;
    if (/sweat|cardigan/.test(n)) return /zip|cardigan|jacket/.test(n) ? MENU.zipTop : MENU.sweat;
    if (/t-shirt/.test(n)) return kids ? MENU.teeKids : MENU.tee;
    return null;
  }

  var money = function (n) { return '£' + n.toFixed(2); };

  var style = document.createElement('style');
  style.textContent = [
    '.pers-btn{display:block;width:100%;text-align:center;background:transparent;color:var(--lime,#deff22);border:1px solid var(--lime,#deff22);font:inherit;font-weight:800;padding:11px;border-radius:10px;cursor:pointer}',
    '.pers-btn:hover{background:rgba(222,255,34,.12)}',
    '.pers-btn:focus-visible{outline:3px solid var(--lime,#deff22);outline-offset:2px}',
    '.pers-img{cursor:pointer}',
    'dialog.pers{border:1px solid #44483e;border-radius:16px;background:#171914;color:#f2f4ed;max-width:560px;width:calc(100% - 32px);max-height:92vh;overflow:auto;padding:0}',
    'dialog.pers::backdrop{background:rgba(0,0,0,.72)}',
    '.pers-in{padding:22px;display:flex;flex-direction:column;gap:14px;font-family:Inter,Arial,sans-serif}',
    '.pers-in h3{margin:0;font-size:24px;letter-spacing:-.02em}',
    '.pers-sub{color:#b2b6ac;line-height:1.5;font-size:14px;margin:0}',
    '.pers-pos{display:flex;flex-direction:column;gap:8px}',
    '.pers-pos label,.pers-method label{display:flex;gap:10px;align-items:flex-start;border:1px solid #44483e;border-radius:10px;padding:11px;cursor:pointer;font-size:15px}',
    '.pers-pos input,.pers-method input{width:auto;margin-top:3px;accent-color:#deff22}',
    '.pers-pos .pp{margin-left:auto;font-weight:800;white-space:nowrap}',
    '.pers-pos small{display:block;color:#b2b6ac;font-weight:400}',
    '.pers-method{display:grid;grid-template-columns:1fr 1fr;gap:8px}',
    '.pers-in textarea,.pers-in input[type=text]{width:100%;padding:10px;border:1px solid #62685b;border-radius:9px;background:#11130f;color:#f2f4ed;font:inherit}',
    '.pers-total{font-size:17px;line-height:1.55}',
    '.pers-total strong{color:#deff22}',
    '.pers-order{display:block;text-align:center;background:#deff22;color:#171914;font-weight:850;text-decoration:none;padding:13px;border-radius:10px}',
    '.pers-order[aria-disabled=true]{opacity:.45;pointer-events:none}',
    '.pers-close{align-self:flex-end;background:transparent;border:1px solid #62685b;color:#f2f4ed;border-radius:9px;padding:8px 14px;font:inherit;cursor:pointer}',
    '.pers-fine{color:#b2b6ac;font-size:13px;line-height:1.55;margin:0}',
    '.pers-xmas{color:#f2f4ed;border:1px solid #deff22;border-radius:10px;padding:11px}'
  ].join('');
  document.head.append(style);

  var dialog = document.createElement('dialog');
  dialog.className = 'pers';
  dialog.setAttribute('aria-label', 'Personalise this garment');
  document.body.append(dialog);

  function openPanel(sku, card, menu) {
    var name = card.querySelector('h3').textContent;
    var img = card.querySelector('img');
    var garmentPrice = parseFloat((card.querySelector('.price').textContent.match(/[\d.]+/) || [0])[0]);
    var sizeEl = card.querySelector('.size');
    var qtyEl = card.querySelector('.qty');

    var methodHtml = menu.methods.map(function (m, i) {
      var label = m === 'dtf' ? 'DTF print<small style="display:block;color:#b2b6ac">No setup fee for a new logo</small>'
        : 'Embroidery<small style="display:block;color:#b2b6ac">Small positions only · ' + money(EMB_SETUP) + ' one-off digitising for a new logo</small>';
      return '<label><input type="radio" name="pers-method" value="' + m + '"' + (i === 0 ? ' checked' : '') + '><span>' + label + '</span></label>';
    }).join('');

    var posHtml = menu.positions.map(function (key) {
      var p = POS[key];
      return '<label data-pos="' + key + '"><input type="checkbox" value="' + key + '"><span>' + p.label +
        '<small>' + p.area + '</small></span><span class="pp">' + money(p.price) + '</span></label>';
    }).join('');

    dialog.innerHTML =
      '<div class="pers-in">' +
      '<button type="button" class="pers-close">Close ✕</button>' +
      '<h3>Add your logo — ' + name + '</h3>' +
      '<p class="pers-sub">' + menu.note + '</p>' +
      (img ? '<img src="' + img.src + '" alt="" style="width:100%;max-height:240px;object-fit:contain;background:#fff;border-radius:12px">' : '') +
      '<p class="pers-sub">Tell us the garment colour in the order email — logo colours and placement are confirmed on the proof before you pay. Prices are the full price you pay; no extra charges are added.</p>' +
      '<div class="pers-method" role="radiogroup" aria-label="Decoration method">' + methodHtml + '</div>' +
      '<div class="pers-pos">' + posHtml + '</div>' +
      '<label style="font-size:14px">Your logo / text<textarea class="pers-logo" rows="3" placeholder="Company name, text for the print, logo colours…"></textarea></label>' +
      '<p class="pers-fine">Attach your logo file to the order email. For print we need a vector file (PDF, AI, EPS or SVG) or a transparent PNG (300 dpi or more at print size), with lettering at least 5 mm high; JPG files cannot be used for print. For embroidery send a vector or high-resolution file. We send a visual proof for your approval before production — nothing is printed until you approve it. Repeat order with the same logo and positions: no setup fee again.</p>' +
      '<p class="pers-total"></p>' +
      '<a class="pers-order" href="#" aria-disabled="true">Choose a position first</a>' +
      (new Date() < new Date(2027, 0, 4) ? '<p class="pers-fine pers-xmas"><strong>Christmas 2026:</strong> our decorator is closed from 4pm on 18 December until 4 January. Personalised orders placed now, including up to 18 December, may not be produced until January.</p>' : '') +
      '<p class="pers-fine">Made to order: normally 5–7 working days from proof approval and payment, 10–15 working days at busy times. We confirm the date before you pay. Sizes 3XL–6XL may carry a surcharge, confirmed before payment. Faulty or misprinted garments are replaced.</p>' +
      '</div>';

    var totalEl = dialog.querySelector('.pers-total');
    var orderEl = dialog.querySelector('.pers-order');
    var logoEl = dialog.querySelector('.pers-logo');
    dialog.querySelector('.pers-close').addEventListener('click', function () { dialog.close(); });

    function method() {
      var r = dialog.querySelector('input[name=pers-method]:checked');
      return r ? r.value : 'dtf';
    }
    function chosen() {
      return Array.prototype.slice.call(dialog.querySelectorAll('.pers-pos input:checked')).map(function (c) { return c.value; });
    }
    function posPrice(key) {
      return method() === 'embroidery' ? EMB_SMALL : POS[key].price;
    }
    /* One back print per garment: A3 replaces A4, never both. */
    function oneBackPrint(changed) {
      if (!changed || !changed.checked) return;
      var other = { backA4: 'backA3', backA3: 'backA4' }[changed.value];
      var box = other && dialog.querySelector('.pers-pos input[value=' + other + ']');
      if (box) box.checked = false;
    }
    function update() {
      var m = method();
      /* Embroidery covers small positions only: disable large prints. */
      dialog.querySelectorAll('.pers-pos label').forEach(function (lab) {
        var key = lab.getAttribute('data-pos');
        var box = lab.querySelector('input');
        var off = m === 'embroidery' && !POS[key].small;
        box.disabled = off;
        if (off) box.checked = false;
        lab.style.opacity = off ? '.4' : '1';
        lab.querySelector('.pp').textContent = money(posPrice(key));
      });
      var q = Math.max(1, Math.min(999, parseInt(qtyEl.value, 10) || 1));
      var size = sizeEl.value;
      var keys = chosen();
      var perGarment = keys.reduce(function (s, k) { return s + posPrice(k); }, 0);
      var setup = m === 'embroidery' && keys.length ? EMB_SETUP : 0;
      var total = (garmentPrice + perGarment) * q + setup + DELIVERY;
      totalEl.innerHTML = keys.length
        ? 'Garment ' + money(garmentPrice) + ' + personalisation ' + money(perGarment) + ' per garment' +
          (setup ? ' + ' + money(setup) + ' one-off digitising' : '') +
          ' · Size ' + size + ' · Qty ' + q + '<br>Total incl. £7.99 delivery: <strong>' + money(total) + '</strong>'
        : 'Garment ' + money(garmentPrice) + ' each · Size ' + size + ' · Qty ' + q;
      if (!keys.length) {
        orderEl.textContent = 'Choose a position first';
        orderEl.setAttribute('aria-disabled', 'true');
        orderEl.href = '#';
        return;
      }
      orderEl.textContent = 'Order personalised by email — ' + money(total);
      orderEl.removeAttribute('aria-disabled');
      var lines = [
        'Hello NOSMO,', '',
        'I would like to order personalised:',
        name + ' (' + sku + ') — Mandatory',
        'Garment colour: (state in email)',
        'Size: ' + size,
        'Quantity: ' + q,
        'Method: ' + (m === 'dtf' ? 'DTF print' : 'Embroidery'),
        'Positions:'
      ].concat(keys.map(function (k) {
        return '- ' + POS[k].label + ' (' + POS[k].area + ') — ' + money(posPrice(k)) + ' per garment';
      })).concat([
        'Logo / text: ' + (logoEl.value.trim() || '(attached to this email)'),
        'Garment price: ' + money(garmentPrice) + ' each',
        'Personalisation: ' + money(perGarment) + ' per garment',
        setup ? 'Embroidery digitising (new logo, one-off): ' + money(setup) : 'Setup: free',
        'UK mainland delivery: £7.99',
        'Order total: ' + money(total),
        '', 'Please send a visual proof for approval before production.',
        'I have attached my logo file to this email.',
        '', 'Name:', 'Delivery address:', 'Phone:'
      ]);
      orderEl.href = 'mailto:hello@nosmo.tech?subject=' +
        encodeURIComponent('Personalised order — ' + name + ' (' + sku + ')') +
        '&body=' + encodeURIComponent(lines.join('\n'));
    }
    dialog.onchange = function (e) { oneBackPrint(e.target); update(); };
    logoEl.addEventListener('input', update);
    update();
    if (typeof dialog.showModal === 'function') dialog.showModal();
    else dialog.setAttribute('open', '');
  }

  document.querySelectorAll('.card').forEach(function (card) {
    var nameEl = card.querySelector('h3');
    if (!nameEl) return;
    var menu = menuFor(nameEl.textContent);
    if (!menu) return;
    var sku = card.dataset.sku || '';
    if (!sku) {
      var skuEl = card.querySelector('.sku');
      var m = skuEl && skuEl.textContent.match(/[A-Z]{1,3}\d{2,4}/);
      sku = m ? m[0] : '';
    }
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'pers-btn';
    btn.textContent = 'Add your logo / Personalise';
    var row = card.querySelector('.row');
    if (row) row.before(btn); else card.querySelector('.body').append(btn);
    btn.addEventListener('click', function () { openPanel(sku, card, menu); });
    var img = card.querySelector('img');
    if (img) {
      img.classList.add('pers-img');
      img.title = 'Personalise this garment';
      img.addEventListener('click', function () {
        if (!card.classList.contains('fit-locked')) openPanel(sku, card, menu);
      });
    }
  });
})();
