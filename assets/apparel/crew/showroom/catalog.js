import { partnerModels, partnerProductURL, estimatedUKPence } from "../partner-products.js";
import { crewProducts, crewSizes } from "../crew-products.js";
import { styles, trouserById } from "../trousers.js";

(() => {
  const storefront = "../";
  const collections = {
    mandatory: {
      name: "Mandatory", description: "Odzież do codziennej pracy", point: [91, 22],
      outline: "M1043 181 L1277 169 V716 L1125 711 L1038 664 L1023 613 L1032 479 Q1041 449 1068 439 Q1089 430 1084 416 L1066 393 L1037 391 L1035 346 L1043 306 L1037 267 Z"
    },
    professional: {
      name: "Professional", description: "Odzież do pracy w terenie i warsztacie", point: [67, 22],
      outline: "M800 189 L922 181 L929 251 L937 279 L932 542 L936 572 L833 532 L826 501 L832 403 L852 373 L859 352 L842 337 L817 339 L817 300 L801 266 L785 264 L787 245 Z"
    },
    quantum: {
      name: "Quantum", description: "Techniczna odzież robocza", point: [55.8, 29],
      outline: "M677 195 L738 188 L745 237 L762 251 L757 288 L748 414 L710 405 L702 345 L722 322 L721 309 L700 305 L701 274 L695 251 L675 249 Z"
    }
  };

  const models = {
    slim: {
      name: "Slim", hint: "Smukła sylwetka", portraitIndex: 3, point: [53.3, 40], pickup: [.516, .592], sizes: ["S", "M"], fits: ["slim", "regular"],
      outline: "M682 255 Q695 252 702 265 L702 281 L720 280 L731 274 Q738 271 743 276 Q742 282 735 286 L714 297 L700 298 L697 328 L700 349 L697 390 L700 408 L709 414 L710 424 Q697 430 670 423 L670 408 L671 374 L667 346 L665 319 L669 289 L676 278 Q671 264 682 255 Z"
    },
    fit: {
      name: "Fit", hint: "Sportowa sylwetka", portraitIndex: 2, point: [61.6, 53], pickup: [.574, .751], sizes: ["M", "L"], fits: ["regular", "slim"],
      outline: "M792 272 Q808 271 816 284 L814 302 L805 312 L811 329 L828 342 L843 344 Q852 343 854 349 Q856 356 843 360 L820 360 L806 357 L805 391 L801 423 L807 451 L802 487 L805 524 L813 534 L826 541 Q836 550 820 556 L777 556 L771 542 L752 545 L750 534 L752 497 L750 464 L750 434 L747 405 L746 372 L745 340 Q745 311 775 300 L779 283 Z"
    },
    daddy: {
      name: "Daddy", hint: "Szersza sylwetka", portraitIndex: 0, point: [77.4, 60], pickup: [.709, .881], sizes: ["XL", "2XL", "3XL"], fits: ["relaxed", "regular"],
      outline: "M960 280 Q984 276 996 292 L1007 304 L1000 315 L1010 333 L1004 347 L998 350 L1014 378 L1024 425 L1028 455 L1037 484 Q1045 508 1033 516 L1026 514 L1018 492 L1019 524 L1015 546 L1018 577 L1010 614 L1005 646 L1026 655 Q1040 668 1026 676 L985 676 L986 688 Q993 704 970 706 L937 701 Q918 697 921 685 L927 659 L930 615 L932 570 L937 532 L939 497 L934 466 L932 436 L929 402 Q927 369 953 345 L949 322 Q938 312 944 299 Z"
    },
    woman: {
      name: "Kobieta", hint: "Damski krój", portraitIndex: 1, point: [26.1, 59], pickup: [.305, .78], sizes: ["XS", "S", "M"], fits: ["women", "regular"],
      outline: "M336 308 Q342 303 347 304 Q352 296 359 303 Q367 310 363 317 L364 335 L360 350 L367 363 L371 401 L362 435 L362 468 L366 487 L366 526 L370 554 L367 570 L350 572 L326 575 Q312 574 312 566 Q311 558 330 552 L331 534 L326 509 L328 482 L325 448 L318 417 L318 383 L311 367 L298 348 L285 334 Q281 330 286 323 Q290 319 297 327 L314 338 L324 351 L328 340 L326 330 L329 318 Z"
    },
    manager: {
      name: "Manager", hint: "Klasyczny krój", portraitIndex: 4, point: [33.5, 43], pickup: [.369, .535], sizes: ["M", "L", "XL"], fits: ["regular"],
      outline: "M423 245 Q435 242 441 253 L441 267 L437 274 L448 288 L451 312 L447 332 L448 349 L447 366 L453 373 Q456 380 445 382 L434 380 Q426 387 414 382 L411 373 L414 354 L413 338 L407 322 L408 301 Q407 285 418 274 L415 259 Q416 248 423 245 Z",
      seated: {
        point: [32.8, 40.2], pickup: [.369, .498],
        outline: "M412 267 Q422 260 429 270 L430 284 L437 290 L451 289 L458 297 L455 313 L460 322 L446 329 L417 325 L404 321 Q397 316 397 304 Q397 292 406 285 L406 275 Z"
      }
    }
  };

  const salonDoor = {
    name: "Wejście do warsztatu", point: [13.4, 45],
    outline: "M70 157 L268 158 L275 217 L267 228 L280 504 L260 507 L249 431 L209 420 L127 413 L104 374 L92 280 L86 222 L73 216 Z"
  };
  const salonCounter = {
    name: "Lada · koszyk",
    outline: "M 3 549 L 30 516 L 68 493 L 101 471 L 128 445 L 152 423 L 203 413 L 246 425 L 252 551 L 237 643 L 213 716 H 3 Z"
  };

  // Garment bounds and masks traced on the 1280 × 720 showroom still.
  const salonGarments = {
    slim: {
      top: [668, 280, 33, 63, "M678 282 Q689 284 693 280 L699 288 L700 307 L697 328 L698 341 L673 342 L673 313 L670 308 L670 294 Q671 287 678 282 Z"],
      sleeves: [673, 275, 65, 80, "M673 305 L683 305 L687 329 L691 349 L686 355 L679 346 Z M693 291 L706 291 L725 282 L730 277 L735 281 L729 288 L709 301 L700 304 Z"],
      leg: [669, 338, 37, 75, "M672 341 L698 339 L700 355 L698 383 L695 399 L702 410 L691 414 L679 410 L670 415 L670 399 L672 380 L671 360 Z"],
      foot: [669, 406, 40, 19, "M671 410 L679 408 L682 416 L693 414 L700 415 L708 420 L708 424 L690 426 L668 422 L669 416 Z"]
    },
    fit: {
      top: [747, 300, 61, 106, "M777 302 Q783 305 789 312 L799 324 L801 344 L808 351 L805 364 L801 362 L802 392 L797 404 L761 404 L752 398 L751 373 L748 374 L748 356 L746 342 Q748 320 757 314 Z"],
      sleeves: [754, 348, 95, 87, "M754 374 L770 373 L773 391 L780 418 L783 431 L775 434 L768 420 L762 408 Z M805 348 L821 349 L840 352 L845 350 L850 356 L843 363 L829 364 L805 360 Z"],
      leg: [747, 396, 74, 142, "M751 398 L764 401 L770 422 L777 437 L791 438 L794 429 L798 401 L805 397 L809 417 L807 451 L807 477 L808 502 L812 531 L814 536 L786 541 L777 530 L753 534 L751 518 L752 492 L750 465 L750 439 L747 417 Z"],
      foot: [750, 520, 85, 37, "M752 524 L772 522 L777 536 L782 537 L782 530 L804 530 L814 537 L827 541 Q838 549 826 554 L792 556 L778 548 L752 545 Z"]
    },
    daddy: {
      top: [929, 342, 99, 150, "M961 344 Q974 343 983 348 L996 355 Q1007 365 1012 387 L1019 413 L1022 446 L1023 462 L1017 480 L1002 488 L982 485 L963 478 L955 462 L947 448 L936 432 L931 429 L932 408 L932 389 Q933 362 950 352 Z"],
      sleeves: [932, 423, 106, 82, "M933 427 L951 428 L957 449 L963 461 L974 479 L967 487 L953 478 L942 465 L934 449 Z M1021 454 L1027 449 L1028 471 L1035 484 L1038 497 L1030 501 L1024 488 Z"],
      leg: [926, 473, 103, 193, "M939 477 L957 479 L968 495 Q975 511 982 500 L983 483 L1002 489 L1021 477 L1023 501 L1019 536 L1015 554 L1016 575 L1012 598 L1004 620 L1007 645 L1001 656 L977 657 L972 666 L941 665 L929 657 L930 637 L929 616 L932 589 L936 566 L936 543 L939 518 L937 494 Z"],
      foot: [923, 646, 111, 57, "M938 661 L960 662 L968 672 L985 685 Q990 696 979 701 L956 699 L924 685 L926 671 Z M975 648 L988 650 L1003 647 L1010 656 L1027 659 Q1034 667 1027 674 L996 677 L974 670 Z"]
    },
    woman: {
      top: [315, 342, 54, 88, "M333 345 Q342 348 351 344 L362 355 L367 367 L367 383 L354 386 L353 402 L347 418 L338 426 L320 422 L316 409 L317 385 L316 368 Q318 356 333 345 Z"],
      sleeves: [289, 323, 80, 126, "M320 352 L325 358 L318 365 L305 350 L294 337 L289 331 L292 326 L302 334 L311 344 Z M355 382 L366 382 L369 399 L362 415 L350 432 L338 443 L333 436 L346 422 L355 402 Z"],
      leg: [315, 413, 55, 142, "M317 416 L337 420 L334 438 L337 450 L347 444 L354 429 L362 418 L365 443 L362 467 L366 487 L368 519 L365 545 L358 553 L330 553 L331 536 L328 516 L327 495 L325 472 L321 456 L316 438 Z"],
      foot: [310, 541, 57, 34, "M331 550 L344 546 L359 545 L366 551 L366 566 L347 572 L317 573 Q311 572 311 568 L315 561 L329 557 Z"]
    },
    manager: {
      top: [405, 266, 45, 63, "M423 269 L432 272 L439 268 L445 280 L447 295 L448 312 L440 320 L438 299 L419 299 L418 320 L410 323 L407 309 L407 293 L410 280 Z"],
      leg: [411, 320, 40, 55, "M412 321 L420 325 L436 325 L445 321 L447 335 L443 351 L444 365 L449 371 L436 376 L427 368 L418 375 L411 368 L413 348 Z"],
      foot: [410, 361, 46, 21, "M415 365 L426 365 L430 374 L434 377 L431 381 L412 381 L408 378 L410 372 Z M435 365 L444 364 L447 370 L455 374 L455 379 L437 380 L432 377 Z"]
    },
    managerSeated: {
      top: [396, 281, 47, 45, "M409 283 L426 283 L434 289 L436 298 L429 302 L430 314 L436 316 L433 323 L408 322 L400 319 L398 304 L400 295 Z"]
    }
  };

  const workshop = {
    embroidery: {
      name: "Haft", sign: "Embroidery", color: "#d4ec61", point: [6, 24],
      outline: "M 7 590 L 7 299 L 24 293 Q 7 270 8 220 L 15 179 L 40 159 Q 53 120 93 117 Q 134 111 155 147 L 180 163 L 195 192 L 197 267 L 185 300 L 210 319 L 249 335 L 277 379 L 291 425 L 286 485 L 262 520 L 229 529 L 213 565 L 161 592 Z",
      detail: "Logo wyszyte nicią na odzieży.",
      placements: ["Lewa pierś", "Rękaw", "Lewe udo", "Prawe udo"], arrive: [[.195,.655],[.273,.66]]
    },
    dtg: {
      name: "DTG", sign: "Druk bezpośredni", color: "#ff855d", point: [31, 23],
      outline: "M 405 399 L 407 310 L 438 293 L 477 290 L 477 272 L 458 260 L 451 219 L 464 188 L 494 169 Q 528 155 553 175 L 574 200 L 570 241 L 558 274 L 554 291 L 593 292 L 614 304 L 632 341 L 651 371 L 651 419 L 572 433 L 447 432 L 419 418 Z",
      detail: "Nadruk bezpośredni na tkaninie.",
      placements: ["Przód", "Plecy"], arrive: [[.345,.545],[.417,.552]]
    },
    allover: {
      name: "All-over print", sign: "Wzór na całej odzieży", color: "#65dcef", point: [59, 25],
      outline: "M 843 429 L 843 324 L 864 302 L 946 291 L 929 275 L 914 246 Q 911 223 929 208 Q 950 194 977 194 L 1013 193 L 1037 207 L 1047 221 Q 1068 222 1073 249 L 1066 277 L 1048 290 L 1083 294 L 1111 315 L 1110 423 L 1096 447 L 877 450 Z",
      detail: "Wzór na całej powierzchni materiału.",
      placements: ["Cała powierzchnia"], arrive: [[.55,.49],[.624,.492]]
    },
    cut: {
      name: "Cut & Sew", sign: "Krojenie i szycie", color: "#ffb675", point: [78, 23],
      outline: "M 1120 361 L 1192 350 L 1213 324 L 1243 311 L 1251 270 L 1225 256 L 1217 214 L 1232 189 L 1261 174 L 1290 177 L 1314 199 L 1344 184 L 1371 196 L 1388 212 L 1389 241 L 1372 271 L 1338 277 L 1332 315 L 1356 333 L 1360 363 L 1344 386 L 1207 391 L 1132 382 Z",
      detail: "Odzież krojona i szyta według projektu.",
      placements: ["Cała powierzchnia"], arrive: [[.682,.535],[.749,.543]]
    },
    dtf: {
      name: "DTF", sign: "Transfer na tkaninę", color: "#ccef5d", point: [90, 28],
      outline: "M 1361 502 L 1383 471 L 1411 463 L 1400 419 L 1411 399 L 1457 397 L 1480 372 L 1483 322 L 1456 322 L 1435 309 L 1431 269 L 1455 232 L 1483 220 L 1481 204 L 1518 193 L 1530 202 L 1528 221 L 1544 234 L 1561 258 L 1570 298 L 1552 326 L 1526 334 L 1543 353 L 1561 390 L 1580 414 L 1592 455 L 1627 469 L 1655 498 L 1652 546 L 1627 563 L 1434 553 L 1372 530 Z",
      detail: "Transfer projektu na odzież za pomocą prasy.", still: true,
      placements: ["Lewa pierś", "Przód", "Plecy", "Rękaw"], arrive: [[.795,.595],[.865,.609]]
    }
  };

  function listed(id, name, brand, collection, image, preview, fit = "regular") {
    const model = partnerModels.find(item => item.id === id);
    if (!model || !Number.isInteger(estimatedUKPence(id))) return null;
    return {
      id, name, brand, collection, image: `assets/${image}.webp`, preview, pence: estimatedUKPence(id),
      fit, category: preview === "hoodie" ? "Bluzy" : "Koszulki",
      sizes: model.sizes, sizeSystem: "Literowy", kitKey: "shop:" + id,
      seller: "Fourthwall", order: "retail", url: partnerProductURL(id), decorations: {}
    };
  }

  // The renderer, the supplier and the kit must all refer to the same colour.
  function trousers(id, variantId, image, collection, fit, seller, decorations = {}) {
    const variant = trouserById.get(variantId);
    const style = styles.find(row => row.key === id);
    if (!style || variant?.styleKey !== id || ["draft", "hidden", "under-verification"].includes(style.status)) return null;
    return {
      id, name: style.name + (id === "TRJ334" ? " TRJ334" : ""), brand: style.brand, seller,
      collection, category: "Spodnie", fit, preview: "trousers", sizes: [],
      image: "assets/trousers-" + image + ".webp", sizeExample: style.example,
      sizeSystem: id === "TRJ334" ? "UK + długość nogawki" : "Numeracja " + style.brand,
      pence: variant.price, kitKey: variant.id, tone: variant.tone, url: style.url,
      brandingUrl: style.brandingSource, order: "supplier", decorations
    };
  }

  function footwear(id, name, brand, collection, url, fit = "regular") {
    return {
      id, name, brand, collection, url, fit, category: "Buty", preview: "footwear",
      image: `assets/${id}.webp`, sizeSystem: "Rozmiar producenta", sizes: [],
      pence: null, seller: brand, order: "supplier", decorations: {}
    };
  }

  const products = [
    listed("nosmo-mandatory-09-carbon-flow-tee", "Carbon Flow 09", "Bella+Canvas", "mandatory", "carbon", "carbon"),
    listed("nosmo-core-tee-black", "NOSMO Core Tee", "Bella+Canvas", "mandatory", "core", "tee"),
    listed("worksuit-heavy-tee-black", "WorkSuit Heavy Tee", "Comfort Colors", "professional", "heavy", "heavy", "relaxed"),
    listed("nosmo-long-sleeve-black", "NOSMO Long Sleeve", "Bella+Canvas", "mandatory", "long", "long"),
    listed("nosmo-system-hoodie-black", "NOSMO System Hoodie", "Cotton Heritage", "professional", "hoodie", "hoodie"),
    listed("nosmo-zip-hoodie-black", "NOSMO Zip Hoodie", "Gildan", "mandatory", "zip", "zip"),
    crewProducts.polo.code === "UC101" && {
      id: "UC101", name: crewProducts.polo.title, brand: "Uneek", seller: "NOSMO Crew Packs",
      collection: "mandatory", category: "Koszulki", fit: "regular", image: "assets/polo.webp", preview: "polo",
      sizeSystem: "Literowy", sizes: crewSizes, pence: null, measurements: crewProducts.polo.measurements,
      url: storefront + "crew-packs.html?garment=polo", order: "pack", kitKey: "printed:polo",
      decorations: { supplierPrint: ["Lewa pierś", "Lewa pierś i plecy"] }
    },
    trousers("TRJ334", "tr-trj334-black", "regatta", "mandatory", "women", "Regatta Professional"),
    trousers("6241", "tr-6241-black", "snickers", "quantum", "slim", "Kingston Branding",
      { embroidery: ["Miejsce do uzgodnienia"] }),
    trousers("6251", "tr-6251-black-black", "loose", "quantum", "relaxed", "Kingston Branding"),
    trousers("17179-311", "tr-17179-311-black", "mascot", "quantum", "regular", "MI Supplies",
      { embroidery: ["Lewa nogawka", "Prawa nogawka"], supplierPrint: ["Lewa nogawka", "Prawa nogawka"] }),
    trousers("77441", "tr-77441-navy", "hh", "professional", "regular", "MI Supplies",
      { embroidery: ["Lewa nogawka", "Prawa nogawka"], supplierPrint: ["Lewa nogawka", "Prawa nogawka"] }),
    footwear("dewalt-phoenix", "DEWALT Phoenix", "DEWALT", "mandatory", null),
    footwear("puma-iconic-low", "Puma Iconic Low", "Puma Safety", "professional",
      "https://puma-safety.com/en/products/puma-safety-iconic-low-safety-shoes-s1pl-esd-1"),
    footwear("puma-fuse-tech-womens", "Puma Fuse Tech Women’s", "Puma Safety", "professional",
      "https://www2.gardinerbros.co.uk/group/SafetyFootwearLadiesSafetyTrainers/", "women"),
    footwear("puma-airtwist-low", "Puma Airtwist Low", "Puma Safety", "quantum",
      "https://puma-safety.com/en/products/puma-safety-airtwist-low-safety-shoe-s3s-esd")
  ].filter(Boolean);

  window.nosmoCatalog = { storefront, models, collections, salonDoor, salonCounter, salonGarments, workshop, products };
})();
