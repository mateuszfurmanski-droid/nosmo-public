// Blank AI-assisted studio bases. Reuse the actual chest artwork from each
// store photo, clipped to the printed region. Original gallery images stay intact.
// [showroom base, print centre x/y and width in 650px source, height, placement, tilt]
const prints = {
 'nosmo-core-tee-black': ['core',346,211,132,36,50,34,31,-4],
 'nosmo-long-sleeve-black': ['long',325,216,93,19,50,34,23,0],
 'nosmo-system-hoodie-black': ['hoodie',326,204,90,22,50,37,22,0],
 'nosmo-zip-hoodie-black': ['zip',366,230,45,23,63,38,11,0],
 'worksuit-heavy-tee-black': ['heavy',314,196,115,29,50,35,28,4]
};
export function studioTile(model) {
 const spec = prints[model.id];
 if (!spec) return null;
 const [base,x,y,w,h,left,top,width,angle] = spec;
 const tile = document.createElement('span');
 tile.className = 'studio-tile';
 tile.title = 'Studio visualisation · open for original photos';
 // Independent, local bases from the mobile module. Preserve the original
 // gallery image even when one of the studio files cannot be decoded.
 tile.style.background = 'white';
 const garment = document.createElement('img');
 garment.alt = model.name;
 garment.loading = 'lazy';
 garment.decoding = 'async';
 garment.addEventListener('error', () => {
   mark.remove();
   garment.src = model.image;
   tile.title = model.name;
   garment.addEventListener('error', () => {
     tile.replaceChildren(document.createTextNode(model.name));
   }, {once:true});
 }, {once:true});
 garment.src = new URL('./showroom/assets/studio-' + base + '.webp', import.meta.url).href;
 garment.style.cssText = 'position:absolute;inset:0;z-index:0;object-fit:contain;width:100%;height:100%;padding:0';
 const mark = document.createElement('span');
 mark.style.cssText = 'left:'+left+'%;top:'+top+'%;width:'+width+'%;aspect-ratio:'+w+'/'+h+';transform:translate(-50%,-50%) rotate('+angle+'deg)';
 mark.style.backgroundImage = 'url("'+model.image+'")';
 mark.style.backgroundSize = 650/w*100+'% auto';
 mark.style.backgroundPosition = (x-w/2)/(650-w)*100+'% '+(y-h/2)/(650*4/3-h)*100+'%';
 tile.append(garment,mark);
 return tile;
}
