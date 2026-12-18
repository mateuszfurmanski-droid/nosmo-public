import { attachToShop } from "./embed.js?v=7";
import { productData } from "./product-data.js";
import { markItem } from "../item-traits.js";
import "./catalog.js";
import { addToKit, kitLines, removeFromKit } from "./kit.js";

(() => {
  "use strict";

  const { models, collections, salonDoor, salonCounter, salonGarments, workshop, products } = window.nosmoCatalog;
  const byId = id => document.getElementById(id);
  const embedded = attachToShop();
  const scrollHost = embedded?.host || window;
  const focusStage = () => embedded ? embedded.focusStage() : window.scrollTo(0, 0);
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const compactView = matchMedia("(max-width: 920px), (pointer: coarse)");
  const modelIds = Object.keys(models);
  const stationIds = Object.keys(workshop);
  const productById = new Map(products.map(product => [product.id, product]));
  const money = new Intl.NumberFormat("pl-PL", { style: "currency", currency: "GBP" });
  const tileMoney = new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" });
  // Studio bases and the original chest-artwork crops from the NOSMO catalogue.
  const studioPrints = {
    "nosmo-core-tee-black": ["core",346,211,132,36,50,34,31,-4],
    "nosmo-long-sleeve-black": ["long",325,216,93,19,50,34,23,0],
    "nosmo-system-hoodie-black": ["hoodie",326,204,90,22,50,37,22,0],
    "nosmo-zip-hoodie-black": ["zip",366,230,45,23,63,38,11,0],
    "worksuit-heavy-tee-black": ["heavy",314,196,115,29,50,35,28,4]
  };
  const baseReviews = {
    "Bella+Canvas 3001": "4.65 (256)", "Bella+Canvas 3501": "4.6 (10)",
    "Comfort Colors": "4.66 (133)", "Cotton Heritage": "4.62 (88)", "Gildan": "4.41 (22)"
  };
  const fittings = new Map();
  const orderKey = "nosmo-shop-v1";
  const wardrobeKey = "nosmo-showroom-outfits";
  const salonStill = byId("salon-background");
  const workshopStill = byId("workshop-background");
  const embeddedScenes = new Map([salonStill, workshopStill].map(scene => [scene, scene.getAttribute("src")]));
  const filmKey = "nosmo-entry-seen";
  const motionKey = "nosmo-motion";
  const entry = byId("entry-video");
  const workshopFilm = byId("workshop-video");
  const salonScene = byId("salon-scene");
  const scenePicture = byId("salon-world");
  const workshopPicture = byId("workshop-world");
  const salonPoints = byId("salon-points");
  const salonWardrobe = byId("salon-wardrobe");
  const salonOutfits = new Map();
  const clothPatch = document.createElement("canvas");
  const materialSample = document.createElement("canvas");
  materialSample.width = materialSample.height = 48;
  const delivery = byId("courier-delivery");
  const courierTransfer = byId("courier-transfer");
  const portrait = byId("fitting-portrait");
  const fittingCanvas = byId("fitting-canvas");
  const fittingPhoto = byId("fitting-photo");
  const rackPhoto = byId("rack-preview");
  const custom = byId("customize");
  const customProduct = byId("custom-product");
  const customSize = byId("custom-size");
  const customPlacement = byId("custom-placement");
  const customVendorSize = byId("custom-vendor-size");
  const cart = byId("cart");
  const productPreview = byId("product-preview");
  const fitting = byId("fitting");
  const gallery = byId("product-gallery");
  const selection = byId("selection");
  const poseHint = byId("turn-hint");
  let drag = null;
  let detailsOpen = false;
  let listOffset = 0;
  const startDziadek = [.265, .966];
  const startMono = [.507, .941];
  const headings = ["s", "se", "e", "ne", "n", "nw", "w", "sw"];
  const actors = {
    dziadek: { sprite: "grandpa", scale: 1.25 },
    mono: { sprite: "mono", scale: .7 },
    "salon-courier": { sprite: "courier", scale: 1.35 }
  };
  const courierHome = [.241, .912];
  const courierPatrol = [[.335, .855], [.464, .765], [.494, .627], [.45, .535], [.415, .639], [.389, .759], [.295, .889], courierHome];
  const preloaded = new Set();
  const actorFrames = new Map();
  let courierPosition = courierHome;
  let courierFrame = 0;
  let courierTime = 0;
  let courierLeg = null;
  let managerSeated = false;
  let managerTimer = 0;
  let managerContour;
  let deliveryOrder = null;
  let deliveryOrigin = null;
  let portraitRevision = 0;
  let route = "";
  let previousRoom = "salon";
  let fittingReturn = "salon";
  let workshopHint = null;
  let technique = "";
  let animationFrame = 0;
  let arrivalTimer = 0;
  let cameraFlight = null;
  let lastStationClick = { key: "", time: -Infinity };
  let toastTimer;
  let motionOverride = readStorage("sessionStorage", motionKey, null);
  let items = readLocalItems();
  const savedLooks = readStorage("sessionStorage", wardrobeKey, {});
  const wardrobeSlots = ["top", "leg", "foot"];
  const rememberedLooks = Object.fromEntries(modelIds.map(id => [id, Object.fromEntries(
    wardrobeSlots.flatMap(slot => {
      const product = productById.get(savedLooks?.[id]?.[slot]);
      return product && wardrobeSlot(product) === slot ? [[slot, product.id]] : [];
    }))]));
  function readLocalItems() {
    const saved = readStorage("localStorage", orderKey, []);
    if (!Array.isArray(saved)) return [];
    return saved.filter(item => item && (item.product === "own" || productById.has(item.product)) &&
      Number.isInteger(item.qty) && item.qty > 0 && typeof item.size === "string" &&
      (!item.technique || Object.hasOwn(workshop, item.technique)));
  }

  function readStorage(store, key, fallback) {
    try { return JSON.parse(window[store].getItem(key)) ?? fallback; } catch { return fallback; }
  }

  function writeStorage(store, key, value) {
    try { window[store].setItem(key, JSON.stringify(value)); } catch { /* The shop still works for this visit. */ }
  }

  function motionAllowed() {
    return motionOverride ?? !reduced.matches;
  }

  function renderMotionControl() {
    const control = byId("toggle-motion");
    const text = motionAllowed() ? "Ogranicz animacje" : "Włącz animacje";
    control.querySelector("span").textContent = text;
    control.setAttribute("aria-label", text);
    control.title = text;
    document.documentElement.dataset.motion = motionAllowed() ? "on" : "off";
    if (deliveryOrder && !motionAllowed()) finishDelivery();
    if (route === "salon") runCourier();
  }

  function el(tag, className, content) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (content !== undefined) node.textContent = content;
    return node;
  }

  function icon(key) {
    const node = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    const use = document.createElementNS(node.namespaceURI, "use");
    use.setAttribute("href", "#" + key);
    node.setAttribute("aria-hidden", "true");
    node.append(use);
    return node;
  }

  function sceneMap(room, viewBox, zones) {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    const svgEl = tag => document.createElementNS(svg.namespaceURI, tag);
    svg.setAttribute("viewBox", viewBox);
    svg.setAttribute("preserveAspectRatio", "none");
    svg.classList.add("scene-map");
    const defs = svgEl("defs");
    svg.append(defs);
    for (const [index, [target, zone]] of zones.entries()) {
      const path = svgEl("path");
      path.id = room + "-contour-" + index;
      path.setAttribute("d", zone.outline);
      path.setAttribute("pathLength", "100");
      path.setAttribute("vector-effect", "non-scaling-stroke");
      defs.append(path);
      if (target.route === "postac/manager") managerContour = path;

      const area = svgEl("a");
      area.setAttribute("href", "#" + (target.route || room));
      area.setAttribute("aria-label", zone.name);
      area.classList.add("pulse-area");
      Object.assign(area.dataset, target);
      area.style.setProperty("--pulse-delay", (index * .18) + "s");
      if (zone.color) area.style.setProperty("--pulse-color", zone.color);
      if (!target.route) {
        area.setAttribute("role", "button");
        area.addEventListener("keydown", event => {
          if (event.key !== " ") return;
          event.preventDefault();
          area.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true }));
        });
      }

      const contour = className => {
        const use = svgEl("use");
        use.setAttribute("href", "#" + path.id);
        use.setAttribute("aria-hidden", "true");
        use.classList.add(className);
        return use;
      };
      const comet = svgEl("g");
      comet.classList.add("pulse-comet");
      const segments = [[12.5, 4, .10], [9, 3.5, .22], [6, 3, .38], [3, 3, .58], [0, 3, .85]];
      for (const [lag, span, opacity] of segments) {
        const segment = contour("pulse-tail");
        segment.style.setProperty("--tail-lag", lag);
        segment.style.setProperty("--tail-span", span);
        segment.setAttribute("opacity", opacity);
        comet.append(segment);
      }
      comet.append(contour("pulse-spark"));
      area.append(contour("pulse-border"), contour("pulse-afterglow"), comet);
      svg.append(area);
    }
    return svg;
  }

  function button(content, className, label) {
    const result = el("button", className, content);
    result.type = "button";
    if (label) result.setAttribute("aria-label", label);
    return result;
  }

  function link(content, href, className) {
    const result = el("a", className, content);
    result.href = href;
    if (embedded) result.target = "_top";
    return result;
  }

  function watchImage(image, fallback, failed) {
    if (!fallback && !failed) return;
    const recover = () => {
      if (fallback && image.getAttribute("src") !== fallback) {
        image.src = fallback;
      } else {
        image.removeEventListener("error", recover);
        failed?.();
      }
    };
    image.addEventListener("error", recover);
    if (image.getAttribute("src") && image.complete && !image.naturalWidth) recover();
  }

  function photo(src, alt = "", fallback, failed) {
    const result = el("img");
    result.alt = alt;
    result.decoding = "async";
    watchImage(result, fallback, failed ? () => failed(result) : undefined);
    result.src = src;
    return result;
  }

  function roomPhoto(room) {
    const source = room.getAttribute("src");
    const embedded = embeddedScenes.get(room);
    return photo(source, "", source === embedded ? room.dataset.fallback : embedded);
  }

  function loadRoomPhoto(room) {
    const embedded = embeddedScenes.get(room);
    const recover = () => {
      const source = room.getAttribute("src");
      if (source === room.dataset.fallback) return;
      room.src = source === embedded ? room.dataset.fallback : embedded;
    };
    room.addEventListener("error", recover);
    if (room.complete && !room.naturalWidth) recover();
    if (compactView.matches || navigator.connection?.saveData) return;

    const detail = photo(room.dataset.detail, "", room.dataset.preview);
    detail.addEventListener("load", () => { room.src = detail.getAttribute("src"); }, { once: true });
  }

  function choice(title, caption, src, glyph) {
    const result = button(undefined, "room-option");
    const label = el("span");
    label.append(el("strong", "", title), el("small", "", caption));
    const thumb = src ? photo(src) : el("span", "option-symbol");
    if (!src) thumb.append(icon(glyph));
    result.append(thumb, label);
    return result;
  }

  function initPoints() {
    const salonZones = [
      ...Object.entries(collections).map(([key, rack]) => [{ route: "kolekcja/" + key }, rack]),
      [{ route: "warsztat" }, salonDoor],
      [{ action: "cart" }, salonCounter],
      ...Object.entries(models).map(([key, model]) => [{ route: "postac/" + key }, model])
    ];
    salonPoints.append(sceneMap("salon", "0 0 1280 720", salonZones));
    const roster = byId("roster");
    for (const [key, model] of Object.entries(models)) {
      const card = choice(model.name, model.hint, "assets/" + key + "-thumb.webp");
      card.classList.add("model-option");
      card.dataset.route = "postac/" + key;
      card.append(icon("profile-" + key));
      roster.append(card);
    }
    for (const [key, rack] of Object.entries(collections)) {
      const card = button(rack.name, "");
      card.dataset.route = "kolekcja/" + key;
      byId("rack-shortcuts").append(card);
    }
    const workshopLink = choice("Warsztat", "Personalizacja", "", "door");
    workshopLink.classList.add("workshop-link");
    workshopLink.dataset.route = "warsztat";
    roster.append(workshopLink);

    const stations = Object.entries(workshop).map(([key, station]) => [{ technique: key }, station]);
    byId("workshop-points").append(sceneMap("warsztat", "0 0 1672 941", stations));
    for (const [key, machine] of Object.entries(workshop)) {
      const card = choice(machine.name, machine.sign, "assets/station-" + key + ".webp");
      card.dataset.technique = key;
      byId("workshop-tools").append(card);
    }
  }

  function parseRoute(hash) {
    const clean = hash.replace(/^#/, "");
    const [kind, id] = clean.split("/");
    if (kind === "postac" && Object.hasOwn(models, id)) return "postac/" + id;
    if (kind === "kolekcja" && Object.hasOwn(collections, id)) return "kolekcja/" + id;
    return kind === "warsztat" ? "warsztat" : "salon";
  }

  function cameraPose(point, scale = 3.15) {
    return `scale(${scale}) translate(${50 - point[0]}%, ${50 - point[1]}%)`;
  }

  function sceneModel(id) {
    return id === "manager" && managerSeated ? models.manager.seated : models[id];
  }

  function navigate(next, options = {}) {
    if (deliveryOrder) finishDelivery(false);
    if (next === route) {
      cameraFlight?.cancel();
      if (next === "salon") finishIntro(false);
      return;
    }
    const before = route;
    const [beforeKind, beforeId] = before.split("/");
    const [kind, id] = next.split("/");
    cameraFlight?.cancel();
    finishIntro(false);
    const doorFlight = kind === "warsztat" && before && !options.skipFilm;
    const focus = doorFlight ? salonDoor : sceneModel(id) || collections[id];
    if (motionAllowed() && !options.instant && focus && (before === "salon" || doorFlight)) {
      let target = scenePicture;
      let overlay;
      if (before !== "salon") {
        overlay = el("div", "camera-trip");
        target = roomPhoto(salonStill);
        overlay.append(target);
        byId("fitting").append(overlay);
      }
      const origin = overlay ? cameraPose((sceneModel(beforeId) || collections[beforeId])?.point || salonDoor.point, 1.65) : "none";
      const flight = target.animate([{ transform: origin }, { transform: cameraPose(focus.point, doorFlight ? 4.15 : 3.15) }], {
        duration: doorFlight ? 620 : 400, easing: "cubic-bezier(.34,.12,.26,1)", fill: "forwards"
      });
      cameraFlight = flight;
      flight.finished.then(() => {
        if (cameraFlight !== flight) return;
        flight.cancel();
        navigate(next, { ...options, instant: true });
      }).catch(() => {}).finally(() => overlay?.remove());
      return;
    }
    if (next === "warsztat" && before) previousRoom = before;
    if (kind === "postac" && beforeKind === "kolekcja") fittingReturn = before;
    if (kind === "postac" && before === "salon") fittingReturn = "salon";
    if (before === "warsztat") closeWorkshop();
    drag = null;
    detailsOpen = false;
    route = next;
    if (location.hash !== "#" + next) {
      try {
        if (embedded) history.replaceState(null, "", "#" + next);
        else history.pushState(null, "", "#" + next);
      } catch { location.hash = next; }
    }
    const inFitting = kind === "postac" || kind === "kolekcja";
    byId("salon").hidden = kind !== "salon";
    byId("warsztat").hidden = kind !== "warsztat";
    byId("fitting").hidden = !inFitting;
    byId("replay").hidden = kind !== "salon";
    const back = byId("back-button");
    back.disabled = kind === "salon";
    embedded?.update();
    const backLabel = kind === "postac" && fittingReturn.startsWith("kolekcja/") ? "Wróć do kolekcji" : "Wstecz";
    back.title = backLabel;
    back.setAttribute("aria-label", backLabel);
    byId("room-title").textContent = inFitting ? kind === "postac" ? "Przymierzalnia" : collections[id].name :
      kind === "warsztat" ? "Warsztat personalizacji" : "Salon sprzedaży";
    byId("room-icon").querySelector("use").setAttribute("href", kind === "warsztat" ? "#spark" : "#shirt");
    document.querySelectorAll(".room-nav a").forEach(anchor => {
      if (anchor.dataset.route === (kind === "warsztat" ? "warsztat" : "salon")) anchor.setAttribute("aria-current", "page");
      else anchor.removeAttribute("aria-current");
    });
    if (inFitting) {
      renderFitting();
      if (beforeKind === "postac" && kind === "postac") travelInFitting(sceneModel(beforeId).point, sceneModel(id).point);
      else if (kind === "postac" && motionAllowed()) {
        fittingPhoto.classList.remove("turn");
        requestAnimationFrame(() => fittingPhoto.classList.add("turn"));
      }
    }
    if (kind === "warsztat") {
      preloadActors("grandpa", "grandpa-step", "mono", "mono-load");
      resetWorkshop();
      if (before && !options.skipFilm) showWorkshopFilm();
    }
    if (kind === "salon") runCourier();
    else stopCourier();
    if (before) {
      byId("room-title").focus({ preventScroll: true });
      focusStage();
    }
  }

  function goBack() {
    if (detailsOpen) {
      closeDetails();
      return;
    }
    if (route === "warsztat" && !byId("technique-detail").hidden) {
      resetWorkshop();
      return;
    }
    const destination = route === "warsztat" ? previousRoom : route.startsWith("postac/") ? fittingReturn : "salon";
    navigate(destination, { skipFilm: true });
  }

  function cycleModel(direction) {
    const id = route.split("/")[1];
    const index = modelIds.indexOf(id);
    if (index < 0) return;
    navigate("postac/" + modelIds[(index + direction + modelIds.length) % modelIds.length]);
  }

  function travelInFitting(from, to) {
    if (!motionAllowed()) return;
    document.querySelector(".camera-trip")?.remove();
    const viewport = el("div", "camera-trip");
    const backdrop = roomPhoto(salonStill);
    viewport.append(backdrop);
    byId("fitting-stage").append(viewport);
    backdrop.animate([{ transform: cameraPose(from) }, { transform: cameraPose(to) }], {
      duration: 440, fill: "both", easing: "cubic-bezier(.28,.12,.28,1)"
    });
    const fade = viewport.animate([{ opacity: 1, offset: 0 }, { opacity: 1, offset: .7 }, { opacity: 0 }], { duration: 510 });
    fade.finished.then(() => viewport.remove()).catch(() => {});
    fittingPhoto.classList.remove("turn");
    requestAnimationFrame(() => fittingPhoto.classList.add("turn"));
  }

  function toggleFilmControls() {
    const play = byId("film-play");
    play.setAttribute("aria-label", entry.paused ? "Odtwórz film" : "Wstrzymaj film");
    play.querySelector("use").setAttribute("href", entry.paused ? "#play" : "#pause");
  }

  function showIntro(replay = false) {
    if (route !== "salon") navigate("salon");
    if (!replay && !motionAllowed()) return;
    byId("intro").hidden = false;
    byId("replay").hidden = true;
    byId("salon-points").inert = true;
    stopCourier();
    entry.currentTime = 0;
    entry.play().catch(toggleFilmControls);
  }

  function finishIntro(lift = true) {
    if (byId("intro").hidden) return;
    byId("intro").hidden = true;
    entry.pause();
    byId("salon-points").inert = false;
    runCourier();
    writeStorage("sessionStorage", filmKey, true);
    byId("replay").hidden = route !== "salon";
    if (lift) {
      scenePicture.classList.remove("camera-rise");
      requestAnimationFrame(() => scenePicture.classList.add("camera-rise"));
      byId("room-title").focus({ preventScroll: true });
    }
  }

  function showWorkshopFilm() {
    if (!motionAllowed()) return;
    byId("workshop-entry").hidden = false;
    byId("workshop-points").inert = true;
    workshopFilm.currentTime = 0;
    workshopFilm.play().catch(hideWorkshopFilm);
  }

  function hideWorkshopFilm() {
    byId("workshop-entry").hidden = true;
    byId("workshop-points").inert = false;
    workshopFilm.pause();
  }

  function preference(view = route) {
    if (!fittings.has(view)) {
      const worn = view.startsWith("postac/") ? rememberedLooks[view.split("/")[1]] : {};
      fittings.set(view, { filter: "Domyślny wybór", item: "", size: "", worn, angle: 0, zoom: false });
    }
    return fittings.get(view);
  }

  const fitNames = { slim: "Slim", regular: "Regular", relaxed: "Relaxed", women: "Damski" };

  function renderFitting() {
    const [kind, id] = route.split("/");
    const model = models[id];
    const collection = collections[id];
    const view = model || collection;
    const choices = preference();
    const inventory = collection ? products.filter(product => product.collection === id) : products;
    const filters = model ? ["Dla tej sylwetki", "Wszystkie", "Koszulki", "Bluzy", "Spodnie", "Buty"] :
      ["Wszystkie", ...new Set(inventory.map(product => product.category))];
    if (!filters.includes(choices.filter)) choices.filter = filters[0];
    const results = inventory.filter(product => {
      if (choices.filter === "Dla tej sylwetki") return product.preview === "footwear" || model.fits.includes(product.fit);
      return choices.filter === "Wszystkie" || choices.filter === product.category;
    });
    if (choices.filter === "Dla tej sylwetki") {
      results.sort((a, b) => Number(a.preview === "footwear") - Number(b.preview === "footwear") ||
        model.fits.indexOf(a.fit) - model.fits.indexOf(b.fit));
    }
    if (!results.some(product => product.id === choices.item)) {
      choices.item = "";
      choices.size = "";
    }
    const product = productById.get(choices.item);
    const filterBar = byId("product-filters");
    filterBar.replaceChildren(...filters.map(label => {
      const option = button(label);
      option.dataset.filter = label;
      option.setAttribute("aria-pressed", String(label === choices.filter));
      return option;
    }));
    const list = byId("product-list");
    list.replaceChildren(...results.map(item => productCard(item, Boolean(model))));
    updateCatalogSelection(product, model, choices);
    if (!results.length) list.append(el("p", "empty-list", "Brak produktów w tej kategorii."));
    byId("model-name").textContent = view.name;
    if (!model) byId("model-description").textContent = product?.brand || view.description;
    fitting.classList.toggle("full-product", detailsOpen);
    byId("detail-nav").hidden = !detailsOpen;
    byId("model-arrows").hidden = !model || detailsOpen;
    byId("pose-controls").hidden = poseHint.hidden = !model || !window.nosmoFitting || detailsOpen;
    const frame = sceneModel(id) || view;
    byId("fitting-stage").style.setProperty("--frame-x", frame.point[0] + "%");
    byId("fitting-stage").style.setProperty("--frame-y", frame.point[1] + "%");
    fittingPhoto.hidden = !model || detailsOpen;
    rackPhoto.hidden = Boolean(model) || detailsOpen;
    gallery.hidden = !detailsOpen;
    gallery.replaceChildren();
    if (model) drawWardrobe();
    else if (!detailsOpen) {
      portraitRevision++;
      const preview = product ? productImage(product) : roomPhoto(salonStill);
      rackPhoto.classList.toggle("is-product", Boolean(product));
      if (!product) preview.style.objectPosition = collection.point[0] + "% center";
      rackPhoto.replaceChildren(preview);
    }
    renderSizing(product, model, choices);
    if (detailsOpen) {
      const toggle = byId("detail-toggle");
      toggle.textContent = model ? "Na postaci" : "Przymierz";
      toggle.onclick = model ? closeDetails : () => tryOn(product, choices.size);
      renderGallery(product);
    }
  }

  function updateCatalogSelection(product, model, choices) {
    const selected = model && product;
    byId("catalog-title").textContent = selected ? product.name : "Katalog";
    byId("catalog-actions").hidden = !selected;
    byId("choose-size").setAttribute("aria-expanded", String(Boolean(choices.quick)));
    if (model) {
      byId("model-description").textContent = model.hint +
        (Object.keys(choices.worn).length ? " · wizualizacja kroju" : "");
    }
    const outfit = Object.values(choices.worn);
    for (const card of byId("product-list").children) {
      if (!card.dataset.productId) continue;
      card.classList.toggle("selected", card.dataset.productId === choices.item);
      card.querySelector(".tile-profile").setAttribute("aria-pressed", String(outfit.includes(card.dataset.productId)));
    }
  }

  // A fitting is an in-place change. Keep the same tiles, focus, filter, scroll and pose.
  function wearFromList(product) {
    const id = route.split("/")[1];
    const choices = preference();
    setProduct(choices, product, id);
    updateCatalogSelection(product, models[id], choices);
    drawWardrobe();
    if (choices.quick) {
      renderSizing(product, models[id], choices);
      selection.scrollTop = 0;
    }
  }

  function wardrobeSlot(product) {
    return product.preview === "footwear" ? "foot" : product.preview === "trousers" ? "leg" : "top";
  }

  function wardrobeProduct(product) {
    const categories = { footwear: "Footwear", trousers: "Trousers", polo: "Polo shirts", hoodie: "Hoodies", zip: "Hoodies", long: "Long sleeves" };
    const key = wardrobeSlot(product) === "foot" ? "shoe:" + product.id :
      product.id === "UC101" ? "sku:UC101" : product.kitKey;
    return {
      key, name: product.name, cat: categories[product.preview] || "T-shirts",
      img: product.image ? new URL(productThumbnail(product), document.baseURI).href : "",
      contour: product.id === "TRJ334" || product.id === "6241",
      tone: product.tone || "black"
    };
  }

  function drawWardrobe() {
    const id = route.split("/")[1];
    const model = models[id];
    if (!model) return;
    const choices = preference();
    const zoom = byId("wardrobe-zoom");
    zoom.textContent = choices.zoom ? "Cała postać" : "Zbliż";
    zoom.setAttribute("aria-pressed", String(choices.zoom));
    if (fittingCanvas.dataset.model !== id) {
      fittingCanvas.dataset.model = id;
      fittingCanvas.hidden = true;
      portrait.hidden = false;
      portrait.dataset.fallback = "./assets/crew-full-" + id + ".webp";
      portrait.src = portrait.dataset.fallback;
      portrait.alt = model.name + " — cała sylwetka";
    }
    if (!window.nosmoFitting) return;

    const modelRevision = ++portraitRevision;
    const look = window.nosmoFitting.outfit(Object.values(choices.worn).map(item => wardrobeProduct(productById.get(item))));
    const selected = productById.get(choices.item);
    const focus = choices.zoom && (selected ? wardrobeSlot(selected) : "top");
    const outfit = Object.values(look).map(item => item.name);
    fittingCanvas.setAttribute("aria-label", [model.name, choices.zoom ? "zbliżenie" : "cała sylwetka", ...outfit].join(" · "));
    window.nosmoFitting.render(fittingCanvas, look, model.portraitIndex, choices.angle, focus).then(() => {
      if (portraitRevision !== modelRevision) return;
      fittingCanvas.hidden = fittingCanvas.dataset.view === "Image unavailable";
      portrait.hidden = !fittingCanvas.hidden;
      byId("pose-count").textContent = fittingCanvas.hidden ? "–" : fittingCanvas.dataset.pose + " / 6";
    });
  }

  // Crew uses six photographic views. Keep the remainder when a fast drag crosses
  // several views between pointer events. No pointer handler owns vertical scrolling.
  function rotateBy(steps) {
    const renderer = window.nosmoFitting;
    if (!renderer || !route.startsWith("postac/") || fittingPhoto.hidden) return;
    for (let n = 0; n < Math.abs(steps) % 6; n++) renderer.stepPose(preference(), Math.sign(steps));
    drawWardrobe();
  }

  fittingPhoto.addEventListener("pointerdown", event => {
    if (event.button !== 0 || !event.isPrimary || deliveryOrder || fittingPhoto.hidden) return;
    drag = { id:event.pointerId, x:event.clientX, y:event.clientY, started:false,
      step: Math.min(48, Math.max(24, fittingPhoto.clientWidth / 9 || 38)) };
    fittingPhoto.setPointerCapture(event.pointerId);
  });
  fittingPhoto.addEventListener("pointermove", event => {
    if (!drag || drag.id !== event.pointerId) return;
    const dx = event.clientX - drag.x;
    if (!drag.started && Math.abs(dx) < Math.abs(event.clientY - drag.y)) return;
    const steps = Math.trunc(dx / drag.step);
    if (!steps) return;
    drag.started = true;
    drag.x += steps * drag.step;
    rotateBy(steps);
  });
  for (const type of ["pointerup", "pointercancel", "lostpointercapture"]) {
    fittingPhoto.addEventListener(type, event => {
      if (drag?.id === event.pointerId) drag = null;
    });
  }

  const materialBounds = {
    top: [148, 153, 145, 197],
    leg: [133, 433, 174, 263],
    foot: [104, 769, 90, 61]
  };

  function isFabric(pixel, index, slot) {
    if (pixel[index + 3] < 138) return false;
    if (slot === "foot") return true;
    const [r, g, b] = [pixel[index], pixel[index + 1], pixel[index + 2]];
    const skin = r > 85 && r > g * 1.18 + 4 && g > b * 1.11 + 4;
    const highVis = g > 119 && r > g * .72 && b < g * .64;
    return !skin && !highVis;
  }

  function sampleMaterial(body, slot, product) {
    let base = slot === "top" ? [31, 32, 31] : slot === "leg" ? [45, 46, 47] : [39, 39, 42];
    if (product.id === "77441") base = [34, 43, 58];
    if (product.id === "dewalt-phoenix") base = [157, 111, 70];
    if (!body) return { base, texture: null };
    const { width, height } = materialSample;
    materialSample.width = width;
    const g = materialSample.getContext("2d", { willReadFrequently: true });
    g.drawImage(body, ...materialBounds[slot], 0, 0, width, height);
    let texture;
    try { texture = g.getImageData(0, 0, width, height).data; }
    catch { return { base, texture: null }; }
    const sorted = [[], [], []];
    for (let i = 0; i < texture.length; i += 4) {
      if (isFabric(texture, i, slot)) {
        for (let channel = 0; channel < 3; channel++) sorted[channel].push(texture[i + channel]);
      }
    }
    if (sorted[0].length > 80) {
      base = sorted.map(channel => channel.sort((a, b) => a - b)[Math.floor(channel.length * .43)]);
    }
    return { base, texture };
  }

  function shadeCloth(region, source, material, slot, textureStrength) {
    const [x, y, width, height, outline] = region;
    clothPatch.width = width;
    clothPatch.height = height;
    const context = clothPatch.getContext("2d", { willReadFrequently: true });
    const scaleX = source.naturalWidth / salonWardrobe.width;
    const scaleY = source.naturalHeight / salonWardrobe.height;
    context.drawImage(source, x * scaleX, y * scaleY, width * scaleX, height * scaleY, 0, 0, width, height);
    let pixels;
    try { pixels = context.getImageData(0, 0, width, height); }
    catch {
      context.clearRect(0, 0, width, height);
      context.fillStyle = `rgb(${material.base.join(",")})`;
      context.fillRect(0, 0, width, height);
    }
    if (pixels) {
      const result = pixels.data;
      const { base, texture } = material;
      const lightness = index => (result[index] + 2 * result[index + 1] + result[index + 2]) / 4;
      const reference = lightness(4 * (Math.floor(height / 2) * width + Math.floor(width / 2)));
      for (let row = 0; row < height; row++) {
        for (let column = 0; column < width; column++) {
          const index = (row * width + column) * 4;
          const sample = (Math.floor(row * 48 / height) * 48 + Math.floor(column * 48 / width)) * 4;
          const strength = texture && isFabric(texture, sample, slot) ? textureStrength : 0;
          const illumination = Math.max(.74, Math.min(1.24, 1 + (lightness(index) - reference) * .0028));
          for (let channel = 0; channel < 3; channel++) {
            const pigment = strength ? base[channel] * (1 - strength) + texture[sample + channel] * strength : base[channel];
            result[index + channel] = pigment * illumination;
          }
          result[index + 3] = 255;
        }
      }
      context.putImageData(pixels, 0, 0);
    }
    const resultContext = salonWardrobe.getContext("2d");
    resultContext.save();
    resultContext.clip(new Path2D(outline));
    resultContext.drawImage(clothPatch, x, y);
    resultContext.restore();
  }

  function paintSalonWardrobe() {
    const context = salonWardrobe.getContext("2d");
    context.clearRect(0, 0, salonWardrobe.width, salonWardrobe.height);
    salonWardrobe.hidden = !salonOutfits.size;
    for (const [id, outfit] of salonOutfits) {
      const seated = id === "manager" && managerSeated;
      const source = byId(seated ? "salon-manager-rest" : "salon-background");
      if (!source.naturalWidth) continue;
      const areas = salonGarments[seated ? "managerSeated" : id];
      const strength = id === "manager" && seated ? .24 : .58;
      for (const slot of ["leg", "foot", "top"]) {
        const item = outfit[slot];
        if (!item || !areas[slot]) continue;
        shadeCloth(areas[slot], source, item.material, slot, slot === "foot" ? .78 : strength);
        if (slot === "top" && areas.sleeves && ["long", "hoodie", "zip"].includes(item.product.preview)) {
          shadeCloth(areas.sleeves, source, item.material, slot, .14);
        }
      }
    }
  }

  function refreshSalonOutfit(id) {
    const worn = rememberedLooks[id];
    const outfit = Object.fromEntries(Object.entries(worn).map(([slot, item]) => {
      const product = productById.get(item);
      const prior = salonOutfits.get(id)?.[slot];
      return [slot, { product, material: prior?.product === product ? prior.material : sampleMaterial(null, slot, product) }];
    }));
    if (!Object.keys(outfit).length) return;
    salonOutfits.set(id, outfit);
    const person = models[id];
    const outfitName = Object.values(outfit).map(({ product }) => product.name).join(" · ");
    salonPoints.querySelector(`[data-route="postac/${id}"]`).setAttribute("aria-description", outfitName);
    paintSalonWardrobe();
    if (!window.nosmoFitting) return;

    const body = document.createElement("canvas");
    body.width = 440;
    body.height = 845;
    const look = window.nosmoFitting.outfit(Object.values(outfit).map(({ product }) => wardrobeProduct(product)));
    window.nosmoFitting.render(body, look, person.portraitIndex, 0).then(() => {
      if (salonOutfits.get(id) !== outfit || body.dataset.view === "Image unavailable") return;
      for (const [slot, item] of Object.entries(outfit)) item.material = sampleMaterial(body, slot, item.product);
      paintSalonWardrobe();
    });
  }

  function productThumbnail(product) {
    return product.image.replace(/\.webp$/, "-photo.webp");
  }

  function productPlaceholder() {
    const placeholder = el("span", "product-placeholder");
    placeholder.append(icon("shirt"));
    return placeholder;
  }

  function productImage(product, full = false) {
    if (!product.image) return productPlaceholder();
    const thumb = productThumbnail(product);
    return photo(full ? product.image : thumb, product.name, full ? thumb : product.image,
      image => image.replaceWith(productPlaceholder()));
  }

  function productCard(product, onModel) {
    const card = el("article", "product-card");
    card.dataset.productId = product.id;
    card.setAttribute("aria-label", product.name);
    card.dataset.collection = product.collection;
    const media = button(undefined, "product-card-media", (onModel ? "Załóż " : "Zobacz produkt ") + product.name);
    media.addEventListener("click", () => onModel ? wearFromList(product) : openDetails(product));
    const face = el("span", "tile-face");
    face.append(studioTile(product) || productImage(product));
    const label = el("span", "tile-label", product.name);
    if (product.preview === "footwear") {
      const { code } = productData(product);
      if (code !== product.id) label.append(el("small", "", code));
    }
    media.append(face, label);
    const amount = product.pence === null ? product.order === "pack" ? "Pakiet" : "Wycena" :
      (product.order === "retail" ? "≈ " : "") + tileMoney.format(product.pence / 100);
    const base = product.brand === "Bella+Canvas" ?
      product.preview === "long" ? "Bella+Canvas 3501" : "Bella+Canvas 3001" : product.brand;
    if (product.order === "retail" && baseReviews[base]) {
      const review = el("span", "tile-review", "Base ★ " + baseReviews[base]);
      review.title = "Ocena bazowego modelu w oryginalnym katalogu";
      card.append(review);
    }

    const profile = preferredModel(product);
    const tryButton = tileAction("profile-" + profile, "Przymierz " + product.name, "tile-profile");
    if (!onModel) tryButton.title += " · " + models[profile].name;
    const add = tileAction("plus", "Dodaj " + product.name + " do koszyka", "tile-add");
    const preview = tileAction("magnifier", "Zobacz zdjęcie " + product.name, "tile-magnifier");
    tryButton.addEventListener("click", () => tryOn(product));
    add.addEventListener("click", () => addFromTile(product));
    preview.addEventListener("click", () => showPhoto(product));
    card.prepend(media);
    card.append(el("span", "tile-price", amount), tryButton, add, preview);
    markItem(card, {brand:product.brand, sku:product.id, pack:product.order === "pack"});
    return card;
  }

  function showPhoto(product, view) {
    byId("preview-title").textContent = product.name + (view ? " · " + view.label : "");
    byId("preview-image").replaceChildren(view ?
      photo(view.src, product.name, product.image) : productImage(product, true));
    productPreview.showModal();
  }

  function renderGallery(product) {
    const stage = button(undefined, "gallery-photo", "Powiększ zdjęcie " + product.name);
    const rail = el("div", "gallery-rail");
    const caption = el("span", "gallery-caption");
    const views = productData(product).views;
    const show = view => {
      stage.replaceChildren(view ? photo(view.src, product.name, product.image) : productImage(product, true), icon("magnifier"));
      stage.onclick = () => showPhoto(product, view);
      caption.textContent = view?.label || product.name;
      Array.from(rail.children).forEach(node => node.setAttribute("aria-pressed", String(node.dataset.src === view?.src)));
    };
    for (const view of views) {
      const thumb = button(undefined, "gallery-thumb", view.label);
      thumb.dataset.src = view.src;
      thumb.append(photo(view.src, "", undefined, () => thumb.remove()));
      thumb.onclick = () => show(view);
      rail.append(thumb);
    }
    show(views[0]);
    gallery.append(stage, caption, rail);
  }

  function openDetails(product) {
    listOffset = byId("product-list").scrollTop;
    detailsOpen = true;
    showChosenProduct(product);
    selection.scrollTop = 0;
    byId("detail-back").focus({ preventScroll:true });
    if (embedded || fitting.getBoundingClientRect().top < 0) focusStage();
  }

  function closeDetails() {
    const selected = productById.get(preference().item);
    const list = byId("product-list");
    detailsOpen = false;
    // Keep the outfit and size when returning to the same spot in the results.
    renderFitting();
    list.scrollTop = listOffset;
    if (selected) list.querySelector(".selected .product-card-media")?.focus({ preventScroll:true });
  }

  function studioTile(product) {
    const spec = studioPrints[product.id];
    if (!spec) return null;
    const [name, x, y, width, height, left, top, scale, angle] = spec;
    const tile = el("span", "studio-tile");
    tile.title = "Wizualizacja produktu. Lupa otwiera oryginalne zdjęcie.";
    const studioImage = photo("assets/studio-" + name + ".webp", product.name, undefined,
      () => tile.replaceWith(productImage(product)));
    const mark = el("span", "studio-mark");
    Object.assign(mark.style, {
      left: left + "%", top: top + "%", width: scale + "%", aspectRatio: width + "/" + height,
      transform: `translate(-50%, -50%) rotate(${angle}deg)`,
      backgroundImage: `url("./${productThumbnail(product)}")`, backgroundSize: 650 / width * 100 + "% auto",
      backgroundPosition: (x - width / 2) / (650 - width) * 100 + "% " + (y - height / 2) / (650 * 4 / 3 - height) * 100 + "%"
    });
    tile.append(studioImage, mark);
    return tile;
  }

  function tileAction(glyph, label, position) {
    const control = button(undefined, "tile-action " + position, label);
    control.title = label;
    control.append(icon(glyph));
    return control;
  }

  function setProduct(choices, product, modelId) {
    const part = wardrobeSlot(product);
    if (modelId && choices.worn[part] !== product.id) {
      choices.worn[part] = product.id;
      writeStorage("sessionStorage", wardrobeKey, rememberedLooks);
      refreshSalonOutfit(modelId);
    }
    if (choices.item === product.id) return;
    choices.item = product.id;
    choices.size = "";
  }

  function showChosenProduct(product) {
    const list = byId("product-list");
    const scrollTop = list.scrollTop;
    if (!detailsOpen) preference().quick = true;
    setProduct(preference(), product, route.startsWith("postac/") ? route.split("/")[1] : undefined);
    renderFitting();
    list.scrollTop = scrollTop;
  }

  function preferredModel(product) {
    if (product.fit === "women") return "woman";
    if (product.fit === "slim") return "slim";
    if (product.fit === "relaxed") return "daddy";
    return ["zip", "hoodie", "long"].includes(product.preview) ? "manager" : "fit";
  }

  function tryOn(product, size) {
    if (route.startsWith("postac/")) {
      wearFromList(product);
      return;
    }
    const model = preferredModel(product);
    const destination = "postac/" + model;
    const choices = preference(destination);
    setProduct(choices, product, model);
    if (size) choices.size = size;
    choices.filter = "Wszystkie";
    choices.quick = Boolean(size);
    navigate(destination);
  }

  function addFromTile(product) {
    const choices = preference();
    if (choices.item === product.id && choices.size) {
      putInCart({ product: product.id, size: choices.size });
      return;
    }
    if (route.startsWith("postac/")) {
      choices.quick = true;
      wearFromList(product);
    } else showChosenProduct(product);
    byId("size-list").querySelector("button, input")?.focus();
  }

  function sizeDisplay(size) {
    return /^XX+L$/.test(size) ? (size.length - 1) + "XL" : size;
  }

  function price(product) {
    return product.pence === null ? "Wycena lub pakiet" : money.format(product.pence / 100);
  }

  function renderSizing(product, model, choices) {
    selection.hidden = !product || (!detailsOpen && !choices.quick);
    const info = byId("product-selection");
    const sizes = byId("size-list");
    const add = byId("add-garment");
    info.replaceChildren();
    sizes.replaceChildren();
    add.disabled = true;
    if (selection.hidden) return;
    const data = productData(product);
    const meta = [product.brand, collections[product.collection].name];
    if (product.preview !== "footwear") meta.push(fitNames[product.fit]);
    const summary = el("div", "item-summary");
    const copy = el("div", "item-copy");
    copy.append(el("p", "item-meta", meta.join(" · ")), el("h3", "", product.name),
      el("strong", "item-amount", product.order === "pack" ? "Pakiet 5 lub 10 szt." :
        product.pence === null ? "Wycena" : "≈ " + tileMoney.format(product.pence / 100)));
    summary.append(copy);
    info.append(summary);
    if (detailsOpen) {
      info.append(el("p", "item-code", [data.colour, (product.order === "retail" ? "ID " : "Model ") + data.code].filter(Boolean).join(" · ")),
        el("p", "item-description", data.description));
    } else if (!model) {
      const more = button("Pełna karta produktu", "more-info");
      more.addEventListener("click", () => openDetails(product));
      info.append(more);
    }
    const sizeInfo = el("p", "", product.sizeSystem + " · ");
    if (product.url) {
      const guide = link(product.order === "pack" ? "Crew Packs" :
        data.guide ? "Karta producenta" : "Rozmiary u dostawcy", product.url);
      if (product.order !== "pack") {
        guide.target = "_blank";
        guide.rel = "noopener noreferrer";
      }
      sizeInfo.append(guide);
    }
    else sizeInfo.append("Rozmiar i dostępność potwierdzimy przy wycenie.");
    info.append(sizeInfo);
    if (detailsOpen && data.sources.length > 1) {
      const sources = el("details", "item-links");
      sources.append(el("summary", "", "Zdjęcia producenta"));
      data.sources.forEach((src, i) => {
        const label = data.guide ? ["Profil", "Podeszwa", "Drugi bok", "Z góry", "Tył"][i] : "";
        const view = link(label || "Zdjęcie " + (i + 1), src);
        view.target = "_blank";
        view.rel = "noopener noreferrer";
        sources.append(view);
      });
      info.append(sources);
    }
    if (data.guide) {
      const details = el("details", "shoe-guide");
      details.append(el("summary", "", "Tabela rozmiarów EU / UK"));
      const table = el("table");
      for (const [i, row] of [["EU","UK","Stopa (cm)"], ...data.guide].entries()) {
        const tr = el("tr");
        for (const value of row) tr.append(el(i ? "td" : "th", "", value));
        table.append(tr);
      }
      details.append(table);
      info.append(details);
    }
    if (product.measurements) {
      const details = el("details");
      details.append(el("summary", "", "Wymiary odzieży w cm"));
      const table = el("table");
      const header = el("tr");
      for (const heading of ["Rozmiar", "Szerokość na płasko", "Długość"]) header.append(el("th", "", heading));
      table.append(header);
      product.measurements.forEach((row, i) => {
        const line = el("tr");
        for (const value of [product.sizes[i], ...row]) line.append(el("td", "", value));
        table.append(line);
      });
      details.append(table);
      info.append(details);
    }
    if (product.sizes.length) {
      for (const size of product.sizes) {
        const option = button(sizeDisplay(size), "");
        option.dataset.size = size;
        option.setAttribute("aria-pressed", String(size === choices.size));
        if (model?.sizes.includes(sizeDisplay(size))) option.classList.add("suggested-size");
        sizes.append(option);
      }
      if (model) sizes.append(el("p", "size-help", "Podkreślenie oznacza zakres przymiarki postaci. Przed zakupem sprawdź tabelę marki."));
      add.disabled = !choices.size;
    } else {
      const label = el("label", "vendor-size", data.guide ? "Rozmiar do wyceny" : "Rozmiar dostawcy");
      const input = el("input");
      input.id = "vendor-size";
      input.maxLength = 25;
      input.placeholder = product.sizeExample || "Przepisz oznaczenie z tabeli";
      input.value = choices.size;
      const sync = () => {
        choices.size = input.value.trim();
        add.disabled = !choices.size;
        for (const option of sizes.querySelectorAll("[data-eu]")) {
          option.setAttribute("aria-pressed", String(option.dataset.eu === choices.size));
        }
      };
      if (data.guide) {
        sizes.append(el("p", "size-help", "Numeracja EU do wyceny. Dostępność wybranego rozmiaru wymaga potwierdzenia."));
        for (const [eu, uk] of data.guide) {
          const option = button(eu, "", "EU " + eu + " · UK " + uk);
          option.dataset.eu = "EU " + eu;
          option.setAttribute("aria-pressed", String(option.dataset.eu === choices.size));
          option.addEventListener("click", () => {
            input.value = option.dataset.eu;
            sync();
          });
          sizes.append(option);
        }
      }
      input.addEventListener("input", sync);
      label.append(input);
      sizes.append(label);
      add.disabled = !choices.size;
    }
    byId("customize-garment").hidden = !Object.keys(product.decorations).some(key => Object.hasOwn(workshop, key));
    if (product.order === "pack") info.append(link("Personalizacja pakietu NOSMO", product.url));
    else if (product.decorations.supplierPrint) {
      const placement = el("p", "", "Nadruk u dostawcy · " + product.decorations.supplierPrint.join(" / ") + " · ");
      placement.append(link("Opcje u dostawcy", product.url));
      info.append(placement);
    }
  }

  function workshopResetActors() {
    cancelAnimationFrame(animationFrame);
    clearTimeout(arrivalTimer);
    animationFrame = 0;
    placeActor("dziadek", startDziadek, 1, "se");
    placeActor("mono", startMono, 1, "s");
    byId("pickup").hidden = true;
  }

  function resetWorkshop() {
    technique = "";
    lastStationClick = { key: "", time: -Infinity };
    const detail = byId("technique-detail");
    detail.hidden = true;
    detail.querySelector("video")?.pause();
    detail.replaceChildren();
    workshopPicture.inert = false;
    byId("workshop-status").textContent = "Wybierz neon lub maszynę";
    workshopResetActors();
    highlightStation();
  }

  function closeWorkshop() {
    hideWorkshopFilm();
    resetWorkshop();
  }

  function spritePath(name, heading) {
    if (name.startsWith("courier")) return "./assets/" + name.replace("courier", "courier-view") + "-" + heading + ".webp";
    return "./assets/actor-" + name + "-" + heading + ".webp";
  }

  function actorFrame(url) {
    if (!actorFrames.has(url)) {
      const image = new Image();
      const ready = new Promise(resolve => {
        image.onload = () => resolve(true);
        image.onerror = () => {
          actorFrames.delete(url);
          resolve(false);
        };
      });
      actorFrames.set(url, ready);
      image.src = url;
    }
    return actorFrames.get(url);
  }

  function preloadActors(...variants) {
    if (compactView.matches || navigator.connection?.saveData || !motionAllowed()) return;
    for (const variant of variants) {
      if (preloaded.has(variant)) continue;
      preloaded.add(variant);
      for (const heading of headings) actorFrame(spritePath(variant, heading));
    }
  }

  function placeActor(id, position, depth, heading, pose = {}) {
    const actor = byId(id);
    const image = actor.firstElementChild;
    const { sprite, scale } = actors[id];
    const prefix = sprite + (pose.loaded ? "-load" : pose.step ? "-step" : "");
    const url = spritePath(prefix, heading);
    if (actor.dataset.sprite !== url) {
      actor.dataset.sprite = url;
      actor.dataset.heading = heading;
      actor.dataset.loaded = String(Boolean(pose.loaded));
      if (image.getAttribute("src") !== url) {
        actorFrame(url).then(ready => {
          if (ready && actor.dataset.sprite === url) image.src = url;
        });
      }
    }
    actor.style.left = (position[0] * 100) + "%";
    actor.style.top = (position[1] * 100) + "%";
    actor.style.transform = `translate(-50%, -100%) scale(${depth * scale}) rotate(${pose.tilt || 0}deg)`;
    actor.style.zIndex = position[1] < .75 ? 1 : 2;
  }

  function headingTo(from, to) {
    const angle = Math.atan2((to[0] - from[0]) * 16 / 9, to[1] - from[1]);
    return headings[(Math.round(angle / (Math.PI / 4)) + 8) % 8];
  }

  function track(points) {
    const segments = points.slice(1).flatMap((to, index) => {
      const from = points[index];
      const length = Math.hypot((to[0] - from[0]) * 16 / 9, to[1] - from[1]);
      return length > .0001 ? [{ from, to, length, heading: headingTo(from, to) }] : [];
    });
    const total = segments.reduce((sum, segment) => sum + segment.length, 0);
    return time => {
      if (!segments.length) return { point: points[0], heading: "s" };
      let distance = total * time;
      let i = 0;
      while (i < segments.length - 1 && distance > segments[i].length) distance -= segments[i++].length;
      const { from, to, length, heading } = segments[i];
      const t = Math.min(distance / length, 1);
      return { point: [from[0] + (to[0] - from[0]) * t, from[1] + (to[1] - from[1]) * t], heading };
    };
  }

  function courierLegFor(kind, order, points, duration, heading) {
    return {
      kind, order, duration, elapsed: 0,
      sample: heading ? () => ({ point: points[0], heading }) : track(points)
    };
  }

  function courierAisle(to) {
    return [courierPosition, [.435, (courierPosition[1] + to[1]) / 2], to];
  }

  function nextCourierLeg(previous) {
    const order = previous?.order;
    if (previous?.kind === "customer") {
      const model = sceneModel(order.model);
      const facing = headingTo(courierPosition, [model.point[0] / 100, courierPosition[1] - .035]);
      return courierLegFor("pickup", order, [courierPosition], 560, facing);
    }
    if (previous?.kind === "pickup") return courierLegFor("return", order, courierAisle(courierHome), 1680);
    if (previous?.kind === "return") return courierLegFor("counter", order, [courierHome], 570, "w");
    if (previous?.kind === "counter") return courierLegFor("camera-return", order, [courierHome], 750, "w");
    return courierLegFor("patrol", null, [courierPosition, ...courierPatrol], 15000);
  }

  function setCourierStatus(leg) {
    const status = byId("courier-status");
    const product = leg.order && productById.get(leg.order.product);
    status.hidden = !product || leg.kind === "camera-return";
    if (status.hidden) return;
    const action = { customer: "Robot jedzie po ubranie", pickup: "Robot odbiera ubranie", return: "Robot wiezie ubranie do lady", counter: "Ubranie dotarło do lady" };
    status.textContent = action[leg.kind] + " · " + product.name;
  }

  function courierTick(now) {
    const elapsed = courierTime ? Math.min(now - courierTime, 80) : 0;
    courierTime = now;
    if (!courierLeg || courierLeg.elapsed >= courierLeg.duration) {
      if (deliveryOrder && courierLeg?.kind === "camera-return") {
        finishDelivery();
        return;
      }
      courierLeg = nextCourierLeg(courierLeg);
      setCourierStatus(courierLeg);
    }
    const leg = courierLeg;
    leg.elapsed = Math.min(leg.elapsed + elapsed, leg.duration);
    const { point, heading } = leg.sample(leg.elapsed / leg.duration);
    courierPosition = point;
    const loaded = leg.kind === "return" || (leg.kind === "pickup" && leg.elapsed > 290) ||
      (leg.kind === "counter" && leg.elapsed < 320);
    const depth = .31 + (point[1] - .43) * 1.3;
    placeActor("salon-courier", point, depth, heading, { loaded });
    if (deliveryOrder) {
      frameDelivery(leg, point);
      courierTransfer.hidden = leg.kind !== "pickup" || leg.elapsed < 70 || loaded;
      if (!courierTransfer.hidden) {
        const phase = (leg.elapsed - 70) / 220;
        const t = phase * phase * (3 - 2 * phase);
        const [x, y] = sceneModel(leg.order.model).point.map(value => value / 100);
        // The tray sits in front of the wheels. Match the loaded sprite at handoff.
        const scale = depth * actors["salon-courier"].scale;
        const side = Math.sign(x - point[0]);
        const trayX = point[0] + side * (heading.length === 1 ? .014 : .024) * scale;
        courierTransfer.style.left = (x + (trayX - x) * t) * 100 + "%";
        courierTransfer.style.top = (y + (point[1] - .095 * scale - y) * t - .013 * Math.sin(Math.PI * t)) * 100 + "%";
        courierTransfer.style.width = (7.4 * depth * (1 - t) + 2.8 * scale * t) + "%";
      }
    }
    courierFrame = requestAnimationFrame(courierTick);
  }

  function stopCourier() {
    cancelAnimationFrame(courierFrame);
    courierFrame = 0;
    courierTime = 0;
    clearTimeout(managerTimer);
    managerTimer = 0;
  }

  function scheduleManagerPose() {
    if (managerTimer) return;
    managerTimer = setTimeout(() => {
      managerTimer = 0;
      managerSeated = !managerSeated;
      scenePicture.classList.toggle("manager-seated", managerSeated);
      managerContour.setAttribute("d", sceneModel("manager").outline);
      paintSalonWardrobe();
      scheduleManagerPose();
    }, managerSeated ? 14000 : 12000);
  }

  function runCourier() {
    if (route !== "salon" || !byId("intro").hidden) return;
    preloadActors("courier", "courier-load");
    if (!byId("salon-courier").dataset.sprite) placeActor("salon-courier", courierHome, .94, "se");
    if (!motionAllowed()) {
      stopCourier();
      return;
    }
    if (!courierFrame) courierFrame = requestAnimationFrame(courierTick);
    scheduleManagerPose();
  }

  function frameDelivery(leg, point) {
    const model = sceneModel(leg.order.model);
    const [pickupX] = model.pickup;
    const customerOffset = [model.point[0] * .005 - pickupX * .5, -.12];
    const counterOffset = [-.023, -.146];
    const progress = leg.elapsed / leg.duration;
    const t = leg.kind === "return" ? progress : ["counter", "camera-return"].includes(leg.kind) ? 1 : 0;
    const ease = progress * progress * (3 - 2 * progress);
    const blend = leg.kind === "customer" ? 1 - ease : leg.kind === "camera-return" ? ease : 0;
    const targetZoom = 2.2 - .57 * Math.sin(Math.PI * t);
    const zoom = targetZoom + (3.65 - targetZoom) * blend;
    const edge = .5 / zoom;
    const aim = point.map((axis, i) => {
      const center = axis + (1 - t) * customerOffset[i] + t * counterOffset[i];
      const blended = center + (model.point[i] / 100 - center) * blend;
      return 100 * Math.max(edge, Math.min(1 - edge, blended));
    });
    scenePicture.style.transform = cameraPose(aim, zoom);
    const opacity = leg.kind === "customer" ? Math.min(1, progress * 3.4) :
      leg.kind === "camera-return" ? Math.min(1, (1 - progress) * 2.4) : 1;
    delivery.style.opacity = opacity;
  }

  function startDelivery(line) {
    const product = productById.get(line.product);
    if (!product || line.technique || !motionAllowed() || deliveryOrder) return false;
    const model = route.startsWith("postac/") ? route.split("/")[1] : preferredModel(product);
    deliveryOrder = { model, product: line.product, size: line.size };
    deliveryOrigin = { scroll: scrollHost.scrollY, focus: document.activeElement };
    stopCourier();
    preloadActors("courier", "courier-load");
    const pickup = sceneModel(model).pickup;
    courierPosition = [pickup[0] + (.435 - pickup[0]) * .37, pickup[1] + .049];
    const heading = headingTo(courierPosition, pickup);
    courierLeg = courierLegFor("customer", deliveryOrder, [courierPosition, pickup], 780);
    placeActor("salon-courier", courierPosition, .31 + (courierPosition[1] - .43) * 1.3, heading);
    scenePicture.classList.remove("camera-rise");
    frameDelivery(courierLeg, courierPosition);
    setCourierStatus(courierLeg);
    salonPoints.inert = true;
    byId("courier-view").append(salonScene);
    delivery.hidden = false;
    fitting.querySelector(".fitting-stage").inert = true;
    fitting.querySelector(".fitting-catalog").inert = true;
    delivery.querySelector("button").focus({ preventScroll: true });
    if (embedded) focusStage();
    else if (fitting.getBoundingClientRect().top < 0) fitting.scrollIntoView({ behavior: "smooth", block: "start" });
    courierFrame = requestAnimationFrame(courierTick);
    return true;
  }

  function finishDelivery(restoreView = true) {
    if (!deliveryOrder) return;
    const order = deliveryOrder;
    const origin = deliveryOrigin;
    deliveryOrder = null;
    deliveryOrigin = null;
    stopCourier();
    courierLeg = null;
    courierPosition = courierHome;
    placeActor("salon-courier", courierHome, .94, "se");
    courierTransfer.hidden = true;
    byId("courier-status").hidden = true;
    scenePicture.style.removeProperty("transform");
    byId("salon").prepend(salonScene);
    salonPoints.inert = false;
    delivery.hidden = true;
    fitting.querySelector(".fitting-stage").inert = false;
    fitting.querySelector(".fitting-catalog").inert = false;
    if (restoreView && origin) {
      scrollHost.scrollTo({ top: origin.scroll, behavior: motionAllowed() ? "smooth" : "instant" });
      if (fitting.contains(origin.focus)) origin.focus.focus({ preventScroll: true });
    }
    if (route === "salon") runCourier();
    showCartToast(order);
  }

  function walkTo(key) {
    const machine = workshop[key];
    const [grandpaStop, monoStop] = machine.arrive;
    const grandpaRoute = track([startDziadek, [.297, .79], [.305, .676], grandpaStop]);
    const pickupStop = [.655, .637];
    // Centre the stack on Mono's hands in the loaded south-east frame.
    const hands = [pickupStop[0] + .009 * actors.mono.scale, pickupStop[1] - .145 * actors.mono.scale];
    const pickupRoute = track([startMono, [.518, .828], [.534, .749], [.579, .679], pickupStop]);
    const deliveryRoute = track([pickupStop, [.602, .624], [.585, .569], monoStop]);
    const started = performance.now();
    const duration = 3600;
    const collectStart = .43;
    const collectEnd = .54;
    const stack = byId("pickup");

    function move(now) {
      const time = Math.min((now - started) / duration, 1);
      const { point: grandpa, heading: grandpaHeading } = grandpaRoute(time);
      const { point: mono, heading: monoHeading } = time < collectStart ? pickupRoute(time / collectStart) :
        time < collectEnd ? { point: pickupStop, heading: "se" } : deliveryRoute((time - collectEnd) / (1 - collectEnd));
      const depth = point => Math.min(1, .33 + (point[1] - .48) * 1.45);
      const stride = time < 1 ? ((now - started) / 270) % 2 : 0;
      placeActor("dziadek", [grandpa[0], grandpa[1] - Math.sin(stride * Math.PI) ** 2 * .006 * depth(grandpa)],
        depth(grandpa), grandpaHeading, { tilt: Math.sin(stride * Math.PI) * 1.25, step: stride >= 1 });
      placeActor("mono", mono, depth(mono), monoHeading, { loaded: time >= collectEnd });
      stack.hidden = time < collectStart || time >= collectEnd;
      if (!stack.hidden) {
        const hand = (time - collectStart) / (collectEnd - collectStart);
        stack.style.left = (88 + (100 * hands[0] - 88) * hand) + "%";
        stack.style.top = (81.4 + (100 * hands[1] - 81.4) * hand) + "%";
        const size = 1 + (.26 * actors.mono.scale - 1) * hand;
        stack.style.transform = `translate(-50%, -50%) scale(${size}) rotate(${-9 * hand}deg)`;
      }
      if (time < 1) animationFrame = requestAnimationFrame(move);
      else {
        animationFrame = 0;
        byId("workshop-status").textContent = "Dziadek i Mono dotarli · " + machine.name;
        arrivalTimer = setTimeout(() => revealMachine(key, false), 390);
      }
    }

    byId("workshop-status").textContent = "Dziadek idzie do maszyny, Mono odbiera ubrania";
    animationFrame = requestAnimationFrame(move);
  }

  function highlightStation() {
    document.querySelectorAll("[data-technique]").forEach(control => {
      control.classList.toggle("active", control.dataset.technique === technique);
      control.setAttribute("aria-pressed", String(control.dataset.technique === technique));
    });
  }

  function selectStation(key, quick = false) {
    if (!workshop[key]) return;
    hideWorkshopFilm();
    if (!quick && technique === key && !byId("technique-detail").hidden) {
      revealMachine(key, true);
      return;
    }
    const from = workshop[technique]?.point;
    technique = key;
    highlightStation();
    workshopResetActors();
    if (quick || !motionAllowed()) revealMachine(key, true, from);
    else {
      const detail = byId("technique-detail");
      detail.hidden = true;
      detail.querySelector("video")?.pause();
      workshopPicture.inert = false;
      walkTo(key);
    }
  }

  function cycleStation(direction) {
    const current = stationIds.indexOf(technique);
    const next = current < 0 ? (direction < 0 ? stationIds.length - 1 : 0) :
      (current + direction + stationIds.length) % stationIds.length;
    selectStation(stationIds[next], true);
  }

  function revealMachine(key, quick, from) {
    const machine = workshop[key];
    const detail = byId("technique-detail");
    const mediaPath = "./assets/station-" + key;
    const visual = el("div", "machine-visual");
    const still = photo(mediaPath + "-view.webp", "Praca na stanowisku " + machine.name, mediaPath + ".webp");
    still.className = "machine-media";
    visual.append(still);
    if (machine.still) still.classList.add("machine-still");
    else {
      const loop = el("video", "machine-media machine-loop");
      loop.muted = loop.loop = loop.playsInline = true;
      loop.setAttribute("aria-hidden", "true");
      loop.preload = "none";
      loop.addEventListener("playing", () => loop.classList.add("is-playing"), { once: true });
      loop.addEventListener("error", () => loop.remove(), { once: true });
      loop.src = mediaPath + "-loop.mp4";
      visual.append(loop);
      if (motionAllowed()) loop.play().catch(() => {});
    }
    const text = el("div", "machine-copy");
    text.append(el("p", "machine-label", machine.sign), el("h2", "", machine.name), el("p", "", machine.detail));
    const decorate = button("Wybierz personalizację", "primary-button");
    decorate.prepend(icon("spark"));
    decorate.addEventListener("click", openCustomization);
    text.append(decorate);
    const controls = el("div", "machine-controls");
    for (const [direction, glyph, label] of [[-1, "arrow-left", "Poprzednia maszyna"], [1, "arrow-right", "Następna maszyna"]]) {
      const control = button(undefined, "icon-button", label);
      control.append(icon(glyph));
      control.addEventListener("click", () => cycleStation(direction));
      controls.append(control);
    }
    const back = button("Widok warsztatu", "text-button");
    back.prepend(icon("door"));
    back.addEventListener("click", () => {
      resetWorkshop();
      byId("room-title").focus({ preventScroll: true });
      focusStage();
    });
    controls.append(back);
    detail.replaceChildren(visual, text, controls);
    detail.hidden = false;
    workshopPicture.inert = true;
    if (motionAllowed() && quick) {
      const trip = el("div", "camera-trip");
      const image = roomPhoto(workshopStill);
      trip.append(image);
      detail.append(trip);
      image.animate([{ transform: from ? cameraPose(from) : "none" }, { transform: cameraPose(machine.point) }], {
        duration: 340, fill: "both", easing: "ease-in-out"
      });
      trip.animate([{ opacity: 1, offset: 0 }, { opacity: 1, offset: .6 }, { opacity: 0 }], { duration: 410 })
        .finished.then(() => trip.remove()).catch(() => {});
    } else if (motionAllowed()) {
      detail.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 250 });
    }
  }

  function openCustomization() {
    const machine = workshop[technique];
    const allowed = products.filter(product => product.decorations[technique]);
    byId("custom-title").textContent = machine.name + " — personalizacja";
    byId("custom-technique").textContent = machine.detail;
    customProduct.replaceChildren(new Option("Własna odzież lub materiał", "own"),
      ...allowed.map(product => new Option(product.name + " · " + product.seller, product.id)));
    if (allowed.some(product => product.id === workshopHint?.item)) customProduct.value = workshopHint.item;
    byId("custom-note").value = "";
    refreshCustomization();
    custom.showModal();
  }

  function refreshCustomization() {
    const product = productById.get(customProduct.value);
    const placements = product ? product.decorations[technique] : workshop[technique].placements;
    customPlacement.replaceChildren(...placements.map(value => new Option(value, value)));
    customSize.replaceChildren(...(product?.sizes.length ?
      [new Option("Wybierz rozmiar", ""), ...product.sizes.map(value => new Option(sizeDisplay(value), value))] :
      [new Option(product ? product.sizeSystem : "Do uzgodnienia przy wycenie", "—")]));
    if (product?.sizes.includes(workshopHint?.size)) customSize.value = workshopHint.size;
    const vendorSize = Boolean(product && !product.sizes.length);
    byId("custom-vendor-size-label").hidden = !vendorSize;
    customVendorSize.required = vendorSize;
    customVendorSize.value = vendorSize && workshopHint?.item === product.id ? workshopHint.size : "";
    const supplier = byId("custom-supplier");
    supplier.replaceChildren(product ? "Dostawca: " + product.seller + ". " : "Wykonanie i cena wymagają potwierdzenia przez warsztat.");
    if (product) supplier.append(link("Tabela rozmiarów i szczegóły", product.brandingUrl || product.url));
  }

  function putInCart(line) {
    const product = productById.get(line.product);
    if (!line.technique && addToKit(product, line.size, models[route.split("/")[1]]?.portraitIndex)) {
      updateCart();
      if (!startDelivery(line)) showCartToast(line);
      return;
    }
    const existing = items.find(item => ["product", "size", "technique", "placement", "note"].every(key => item[key] === line[key]));
    if (existing) existing.qty++;
    else items.push({ ...line, qty: 1 });
    persistCart();
    if (!startDelivery(line)) showCartToast(line);
  }

  function showCartToast(line) {
    const toast = byId("toast");
    toast.textContent = line.technique ? "Personalizacja zapisana w koszyku" : "Dodano do koszyka";
    toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { toast.hidden = true; }, 2500);
  }

  function persistCart() {
    writeStorage("localStorage", orderKey, items);
    updateCart();
  }

  function updateCart() {
    const count = [...items, ...kitLines(products)].reduce((total, item) => total + item.qty, 0);
    byId("cart-count").textContent = count;
    embedded?.update();
    byId("cart-button").setAttribute("aria-label", "Koszyk, liczba pozycji " + count);
    if (cart.open) renderCart();
  }

  function renderCart() {
    const list = byId("cart-items");
    const summary = byId("cart-summary");
    list.replaceChildren();
    summary.replaceChildren();
    const shared = kitLines(products);
    const all = [...items, ...shared];
    const review = link("Zobacz zestaw i wycenę NOSMO", "../?crew=1&kit=1", "primary-button");
    if (!all.length) {
      summary.append(review);
      list.append(el("p", "muted", "Koszyk jest pusty."));
      return;
    }
    let estimated = 0;
    const quoteLines = [];
    for (const [index, item] of all.entries()) {
      const product = productById.get(item.product);
      const station = workshop[item.technique];
      const name = product?.name || "Własna odzież lub materiał";
      const line = el("article", "cart-line");
      const remove = button(undefined, "icon-button", "Usuń " + name);
      remove.append(icon("close"));
      remove.addEventListener("click", () => {
        if (item.kitIndex !== undefined) {
          const removed = removeFromKit(product, item);
          updateCart();
          if (!removed) summary.prepend(el("p", "", "Sprawdź pozycję w zestawie NOSMO. Nie udało się jej usunąć."));
          return;
        }
        items.splice(index, 1);
        persistCart();
      });
      line.append(el("h3", "", item.qty + " × " + name), remove, el("p", "", "Rozmiar " + item.size));
      if (station) {
        line.append(el("p", "", [station.name, item.placement, item.note].filter(Boolean).join(" · ")));
        quoteLines.push([name, product?.seller, item.qty + " szt.", item.size, station.name, item.placement, item.note].filter(Boolean).join(" · "));
      } else if (product) {
        if (product.pence) estimated += item.qty * product.pence;
        if (product.kitKey) line.append(el("p", "", item.kitIndex !== undefined ?
          "W zestawie NOSMO do wyceny" : "Tylko w koszyku salonu. Sprawdź zestaw lub skorzystaj z linku poniżej."));
        let href = product.url;
        let label = product.order === "retail" ? "Przejdź do produktu na Fourthwall" : "Przejdź do dostawcy";
        if (product.order === "pack") {
          label = "Skonfiguruj pakiet NOSMO";
          const url = new URL(href, document.baseURI);
          if (item.qty <= 10 && product.sizes.includes(item.size)) {
            url.searchParams.set("pack", item.qty <= 5 ? "5" : "10");
            url.searchParams.set("size", item.size);
            url.searchParams.set("qty", item.qty);
          }
          href = url.href;
        } else if (!href) {
          label = "Zapytaj o rozmiar i wycenę";
          href = "mailto:hello@nosmo.tech?subject=" + encodeURIComponent("Wycena " + name) +
            "&body=" + encodeURIComponent([name, item.qty + " szt.", item.size].join(" · "));
        }
        line.append(el("p", "", product.seller + " · " + price(product)), link(label, href));
      }
      list.append(line);
    }
    if (estimated) summary.append(el("p", "", "Orientacyjna suma odzieży " + money.format(estimated / 100)));
    if (all.some(item => !item.technique)) summary.append(el("p", "", "Potwierdź rozmiary, ilości i ceny na stronach sprzedawców."));
    if (shared.length) summary.append(review);
    if (quoteLines.length) {
      const email = "mailto:hello@nosmo.tech?subject=" + encodeURIComponent("Wycena personalizacji NOSMO") +
        "&body=" + encodeURIComponent(quoteLines.join("\n"));
      summary.append(link("Poproś o wycenę personalizacji", email, "primary-button"));
    }
  }

  document.addEventListener("click", event => {
    const control = event.target.closest("[data-route], [data-technique], [data-action], [data-close], [data-filter], [data-size]");
    if (!control) return;
    if (control.dataset.route) {
      event.preventDefault();
      if (control.dataset.route === "warsztat" && route !== "warsztat") workshopHint = null;
      navigate(control.dataset.route);
    } else if (control.dataset.technique) {
      event.preventDefault();
      const key = control.dataset.technique;
      const time = performance.now();
      const quick = lastStationClick.key === key && time - lastStationClick.time < 365;
      lastStationClick = { key, time };
      selectStation(key, quick);
    } else if (control.dataset.action === "cart") {
      event.preventDefault();
      openCart();
    } else if (control.dataset.action === "skip-delivery") {
      finishDelivery();
    } else if (control.dataset.action?.startsWith("rotate-") && window.nosmoFitting) {
      rotateBy(control.dataset.action === "rotate-left" ? -1 : 1);
    } else if (control.dataset.action === "wardrobe-zoom") {
      const choices = preference();
      choices.zoom = !choices.zoom;
      drawWardrobe();
    } else if (control.dataset.close) byId(control.dataset.close).close();
    else {
      const choices = preference();
      if (control.dataset.filter) {
        choices.filter = control.dataset.filter;
        choices.quick = false;
      }
      if (control.dataset.size) {
        choices.size = control.dataset.size;
        for (const option of byId("size-list").querySelectorAll("[data-size]")) {
          option.setAttribute("aria-pressed", String(option === control));
        }
        byId("add-garment").disabled = false;
        return;
      }
      renderFitting();
      const replacement = byId("product-filters").querySelector('[aria-pressed="true"]');
      replacement?.focus({ preventScroll: true });
    }
  });
  document.addEventListener("keydown", event => {
    if (cart.open || custom.open || productPreview.open || ["INPUT", "SELECT", "TEXTAREA"].includes(event.target.tagName)) return;
    if (deliveryOrder) {
      if (event.key === "Escape") finishDelivery();
      return;
    }
    if (event.key === "Escape") {
      if (!byId("intro").hidden) finishIntro();
      else if (!byId("workshop-entry").hidden) hideWorkshopFilm();
      else if (route !== "salon") goBack();
    }
    if (!["ArrowLeft", "ArrowRight"].includes(event.key)) return;
    const direction = event.key === "ArrowLeft" ? -1 : 1;
    if (route.startsWith("postac/")) {
      event.preventDefault();
      if (event.target === fittingPhoto) rotateBy(direction);
      else if (!detailsOpen) cycleModel(direction);
    }
    if (route === "warsztat" && byId("workshop-entry").hidden) { event.preventDefault(); cycleStation(direction); }
  });

  byId("view-item").addEventListener("click", () => openDetails(productById.get(preference().item)));
  byId("choose-size").addEventListener("click", () => {
    const choices = preference();
    const product = productById.get(choices.item);
    const model = models[route.split("/")[1]];
    choices.quick = !choices.quick;
    updateCatalogSelection(product, model, choices);
    renderSizing(product, model, choices);
    selection.scrollTop = 0;
  });
  byId("detail-back").addEventListener("click", closeDetails);
  byId("previous-model").addEventListener("click", () => cycleModel(-1));
  byId("next-model").addEventListener("click", () => cycleModel(1));
  byId("back-button").addEventListener("click", goBack);
  byId("replay").addEventListener("click", () => showIntro(true));
  byId("toggle-motion").addEventListener("click", () => {
    motionOverride = !motionAllowed();
    writeStorage("sessionStorage", motionKey, motionOverride);
    renderMotionControl();
    const loop = byId("technique-detail").querySelector(".machine-loop");
    if (motionOverride) {
      if (!byId("technique-detail").hidden) loop?.play().catch(() => {});
      return;
    }
    loop?.pause();
    finishIntro(false);
    hideWorkshopFilm();
    if (route === "warsztat" && technique && animationFrame) selectStation(technique, true);
  });
  reduced.addEventListener("change", renderMotionControl);
  byId("skip-intro").addEventListener("click", () => finishIntro());
  byId("skip-workshop").addEventListener("click", hideWorkshopFilm);
  byId("film-play").addEventListener("click", () => entry.paused ? entry.play().catch(toggleFilmControls) : entry.pause());
  byId("film-sound").addEventListener("click", () => {
    entry.muted = !entry.muted;
    const control = byId("film-sound");
    control.setAttribute("aria-label", entry.muted ? "Włącz dźwięk" : "Wycisz film");
    control.querySelector("use").setAttribute("href", entry.muted ? "#mute" : "#volume");
  });
  for (const event of ["play", "pause"]) entry.addEventListener(event, toggleFilmControls);
  entry.addEventListener("timeupdate", () => {
    byId("film-progress").value = entry.duration > 0 ? entry.currentTime / entry.duration : 0;
  });
  entry.addEventListener("ended", () => finishIntro());
  entry.addEventListener("error", () => finishIntro());
  workshopFilm.addEventListener("ended", hideWorkshopFilm);
  workshopFilm.addEventListener("error", hideWorkshopFilm);
  portrait.addEventListener("error", () => {
    if (portrait.getAttribute("src") !== portrait.dataset.fallback) portrait.src = portrait.dataset.fallback;
  });
  function openCart() {
    renderCart();
    cart.showModal();
  }
  byId("cart-button").addEventListener("click", openCart);
  byId("add-garment").addEventListener("click", () => {
    const { item, size } = preference();
    if (item && size) putInCart({ product: item, size });
  });
  byId("customize-garment").addEventListener("click", () => {
    workshopHint = { ...preference() };
    navigate("warsztat");
  });
  customProduct.addEventListener("change", refreshCustomization);
  byId("custom-form").addEventListener("submit", event => {
    event.preventDefault();
    const size = customVendorSize.required ? customVendorSize.value.trim() : customSize.value;
    if (!size) return;
    putInCart({
      product: customProduct.value, size, technique, placement: customPlacement.value,
      note: byId("custom-note").value.trim()
    });
    custom.close();
  });
  window.addEventListener("hashchange", () => navigate(parseRoute(location.hash), { instant: true, skipFilm: true }));

  initPoints();
  const setShowroomBackdrop = () => {
    document.body.style.setProperty("--showroom-photo", `url("${salonStill.src}")`);
  };
  salonStill.addEventListener("load", setShowroomBackdrop);
  if (salonStill.complete && salonStill.naturalWidth) setShowroomBackdrop();
  for (const room of embeddedScenes.keys()) loadRoomPhoto(room);
  for (const id of modelIds) refreshSalonOutfit(id);
  for (const id of ["salon-background", "salon-manager-rest"]) byId(id).addEventListener("load", paintSalonWardrobe);
  renderMotionControl();
  const requestedCart = new URLSearchParams(location.search).get("cart") === "1";
  const firstVisit = !requestedCart && !location.hash && !readStorage("sessionStorage", filmKey, false);
  navigate(parseRoute(location.hash), { instant: true, skipFilm: true });
  updateCart();
  window.addEventListener("pageshow", updateCart);
  window.addEventListener("storage", event => {
    if (event.key === orderKey) {
      items = readLocalItems();
      updateCart();
    }
  });
  if (firstVisit) showIntro();
  if (requestedCart) {
    const url = new URL(location.href);
    url.searchParams.delete("cart");
    history.replaceState(history.state, "", url);
    openCart();
  }
})();
