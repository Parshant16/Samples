import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { render } from '../build.js';
import { businessDate, draftUrl } from '../src/enquiries.js';

const sample = JSON.parse(readFileSync('site.json'));
const live = {...sample, type:'Bakery', name:'A & B', demo:false, reservations:false,
  url:'https://example.org/', whatsapp:'919000000001'};
test('demo has a crawlable menu, noindex and no placeholder phone links', () => {
  const html = render(sample);
  assert.match(html,/noindex/);
  assert.match(html,/<span class="name">Kulhad chai/);
  assert.doesNotMatch(html,/href="tel:|href="#"/);
  assert.throws(() => draftUrl(sample,null,{}));
});
test('a bakery can replace the brand and menu and omit seating', () => {
  const item = {id:'bun',group:'Breads',name:'Bun <fresh>',price:'₹25.50',desc:'Butter & sugar'};
  const html = render({...live,items:[item]});
  assert.match(html,/<title>A &amp; B/);
  assert.match(html,/Bun &lt;fresh&gt;/);
  assert.match(html,/"@type":"Bakery"/);
  assert.doesNotMatch(html,/noindex|href="#reserve"|Kulhad chai/);
});
test('invalid live settings and duplicate items fail the build', () => {
  for (const change of [{url:''},{whatsapp:'123'},{mapsUrl:'javascript:void(0)'},{items:[sample.items[0],sample.items[0]]}]) {
    assert.throws(()=>render({...live,...change}));
  }
});
test('pickup draft preserves quantity, Unicode and punctuation in one encoded parameter', () => {
  const url = new URL(draftUrl(live,sample.items[0],{name:'A & B',qty:'2',notes:'Less sugar #1'}));
  assert.equal(url.origin + url.pathname,'https://wa.me/919000000001');
  assert.deepEqual([...url.searchParams.keys()],['text']);
  for (const part of ['A & B','Quantity: 2','₹40','Less sugar #1']) assert.ok(url.searchParams.get('text').includes(part));
});
test('reservation drafts use Chandigarh dates and retain table preferences', () => {
  assert.equal(businessDate(new Date('2026-12-09T19:00:00Z')),'2026-12-10');
  const fields = {name:'A',date:'2099-01-01',time:'16:30',guests:'3'};
  assert.match(decodeURIComponent(draftUrl(live,sample.items.find(it=>it.kind==='table'),fields)),/Table 1 for 3 on 2099-01-01 at 16:30/);
  assert.throws(()=>draftUrl(live,null,{...fields,date:'2000-01-01'}));
});
