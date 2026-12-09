import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { chromium } from 'playwright-core';
import { render } from '../build.js';

let browser, server, origin;
const sample = JSON.parse(await readFile('site.json','utf8'));
before(async () => {
  server = createServer(async (req,res) => {
    const path = new URL(req.url,'http://localhost').pathname;
    if (path === '/live') {
      res.setHeader('Content-Type','text/html');
      return res.end(render({...sample,demo:false,url:'https://example.org',whatsapp:'919000000001'}));
    }
    const files = ['/','/app.js','/enquiries.js','/room.js','/site.css','/vendor/three.min.js','/vendor/controls.js'];
    if (!files.includes(path)) { res.writeHead(404); return res.end(); }
    res.setHeader('Content-Type', path.endsWith('.js') ? 'text/javascript' : path.endsWith('.css') ? 'text/css' : 'text/html');
    res.end(await readFile('dist'+(path==='/'?'/index.html':path)));
  });
  await new Promise((resolve,reject) => {
    server.once('error', reject);
    server.listen(0,'127.0.0.1',resolve);
  });
  origin = 'http://127.0.0.1:'+server.address().port;
  browser = await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
});
after(async () => { await browser?.close(); if (server?.listening) server.close(); });
test('mobile demo defers 3D, exposes navigation and restores focus after Escape', async () => {
  const page = await browser.newPage({viewport:{width:360,height:740}});
  const vendors = [];
  page.on('request', req => { if (req.url().includes('/vendor/')) vendors.push(req.url()); });
  await page.goto(origin);
  const item = page.getByRole('button',{name:/Kulhad chai/});
  await item.click();
  assert.equal(await page.getByRole('button',{name:'Continue to WhatsApp'}).isDisabled(),true);
  await page.keyboard.press('Escape');
  assert.equal(await item.evaluate(el=>el===document.activeElement),true);
  assert.equal(await page.locator('nav').isVisible(),true);
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth),true);
  assert.deepEqual(vendors,[]);
  await page.close();
});
test('live pickup and reservations open the right drafts even if room assets fail', async () => {
  const page = await browser.newPage();
  await page.route('**/vendor/**',route=>route.abort());
  let draft;
  await page.route('https://wa.me/**',route=>{draft = new URL(route.request().url()); return route.fulfill({body:'Draft intercepted'});});
  for (const table of [false,true]) {
    await page.goto(origin+'/live');
    await page.getByText('The 3D room is unavailable.',{exact:false}).waitFor();
    await page.getByRole('button',{name:table?'Check availability':/Kulhad chai/}).click();
    await page.getByLabel('Name',{exact:true}).fill('Test');
    if (table) {
      await page.getByLabel('Preferred date').fill('2099-02-03');
      await page.getByLabel('Preferred time').fill('10:30');
    }
    await page.getByRole('button',{name:'Continue to WhatsApp'}).click();
    await page.waitForURL('https://wa.me/**');
    assert.equal(draft.pathname,'/919000000001');
    assert.match(draft.searchParams.get('text'),table?/2099-02-03 at 10:30/:/Kulhad chai/);
  }
  await page.close();
});
test('desktop room starts and camera controls respond', async () => {
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror',error=>errors.push(error.message));
  await page.goto(origin);
  await page.locator('#room:not(.idle) canvas').waitFor();
  const counter = page.getByRole('button',{name:'Counter',exact:true});
  await counter.click();
  assert.equal(await counter.getAttribute('aria-pressed'),'true');
  assert.deepEqual(errors,[]);
  await page.close();
});
