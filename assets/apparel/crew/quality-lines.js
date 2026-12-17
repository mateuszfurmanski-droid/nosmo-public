// Reviewed assignments. See docs/apparel/clothing-quality-review.md for the evidence.
export const qualityLines = Object.freeze(['Mandatory', 'Professional', 'Quantum']);

const reviewedLines = Object.freeze({
  "711": "Professional",
  "717": "Professional",
  "6241": "Quantum",
  "6251": "Quantum",
  "69704": "Mandatory",
  "77441": "Professional",
  "DX443": "Professional",
  "DX431": "Professional",
  "DX417": "Professional",
  "PW310": "Professional",
  "DX413": "Professional",
  "SH054": "Professional",
  "SH026": "Professional",
  "YK040": "Professional",
  "RG366": "Professional",
  "EV444": "Professional",
  "TRJ334": "Mandatory",
  "S817": "Professional",
  "TRJ500": "Professional",
  "RG170": "Professional",
  "ATS-FLEX": "Professional",
  "TRADE-FLEX": "Professional",
  "PRO-TRADESMAN": "Professional",
  "T501": "Professional",
  "T803": "Professional",
  "1459-1845": "Professional",
  "17179-311": "Quantum",
  "JH001": "Mandatory",
  "SS255": "Mandatory",
  "UC301": "Mandatory",
  "UC101": "Mandatory",
  "UC203": "Mandatory",
  "nosmo-mandatory-09-carbon-flow-tee": "Mandatory",
  "nosmo-core-tee-black": "Mandatory",
  "worksuit-heavy-tee-black": "Professional",
  "nosmo-long-sleeve-black": "Mandatory",
  "nosmo-system-hoodie-black": "Professional",
  "nosmo-zip-hoodie-black": "Mandatory"
});

export function qualityLine(sku, fallback = '') {
  return Object.hasOwn(reviewedLines, sku) ? reviewedLines[sku] : fallback;
}
