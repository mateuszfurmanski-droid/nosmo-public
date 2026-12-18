// Presentation only. Prices, order routes, kit IDs and size lists stay in catalog.js.
import { productViews } from "../product-views.js";
import { trouserById } from "../trousers.js";
import { footwearMedia, trouserMedia } from "../supplier-media.js";

const garments = {
  carbon: "Koszulka z grafiką Carbon Flow z przodu, numerem 09 na plecach i nadrukiem wewnątrz kołnierza.",
  tee: "Czarna koszulka z krótkim rękawem, okrągłym dekoltem i znakiem NOSMO na piersi.",
  heavy: "Czarna koszulka WorkSuit z krótkim rękawem i luźniejszym krojem.",
  long: "Czarna koszulka NOSMO z długim rękawem i okrągłym dekoltem.",
  hoodie: "Czarna bluza NOSMO z kapturem, wkładana przez głowę.",
  zip: "Czarna bluza NOSMO z kapturem i zamkiem na całej długości.",
  polo: "Dzianina piqué 220 g/m² z mieszanki bawełny i poliestru. Dzianinowy kołnierzyk i zapięcie na trzy guziki. Pakiety po 5 lub 10 sztuk."
};

// Polish descriptions of the variants in trousers.js.
const trousers = {
  TRJ334: "Lekkie damskie spodnie z mieszanki bawełny i poliestru. Częściowo elastyczny pas i kieszenie na zamki.",
  "6241": "Dopasowane spodnie z elastycznej tkaniny, z kieszeniami narzędziowymi i wzmocnieniami na kolanach.",
  "6251": "Luźne spodnie z elastycznej tkaniny. Kieszenie kaburowe na narzędzia i drobne elementy montażowe.",
  "17179-311": "Lekkie, elastyczne spodnie z wentylacją kolan i regulowanymi kieszeniami na nakolanniki z tkaniny CORDURA.",
  "77441": "Spodnie z wiszącymi kieszeniami na narzędzia, wzmocnioną kieszenią na miarkę i regulowanymi kieszeniami na nakolanniki."
};

// Black model references from the source photography. These are not size-specific SKUs.
// Official model pages in catalog.js, Size chart > Men's & Unisex, 18 Dec 2026.
const puma = {
  "puma-iconic-low": { code:"640010", description:"Niskie wiązane buty z linii Heritage. Skórzana cholewka, wyściółka BreathActive i wkładka Evercushion RELIEF." },
  "puma-airtwist-low": { code:"644650", description:"Niskie wiązane buty z linii Urban Effect. Skórzana cholewka, wzmocnienie pięty z TPU i wkładka Evercushion CUSTOM FIT." }
};

// Conversion guide for an enquiry, never a list of orderable sizes.
export const pumaGuide = [
  [36,3,"22,3–22,9"], [37,4,"23,0–23,5"], [38,5,"23,6–24,2"],
  [39,6,"24,3–24,9"], [40,"6,5","25,0–25,6"], [41,7,"25,7–26,2"],
  [42,8,"26,3–26,9"], [43,9,"27,0–27,5"], [44,10,"27,6–28,2"],
  [45,"10,5","28,3–28,9"], [46,11,"29,0–29,6"], [47,12,"29,7–30,2"],
  [48,13,"30,3–30,9"], [49,14,"31,0–31,5"], [50,15,"31,6–32,2"]
];

const labels = {
  Front:"Przód", Back:"Tył", "Front flat lay":"Przód na płasko", "Back flat lay":"Tył na płasko",
  "Side view":"Bok", "Opposite side":"Drugi bok", "Sleeve finish":"Rękaw", "Cuff":"Mankiet",
  "Hood & drawcords":"Kaptur", "Ribbed cuff":"Ściągacz", "Kangaroo pocket":"Kieszeń", "Front zip":"Zamek", "Pocket & hem":"Kieszeń i dół",
  "Chest print":"Nadruk", Chest:"Pierś", Neckline:"Dekolt", Finish:"Wykończenie", Hem:"Dół"
};

export function productData(product) {
  const variant = trouserById.get(product.kitKey);
  const media = footwearMedia[product.name] || trouserMedia[product.kitKey];
  const shoe = puma[product.id];
  const views = (productViews[product.id] || [])
    .filter(view => !/campaign|AI-assisted/i.test(view.src + view.note))
    .map(view => ({src:"../" + view.src, label:labels[view.label] || view.label}));
  const colour = variant?.detail || (shoe || garments[product.preview] ? "Black" : "");
  return {
    code: shoe?.code || product.id,
    colour: ({Black:"Czarny", Navy:"Granatowy", "Black / Black":"Czarny"})[colour] || colour,
    description: shoe?.description || trousers[variant?.styleKey] || garments[product.preview] ||
      (product.fit === "women" ? "Damski model obuwia roboczego. Wariant i numerację potwierdzimy przy wycenie." :
        "Obuwie robocze. Wariant i numerację potwierdzimy przy wycenie."),
    guide: shoe ? pumaGuide : null,
    views,
    // Supplier photos without publication clearance must stay as outbound links.
    sources: (media?.photos || []).filter(src => src.startsWith("https://"))
  };
}
