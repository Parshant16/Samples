import { businessDate, draftUrl } from './enquiries.js';

const byId = id => document.getElementById(id);
const site = JSON.parse(byId('site').textContent);
const dialog = byId('enquiry');
const form = byId('itemForm');
const info = byId('info');
let selected;
let roomItem;

function openEnquiry(item) {
  selected = item;
  const table = !item || item.kind === 'table';
  byId('modalTitle').textContent = item?.name || 'Table enquiry';
  byId('modalSub').textContent = site.demo
    ? 'Demo preview. This business is not accepting enquiries.'
    : 'Continue to WhatsApp to review and send your enquiry. The shop must confirm availability.';
  const guests = item?.seats || 20;
  form.innerHTML = '<label>Name<input name="name" required maxlength="80" autocomplete="given-name"></label>' +
    (table ? `<label>Preferred date<input name="date" type="date" min="${businessDate()}" required></label>
      <label>Preferred time (Chandigarh)<input name="time" type="time" required></label>
      <label>Guests<input name="guests" type="number" min="1" max="${guests}" value="1" required></label>`
    : '<label>Pickup quantity<input name="qty" type="number" min="1" max="99" value="1" required></label>') +
    '<label>Notes (optional)<input name="notes" maxlength="300"></label>' +
    '<button class="btn" type="submit">Continue to WhatsApp</button><p role="status"></p>';
  form.querySelector('[type=submit]').disabled = site.demo;
  dialog.showModal();
  form.elements.name.focus();
}

dialog.querySelector('.close2').onclick = () => dialog.close();
form.onsubmit = event => {
  event.preventDefault();
  try {
    location.assign(draftUrl(site, selected, Object.fromEntries(new FormData(form))));
  } catch (error) {
    form.querySelector('[role=status]').textContent = error.message;
  }
};
for (const row of document.querySelectorAll('.menu-row')) {
  const item = site.items.find(it => it.id === row.dataset.id);
  const button = document.createElement('button');
  button.className = row.className;
  button.append(...row.childNodes);
  button.onclick = () => openEnquiry(item);
  row.replaceWith(button);
}
if (byId('reserveButton')) {
  byId('reserveButton').hidden = false;
  byId('reserveButton').onclick = () => openEnquiry(null);
}
function hideInfo() {
  info.hidden = true;
  info.classList.remove('show');
}
function showInfo(item) {
  roomItem = item;
  info.querySelector('.n').textContent = item.name;
  info.querySelector('.price').textContent = item.price;
  info.querySelector('.d').textContent = item.desc;
  byId('infoAction').textContent = 'Enquire about ' + item.name;
  info.hidden = false;
  info.classList.add('show');
}
byId('infoClose').onclick = hideInfo;
byId('infoAction').onclick = () => openEnquiry(roomItem);

const stage = byId('room');
const viewButtons = stage.querySelectorAll('[data-view]');
const loadButton = byId('loadRoom');
function script(src) {
  return new Promise((resolve, reject) => {
    const element = document.createElement('script');
    element.onload = resolve;
    element.onerror = reject;
    element.src = src;
    document.head.append(element);
  });
}
async function loadRoom() {
  loadButton.hidden = true;
  byId('roomStatus').textContent = 'Loading the room…';
  try {
    await script('./vendor/three.min.js');
    await script('./vendor/controls.js');
    const { startRoom } = await import('./room.js');
    startRoom({ ITEMS:site.items, stage, viewButtons, showInfo, hideInfo,
      setPressed: name => viewButtons.forEach(b => b.setAttribute('aria-pressed', String(name === b.dataset.view))) });
    stage.classList.remove('idle');
  } catch {
    byId('roomStatus').textContent = 'The 3D room is unavailable. Explore the menu below.';
  }
}
if (matchMedia('(max-width: 820px), (prefers-reduced-motion: reduce)').matches || navigator.connection?.saveData) {
  loadButton.hidden = false;
  loadButton.onclick = loadRoom;
} else {
  loadRoom();
}
