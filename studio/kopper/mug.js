let engravingScale=1,tilt=0;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const wrapX=x=>x-2048*Math.floor((x+1536)/2048);
function constrain(x,y,w,h,scale,rotation){
 // Unwrap the wall at the handle centre (u=.25). Keep a 292-unit buffer on each side.
 const c=Math.abs(Math.cos(rotation)),s=Math.abs(Math.sin(rotation));
 const W=w*c+h*s,H=w*s+h*c;
 const z=clamp(scale,.32,Math.min(2.6,492/W,343/H));
 const hw=W*z+6,hh=H*z+6;
 const zones=[[-1244,-246,32,736],[-1244,220,32,181],[-1244,220,554,736]];
 let best=null;
 for(const [left,right,top,bottom] of zones){
  if(right-left<2*hw||bottom-top<2*hh)continue;
  const u=clamp(x,left+hw,right-hw),v=clamp(y,top+hh,bottom-hh),d=(x-u)**2+(y-v)**2;
  if(!best||d<best.d)best={x:u,y:v,d,hw,hh,z}
 }
 return best
}
function pair(a,b){
 const dx=b.x-a.x,dy=b.y-a.y;
 return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,len:Math.max(8,Math.hypot(dx,dy)),r:Math.atan2(dy,dx)}
}
function pinch(start,p){
 return {scale:start.scale*p.len/start.len,rotation:start.rotation+p.r-start.r}
}
let mug=null,angle=0,level=.19,turn=0;
function initMug(){
 const T=THREE,plate=document.querySelector('#plate'),canvas=plate.querySelector('canvas');
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(32,1,.1,40);
 let renderer;try{renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true})}catch{renderer=software(canvas,T)}
 renderer.setPixelRatio(Math.min(devicePixelRatio,2));
 const group=new T.Group();scene.add(group);
 const make=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c.getContext('2d')};
 const studio=make(1024,512);
 let sky=studio.createLinearGradient(0,0,0,512);
 for(const [k,col] of [[0,'#fff4e5'],[.23,'#a7b7c1'],[.44,'#424853'],[.50,'#eee0c7'],[.55,'#493428'],[.8,'#c09274'],[1,'#291911']])sky.addColorStop(k,col);
 studio.fillStyle=sky;studio.fillRect(0,0,1024,512);
 for(const [x,w,c] of [[12,64,'#171310'],[115,83,'white'],[390,28,'#fff6e9'],[530,100,'#232224'],[640,60,'#fff9ec'],[760,85,'#25212a'],[905,25,'white']]){
 studio.fillStyle=c;studio.fillRect(x,65,w,330)}
 const env=new T.CanvasTexture(studio.canvas);env.mapping=T.EquirectangularReflectionMapping;env.colorSpace=T.SRGBColorSpace;scene.environment=env;
 const copper=new T.MeshStandardMaterial({color:0xe88c59,metalness:.88,roughness:.245,envMapIntensity:1.22});
 const ink=make(2048,768),map=new T.CanvasTexture(ink.canvas);map.colorSpace=T.SRGBColorSpace;map.wrapS=T.RepeatWrapping;map.anisotropy=4;
 const outer=copper.clone();outer.color.set(0xffffff);outer.map=map;
 const surface=make(1024,384);surface.fillStyle='#aaa';surface.fillRect(0,0,1024,384);
 let seed=21;function random(){seed=(seed*16807)%2147483647;return seed/2147483647}
 for(let j=0;j<18;j++)for(let i=-1;i<48;i++){
 let x=(i+(j%2)*.5+random()*.35)*1024/48,y=(j+random()*.4)*384/17,r=10+random()*5;
 let g=surface.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'#444');g.addColorStop(.72,'#888');g.addColorStop(1,'#aaa0');surface.fillStyle=g;surface.fillRect(x-r,y-r,2*r,2*r)}
 const bump=new T.CanvasTexture(surface.canvas);bump.wrapS=T.RepeatWrapping;outer.bumpMap=bump;outer.bumpScale=.024;
 function mesh(geo,mat){let m=new T.Mesh(geo,mat);group.add(m);return m}
 const profile=[];for(let j=0;j<=40;j++){let t=j/40;profile.push(new T.Vector2(.845+.177*Math.sin(Math.PI*t)**.79+.055*t,-1.08+2.16*t))}
 const wall=mesh(new T.LatheGeometry(profile,100),outer);
 let interior=profile.map(p=>new T.Vector2(p.x-.055,p.y)).reverse();interior.push(new T.Vector2(0,-1.08));
 mesh(new T.LatheGeometry(interior,80),new T.MeshStandardMaterial({color:0xb7a89c,metalness:.76,roughness:.38}));
 for(let [y,r,t] of [[1.08,.881,.042],[-1.08,.805,.05],[-1.012,.862,.012],[1.018,.913,.012]]){
 let ring=mesh(new T.TorusGeometry(r,t,10,72),copper);ring.rotation.x=Math.PI/2;ring.position.y=y}
 mesh(new T.CylinderGeometry(.81,.8,.048,96),copper).position.y=-1.08;
 const rail=new T.CatmullRomCurve3([[.93,.76,0],[1.36,.84,0],[1.61,.7,0],[1.69,.38,0],[1.61,.04,0],[1.39,-.28,0],[.95,-.65,0]].map(p=>new T.Vector3(...p)));
 mesh(new T.TubeGeometry(rail,48,.076,12,false),copper);
 for(let y of [.76,-.65]){let stud=mesh(new T.SphereGeometry(.118,24,12),copper);stud.position.set(.958,y,0);stud.scale.set(.8,1.36,1)}
 scene.add(new T.HemisphereLight(0xfff4df,0xc08d75,1.3));
 for(let [x,y,z,s] of [[-4,4,3,3],[4,2,-2,4],[1,-1,4,.8]]){let l=new T.DirectionalLight(0xfff1e1,s);l.position.set(x,y,z);scene.add(l)}
 const ray=new T.Raycaster();
 function render(){group.rotation.y=turn;renderer.render(scene,cam)}
 function resize(){const w=plate.clientWidth,h=plate.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);cam.aspect=w/h;const distance=Math.max(5.08,6.56/cam.aspect);cam.position.set(0,distance*.368,distance);cam.lookAt(0,0,0);cam.updateProjectionMatrix();render()}
 const logo=document.querySelector('header img'),stamp=make(480,354),letters=make(720,184);
 const hammer=make(1024,384);hammer.drawImage(surface.canvas,0,0);
 const base=make(2048,768);
 function impress(mask,target,x,y,scale,depth){
  const w=mask.canvas.width,h=mask.canvas.height;
  target.save();target.translate(x,y);target.scale(scale,scale);
  function pass(c,dy,dx=0){
   mask.globalCompositeOperation='source-in';mask.fillStyle=c;mask.fillRect(0,0,w,h);mask.globalCompositeOperation='source-over';
   target.drawImage(mask.canvas,dx-w/2,dy-h/2)
  }
  if(depth){pass('#464646',0)}else{
   pass('#ffd3a0',3,1);pass('#934621',-1,-1);pass('#b65e32',1)
  }
  target.restore()
 }
 function brand(){
  base.fillStyle='#e79362';base.fillRect(0,0,2048,768);
  if(!logo.naturalWidth)return;
  stamp.clearRect(0,0,480,354);
  for(const [x,y] of [[-3,0],[3,0],[0,3],[0,-3]])stamp.drawImage(logo,20+x,24+y,440,304);
  stamp.globalCompositeOperation='destination-out';stamp.drawImage(logo,20,24,440,304);
  stamp.globalCompositeOperation='source-over';
  stamp.globalAlpha=.24;stamp.drawImage(logo,20,24,440,304);stamp.globalAlpha=1;
  for(const x of [0,2048]){
   impress(stamp,base,x,368,1,false);
   impress(stamp,hammer,x/2,184,.5,true)
  }
 }
 brand();if(!logo.complete)logo.addEventListener('load',()=>{brand();paint()},{once:true});
 let dims;
 function paint(){
  const str=draft.trim()||'Amelia';
  ink.drawImage(base.canvas,0,0);surface.drawImage(hammer.canvas,0,0);
  letters.clearRect(0,0,720,184);letters.font='100px F'+face;
  letters.textAlign='center';letters.textBaseline='alphabetic';
  const m=letters.measureText(str),size=Math.min(153,56200/Math.max(1,m.width,m.actualBoundingBoxLeft+m.actualBoundingBoxRight),9700/Math.max(1,m.actualBoundingBoxAscent+m.actualBoundingBoxDescent));
  letters.font=size+'px F'+face;
  const bounds=letters.measureText(str),halfW=(bounds.actualBoundingBoxLeft+bounds.actualBoundingBoxRight)/2,halfH=(bounds.actualBoundingBoxAscent+bounds.actualBoundingBoxDescent)/2;
  const tx=360+(bounds.actualBoundingBoxLeft-bounds.actualBoundingBoxRight)/2,ty=92+(bounds.actualBoundingBoxAscent-bounds.actualBoundingBoxDescent)/2;
  letters.fillStyle='#fff';letters.strokeStyle='#fff';letters.lineJoin='round';letters.lineWidth=1.65;letters.strokeText(str,tx,ty);letters.fillText(str,tx,ty);
  const x=wrapX(angle*2048),y=(1-level)*768;
  const safe=constrain(x,y,halfW,halfH,engravingScale,tilt);
  if(start?.mode==='pinch'){
   // Keep the inscription under the fingers when the available band is too narrow.
   turn+=(x-safe.x)*Math.PI/1024;
  }
  angle=(safe.x+2048)%2048/2048;level=1-safe.y/768;engravingScale=safe.z;
  dims={w:halfW*safe.z,h:halfH*safe.z};
  const hint=plate.nextElementSibling;
  hint.textContent=safe.d>1?(x>220-safe.hw||x< -1244+safe.hw?'Handle clearance · Keep this area clear':y<32+safe.hh||y>736-safe.hh?'Edge of engraving area':'KOPPER · Reserved area'):'Drag the text to move it · Pinch and twist with two fingers';
  plate.querySelector('output').textContent=Math.round(engravingScale*100)+'%  ·  '+Math.round(Math.atan2(Math.sin(tilt),Math.cos(tilt))*180/Math.PI)+'°';
  for(let i=-1;i<=1;i++){
   const u=(angle+i)*2048;
   for(const [target,factor] of [[ink,1],[surface,.5]]){
    target.save();target.translate(u*factor,safe.y*factor);target.rotate(tilt);
    impress(letters,target,0,0,factor*engravingScale,factor===.5);target.restore()
   }
  }
  bump.needsUpdate=true;map.needsUpdate=true;render()
 }
 function hit(p){
  const box=canvas.getBoundingClientRect();ray.setFromCamera(new T.Vector2(2*(p.x-box.left)/box.width-1,1-2*(p.y-box.top)/box.height),cam);
  const obj=ray.intersectObjects(group.children,false)[0];
  return obj?.object===wall?{x:wrapX(obj.uv.x*2048),y:768*(1-obj.uv.y)}:null
 }
 const points=new Map();
 let start,raf=0,dragFrame=0;
 function begin(skip=false){
  const [a,b]=points.values();
  if(!a){start=null;return}
  if(b){start={...pair(a,b),mode:'pinch',scale:engravingScale,rotation:tilt};return}
  const uv=hit(a),dx=uv?uv.x-wrapX(angle*2048):Infinity,dy=uv?uv.y-(1-level)*768:Infinity;
  const c=Math.cos(tilt),s=Math.sin(tilt);
  const onText=uv&&Math.abs(dx*c+dy*s)<dims.w+38&&Math.abs(-dx*s+dy*c)<dims.h+36;
  start={...a,t:turn,mode:skip?'wait':onText?'move':'spin',dx,dy,drag:false}
 }
 function update(){
  dragFrame=0;if(!start||start.mode==='wait')return;
  const [a,b]=points.values();
  if(b){
   const tr=pinch(start,pair(a,b));engravingScale=tr.scale;tilt=tr.rotation;paint();return
  }
  const dx=a.x-start.x;
  if(Math.hypot(dx,a.y-start.y)>4)start.drag=true;
  if(!start.drag)return;
  if(start.mode==='spin'){turn=start.t+dx*5/canvas.clientWidth;render();return}
  const uv=hit(a);if(!uv)return;
  let x=uv.x-start.dx;
  const prev=wrapX(angle*2048);
  x-=2048*Math.round((x-prev)/2048);
  angle=clamp(x,-1535,511)/2048;level=1-(uv.y-start.dy)/768;paint()
 }
 function flush(){if(dragFrame){cancelAnimationFrame(dragFrame);update()}}
 canvas.onpointerdown=e=>{
  if(points.size>=2)return;e.preventDefault();flush();cancelAnimationFrame(raf);
  canvas.focus({preventScroll:true});canvas.setPointerCapture(e.pointerId);points.set(e.pointerId,{x:e.clientX,y:e.clientY});begin()
 };
 canvas.onpointermove=e=>{
  if(!points.has(e.pointerId))return;
  points.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(!dragFrame)dragFrame=requestAnimationFrame(update)
 };
 function finish(e){
  if(!points.has(e.pointerId))return;flush();
  if(e.type==='pointerup'&&start.mode==='spin'&&!start.drag){
   const uv=hit({x:e.clientX,y:e.clientY});if(uv){angle=uv.x/2048;level=1-uv.y/768;paint()}
  }
  points.delete(e.pointerId);begin(true)
 }
 canvas.onpointerup=canvas.onlostpointercapture=canvas.onpointercancel=finish;
 canvas.oncontextmenu=e=>e.preventDefault();
 canvas.onkeydown=e=>{
  if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','+','=','-','[',']'].includes(e.key))return;
  e.preventDefault();cancelAnimationFrame(raf);
  const d=['ArrowLeft','ArrowDown','-','['].includes(e.key)?-1:1;
  if(['+','=','-'].includes(e.key))engravingScale*=1.1**d;
  else if(['[',']'].includes(e.key))tilt+=d*Math.PI/36;
  else if(['ArrowUp','ArrowDown'].includes(e.key))level+=d*.035;
  else if(e.shiftKey)angle+=d*.025;else turn+=d*.16;
  paint()
 };
 function centre(){turn=-angle*Math.PI*2;render()}
 const ro=new ResizeObserver(resize);ro.observe(plate);resize();paint();
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
 const start=performance.now(),initial=turn;function reveal(t){let f=Math.min(1,(t-start)/1200);turn=initial-.44*(1-f)**3;render();if(f<1)raf=requestAnimationFrame(reveal)}raf=requestAnimationFrame(reveal)}
 return {paint,reset(){cancelAnimationFrame(raf);tilt=0;engravingScale=1;angle=0;level=.19;turn=0;paint()},centre(){cancelAnimationFrame(raf);centre()},dispose(){cancelAnimationFrame(dragFrame);cancelAnimationFrame(raf);ro.disconnect();group.children.forEach(o=>{o.geometry.dispose();o.material.dispose()});[map,bump,env].forEach(t=>t.dispose());renderer.dispose();renderer.forceContextLoss()}}
}
// Rasterise the same meshes with a depth buffer when WebGL is disabled.
function software(canvas,T){
 const ctx=canvas.getContext('2d'),cache=new WeakMap();
 let width,height,frame,zbuf,tex,relief,ver=-1;
 function draw(scene,cam){
 scene.updateMatrixWorld();cam.updateMatrixWorld();
 const vp=new T.Matrix4().multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);
 const pixels=frame.data;pixels.fill(0);zbuf.fill(1e6);
 for(const obj of scene.children[0].children){
 const geo=obj.geometry,attr=geo.attributes,pos=attr.position.array,n=attr.normal.array,uv=attr.uv.array,idx=geo.index.array;
 const wall=!!obj.material.map,silver=obj.material.color.g>obj.material.color.r*.65;
 if(wall&&ver!==obj.material.map.version){
 ver=obj.material.map.version;tex=obj.material.map.image.getContext('2d').getImageData(0,0,2048,768).data;
 relief=obj.material.bumpMap.image.getContext('2d').getImageData(0,0,1024,384).data}
 const m=new T.Matrix4().multiplyMatrices(vp,obj.matrixWorld).elements;
 const nm=new T.Matrix3().getNormalMatrix(obj.matrixWorld).elements;
 if(!cache.has(geo))cache.set(geo,new Float32Array(pos.length*2));
 const p=cache.get(geo);
 for(let k=0;k<pos.length;k+=3){
 const x=pos[k],y=pos[k+1],z=pos[k+2],i=k*2,w=m[3]*x+m[7]*y+m[11]*z+m[15];
 p[i]=(1+(m[0]*x+m[4]*y+m[8]*z+m[12])/w)*width*.5;
 p[i+1]=(1-(m[1]*x+m[5]*y+m[9]*z+m[13])/w)*height*.5;p[i+2]=w;
 for(let j=0;j<3;j++)p[i+3+j]=nm[j]*n[k]+nm[j+3]*n[k+1]+nm[j+6]*n[k+2]
 }
 for(let i=0;i<idx.length;i+=3){
 const a=idx[i]*6,b=idx[i+1]*6,c=idx[i+2]*6;
 const x=p[a],y=p[a+1],bx=p[b]-x,by=p[b+1]-y,cx=p[c]-x,cy=p[c+1]-y,det=bx*cy-by*cx;
 if(det>=-1e-7)continue;
 const l=Math.max(0,Math.ceil(x+Math.min(0,bx,cx))),r=Math.min(width-1,x+Math.max(0,bx,cx));
 const top=Math.max(0,Math.ceil(y+Math.min(0,by,cy))),bottom=Math.min(height-1,y+Math.max(0,by,cy));
 for(let j=top;j<=bottom;j++)for(let k=l;k<=r;k++){
 const B=((k-x)*cy-(j-y)*cx)/det,C=((j-y)*bx-(k-x)*by)/det,A=1-B-C;
 if(A<-.00001||B<-.00001||C<-.00001)continue;
 const h=j*width+k,d=A*p[a+2]+B*p[b+2]+C*p[c+2];if(d>=zbuf[h])continue;zbuf[h]=d;
 let nx=A*p[a+3]+B*p[b+3]+C*p[c+3],ny=A*p[a+4]+B*p[b+4]+C*p[c+4],nz=A*p[a+5]+B*p[b+5]+C*p[c+5];
 let R=223,G=132,L=78;
 if(wall){
 const u=(A*uv[a/3]+B*uv[b/3]+C*uv[c/3])*2048&2047,v=Math.max(0,Math.min(767,((1-A*uv[a/3+1]-B*uv[b/3+1]-C*uv[c/3+1])*768)|0));
 const t=(v*2048+u)*4;R=tex[t];G=tex[t+1];L=tex[t+2];
 const o=((v>>1)*1024+(u>>1))*4;
 if(o>4096&&o<relief.length-4096){
 nx+=(relief[o+4]-relief[o-4])*.004;ny+=(relief[o-4096]-relief[o+4096])*.004}
 }else if(silver){R=175;G=155;L=144}
 const inv=1/Math.sqrt(nx*nx+ny*ny+nz*nz+.000001);nx*=inv;ny*=inv;nz*=inv;
 const f=Math.max(0,nz*.97+ny*.24),spec=(1/(1+140*(nx+.51)**2)+.82/(1+200*(nx-.8)**2)+.25/(1+120*(nx+.17)**2))*(.62+.38*f);
 const shade=.39+.46*f+.35*ny-.15*nx+.65*spec+.18*Math.cos(14*ny+2*nx);
 const shine=(spec*spec*105+56*(1-f)**4)*R/223;
 pixels[h*4]=R*shade+shine;pixels[h*4+1]=G*shade+shine;pixels[h*4+2]=L*shade+shine;pixels[h*4+3]=255
 }
 }
 }
 ctx.putImageData(frame,0,0)
 }
 return {render:draw,setPixelRatio(){},dispose(){},forceContextLoss(){},setSize(w,h){
 const s=Math.min(1.6,550/h);width=canvas.width=Math.round(w*s);height=canvas.height=Math.round(h*s);
 frame=ctx.createImageData(width,height);zbuf=new Float32Array(width*height)}}
}
