// The crew planner and showroom share a single renderer, pose order and garment masks.
import { outfit, render as renderCrew, stepPose, poseIndex } from '../crew-fit.js?v=10';

const fitContours = {
 "tr-trj334-black": [
  [
   126,
   124,
   125
  ],
  "AL//AL//AL//AL//AL//AL//AL//AL//AL//AL//AL//AL//AL//AL//AL//AL//AL//AL//AL//AL//AL//AK6wv/8Av/8Apam//wChqr//AJyrrrG//wCbrK+xv/8AmrG//wCdsr//AJegpLK//wCMkJaZo6+//wBhY4qYorG//wBhY4ePk5mhsr//AGFkh42isr//AIeLoKWqsr//AIeKmZujpq2yv/8Aoaiwsr//AJmbo6ewsr//AKKlsLO//wCcnqGnsLO//wCgorCzv/8An6Gws7//AKGjsLO//wCjpbCzv/8AiI+bnaSmsLO//wCHnbCzv/8Aiaixs7//AIqzv/8Ai62wtL//AIutsLS//wCMtL//AIu0v/8Ai6yxtL//AIutsbS//wCKrrG0v/8Ai7S//wCKtL//AIq0v/8AibS//wAyNIm0v/8AMDKIm560v/8AiJuftL//AIi0v/8AQ0WIqKu0v/8ALS+InaGoq62xtb//ACwuiZ6ip6y1v/8AKy2Jmb//ACosv/8Av/8Av/8AYGK//wATHCcrYWS//wC//wC//wCPor//ABMkv/8AHCgsSr//AL//AL//AL//AL//AL//AL//AL//AL//ADU7P0xtcYKHv/8AMjRNT1VZYmS//wC//wC//wC//wC//wC//wC//wC//wC//wC/"
 ],
 "tr-6241-black": [
  [
   52,
   50,
   51
  ],
  "/zGH/xWo/xSr/xOr/xKr/xKr/xGr/xeo/xWn/wyo/wqt/wq0/wq0/wm0/wm0/wi2/wa5/wa5/we5/wi5/wi5/wi5/wi5/we5/we4/we3/wdeYLf/B11itv8KXWK0/wldYrT/Cl1itP8NXWO0/w1cZLT/DVtltf8OWma2/w1ZZ7b/DVhot/8NWGm2/w1Yabf/Blhpt/8GV2m3/w1Xabf/DVdqt/8NV2q3/w1Warf/DVZqtP8NVWqx/w5VarL/DlVrrP8UVWut/xRVbKz/FFVsrP8UVWyt/xRVbK3/FFVsrf8UVG6s/xVUbaz/FlRsrP8XVG2t/xZTbqz/FlNurP8VU26t/xVUb63/FVVurf8WVW6t/xdTbq3/F1NvrP8XVW6s/xhVbqz/F1VurP8XVW6s/xhWbar/GVVtqv8ZVW6q/xlWbqv/GlZuq/8aVm6q/xpWbqr/GlZuqv8aVW6q/xpWbqv/G1Vuq/8bVm6r/xtWbqz/HFZuq/8bVm6q/xtWbqr/G1Zuqv8cVW6q/xxVbqr/HFVuqv8cVW6q/x1Vbqj/KFB0o/8="
 ]
};

function loadImage(url,timeout=6500){
 const im=new Image()
 if(new URL(url,document.baseURI).origin!==location.origin)im.crossOrigin='anonymous'
 im.referrerPolicy='no-referrer'
 return new Promise((resolve,reject)=>{
  const fail=()=>{clearTimeout(timer);reject(new Error('Unable to load image: '+url))}
  const timer=setTimeout(fail,timeout)
  im.onload=()=>{clearTimeout(timer);resolve(im)}
  im.onerror=fail
  im.src=url
 })
}

const compactFrames=matchMedia('(max-width: 920px), (pointer: coarse)')
const media = {
  contours: fitContours,
  rear: () => loadImage('./assets/carbon-back-photo.webp'),
  loadFrame(name, original) {
    const local = './assets/fitting-' + name;
    const full = () => loadImage(original, 3200).catch(() => loadImage(local + '.webp', 2200));
    const compact = () => loadCompactAtlas(local);
    return compactFrames.matches ? compact().catch(full) : full().catch(compact);
  }
};
async function loadCompactAtlas(name){
 const sections=await Promise.all([0,1,2].map(part=>loadImage(name+'-view-'+part+'.webp',2400)))
 // The garment and pose masks are measured on the original atlas grid.
 const atlas=document.createElement('canvas')
 atlas.width=1983;atlas.height=793
 const context=atlas.getContext('2d'),width=atlas.width/sections.length
 sections.forEach((image,index)=>context.drawImage(image,index*width,0,width,atlas.height))
 return atlas
}

// Build offscreen so a late request can never replace a newer outfit or pose.
// The cached views are private to this particular person and selection.
const rendered = new WeakMap();
const pending = new WeakMap();
const recovery = new WeakSet();
async function render(canvas, look, index, angle) {
  const side = poseIndex(angle);
  const key = JSON.stringify([index, look]);
  const token = {};
  pending.set(canvas, token);
  const current = () => pending.get(canvas) === token;
  if (rendered.get(canvas)?.key !== key) rendered.set(canvas, {key, views: []});
  const views = rendered.get(canvas).views;

  async function prepare() {
    const image = document.createElement('canvas');
    image.width = canvas.width;
    image.height = canvas.height;
    await renderCrew(image, look, index, angle, false, media);
    return { image, meta: { ...image.dataset, source: 'crew' } };
  }
  async function recover() {
    const { composite } = await import('./pose-sheets.js?v=10');
    const image = await composite(loadImage, look, index, side);
    return { image, meta: {
      source:'sheet', pose:String(side + 1),
      view:['Front','Right ¾','Right side','Back','Left side','Left ¾'][side],
      shoes:side === 3 ? '' : look.foot?.key || '', reference:'', fitted:''
    }};
  }
  try {
    let result = views[side];
    if (!result && !recovery.has(canvas)) {
      let timer;
      try {
        result = await Promise.race([
          prepare(),
          new Promise((_, reject) => { timer = setTimeout(() => reject(Error('Slow pose load')), 3400); })
        ]);
      } catch (error) {
        if (!current()) return;
        result = await recover();
        if (error.name === 'SecurityError') recovery.add(canvas);
      } finally { clearTimeout(timer); }
    }
    if (!result) result = await recover();
    if (!current()) return;
    views[side] = result;
    const context = canvas.getContext('2d');
    context.clearRect(0, 0, canvas.width, canvas.height);
    context.drawImage(result.image, 0, 0);
    Object.assign(canvas.dataset, result.meta);
    return result.meta.fitted;
  } catch (error) {
    if (!current()) return;
    recovery.delete(canvas);
    canvas.dataset.view = 'Image unavailable';
    console.warn('No Crew view available', error);
  }
}
window.nosmoFitting = { outfit, render, stepPose };
