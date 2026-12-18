// Public release gate: exact artwork/SKU and an existing partner purchase route only.
export const partnerCheckout = Object.freeze({
 'nosmo-mandatory-09-carbon-flow-tee':'nosmo-mandatory-09-carbon-flow-tee',
 'nosmo-core-tee-black':'nosmo-core-tee-black',
 'worksuit-heavy-tee-black':'worksuit-heavy-tee-black',
 'nosmo-long-sleeve-black':'nosmo-long-sleeve-black',
 'nosmo-system-hoodie-black':'nosmo-system-hoodie-black',
 'nosmo-zip-hoodie-black':'nosmo-zip-hoodie-black'
});

// Fourthwall GBP starting prices before tax, checked 3 December 2026.
export const retailPence = {
 'nosmo-mandatory-09-carbon-flow-tee': 1963,
 'nosmo-core-tee-black': 2356,
 'worksuit-heavy-tee-black': 2905,
 'nosmo-long-sleeve-black': 3141,
 'nosmo-system-hoodie-black': 4712,
 'nosmo-zip-hoodie-black': 5105
};
export const estimatedUKPence = id => Math.round(retailPence[id] * 1.2);
export const partnerProductURL = id => 'https://nosmo-technology-limited-shop.fourthwall.com/en-gbp/products/' + partnerCheckout[id];

const catalogue = [
  {
    "id": "nosmo-mandatory-09-carbon-flow-tee",
    "slug": "m09",
    "name": "NOSMO Mandatory 09 — Carbon Flow Tee",
    "group": "T-shirts",
    "hiVis": false,
    "detail": "Black · regular unisex fit · Carbon Flow front, numbered back and printed inside label.",
    "image": "photos/mandatory-09-carbon-flow/5.webp",
    "sizes": [
      "XS",
      "S",
      "M",
      "L",
      "XL",
      "2XL",
      "3XL",
      "4XL",
      "5XL"
    ],
    "collection": "mandatory",
    "printCode": "09"
  },
  {
    "id": "nosmo-core-tee-black",
    "name": "NOSMO Core Tee",
    "group": "T-shirts",
    "hiVis": false,
    "detail": "Black",
    "image": "photos/nosmo-core-tee-black/front.webp?rev=quality2",
    "sizes": [
      "XS",
      "S",
      "M",
      "L",
      "XL",
      "2XL",
      "3XL",
      "4XL",
      "5XL"
    ],
    "collection": "essentials"
  },
  {
    "id": "worksuit-heavy-tee-black",
    "name": "WorkSuit Heavy Tee",
    "group": "T-shirts",
    "hiVis": false,
    "detail": "Black",
    "image": "photos/worksuit-heavy-tee-black/front.webp?rev=quality2",
    "sizes": [
      "S",
      "M",
      "L",
      "XL",
      "2XL",
      "3XL",
      "4XL"
    ],
    "collection": "essentials"
  },
  {
    "id": "nosmo-long-sleeve-black",
    "name": "NOSMO Long Sleeve",
    "group": "Long sleeves",
    "hiVis": false,
    "detail": "Black",
    "image": "photos/nosmo-long-sleeve-black/front.webp?rev=quality2",
    "sizes": [
      "XS",
      "S",
      "M",
      "L",
      "XL",
      "2XL"
    ],
    "collection": "essentials"
  },
  {
    "id": "nosmo-system-hoodie-black",
    "name": "NOSMO System Hoodie",
    "group": "Hoodies",
    "hiVis": false,
    "detail": "Black",
    "image": "photos/nosmo-system-hoodie-black/front.webp?rev=quality2",
    "sizes": [
      "S",
      "M",
      "L",
      "XL",
      "2XL",
      "3XL"
    ],
    "collection": "essentials"
  },
  {
    "id": "nosmo-zip-hoodie-black",
    "name": "NOSMO Zip Hoodie",
    "group": "Hoodies",
    "hiVis": false,
    "detail": "Black",
    "image": "photos/nosmo-zip-hoodie-black/front.webp?rev=quality2",
    "sizes": [
      "S",
      "M",
      "L",
      "XL",
      "2XL",
      "3XL",
      "4XL",
      "5XL"
    ],
    "collection": "essentials"
  }
];

export const partnerModels = catalogue.filter(m => Object.hasOwn(partnerCheckout, m.id));
