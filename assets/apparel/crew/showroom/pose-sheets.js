// Alternate view when the original atlases fail or Canvas pixel reads are
// unavailable. Each column is a complete camera angle from the Crew renderer.
// Rows are stable SKU keys, independent of catalogue order, prices or locale.
const rows = {
  top: ['shop:nosmo-mandatory-09-carbon-flow-tee','shop:nosmo-core-tee-black',
    'shop:worksuit-heavy-tee-black','shop:nosmo-long-sleeve-black',
    'shop:nosmo-system-hoodie-black','shop:nosmo-zip-hoodie-black','sku:UC101'],
  leg: ['tr-trj334-black','tr-6241-black','tr-6251-black-black','tr-17179-311-black','tr-77441-navy'],
  foot: ['shoe:dewalt-phoenix','shoe:puma-iconic-low','shoe:puma-fuse-tech-womens','shoe:puma-airtwist-low']
};
export const column = 240, height = 528;
export const bands = new Map();
let offset = 0;
function band(key, start, end) {
  bands.set(key, {start, end, offset});
  offset += end - start;
}
band('', 0, height);
for (const key of rows.top) band(key, 0, 294);
for (const key of rows.leg) band(key, 220, 460);
for (const key of rows.foot) band(key, 460, height);
export const sheetHeight = offset;
export const sheetName = i => 'crew-poses-' + i + '.webp';

// Use only drawImage. Reading even one pixel would break this recovery path.
const jobs = new Map();
export async function composite(load, look, index, side) {
  if (!jobs.has(index)) {
    if (jobs.size >= 2) jobs.delete(jobs.keys().next().value);
    const job = load('./assets/' + sheetName(index)).catch(error => {
      if (jobs.get(index) === job) jobs.delete(index);
      throw error;
    });
    jobs.set(index, job);
  }
  const source = await jobs.get(index);
  const image = document.createElement('canvas');
  image.width = 440;
  image.height = 845;
  const g = image.getContext('2d');
  function draw(item, a, b) {
    const row = bands.get(item?.key || '');
    if (!row || row.start > a || row.end < b) throw Error('Missing pose for ' + item?.key);
    const y = Math.round(a * image.height / height);
    g.drawImage(source, column * side, row.offset + a - row.start, column, b - a,
      28, y, 384, Math.round(b * image.height / height) - y);
  }
  const waist = look.top ? 294 : 220;
  draw(look.top, 0, waist);
  draw(look.leg, waist, 460);
  draw(look.foot, 460, height);
  return image;
}
