const outlets = {
  golden: {name:'Golden Bakery',area:'Sector 37D',line:'From the bakery counter',items:[['Butter croissant',95,'Pastry'],['Chocolate slice',140,'Cake'],['Milk loaf',80,'Bread'],['Almond cookies',120,'Biscuits']]},
  'baker-smith': {name:'The Baker Smith',area:'Sector 22C',line:'A cake for the occasion',delivery:true,items:[['Chocolate bento',420,'Bento cake'],['Vanilla bento',390,'Bento cake'],['Chocolate jar',160,'Jar cake'],['Birthday cake',850,'Celebration cake']]},
  mansar: {name:'Mansar Coffee',area:'Sector 10',line:'Coffee and something warm',cafe:true,items:[['Cappuccino',160,'Coffee'],['Walnut cake',145,'Cake'],['Iced latte',185,'Coffee'],['Grilled sandwich',220,'Kitchen']]},
  real: {name:'Real Bakery',area:'Sector 15C',line:'Something for the way home',items:[['Veg patty',45,'Savoury'],['Chocolate pastry',95,'Pastry'],['Sandwich loaf',70,'Bread'],['Butter cookies',110,'Biscuits']]},
  crumbs: {name:'Crumbs Chandigarh',area:'Sector 15B',line:'Desserts by preorder',items:[['Fudge brownie',110,'Brownie'],['Chocolate cake',750,'Cake'],['Brownie box',420,'Gift box'],['Vanilla sponge',620,'Cake']]}
};
const extras = {
  golden:[['Cardamom bun',85,'Pastry'],['Orange tea cake',125,'Cake'],['Seeded loaf',105,'Bread'],['Cocoa biscuits',115,'Biscuits']],
  'baker-smith':[['Coffee bento',430,'Bento cake'],['Strawberry jar',175,'Jar cake'],['Lemon cake',690,'Celebration cake'],['Caramel jar',180,'Jar cake']],
  mansar:[['Flat white',170,'Coffee'],['Carrot cake',155,'Cake'],['Mushroom toast',195,'Kitchen'],['Cold brew',190,'Coffee']],
  real:[['Paneer puff',65,'Savoury'],['Fruit pastry',90,'Pastry'],['Brown loaf',85,'Bread'],['Coconut biscuit',100,'Biscuits']],
  crumbs:[['Walnut brownie',135,'Brownie'],['Caramel cake',790,'Cake'],['Mixed brownie box',470,'Gift box'],['Lemon sponge',650,'Cake']]
};
for (const [id,items] of Object.entries(extras)) outlets[id].items.push(...items);
const tiers = {
  menu:{name:'Menu',price:4500,features:['Browse and filter up to 10 items','Explore two-item pairings','Print a counter menu','Location and directions']},
  enquiry:{name:'Enquiry',price:7500,features:['Search up to 20 items','Configure a single-item request','Calculate an indicative total','Review a WhatsApp enquiry']},
  signature:{name:'Signature',price:12500,features:['Curate from up to 40 items','Scale a gathering menu by group size','Edit a multi-item event brief','Save the brief as a text file','Table requests for cafés']}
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
  cart.clear();
  renderExperience();
  window.scrollTo(0,0);
}
window.addEventListener('hashchange',render);
