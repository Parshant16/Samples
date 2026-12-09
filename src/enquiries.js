export function businessDate(now = new Date()) {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit'
  }).format(now);
}

export function draftUrl(site, item, fields) {
  if (site.demo || !/^[1-9]\d{7,14}$/.test(site.whatsapp)) {
    throw new Error('WhatsApp enquiries are unavailable.');
  }
  const table = !item || item.kind === 'table';
  const name = fields.name.trim();
  if (!name) throw new Error('Please enter your name.');
  const message = [`Hello ${site.name}, my name is ${name}.`];
  if (table) {
    if (fields.date < businessDate()) throw new Error('Please choose today or a later date.');
    message.push(`May I reserve ${item?.name || 'a table'} for ${fields.guests} on ${fields.date} at ${fields.time} (Chandigarh time)?`);
  } else {
    message.push(`Is ${item.name} available for pickup? Quantity: ${fields.qty}. Listed unit price: ${item.price}.`);
  }
  if (fields.notes?.trim()) message.push(fields.notes.trim());
  message.push('Please confirm availability.');
  return 'https://wa.me/' + site.whatsapp + '?text=' + encodeURIComponent(message.join('\n'));
}
