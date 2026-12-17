/* NOSMO quality-line range on homepage.
   Mandatory = all Mandatory trades workwear (Uneek 115 + PenCarrie essentials + PPE; no healthcare/medical garments),
   Professional = all Professional (Regatta + PenCarrie brands), Quantum = Mateusz-curated.
   Filters combine: line + category + Slim/Fit/Daddy cut.
   Product data is read live from the subpages, so prices/photos stay in sync. */
(function () {
  var CUT = {"GR11": "fit", "GR21": "fit", "GR31": "fit", "GR51": "fit", "P351": "none", "PS20": "none", "PS53": "none", "PS55": "none", "PS57": "none", "PW21": "none", "PW35": "none", "TRA600": "fit", "TRA650": "fit", "TRA651": "fit", "TRF582": "fit", "TRJ510": "fit", "TRS270": "fit", "TRS280": "fit", "UC101": "daddy", "UC102": "daddy", "UC103": "none", "UC104": "daddy", "UC105": "fit", "UC106": "slim", "UC107": "fit", "UC108": "fit", "UC112": "daddy", "UC113": "daddy", "UC114": "fit", "UC115": "slim", "UC116": "none", "UC117": "fit", "UC121": "fit", "UC122": "fit", "UC123": "fit", "UC124": "fit", "UC125": "fit", "UC126": "slim", "UC127": "fit", "UC128": "slim", "UC201": "daddy", "UC202": "none", "UC203": "daddy", "UC204": "daddy", "UC205": "fit", "UC206": "none", "UC207": "none", "UC211": "slim", "UC212": "fit", "UC217": "fit", "UC301": "daddy", "UC302": "daddy", "UC306": "none", "UC314": "daddy", "UC315": "fit", "UC316": "slim", "UC317": "daddy", "UC318": "slim", "UC319": "slim", "UC320": "fit", "UC402": "daddy", "UC410": "none", "UC501": "daddy", "UC502": "daddy", "UC503": "none", "UC504": "daddy", "UC505": "slim", "UC506": "none", "UC507": "fit", "UC508": "fit", "UC509": "fit", "UC510": "slim", "UC517": "fit", "UC521": "none", "UC522": "fit", "UC601": "daddy", "UC602": "daddy", "UC603": "none", "UC604": "daddy", "UC605": "daddy", "UC606": "none", "UC608": "slim", "UC611": "fit", "UC612": "daddy", "UC613": "slim", "UC617": "fit", "UC620": "daddy", "UC621": "fit", "UC630": "fit", "UC640": "daddy", "UC701": "fit", "UC702": "fit", "UC703": "slim", "UC704": "slim", "UC709": "fit", "UC710": "fit", "UC711": "slim", "UC712": "slim", "UC713": "slim", "UC714": "slim", "UC801": "daddy", "UC802": "daddy", "UC803": "daddy", "UC804": "daddy", "UC805": "daddy", "UC806": "none", "UC807": "daddy", "UC808": "daddy", "UC810": "daddy", "UC812": "daddy", "UC850": "none", "UC851": "none", "UC852": "none", "UC853": "none", "UC901": "fit", "UC902": "daddy", "UC903": "daddy", "UC904": "daddy", "UC905": "slim", "UC906": "fit", "UC907": "daddy", "UX1": "fit", "UX10": "fit", "UX3": "fit", "UX4": "fit", "UX5": "fit", "UX7": "none", "UX8": "none", "UX9": "fit"};
  var SOURCES = [
    { page: './uneek.html', line: 'Mandatory', label: 'Uneek' },
    { page: './pencarrie.html', line: 'Mandatory', label: 'Essentials' },
    { page: './ppe.html', line: 'Mandatory', label: 'PPE' },
    { page: './regatta.html', line: 'Professional', label: 'Regatta Professional' },
    { page: './professional.html', line: 'Professional', label: 'Professional' }
  ];
  var section = document.getElementById('line-range');
  if (!section) return;
  var title = section.querySelector('#line-range-title');
  var count = section.querySelector('#line-range-count');
  var catBar = section.querySelector('#line-range-cats');
  var cutBar = section.querySelector('#line-range-cuts');
  var grid = section.querySelector('#line-range-grid');
  var products = [], loaded = false, line = '', category = 'All', cut = 'all';

  function categoryOf(p) {
    var n = p.name.toLowerCase();
    if (p.group === 'tops') return n.indexOf('polo') > -1 ? 'Polos' : 'T-shirts';
    if (p.group === 'sweats') return 'Sweatshirts & hoodies';
    if (p.group === 'fleeces') return 'Fleeces';
    if (p.group === 'jackets') return 'Jackets';
    if (p.group === 'shirts') return 'Shirts';
    if (p.group === 'hivis') return 'Hi-vis';
    if (p.group === 'trousers') return 'Trousers & shorts';
    if (p.group === 'headwear') return 'Headwear';
    if (p.group === 'ppe' || p.group === 'helmets' || p.group === 'eyewear' || p.group === 'respirators') return 'PPE';
    if (n.indexOf('helmet') > -1) return 'PPE';
    if (n.indexOf('beanie') > -1 || n.indexOf('snood') > -1 || n.indexOf('morf') > -1 || n.indexOf(' cap') > -1) return 'Headwear';
    if (n.indexOf('hi-vis') > -1 || n.indexOf('high visibility') > -1 || n.indexOf('waistcoat') > -1) return 'Hi-vis';
    if (n.indexOf('t-shirt') > -1 || n.indexOf('tee') > -1) return 'T-shirts';
    if (n.indexOf('polo') > -1) return 'Polos';
    if (n.indexOf('hoodie') > -1 || n.indexOf('sweatshirt') > -1) return 'Sweatshirts & hoodies';
    if (n.indexOf('fleece') > -1) return 'Fleeces';
    if (n.indexOf('glove') > -1) return 'PPE';
    if (n.indexOf('coverall') > -1) return 'Coveralls';
    if (n.indexOf('base layer') > -1) return 'Base layers';
    if (n.indexOf('trouser') > -1 || n.indexOf('shorts') > -1 || n.indexOf('jog pants') > -1) return 'Trousers & shorts';
    if (n.indexOf('softshell') > -1 || n.indexOf('jacket') > -1 || n.indexOf('gilet') > -1 || n.indexOf('bodywarmer') > -1 || n.indexOf('coat') > -1) return 'Jackets';
    if (n.indexOf('backpack') > -1 || n.indexOf('messenger bag') > -1) return 'Bags';
    if (n.indexOf('shirt') > -1) return 'Shirts';
    return 'Other';
  }
  function cutOf(p) {
    if (p.cut) return p.cut.toLowerCase();
    return CUT[p.sku] || 'none';
  }
  function parse(html, src) {
    var out = [];
    var re = /\{(?:group:'([^']+)',\s*)?sku:'([^']+)',\s*name:"([^"]+)",\s*price:([\d.]+),\s*img:'([^']+)'/g;
    var m;
    while ((m = re.exec(html))) out.push({ group: m[1] || '', sku: m[2], name: m[3], price: +m[4], img: m[5], line: src.line, page: src.page, label: src.label });
    var re2 = /\{"sku":\s*"([^"]+)",\s*(?:"brand":\s*"[^"]+",\s*)?"name":\s*"([^"]+)",\s*"price":\s*([\d.]+),\s*"img":\s*"([^"]+)"[^}]*?(?:"cut":\s*"([^"]+)")?\}/g;
    while ((m = re2.exec(html))) out.push({ group: '', sku: m[1], name: m[2], price: +m[3], img: m[4], cut: m[5] || '', line: src.line, page: src.page, label: src.label });
    var re3 = /\{line:'[^']+',\s*group:'([^']+)',\s*sku:'([^']+)',\s*name:'([^']+)',\s*price:([\d.]+),\s*img:'([^']+)'/g;
    while ((m = re3.exec(html))) out.push({ group: m[1], sku: m[2], name: m[3], price: +m[4], img: m[5], line: src.line, page: src.page, label: src.label });
    return out.filter(function (p) { return p.group !== 'workwear' && !/tunic|scrubs|tabard|healthcare/i.test(p.name); });
  }
  function load() {
    if (loaded) return Promise.resolve();
    loaded = true;
    return Promise.all(SOURCES.map(function (src) {
      return fetch(src.page).then(function (r) { return r.text(); })
        .then(function (html) { products = products.concat(parse(html, src)); })
        .catch(function () {});
    }));
  }
  function chip(bar, label, active, onclick) {
    var b = document.createElement('button');
    b.type = 'button'; b.textContent = label;
    b.setAttribute('aria-pressed', String(active));
    b.addEventListener('click', onclick);
    bar.append(b);
  }
  function render() {
    if (!line) { section.hidden = true; return; }
    section.hidden = false;
    title.textContent = line + ' — full range';
    var inLine = products.filter(function (p) { return p.line === line; });
    if (line === 'Quantum') {
      catBar.replaceChildren(); cutBar.replaceChildren(); grid.replaceChildren();
      count.textContent = 'Quantum is curated personally by Mateusz. New Quantum styles are coming — Mandatory and Professional are fully buyable now.';
      return;
    }
    var cats = ['All'];
    inLine.forEach(function (p) { var c = categoryOf(p); if (cats.indexOf(c) === -1) cats.push(c); });
    if (cats.indexOf(category) === -1) category = 'All';
    catBar.replaceChildren();
    cats.forEach(function (c) {
      var n = c === 'All' ? inLine.length : inLine.filter(function (p) { return categoryOf(p) === c; }).length;
      chip(catBar, c + ' (' + n + ')', category === c, function () { category = c; render(); });
    });
    cutBar.replaceChildren();
    [['all', 'All cuts'], ['slim', 'Slim'], ['fit', 'Fit'], ['daddy', 'Daddy']].forEach(function (pair) {
      var base = category === 'All' ? inLine : inLine.filter(function (p) { return categoryOf(p) === category; });
      var n = pair[0] === 'all' ? base.length : base.filter(function (p) { return cutOf(p) === pair[0]; }).length;
      chip(cutBar, pair[1] + ' (' + n + ')', cut === pair[0], function () { cut = pair[0]; render(); document.dispatchEvent(new CustomEvent('nosmo:cut', { detail: { cut: cut, source: 'line-range' } })); });
    });
    var shown = inLine.filter(function (p) {
      return (category === 'All' || categoryOf(p) === category) &&
             (cut === 'all' || cutOf(p) === cut);
    });
    count.textContent = shown.length + ' of ' + inLine.length + ' ' + line + ' products' +
      (category !== 'All' ? ' · ' + category : '') +
      (cut !== 'all' ? ' · ' + cut[0].toUpperCase() + cut.slice(1) + ' cut' : '') +
      ' — fixed prices, UK delivery £7.99 per order, order by email.';
    grid.replaceChildren();
    shown.forEach(function (p) {
      var a = document.createElement('a');
      a.className = 'line-card'; a.href = p.page;
      a.setAttribute('aria-label', p.name + ' ' + p.sku + ' — view and order');
      var img = document.createElement('img');
      img.src = p.img; img.alt = ''; img.loading = 'lazy';
      var body = document.createElement('span'); body.className = 'line-card-body';
      var sku = document.createElement('small'); sku.textContent = p.label + ' · ' + p.sku + (cutOf(p) !== 'none' ? ' · ' + cutOf(p)[0].toUpperCase() + cutOf(p).slice(1) : '');
      var name = document.createElement('strong'); name.textContent = p.name;
      var price = document.createElement('span'); price.className = 'line-card-price';
      price.textContent = '£' + p.price.toFixed(2);
      body.append(sku, name, price);
      a.append(img, body);
      grid.append(a);
    });
    if (!shown.length) {
      var empty = document.createElement('p');
      empty.textContent = 'No ' + line + ' products in this combination yet — try another category or cut.';
      grid.append(empty);
    }
  }
  function sync() {
    var q = new URLSearchParams(location.search).get('collection') || '';
    var next = { mandatory: 'Mandatory', professional: 'Professional', quantum: 'Quantum' }[q] || '';
    if (next !== line) { line = next; category = 'All'; }
    if (line) load().then(render); else render();
  }
  document.addEventListener('click', function (e) {
    if (e.target.closest && e.target.closest('[data-range]')) setTimeout(sync, 0);
  });
  window.addEventListener('popstate', function () { setTimeout(sync, 0); });
  document.addEventListener('nosmo:cut', function (e) {
    if (e.detail && e.detail.source === 'people') { cut = e.detail.cut; if (line) load().then(render); }
  });
  sync();
})();
