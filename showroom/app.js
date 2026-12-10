const items = [
  ['Butter croissant',95,'Pastry'], ['Cappuccino',160,'Coffee'],
  ['Chocolate slice',140,'Cake'], ['Milk loaf',80,'Bread'],
  ['Cardamom bun',85,'Pastry'], ['Iced latte',175,'Coffee'],
  ['Orange tea cake',125,'Cake'], ['Seeded loaf',105,'Bread']
];
const tiers = {
  menu:{name:'Menu',price:4500,features:['Browse and filter up to 10 items','Explore two-item pairings','Print a counter menu','Location and directions']},
  enquiry:{name:'Enquiry',price:7500,features:['Search up to 20 items','Configure a single-item request','Calculate an indicative total','Review a WhatsApp enquiry']},
  signature:{name:'Signature',price:12500,features:['Curate from up to 40 items','Scale a gathering menu by group size','Edit a multi-item event brief','Save the brief as a text file','Table requests for cafés']}
};
const currency = value => '₹' + value.toLocaleString('en-IN');
const byId = id => document.getElementById(id);
const panel = byId('panel');
const photo = 'SHOWROOM_PHOTO';
let tierId;
let cart = new Map();
let restoreFocus;
function showDialog(title,content){
  if (!panel.open) restoreFocus = document.activeElement;
  byId('panel-body').innerHTML = '<h2 id="dialog-title">'+title+'</h2>'+content;
  if (!panel.open) panel.showModal();
  panel.querySelector('.dialog-top button').focus();
}
panel.addEventListener('close',()=>{if(restoreFocus?.isConnected) restoreFocus.focus();});
byId('compare').onclick=()=>showDialog('Choose a website package', '<div class="comparison">'+Object.entries(tiers).map(([id,t])=>`<section><h3>${t.name}</h3><strong>${currency(t.price)}</strong><ul>${t.features.map(x=>'<li>'+x+'</li>').join('')}</ul><a href="#${id}" data-package>View ${t.name}</a></section>`).join('')+'</div><p>One-time setup per outlet. Domain and hosting quoted separately.</p>');
panel.addEventListener('click',e=>{if(e.target.closest('[data-package]'))panel.close();});
function render(){
  // Keep previously shared links working while removing the old shop segment.
  const fragment = location.hash.slice(1).split('/').pop();
  tierId = Object.hasOwn(tiers,fragment) ? fragment : 'menu';
  if (location.hash && location.hash !== '#'+tierId) {
    history.replaceState(null,'','#'+tierId);
  }
  if(panel.open) panel.close();
  document.body.dataset.tier=tierId;
  document.title=tiers[tierId].name+' · Café & bakery preview';
  byId('packages').innerHTML=Object.entries(tiers).map(([id,t])=>`<a href="#${id}" ${id===tierId?'aria-current="page"':''}>${t.name} <b>${currency(t.price)}</b></a>`).join('');
  cart.clear();
  renderExperience();
  window.scrollTo(0,0);
}
window.addEventListener('hashchange',render);
