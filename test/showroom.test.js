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
        assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
        assert.ok(await page.locator('.chapter').count()>=4);
        if(tier==='menu'){
          await page.locator('[data-category]').nth(1).click();
          assert.ok(await page.locator('.item:visible').count()<8);
          const pair=await page.locator('#pair').innerText();
          await page.locator('[data-do=pair]').click();
          assert.notEqual(await page.locator('#pair').innerText(),pair);
          await page.emulateMedia({media:'print'});
          assert.equal(await page.locator('.item:visible').count(),8);
          await page.emulateMedia({media:'screen'});
          continue;
        }
        if(tier==='enquiry'){
          const name=await page.locator('.product strong').last().innerText();
          await page.locator('#search').fill(name);
          assert.equal(await page.locator('.product').count(),1);
          await page.locator('.product').click();
          await page.locator('#qty').fill('3');
          await page.locator('#timing').selectOption({index:1});
          await page.locator('#single-date').fill('2099-12-31');
          await page.locator('#single-form button').click();
          assert.ok((await page.locator('#draft').innerText()).includes('3 × '+name));
          assert.match(await page.locator('#draft').innerText(),/2099-12-31/);
          await page.keyboard.press('Escape');
          continue;
        }
        await page.locator('#guests').fill('9');
        await page.locator('#bundle').selectOption({index:1});
        await page.locator('[data-do=apply]').click();
        assert.equal(await page.locator('.list-row').count(),3);
        await page.locator('[data-add]').first().click();
        await page.locator('[data-inc="0"]').click();
        await page.locator('#event-date').fill('2099-12-31');
        await page.locator('#review-event').click();
        assert.match(await page.locator('#draft').innerText(),/9 guests/);
        const download=page.waitForEvent('download');
        await page.locator('#download').click();
        assert.equal((await download).suggestedFilename(),id+'-event-brief.txt');
        await page.keyboard.press('Escape');
        if(id==='mansar'){
          await page.locator('#table-date').fill('2099-12-31');
          await page.locator('#table-time').fill('17:30');
          await page.locator('#table-form button').click();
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
