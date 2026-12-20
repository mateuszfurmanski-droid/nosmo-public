// Presentation only. Prices, order routes, kit IDs and size lists stay in catalog.js.
import { productViews } from "../product-views.js";
import { trouserById } from "../trousers.js";
import { footwearMedia, trouserMedia } from "../supplier-media.js";

const garments = {
  carbon: "Carbon Flow T-shirt with a front graphic, 09 on the back and an inside neck print.",
  tee: "Black short-sleeved crew neck T-shirt with a NOSMO chest logo.",
  heavy: "Black short-sleeved WorkSuit T-shirt with a relaxed fit.",
  long: "Black long-sleeved NOSMO crew neck T-shirt.",
  hoodie: "Black NOSMO pullover hoodie.",
  zip: "Black NOSMO full-zip hoodie.",
  polo: "220 g/m² cotton and polyester piqué with a knitted collar and three-button placket. Packs of 5 or 10."
};

// Polish descriptions of the variants in trousers.js.
const trousers = {
  TRJ334: "Lightweight women’s polycotton trousers with a part-elasticated waist and zipped pockets.",
  "6241": "Fitted stretch trousers with tool pockets and reinforced knees.",
  "6251": "Relaxed stretch trousers with holster pockets for tools and fixings.",
  "17179-311": "Lightweight stretch trousers with knee ventilation and adjustable CORDURA knee pad pockets.",
  "77441": "Trousers with hanging tool pockets, a reinforced ruler pocket and adjustable knee pad pockets."
};

// Black model references from the source photography. These are not size-specific SKUs.
// Official model pages in catalog.js, Size chart > Men's & Unisex, 18 Dec 2026.
const puma = {
  "puma-iconic-low": { code:"640010", description:"Heritage low lace-ups with a leather upper, BreathActive lining and Evercushion RELIEF footbed." },
  "puma-airtwist-low": { code:"644650", description:"Urban Effect low lace-ups with a leather upper, TPU heel support and Evercushion CUSTOM FIT footbed." }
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
  Front:"Front", Back:"Back", "Front flat lay":"Front flat lay", "Back flat lay":"Back flat lay",
  "Side view":"Side", "Opposite side":"Other side", "Sleeve finish":"Sleeve", "Cuff":"Cuff",
  "Hood & drawcords":"Hood", "Ribbed cuff":"Ribbed cuff", "Kangaroo pocket":"Pocket", "Front zip":"Zip", "Pocket & hem":"Pocket and hem",
  "Chest print":"Print", Chest:"Chest", Neckline:"Neckline", Finish:"Finish", Hem:"Hem"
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
    colour: ({Black:"Black", Navy:"Navy", "Black / Black":"Black"})[colour] || colour,
    description: shoe?.description || trousers[variant?.styleKey] || garments[product.preview] ||
      (product.fit === "women" ? "Women’s work footwear. We will confirm the variant and sizing when quoting." :
        "Work footwear. We will confirm the variant and sizing when quoting."),
    guide: shoe ? pumaGuide : null,
    views,
    // Supplier photos without publication clearance must stay as outbound links.
    sources: (media?.photos || []).filter(src => src.startsWith("https://"))
  };
}
