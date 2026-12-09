const sample = byId('sample');
const eventPhoto = 'GATHERING_PHOTO';
const money = i => currency(outlet.items[i][1]);
const itemName = i => outlet.items[i][0];
const fulfilment = () => outlet.delivery ? 'Delivery' : outletId==='crumbs' ? 'Preorder' : 'Pickup';
const opts = values => values.map((v,i)=>`<option value="${i}">${v}</option>`).join('');
const dateMin = () => new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kolkata',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
let pair, filter, query, choice, occasion, guests, chosenBundle;
function photoPanel(src,alt){return `<figure><img src="${src}" alt="${alt}"></figure>`;}
function heading(kicker,title){return `<div class="heading"><p class="eyebrow">${kicker}</p><h2>${title}</h2></div>`;}
function jump(id,label,style='secondary'){return `<button class="${style}" data-jump="${id}">${label}</button>`;}
function section(id,content){return `<section class="chapter" id="${id}" tabindex="-1">${content}</section>`;}
function visit(){
  const location=outlet.area+', Chandigarh';
  const map='https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(outlet.name+' '+location);
  return section('visit',heading('Chandigarh','Find the outlet')+`<p>${outlet.name} · ${location}</p><a href="${map}" target="_blank" rel="noopener">Look up the location in Maps</a>`);
}
function hero(src,alt,subtitle,description,cta){
  return `<header class="hero"><div class="hero-copy"><p class="eyebrow">${subtitle}</p><h1>${outlet.name}</h1><p class="hero-note">${description}</p>${cta}</div>${photoPanel(src,alt)}</header>`;
}
function guide(questions){
  return questions.map(([q,a])=>`<details><summary>${q}</summary><p>${a}</p></details>`).join('');
}
function renderExperience(){
  pair=0;filter='All';query='';choice=0;guests=6;occasion='Celebration';chosenBundle=0;
  const content=tierId==='menu'?counterPage():tierId==='enquiry'?studioPage():eventPage();
  sample.innerHTML=`<div class="wrap"><div class="mast"><span class="wordmark">${outlet.name}</span><span>${outlet.area} · Chandigarh</span></div>${content}${visit()}</div>`;
  if(tierId==='menu'){renderPair();renderBrowse();}
  if(tierId==='enquiry'){renderSearch();updateEstimate();}
  if(tierId==='signature'){bundleEstimate();renderList();}
}
function counterPage(){
  const categories=['All',...new Set(outlet.items.map(it=>it[2]))];
  return hero(photo,'Croissant, chocolate cake and chai','The printed edition',outlet.line+'. Browse by category or put together a pair.',jump('counter','Read the menu','primary'))+
    section('counter',heading('Counter card','On the menu')+`<div class="chips" aria-label="Menu categories">${categories.map(c=>`<button data-category="${c}" aria-pressed="${c==='All'}">${c}</button>`).join('')}</div><div class="items" id="browse-items"></div>`)+
    section('pairings',heading('Two from the counter','Find a pairing')+'<div id="pair" aria-live="polite"></div><button class="secondary" data-do="pair">Try another pair</button>')+
    section('takeaway',heading('Paper edition','Take the menu with you')+'<p>Print all eight sample items with their categories and prices on one sheet.</p><button data-do="print" class="primary">Print menu</button>');
}
function renderBrowse(){
  byId('browse-items').innerHTML=outlet.items.map(([name,price,cat])=>`<article class="item" ${filter!=='All'&&cat!==filter?'hidden':''}><div><small>${cat}</small><h3>${name}</h3></div><strong>${currency(price)}</strong></article>`).join('');
}
function renderPair(){
  const [a,b]=[[0,1],[2,4],[3,5],[6,7]][pair];
  byId('pair').innerHTML=`<div class="pair-names"><span>${itemName(a)}</span><i>+</i><span>${itemName(b)}</span></div><p>One of each · ${currency(outlet.items[a][1]+outlet.items[b][1])}</p>`;
}
function studioPage(){
  return hero(photo,'Bakery still life with cake and pastries','The enquiry counter','Choose an item, work out the quantity and prepare a request for the counter.',jump('request','Build an enquiry','primary'))+
    section('discovery',heading('Item finder','What are you looking for?')+'<label class="field">Search the selection<input type="search" id="search" placeholder="Item or category"></label><div class="finder" id="found"></div>')+
    section('request',heading('Enquiry builder','Make it yours')+`<div class="studio-grid"><form id="single-form"><label>Selected item<select id="choice">${opts(outlet.items.map(it=>it[0]))}</select></label><label>Quantity<input id="qty" type="number" value="1" min="1" max="99" required></label><label>When do you need it?<select id="timing"><option>As soon as available</option><option>On a preferred date</option></select></label><label id="date-label" hidden>Preferred date<input id="single-date" type="date" min="${dateMin()}"></label><label>Instructions (optional)<textarea id="single-notes" maxlength="300" placeholder="Packaging or occasion"></textarea></label><button class="primary">Review WhatsApp draft</button></form><aside class="receipt"><p class="eyebrow">${fulfilment()} estimate</p><div id="estimate" aria-live="polite"></div><p>Sample prices. The outlet confirms availability and the final amount.</p></aside></div>`)+
    section('answers',heading('Before you enquire','Common questions')+guide([['What happens after I review the message?','In this sample the draft stays on your device. On a live merchant site, you would send it in WhatsApp and wait for the shop to reply.'],['Can I include a special request?','Use the instructions field for packaging, timing or a question about ingredients. The shop can confirm what is possible.']]));
}
function renderSearch(){
  const matches=outlet.items.map(([name,price,cat],i)=>({name,price,cat,i})).filter(it=>(it.name+' '+it.cat).toLowerCase().includes(query.toLowerCase().trim()));
  byId('found').innerHTML=matches.length?matches.map(it=>`<button class="product" data-pick="${it.i}"><small>${it.cat}</small><strong>${it.name}</strong><span>${currency(it.price)} · Select</span></button>`).join(''):'<p>No matching item. Try a shorter name or category.</p>';
}
function updateEstimate(){
  const q=byId('qty').valueAsNumber;
  byId('estimate').innerHTML=`<h3>${itemName(choice)}</h3><p>${money(choice)} per item</p><strong>${Number.isInteger(q)&&q>=1&&q<=99?currency(q*outlet.items[choice][1]):'Enter a quantity from 1 to 99'}</strong>`;
}
function eventPage(){
  return hero(eventPhoto,'Celebration table with a cake, candles and small plates','The gathering collection','Plan the quantities, choose the occasion and bring your complete brief to the shop.',jump('planner','Plan a gathering','primary')+(outlet.cafe?jump('reservation','Request a table'):''))+
    section('planner',heading('Group planning','Build around your guests')+`<div class="plan-grid"><div><label>Occasion<select id="occasion"><option>Celebration</option><option>Team meeting</option><option>Gift gathering</option></select></label><label>Group size<input id="guests" type="number" min="2" max="40" value="6"></label><label>Selection style<select id="bundle"><option>Two counter favourites</option><option>Mixed selection</option></select></label></div><div class="bundle"><p class="eyebrow">Suggested quantities</p><div id="bundle-estimate" aria-live="polite"></div><button class="primary" data-do="apply">Use this selection</button></div></div>`)+
    section('collection',heading('À la carte','Add your own picks')+`<div class="items">${outlet.items.map(([n,p,c],i)=>`<article class="item"><div><small>${c}</small><h3>${n}</h3></div><strong>${currency(p)}</strong><button class="item-action" data-add="${i}" aria-label="Add ${n}">Add +</button></article>`).join('')}</div>`)+
    section('itinerary',heading('Your event brief','Review the plan')+`<div id="list" aria-live="polite"></div><form id="event-form"><label>Preferred ${fulfilment().toLowerCase()} date<input required id="event-date" type="date" min="${dateMin()}"></label><label>Event notes (optional)<textarea id="event-notes" maxlength="300"></textarea></label><button class="primary" id="review-event">Review event brief</button></form>`)+
    (outlet.cafe?section('reservation',heading('Table enquiries','Plan a café visit')+`<form id="table-form"><label>Party size<input id="party" type="number" required min="1" max="30" value="2"></label><label>Preferred date<input required id="table-date" type="date" min="${dateMin()}"></label><label>Preferred time<input required id="table-time" type="time"></label><button class="secondary">Preview table request</button></form>`):'');
}
function bundleLines(){
  const indices=chosenBundle===0?[0,1]:[2,4,6];
  return indices.map((i,j)=>[i,Math.floor(guests/indices.length)+(j<guests%indices.length?1:0)]).filter(([,q])=>q>0);
}
function priceOf(lines){return lines.reduce((sum,[i,q])=>sum+q*outlet.items[i][1],0);}
function bundleEstimate(){
  const valid=byId('guests').checkValidity()&&byId('guests').value!=='';
  byId('planner').querySelector('[data-do=apply]').disabled=!valid;
  byId('review-event').disabled=!valid||!cart.size;
  byId('bundle-estimate').innerHTML=valid?`<h3>${occasion} for ${guests}</h3><p>${bundleLines().map(([i,q])=>q+' × '+itemName(i)).join('<br>')}</p><strong>${currency(priceOf(bundleLines()))}</strong><p>One sample unit per guest. Adjust quantities below.</p>`:'<p>Enter a group size from 2 to 40.</p>';
}
function renderList(){
  sample.querySelectorAll('[data-add]').forEach(button=>{
    const count=cart.get(Number(button.dataset.add))||0;
    button.textContent=count?'Added ('+count+')':'Add +';
    button.disabled=count>=99;
  });
  byId('list').innerHTML=cart.size?[...cart].map(([i,q])=>`<div class="list-row"><span>${itemName(i)}</span><div><button data-dec="${i}" aria-label="Decrease ${itemName(i)}">−</button> <strong>${q}</strong> <button data-inc="${i}" aria-label="Increase ${itemName(i)}" ${q>=99?'disabled':''}>+</button></div><b>${currency(q*outlet.items[i][1])}</b></div>`).join('')+`<p class="total">Estimated total <strong>${currency(priceOf([...cart]))}</strong></p>`:'<p>Use a suggested selection above or add an item from the collection.</p>';
  byId('review-event').disabled=!cart.size||!byId('guests').checkValidity()||!byId('guests').value;
}
function draft(title,lines,save=false){
  showDialog(title,'<p>Demo preview · No message is sent.</p><pre id="draft"></pre>'+(save?'<button class="primary" id="download">Save event brief</button>':''));
  byId('draft').textContent=lines.filter(Boolean).join('\n');
  if(save) byId('download').onclick=()=>{
    const url=URL.createObjectURL(new Blob([byId('draft').textContent],{type:'text/plain;charset=utf-8'}));
    const a=document.createElement('a');a.href=url;a.download=outletId+'-event-brief.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),5000);
  };
}
function move(id){byId(id).focus({preventScroll:true});byId(id).scrollIntoView({block:'start'});}
sample.addEventListener('click',event=>{
  const b=event.target.closest('button');if(!b)return;
  if(b.dataset.jump){move(b.dataset.jump);return;}
  if(b.dataset.category){filter=b.dataset.category;sample.querySelectorAll('[data-category]').forEach(el=>el.setAttribute('aria-pressed',String(el===b)));renderBrowse();return;}
  if(b.dataset.pick!==undefined){choice=Number(b.dataset.pick);byId('choice').value=choice;updateEstimate();move('request');return;}
  if(b.dataset.do==='pair'){pair=(pair+1)%4;renderPair();}
  if(b.dataset.do==='print')window.print();
  if(b.dataset.do==='apply'){cart=new Map(bundleLines());renderList();move('itinerary');}
  for(const action of ['add','inc','dec']){
    if(b.dataset[action]===undefined)continue;
    const i=Number(b.dataset[action]);const q=(cart.get(i)||0)+(action==='dec'?-1:1);
    if(q<=0)cart.delete(i);else cart.set(i,Math.min(99,q));
    renderList();
    if(action==='add'){b.textContent='Added ('+cart.get(i)+')';}
    else (byId('list').querySelector('[data-'+action+'="'+i+'"]')||byId('itinerary')).focus();
  }
});
sample.addEventListener('input',({target:t})=>{
  switch(t.id){
    case 'search':query=t.value;renderSearch();break;
    case 'choice':choice=Number(t.value);updateEstimate();break;
    case 'qty':updateEstimate();break;
    case 'timing':byId('date-label').hidden=t.selectedIndex===0;byId('single-date').required=t.selectedIndex===1;break;
    case 'guests':guests=t.valueAsNumber;bundleEstimate();break;
    case 'occasion':occasion=t.value;bundleEstimate();break;
    case 'bundle':chosenBundle=t.selectedIndex;bundleEstimate();break;
  }
});
sample.addEventListener('submit',e=>{
  e.preventDefault();const greeting='Hello '+outlet.name+'!';
  if(e.target.id==='single-form')draft('WhatsApp enquiry',[greeting,fulfilment()+' enquiry: '+byId('qty').value+' × '+itemName(choice),'Sample estimate: '+currency(byId('qty').valueAsNumber*outlet.items[choice][1]),byId('timing').selectedIndex?'Preferred date: '+byId('single-date').value:'As soon as available.',byId('single-notes').value,'Please confirm availability and price.']);
  if(e.target.id==='event-form'&&cart.size)draft('Your event brief',[greeting,occasion+' for '+guests+' guests',...Array.from(cart,([i,q])=>q+' × '+itemName(i)),'Sample estimate: '+currency(priceOf([...cart])),fulfilment()+' date: '+byId('event-date').value,byId('event-notes').value,'Please confirm the plan and final quote.'],true);
  if(e.target.id==='table-form')draft('Table request',[greeting,'May I reserve a table for '+byId('party').value+' on '+byId('table-date').value+' at '+byId('table-time').value+'?','Please confirm availability.']);
});
render();
