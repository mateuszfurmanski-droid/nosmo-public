export const mascotRack={
  name:'MASCOT Crew Pack',point:[48.8,32],color:'#dbff39',
  outline:'M578 204 L652 197 L656 354 L612 342 L578 334 Z'
};
const labels={
  chemical:['Chemical splashes','#35dac1','M9 2h6m-5 0v7l-6 11h16L14 9V2M7 14h10'],
  flame:['Heat and flame','#ff883c','M12 2c6 8 8 10 7 14S8 25 5 16q-1-6 4-10l1 5q3-4 2-9Z'],
  arc:['Electric arc','#6bb6ff','M13 2 4 14h7l-1 8L20 9h-8Z'],
  static:['Antistatic','#ce9aff','M12 3v11M3 14h18M6 17h12M9 20h6M3 5h6M6 2v6m10-3h5'],
  weld:['Welding','#ffb981','M3 21 12 12m-7 1 6 6M14 2v5m7-4-4 5m0 3h5m-6 3 4 4M5 4l5 4'],
  visibility:['Hi-vis','#e1fa4d','M2 12Q12 0 22 12 12 24 2 12Zm7 0a3 3 0 1 0 6 0 3 3 0 1 0-6 0'],
  rain:['Rain','#66d8ff','M2 12a10 10 0 0 1 20 0H2Zm10 0v8a2 2 0 0 0 4 0M12 2V1'],
  cold:['Cold','#bce9ff','M12 2v20M3 7l18 10M3 17 21 7M9 4l3 3 3-3M9 20l3-3 3 3']
};
export const colours={
  navy:['Navy','#374e70'], black:['Black','#222529'], stone:['Biel / szary','#edece4'],
  graphite:['Anthracite','#62686f'], green:['Green / navy','#347356'],
  orange:['Hi-vis orange','#ff7319'], yellow:['Hi-vis yellow','#e4fc37']
};
const names={
  trousers:'Trousers',holster:'Holster pocket trousers',shorts:'Shorts', bib:'Bib and brace',
  hood:'Hoodie',sweat:'Sweatshirt',tee:'T-shirt',polo:'Polo',shirt:'Shirt',
  vest:'Gilet',fleece:'Fleece',shell:'Softshell',jacket:'Jacket',winter:'Winter jacket',
  rain:'Rain jacket',thermal:'Winter trousers',suit:'Winter coverall',base:'Base layer'
};
export const fits=['Slim','Fit','Daddy'];
export const lower=kind=>['trousers','holster','shorts','bib','thermal'].includes(kind);
export const sizesFor=kind=>lower(kind)?['W28','W30','W32','W34','W36','W38','W40','W42','W44','W46','W48']:['XS','S','M','L','XL','2XL','3XL','4XL','5XL'];
// These are request templates. Product availability, model numbers and
// protective specifications have to be checked for the actual team.
const templates=[
  ['Site Core', 'Construction', 'UNIQUE', 'navy', 5, 'trousers hood tee shell'],
  ['Site Black', 'Construction', 'UNIQUE', 'black', 5, 'trousers hood tee shell'],
  ['Carpenter', 'Joiner', 'ADVANCED', 'black', 4, 'holster hood tee'],
  ['Electrician', 'Electrician', 'ACCELERATE', 'navy', 5, 'trousers sweat tee'],
  ['Plumber / HVAC', 'Plumber', 'ACCELERATE', 'graphite', 5, 'trousers hood tee'],
  ['Painter & Decorator', 'Painter', 'CUSTOMIZED', 'stone', 5, 'trousers sweat tee'],
  ['Warehouse', 'Warehouse', 'ACCELERATE', 'navy', 5, 'trousers sweat tee'],
  ['Hi-Vis Site Orange', 'Hi-vis', 'ACCELERATE SAFE', 'orange', 4, 'trousers sweat tee'],
  ['Hi-Vis Site Yellow', 'Hi-vis', 'ACCELERATE SAFE', 'yellow', 4, 'trousers sweat tee'],
  ['Winter Layer', 'Winter', 'ACCELERATE', 'navy', 4, 'trousers fleece tee vest'],
  ['Winter Jacket', 'Winter', 'CUSTOMIZED', 'black', 3, 'trousers sweat tee winter'],
  ['Summer', 'Summer', 'ADVANCED', 'navy', 6, 'shorts tee hood'],
  ['Foreman', 'Foreman', 'CUSTOMIZED', 'navy', 4, 'trousers polo shell'],
  ['Ladies Crew', 'Women’s', 'ACCELERATE', 'navy', 5, 'trousers sweat tee'],
  ['Ladies Hi-Vis Yellow', 'Women’s', 'ACCELERATE SAFE', 'yellow', 4, 'trousers sweat tee'],
  ['Modern Crew', 'Construction', 'CUSTOMIZED', 'green', 4, 'trousers hood tee'],
  ['Heavy Site', 'Construction', 'HARDWEAR', 'black', 4, 'trousers hood tee'],
  ['Rotation Pro', 'Construction', 'ADVANCED', 'black', 3, 'trousers trousers tee tee hood'],
  ['Arc Yellow','Specialist','MULTISAFE','yellow',2,'jacket trousers','arc'],
  ['Arc Yellow Premium','Specialist','ACCELERATE MULTISAFE','yellow',2,'jacket trousers','arc flame'],
  ['Weld / Arc Navy','Specialist','MULTISAFE','navy',5,'jacket trousers shirt','weld arc'],
  ['Acid / Chem Yellow','Specialist','MULTISAFE','yellow',2,'jacket bib','chemical static'],
  ['Safe Orange Site','Specialist','ACCELERATE SAFE','orange',4,'jacket trousers tee','visibility'],
  ['Safe Yellow Site','Specialist','ACCELERATE SAFE','yellow',4,'jacket trousers tee','visibility'],
  ['Safe Orange Winter','Specialist','ACCELERATE SAFE','orange',3,'winter trousers tee','cold visibility'],
  ['Safe Yellow Winter','Specialist','ACCELERATE SAFE','yellow',3,'winter trousers tee','cold visibility'],
  ['Rain Orange','Specialist','ACCELERATE SAFE','orange',3,'rain trousers shell','rain visibility'],
  ['Cold Orange','Specialist','ACCELERATE SAFE','orange',2,'winter thermal shell','cold visibility'],
  ['Ladies Arc Yellow','Specialist','ACCELERATE MULTISAFE','yellow',2,'jacket trousers','arc'],
  ['Multisafe Winter Yellow','Specialist','MULTISAFE','yellow',2,'winter trousers','flame cold']
];
const items=new Map();
const pads=n=>String(n).padStart(2,'0');
export const packs=templates.map(([name,trade,line,tone,people,parts,risks],index)=>{
  const safety=Boolean(risks);
  const code=safety?'S'+pads(index-17):pads(index+1);
  const ids=parts.split(' ').map(kind=>{
    const id=[line,tone,kind].join('-');
    if(!items.has(id))items.set(id,{id,kind,name:names[kind],line,tone,trades:new Set()});
    items.get(id).trades.add(trade);
    return id;
  });
  return {code,name,trade,line,tone,people,ids,safety,needs:risks?risks.split(' '):[]};
});
export const makePiece=id=>({id,size:'',length:'',fit:''});
export const member=(ids=[])=>({pieces:ids.map(makePiece)});
export const teamFrom=pack=>Array.from({length:pack.people},()=>member(pack.ids));
export const flatten=team=>team.flatMap(m=>m.pieces);
export function hiVis(pieces) {
  const tones=new Set(pieces.map(p=>items.get(p.id).tone).filter(c=>c==='yellow'||c==='orange'));
  if(tones.size>1) throw new RangeError('Choose one hi-vis colour for the whole crew.');
  return [...tones][0]||'';
}
export function updatePiece(team,person,id,slot){
  const row=team[person].pieces;
  if (!items.has(id)|| (slot!==undefined&&!row[slot])) throw new RangeError('Choose an item.');
  const next=makePiece(id);
  hiVis(flatten(team).filter(p=>p!==row[slot]).concat(next));
  if(slot===undefined) row.push(next);
  else row[slot]=next;
}
const glyph=(k)=>'<svg viewBox="0 0 24 24" style="color:'+labels[k][1]+'" role="img" aria-label="'+labels[k][0]+'"><path d="'+labels[k][2]+'"/></svg>';
const unique=a=>[...new Set(a)];
const featureRow=features=>'<span class="mc-icons">'+unique(features).map(glyph).join('')+'</span>';
const description=p=>p.name+' · '+p.line;
const symbol=(k,tone)=>{
  const bottom=lower(k), short=k==='shorts', vest=k==='vest', tee=['tee','polo'].includes(k);
  const body=bottom?
    (short?'M17 8h30l5 36-17 1-3-16-3 16-17-1Z':'M17 5h30l4 53H36l-4-30-4 30H13Z'):
    'M23 7Q32 13 41 7L51 12'+(vest?'Q43 22 48 29':tee?'L61 26 51 31 47 24':'L60 48 51 51 46 26')+'L48 56H16L18 26'+(vest?'Q22 15 13 12':tee?'L13 31 3 26 13 12':'L13 51 4 48 13 12')+'Z';
  const lines=bottom?'M17 11h30M32 11v10M16 21l9-7m23 7-9-7M16 26h10v8H15':(tee?'M23 7q9 16 18 0M18 51h28':'M32 10v46M18 38h9m10 0h9M17 51h30M22 24h6m8 0h6');
  const hi=['yellow','orange'].includes(tone)?'<path d="'+(bottom?'M14 43h15m6 0h15M14 49h14m8 0h14':'M17 32h30m-30 6h30')+'" stroke="#aaa" stroke-width="3"/>':'';
  return '<svg class="mc-cloth" viewBox="0 0 64 64" aria-hidden="true"><path fill="'+colours[tone][1]+'" d="'+body+'"/><path d="'+lines+'" stroke="'+(tone==='black'||tone==='navy'?'#9199a4':'#111')+'"/>'+hi+'</svg>';
};
const options=(list,value)=>list.map(x=>{
  const [v,l]=Array.isArray(x)?x:[x,x];
  return '<option value="'+v+'"'+(v===value?' selected':'')+'>'+l+'</option>';
}).join('');
const field=(key,title,values,val,at='')=>'<label>'+title+'<select aria-label="'+title+'" data-mc="'+key+'" '+at+'>'+options(values,val)+'</select></label>';
const btn=(key,label,cls='',attrs='')=>'<button type="button" data-mc="'+key+'" class="'+cls+'" '+attrs+'>'+label+'</button>';
const at=i=>'data-index="'+i+'"';
const initialFilter=()=>({trade:'',tone:'',line:'',kind:'',size:'',fit:'',risk:'',group:''});
const formatIndex=i=>String(i+1).padStart(2,'0');
export function mountMascot(root){
  let team=[], active=0, mode='packs', source='', filter=initialFilter(), swap, pending='', warning='';
  const catalogue=[...items.values()];
  root.innerHTML=`<div class="mc-intro"><div class="mc-text"><span class="mc-kicker">PROFESSIONAL &nbsp; / &nbsp; PACKS ONLY</span>
    <h2>MASCOT <em>CREW PACK</em></h2>
    <p>Choose garments and sizes for each crew member.</p>
    <div class="mc-actions">${btn('packs','Choose a pack <b>30</b>','primary')}${btn('custom','Build your own ↗')}</div></div>
    <div class="mc-scene" aria-hidden="true"><img class="mc-grandpa" src="./assets/actor-grandpa-e.webp" alt="">
    ${['manager','slim','fit','daddy','woman'].map((k,i)=>'<img class="mc-guest g'+i+'" src="./assets/crew-full-'+k+'.webp" alt="">').join('')}</div></div>
    <div class="mc-disclaimer">Request a quote. We will confirm models, sizes, prices and availability after reviewing your request.</div>
    <div id="mc-work"></div>`;
  const work=root.querySelector('#mc-work');
  function meter(q){
    return '<div class="mc-meter"><strong>'+team.length+' people · '+q.count+' pcs</strong> &nbsp; Sizes needed · '+q.missing+'</div>';
  }
  function filters(){
    const cat=mode==='catalog';
    const choices=(key,title,values)=>field(key,title,[['','All'],...values],filter[key]);
    const base=cat?catalogue:packs;
    const risks=cat?'':Object.entries(labels).map(([k,v])=>btn('risk',glyph(k)+v[0],'','data-code="'+k+'" aria-pressed="'+(filter.risk===k)+'"')).join('');
    return `<div class="mc-tools">${cat?'':choices('group','Packs',[['normal','Standard (18)'],['ppe','Specialist (12)']])}
      ${choices('trade','Trade',unique(packs.map(p=>p.trade)))}
      ${choices('tone','Colour',Object.entries(colours).map(([k,c])=>[k,c[0]]))}
      ${choices('line','Range',unique(base.map(p=>p.line)))}
      ${cat?choices('kind','Clothing',unique(catalogue.map(p=>p.kind)).map(k=>[k,catalogue.find(p=>p.kind===k).name]))+
        choices('size','Size',unique(catalogue.flatMap(p=>sizesFor(p.kind))))+choices('fit','Preferred fit',fits):''}
      ${btn('reset','Clear filters')}</div>
      <div class="mc-risks" aria-label="Colour hi-vis">${['orange','yellow'].map(c=>btn('hivis',c.toUpperCase(),'','data-code="'+c+'" aria-pressed="'+(filter.tone===c)+'"')).join('')}</div>
      <div class="mc-risks">${risks}</div>
      <p class="mc-fine">Icons show requirements to check when quoting. Verify PPE suitability and applicable standards separately for each variant.</p>`;
  }
  function matches(row){
    if(['line','tone','kind'].some(k=>filter[k] && row[k]!==filter[k]))return false;
    if(filter.trade && !(row.trades?row.trades.has(filter.trade):filter.trade===row.trade))return false;
    return (!filter.risk||row.needs?.includes(filter.risk))&&
      (!filter.group||row.safety===(filter.group==='ppe'))&&
      (!filter.size||sizesFor(row.kind).includes(filter.size))&&
      (!filter.fit||!lower(row.kind));
  }
  function packCard(pack){
    const list=pack.ids.map(id=>items.get(id));
    return btn('select',`<span class="mc-cardhead"><b>${pack.code}</b><span>${pack.people} people · ${pack.people*list.length} pcs</span></span>
      <span class="mc-kit">${list.map(p=>symbol(p.kind,p.tone)).join('')}</span>
      <span class="mc-cat">${pack.line}</span><strong>${pack.name}</strong>
      <span class="mc-tone"><i style="background:${colours[pack.tone][1]}"></i>${colours[pack.tone][0]}</span>
      ${featureRow(pack.needs)}
      <span class="mc-foot"><span>Quote required</span><span>Select ↗</span></span>`,
      'mc-card'+(pack.needs.length>1?' gold':''),'data-code="'+pack.code+'"');
  }
  function itemCard(p,locked){
    const bad=locked&&['orange','yellow'].includes(p.tone)&&p.tone!==locked;
    return `<div class="mc-card"><div class="mc-kit">${symbol(p.kind,p.tone)}</div>
      <span class="mc-cat">${p.line}</span><strong>${p.name}</strong><span class="mc-tone">${colours[p.tone][0]}</span>
      ${btn('add',bad?'Different hi-vis':swap===undefined?'+ Add':'Swap','add','data-code="'+p.id+'" '+(bad?'disabled':''))}</div>`;
  }
  function renderBrowser(){
    const cat=mode==='catalog', results=(cat?catalogue:packs).filter(matches);
    const editing=team[active]?.pieces[swap];
    const lock=hiVis(flatten(team).filter(p=>p!==editing));
    const next=cat?('Person '+formatIndex(active)+(editing?' · Change '+items.get(editing.id).name.toLowerCase():' · Catalogue')):'Suggested packs';
    return `<div class="mc-section"><h3>${next} <sup>${results.length}</sup></h3>${team.length?btn('edit','← Crew'):''}</div>
      ${cat?'<p class="mc-fine">Your preferred size and fit will apply to the item you add for a quote. '+(lock?'Crew hi-vis colour · '+lock.toUpperCase():'')+'</p>':''}
      ${filters()}<p class="mc-fine">Icons show garment types. Choose a pack and adjust its contents.</p>
      <div class="mc-grid">${results.map(p=>cat?itemCard(p,lock):packCard(p)).join('')||'<p>No matches. Try different filters.</p>'}</div>`;
  }
  function editor(q){
    const mine=team[active];
    const tabs=team.map((m,i)=>btn('person','Person '+formatIndex(i)+' · '+m.pieces.length+' pcs','',at(i)+' aria-pressed="'+(active===i)+'"')).join('');
    const rows=mine.pieces.map((piece,i)=>{
      const p=items.get(piece.id), bottom=lower(p.kind);
      const choose=(key,title,values,val)=>field(key,title,[['','Choose'],...values],val,at(i));
      return `<section class="mc-row"><div class="mc-item">${symbol(p.kind,p.tone)}<div>
        <strong>${description(p)}</strong><small>${colours[p.tone][0]}</small>
        </div></div>
        <div class="mc-edit">${choose('pieceSize',bottom?'Waist':'Size',sizesFor(p.kind),piece.size)}
        ${bottom?choose('pieceLength','Inside leg',['L28','L30','L32','L34','L36'],piece.length):choose('pieceFit','Fit',fits,piece.fit)}</div>
        <div class="mc-edit">${btn('swap','Swap','',at(i))}${btn('delete','Remove','',at(i))}</div></section>`;
    }).join('');
    return `<div class="mc-section"><h3>${source||'Custom crew'}</h3>${btn('packs','Change pack')}</div>
      <div class="mc-risks">${tabs}${btn('clone','+ Copy person')}${btn('new','+ Person')}</div>
      <div class="mc-section"><h3>Person ${formatIndex(active)}</h3><div class="mc-edit">${team.length>1?btn('drop','Remove person'):''}${btn('catalog','+ Add garment','primary')}</div></div>
      <p class="mc-fine">We will check your preferred sizes and fits against the manufacturer’s chart when quoting.</p>
      ${rows||'<p>Choose trousers, a sweatshirt and a T-shirt or start with a pack.</p>'}
      <div class="mc-section"><span>${q.missing?'Missing sizes · '+q.missing:'Sizes entered · '+q.count}</span>
      ${btn('summary','Summary →','primary',q.count?'':'disabled')}</div>`;
  }
  function summary(q){
    const complete=team.every(m=>m.pieces.length)&&q.count>=2&&!q.missing;
    const lines=['Please quote for this MASCOT pack · '+(source||'Custom crew')];
    const rows=team.map((m,i)=>{
      const title='Person '+formatIndex(i);
      lines.push('',title);
      return '<article class="mc-review"><h4>'+title+'</h4>'+m.pieces.map(piece=>{
        const p=items.get(piece.id);
        const text=[description(p),colours[p.tone][0],piece.size||'Size missing',piece.length,piece.fit].filter(Boolean).join(' · ');
        lines.push(text);
        return '<div>'+text+'</div>';
      }).join('')+'</article>';
    }).join('');
    const url='mailto:hello@nosmo.tech?subject=MASCOT%20Crew%20Pack&body='+encodeURIComponent(lines.join('\n'));
    const contact=url.length<1900?'<a href="'+url+'">Prepare quote email ↗</a>':'Save the plan as a PDF and email it to hello@nosmo.tech.';
    return `<div class="mc-section"><h3>Crew plan · ${source||'Custom pack'}</h3>${btn('edit','← Edit')}</div>
      ${rows}<p class="mc-fine">Quote request. We will confirm models, sizes, features and delivery.</p>
      <div class="mc-actions">${btn('print','Print plan / PDF','primary')}
      ${complete?contact:'Choose at least two items, add a garment for each person and fill in all sizes.'}</div>`;
  }
  function render(focus=false){
    const pieces=flatten(team);
    const q={count:pieces.length,missing:pieces.filter(p=>!p.size).length};
    const body=mode==='edit'?editor(q):mode==='summary'?summary(q):renderBrowser();
    work.innerHTML=(team.length?meter(q):'')+
      (warning?'<div role="alert" class="mc-note">'+warning+'</div>':'')+
      (pending?'<div class="mc-note" role="alert">Replace the current crew? '+btn('confirm','Yes, replace','primary')+btn('cancel','Cancel')+'</div>':'')+
      body;
    if (focus) work.scrollIntoView({block:'start'});
  }
  function select(code){
    if(code==='custom'){
      source='';team=[member()];mode='catalog';
    } else {
      const pack=packs.find(p=>p.code===code);
      source=pack.code+' · '+pack.name;team=teamFrom(pack);mode='edit';
    }
    active=0;swap=undefined;filter=initialFilter();pending='';
  }
  root.addEventListener('click',e=>{
    const target=e.target.closest('button[data-mc]');
    if(!target||target.disabled)return;
    const {mc:key,code,index}=target.dataset, i=Number(index);
    const row=team[active]?.pieces;
    warning='';
    if(key!=='confirm')pending='';
    let jump=true;
    switch(key){
      case 'select': case 'custom': {
        const chosen=code||'custom';
        if(flatten(team).length)pending=chosen;
        else select(chosen);
        break;
      }
      case 'confirm':select(pending);break;
      case 'cancel':pending='';break;
      case 'edit':case 'summary':case 'packs':
        mode=key;
        filter=initialFilter();swap=undefined;break;
      case 'hivis':filter.tone=filter.tone===code?'':code;jump=false;break;
      case 'risk':filter.risk=filter.risk===code?'':code;jump=false;break;
      case 'reset':filter=initialFilter();jump=false;break;
      case 'catalog':case 'swap':
        mode='catalog';swap=key==='swap'?i:undefined;filter=initialFilter();break;
      case 'add': {
        try {
          updatePiece(team,active,code,swap);
          const piece=row[swap??row.length-1];
          piece.size=filter.size;piece.fit=filter.fit;
          swap=undefined;mode='edit';
        }catch(error){warning=error.message}
        break;
      }
      case 'person':active=i;jump=false;break;
      case 'new':case 'clone': {
        const m=member();
        if(key==='clone')m.pieces=row.map(p=>({...p,size:'',length:''}));
        team.push(m);active=team.length-1;break;
      }
      case 'drop':if(team.length>1)team.splice(active,1);active=Math.min(active,team.length-1);break;
      case 'delete':row.splice(i,1);jump=false;break;
      case 'print':window.print();return;
      default:return;
    }
    render(jump);
  });
  root.addEventListener('change',e=>{
    const {mc:key,index}=e.target.dataset;
    if(!key)return;
    const attr={pieceSize:'size',pieceLength:'length',pieceFit:'fit'}[key];
    if(attr)team[active].pieces[Number(index)][attr]=e.target.value;
    else filter[key]=e.target.value;
    render();
    const same=work.querySelector('select[data-mc="'+key+'"]'+(attr?'[data-index="'+index+'"]':''));
    same?.focus({preventScroll:true});
  });
  render();
}
