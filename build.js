import { buildShowroom } from './showroom/build.js';
import { readFileSync, writeFileSync, mkdirSync, copyFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const escape = s => String(s).replace(/[&<>"']/g, ch => ({
  '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'
})[ch]);
const json = obj => JSON.stringify(obj).replaceAll('<', '\\u003c');

export function render(c) {
  for (const field of ['name','location','address','headline','tagline','description','storyTitle','signature']) {
    if (!c[field]?.trim()) throw new Error('Missing ' + field);
  }
  if (!['CafeOrCoffeeShop','Bakery'].includes(c.type) || !/^#[0-9a-f]{6}$/i.test(c.accent)) throw new Error('Invalid type or accent');
  if (typeof c.demo !== 'boolean' || typeof c.reservations !== 'boolean') throw new Error('Set demo and reservations explicitly');
  if (!c.demo && (!c.url || !/^[1-9]\d{7,14}$/.test(c.whatsapp))) throw new Error('Live mode requires a canonical URL and international WhatsApp number');
  for (const url of [c.mapsUrl, c.url].filter(Boolean)) {
    if (new URL(url).protocol !== 'https:') throw new Error('Use HTTPS URLs');
  }
  if (c.phone && !/^\+[1-9]\d{7,14}$/.test(c.phone)) throw new Error('Use international phone format');
  if (c.email && !/^[^\s@?&#]+@[^\s@?&#]+\.[^\s@?&#]+$/.test(c.email)) throw new Error('Invalid email');
  const ids = new Set();
  const groups = new Map();
  for (const item of c.items) {
    if (!/^[\w-]+$/.test(item.id) || ids.has(item.id) || !item.name?.trim() || !item.desc?.trim()) throw new Error('Invalid or duplicate menu item');
    ids.add(item.id);
    const table = item.kind === 'table';
    if (table && (!Number.isInteger(item.seats) || item.seats < 1 || item.seats > 100)) throw new Error('Invalid table capacity');
    if (!table && (!item.group?.trim() || !/^₹\d+(\.\d{1,2})?$/.test(item.price))) throw new Error('Set a menu category and rupee price');
    if (table && !c.reservations) continue;
    const group = table ? 'Tables' : item.group;
    if (!groups.has(group)) groups.set(group, []);
    groups.get(group).push(item);
  }
  const title = c.name + ' | ' + c.location;
  const head = [`<title>${escape(title)}</title>`, `<meta name="description" content="${escape(c.description)}">`,
    `<meta property="og:title" content="${escape(title)}"><meta property="og:description" content="${escape(c.description)}">`,
    `<style>:root:root { --chai: ${c.accent}; }</style>`];
  if (c.demo) head.push('<meta name="robots" content="noindex,nofollow">');
  else head.push(`<link rel="canonical" href="${escape(c.url)}">`, `<script type="application/ld+json">${json({
    '@context':'https://schema.org', '@type':c.type, name:c.name, address:c.address, url:c.url,
    telephone:c.phone || undefined, hasMap:c.mapsUrl || undefined
  })}</script>`);
  const contact = [`<p class="address">${escape(c.address)}</p>`];
  if (c.mapsUrl) contact.push(`<p><a href="${escape(c.mapsUrl)}">Open in Google Maps</a></p>`);
  if (c.phone) contact.push(`<p><a href="tel:${escape(c.phone)}">${escape(c.phone)}</a></p>`);
  if (c.email) contact.push(`<p><a href="mailto:${escape(c.email)}">${escape(c.email)}</a></p>`);
  const menu = Array.from(groups, ([group, items]) => `<div class="menu-group"><h3>${escape(group)}</h3>${items.map(it =>
    `<div class="menu-row" data-id="${it.id}"><span class="name">${escape(it.name)}</span><span class="price">${escape(it.price)}</span><span class="desc">${escape(it.desc)}</span></div>`).join('')}</div>`).join('');
  const fields = {
    ...Object.fromEntries(Object.entries(c).map(([key,v]) => [key,escape(v)])),
    showroomLink:c.demo ? '<aside style="text-align:center;padding:.5rem;background:#29241e;color:white"><a href="./samples/">Explore three website packages</a></aside>' : '',
    demoNotice:c.demo ? '<small>Sample website · Demo enquiries only</small>' : '',
    head:head.join('\n'), hours:c.hours.map(h => '<span>'+escape(h)+'</span>').join(''), menu,
    story:c.story.map(p => '<p>'+escape(p)+'</p>').join('') + '<p class="sign">'+escape(c.signature)+'</p>',
    reserveLink:c.reservations ? '<a href="#reserve">Reserve</a>' : '',
    reserve:c.reservations ? '<section id="reserve"><h2>Enquire about a table</h2><button class="btn" id="reserveButton" hidden>Check availability</button><noscript>Enable JavaScript for the enquiry form.</noscript></section>' : '',
    menuIntro:c.demo ? 'Sample menu and prices. Explore the enquiry forms in demo mode.' : 'Prices in rupees. Select an item to enquire about availability.',
    contact:contact.join(''), data:`<script id="site" type="application/json">${json({name:c.name,demo:c.demo,whatsapp:c.whatsapp,items:c.items.filter(it=>c.reservations || it.kind!=='table')})}</script>`
  };
  return readFileSync(new URL('./src/page.html',import.meta.url),'utf8').replace(/{{(\w+)}}/g, (_,key)=>fields[key]);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const html = render(JSON.parse(readFileSync(process.env.SITE_CONFIG || 'site.json','utf8')));
  mkdirSync('dist/vendor', {recursive:true});
  mkdirSync('dist/samples', {recursive:true});
  writeFileSync('dist/samples/index.html',buildShowroom());
  writeFileSync('dist/index.html',html);
  for (const file of ['app.js','site.css','room.js','enquiries.js']) copyFileSync('src/'+file,'dist/'+file);
  for (const [source,file] of [['build/three.min.js','three.min.js'],['examples/js/controls/OrbitControls.js','controls.js'],['LICENSE','LICENSE']]) {
    copyFileSync('node_modules/three/'+source,'dist/vendor/'+file);
  }
}
