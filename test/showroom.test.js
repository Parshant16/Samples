import test from 'node:test';
import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

test('all outlet packages and sample enquiry flows work offline', async () => {
  const browser = await chromium.launch({channel:'chrome'});
  try {
    const page = await browser.newPage({viewport:{width:360,height:800},offline:true});
    const errors=[];
    page.on('pageerror',err=>errors.push(err.message));
    await page.goto(pathToFileURL(resolve('dist/samples/index.html')).href);
    for (const id of ['golden','baker-smith','mansar','real','crumbs']){
      await page.locator('#outlet').selectOption(id);
      for(const tier of ['menu','enquiry','signature']){
        await page.locator('#packages a[href$="/'+tier+'"]').click();
        await page.waitForFunction(([shop,t])=>document.body.dataset.tier===t && document.querySelector('h1').textContent===document.querySelector('#outlet option:checked').textContent && location.hash==='#'+shop+'/'+t,[id,tier]);
        assert.equal(await page.locator('.item').count(),4);
        assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
        assert.ok(await page.locator('.hero img').evaluate(img=>img.naturalWidth>0));
        if(tier==='menu') continue;
        await page.locator('.item-action').first().click();
        if(tier==='signature'){
          await page.locator('.item-action').nth(1).click();
          await page.locator('#basket').click();
          await page.locator('[data-remove="1"]').click();
          await page.locator('[name=date]').fill('2099-12-31');
        }
        await page.locator('#details button.primary').click();
        assert.ok((await page.locator('#draft').innerText()).includes(await page.locator('.item h3').first().innerText()));
        await page.keyboard.press('Escape');
        if(tier==='signature'&&id==='mansar'){
          await page.locator('[data-action=table]').click();
          await page.locator('[name=date]').fill('2099-12-31');
          await page.locator('[name=time]').fill('17:30');
          await page.locator('#details button.primary').click();
          assert.match(await page.locator('#draft').innerText(),/table for 2/);
          await page.keyboard.press('Escape');
        }
      }
    }
    await page.locator('#compare').click();
    assert.equal(await page.locator('.comparison section').count(),3);
    await page.locator('.comparison a').first().click();
    await page.waitForFunction(()=>document.body.dataset.tier==='menu'&&!document.querySelector('dialog').open);
    assert.deepEqual(errors,[]);
  } finally { await browser.close(); }
});
