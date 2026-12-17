// Blank AI-assisted studio bases. Reuse the actual chest artwork from each
// store photo, clipped to the printed region. Original gallery images stay intact.
// [column, row, print centre x/y and width in 650px source, height, placement, tilt]
const prints = {
 'nosmo-core-tee-black': [0,0,346,211,132,36,50,34,31,-4],
 'nosmo-long-sleeve-black': [1,0,325,216,93,19,50,34,23,0],
 'nosmo-system-hoodie-black': [2,0,326,204,90,22,50,37,22,0],
 'nosmo-zip-hoodie-black': [0,1,366,230,45,23,63,38,11,0],
 'worksuit-heavy-tee-black': [1,1,314,196,115,29,50,35,28,4]
};
export function studioTile(model) {
 const spec = prints[model.id];
 if (!spec) return null;
 const [col,row,x,y,w,h,left,top,width,angle] = spec;
 const tile = document.createElement('span');
 tile.className = 'studio-tile';
 tile.title = 'Studio visualisation · open for original photos';
 tile.style.backgroundPosition = (col*50)+'% '+(row*100)+'%';
 const mark = document.createElement('span');
 mark.style.cssText = 'left:'+left+'%;top:'+top+'%;width:'+width+'%;aspect-ratio:'+w+'/'+h+';transform:translate(-50%,-50%) rotate('+angle+'deg)';
 mark.style.backgroundImage = 'url("'+model.image+'")';
 mark.style.backgroundSize = 650/w*100+'% auto';
 mark.style.backgroundPosition = (x-w/2)/(650-w)*100+'% '+(y-h/2)/(650*4/3-h)*100+'%';
 tile.append(mark);
 return tile;
}
