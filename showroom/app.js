const outlets = {
  golden: {name:'Golden Bakery',area:'Sector 37D',line:'From the bakery counter',items:[['Butter croissant',95,'Pastry'],['Chocolate slice',140,'Cake'],['Milk loaf',80,'Bread'],['Almond cookies',120,'Biscuits']]},
  'baker-smith': {name:'The Baker Smith',area:'Sector 22C',line:'A cake for the occasion',delivery:true,items:[['Chocolate bento',420,'Bento cake'],['Vanilla bento',390,'Bento cake'],['Chocolate jar',160,'Jar cake'],['Birthday cake',850,'Celebration cake']]},
  mansar: {name:'Mansar Coffee',area:'Sector 10',line:'Coffee and something warm',cafe:true,items:[['Cappuccino',160,'Coffee'],['Walnut cake',145,'Cake'],['Iced latte',185,'Coffee'],['Grilled sandwich',220,'Kitchen']]},
  real: {name:'Real Bakery',area:'Sector 15C',line:'Something for the way home',items:[['Veg patty',45,'Savoury'],['Chocolate pastry',95,'Pastry'],['Sandwich loaf',70,'Bread'],['Butter cookies',110,'Biscuits']]},
  crumbs: {name:'Crumbs Chandigarh',area:'Sector 15B',line:'Desserts by preorder',items:[['Fudge brownie',110,'Brownie'],['Chocolate cake',750,'Cake'],['Brownie box',420,'Gift box'],['Vanilla sponge',620,'Cake']]}
};
const tiers = {
  menu:{name:'Menu',price:4500,features:['Branded mobile menu','Up to 10 items','Location and directions']},
  enquiry:{name:'Enquiry',price:7500,features:['Photo-led mobile menu','Up to 20 items','Single-item WhatsApp enquiry','Location and directions']},
  signature:{name:'Signature',price:12500,features:['Editorial storefront','Up to 40 items','Multi-item WhatsApp enquiry','Preferred date and fulfilment notes','Table enquiries for cafés','Location and directions']}
};
const currency = value => '₹' + value.toLocaleString('en-IN');
const byId = id => document.getElementById(id);
const selector = byId('outlet'), panel = byId('panel');
const photo = 'SHOWROOM_PHOTO';
let outletId, tierId, outlet, cart = new Map();
let restoreFocus;
for (const [id,business] of Object.entries(outlets)) selector.add(new Option(business.name,id));
function path(id,tier){return '#'+id+'/'+tier;}
function showDialog(title,content){
  if (!panel.open) restoreFocus = document.activeElement;
  byId('panel-body').innerHTML = '<h2 id="dialog-title">'+title+'</h2>'+content;
  if (!panel.open) panel.showModal();
  panel.querySelector('.dialog-top button').focus();
}
panel.addEventListener('close',()=>{if(restoreFocus?.isConnected) restoreFocus.focus();});
byId('compare').onclick=()=>showDialog('Choose a website package', '<div class="comparison">'+Object.entries(tiers).map(([id,t])=>`<section><h3>${t.name}</h3><strong>${currency(t.price)}</strong><ul>${t.features.map(x=>'<li>'+x+'</li>').join('')}</ul><a href="${path(outletId,id)}" data-package>View ${t.name}</a></section>`).join('')+'</div><p>One-time setup per outlet. Domain and hosting quoted separately.</p>');
panel.addEventListener('click',e=>{if(e.target.closest('[data-package]'))panel.close();});
selector.onchange=()=>location.hash=path(selector.value,tierId);
function render(){
  const [shop,level]=location.hash.slice(1).split('/');
  const nextShop=Object.hasOwn(outlets,shop)?shop:'golden';
  const nextLevel=Object.hasOwn(tiers,level)?level:'menu';
  if(nextShop!==outletId || nextLevel!==tierId) cart.clear();
  outletId=nextShop;tierId=nextLevel;outlet=outlets[outletId];selector.value=outletId;
  if(panel.open) panel.close();
  document.body.dataset.tier=tierId;
  document.title=outlet.name+' · '+tiers[tierId].name+' sample';
  byId('packages').innerHTML=Object.entries(tiers).map(([id,t])=>`<a href="${path(outletId,id)}" ${id===tierId?'aria-current="page"':''}>${t.name} <b>${currency(t.price)}</b></a>`).join('');
  const area=outlet.area+' · Chandigarh';
  const map='https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(outlet.name+' '+outlet.area+' Chandigarh');
  const intro=tierId==='menu'?'The counter menu':tierId==='enquiry'?'Explore the menu':'Make a selection';
  const mast=`<div class="mast"><span class="wordmark">${outlet.name}</span><span>${area}</span></div>`;
  const actions=`<button data-action="browse" class="primary">${intro}</button>`+(tierId==='signature'&&outlet.cafe?' <button class="secondary" data-action="table">Ask about a table</button>':'');
  const hero=`<header class="hero"><div class="hero-copy"><p class="eyebrow">${tierId==='menu'?'Neighbourhood menu':outlet.line}</p><h1>${outlet.name}</h1><p class="hero-note">${tierId==='menu'?outlet.line:tierId==='enquiry'?'Choose an item to preview a WhatsApp enquiry.':'Build a selection, then add the details for your enquiry.'}</p>${actions}</div><figure><img src="${photo}" alt="Illustrative bakery still life with a croissant, cake and chai"></figure></header>`;
  const rows=outlet.items.map(([name,price,category],i)=>`<article class="item"><div><small>${category}</small><h3>${name}</h3></div><strong>${currency(price)}</strong>${tierId==='menu'?'':`<button class="item-action" data-i="${i}" aria-label="${tierId==='enquiry'?'Enquire about':'Add'} ${name}">${tierId==='enquiry'?'Enquire':'Add +'}</button>`}</article>`).join('');
  byId('sample').innerHTML=`<div class="wrap">${mast}${hero}<section class="catalog" id="catalog" tabindex="-1"><div class="section-head"><div><p class="eyebrow">Sample selection</p><h2>${tierId==='menu'?'On the menu':tierId==='enquiry'?'At the counter':'The collection'}</h2></div>${tierId==='signature'?'<button class="primary" data-action="basket" id="basket">View list (0)</button>':''}</div><div class="items">${rows}</div><p id="notice" role="status"></p></section><div class="visit"><div><small>Find the outlet</small><h3>${area}</h3></div><a href="${map}" target="_blank" rel="noopener">Search in Maps</a></div></div>`;
}
window.addEventListener('hashchange',render);
function basketLabel(){const count=[...cart.values()].reduce((a,b)=>a+b,0);byId('basket').textContent='View list ('+count+')';}
function plus(i){cart.set(i,Math.min(99,(cart.get(i)||0)+1));basketLabel();}
function showDraft(message){
  showDialog('WhatsApp draft','<p>In the live site, the customer reviews and sends this message to the outlet. This sample keeps it here.</p><pre id="draft"></pre>');
  byId('draft').textContent=message+'\nPlease confirm availability.';
}
function enquiry(kind,i){
  const table=kind==='table', multi=kind==='basket';
  if(multi&&!cart.size){showDialog('Your selection','<p>Add an item from the collection to start an enquiry.</p>');return;}
  const fulfilment=outlet.delivery?'delivery':outletId==='crumbs'?'preorder':'pickup';
  const lines=multi?[...cart].map(([j,q])=>`<li>${q} × ${outlet.items[j][0]} <button type="button" data-remove="${j}" aria-label="Remove ${outlet.items[j][0]}">Remove</button></li>`).join(''):'';
  const date=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kolkata',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
  showDialog(table?'Table enquiry':multi?'Your selection':outlet.items[i][0],`<form id="details">${multi?'<ul class="basket">'+lines+'</ul>':''}${!multi&&!table?'<label>Quantity<input name="qty" type="number" min="1" max="99" value="1" required></label>':''}${multi||table?`<label>Preferred date<input type="date" name="date" min="${date}" required></label>`:''}${table?'<label>Preferred time<input type="time" name="time" required></label><label>Guests<input type="number" name="guests" min="1" max="30" value="2" required></label>':''}<label>Notes (optional)<textarea name="notes" maxlength="300"></textarea></label><button class="primary">Preview WhatsApp draft</button></form>`);
  const form=byId('details');
  form.onclick=e=>{if(e.target.dataset.remove!==undefined){cart.delete(Number(e.target.dataset.remove));basketLabel();enquiry('basket');}};
  form.onsubmit=e=>{
    e.preventDefault();const f=new FormData(form);
    let msg='Hello '+outlet.name+'! ';
    if(table) msg+=`May I reserve a table for ${f.get('guests')} on ${f.get('date')} at ${f.get('time')}?`;
    else {const selection=multi?[...cart]:[[i,Number(f.get('qty'))]];
      msg+='Could I enquire about '+fulfilment+'?\n'+selection.map(([j,q])=>q+' × '+outlet.items[j][0]).join('\n');
      if(multi)msg+='\nPreferred date: '+f.get('date');
    }
    if(f.get('notes').trim())msg+='\n'+f.get('notes').trim();showDraft(msg);
  };
}
byId('sample').onclick=e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.action==='browse'){byId('catalog').focus();byId('catalog').scrollIntoView();return;}
  if(b.dataset.action){enquiry(b.dataset.action);return;}
  const i=Number(b.dataset.i);
  if(tierId==='enquiry')enquiry('single',i);
  else {plus(i);byId('notice').textContent=outlet.items[i][0]+': '+cart.get(i)+' in your list.';}
};
render();
