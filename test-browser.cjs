const { chromium } = require('C:/Program Files/WindowsApps/OpenAI.CodexPrimaryRuntime.v26-1112-737-0_26.1112.737.0_x64__3k8sg7r9htsxt/dependencies/node/node_modules/playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true});
 const page=await browser.newPage({viewport:{width:1440,height:1080}});const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://127.0.0.1:4174');await page.waitForSelector('#mini-map');
 await page.screenshot({path:'preview-desktop.png',fullPage:true});
 await page.goto('http://127.0.0.1:4174/#catalogue');await page.locator('#book-search').fill('Artificial Intelligence: A Modern');
 await page.locator('[data-action="detail"][data-id="3"]').click();
 assert(await page.locator('[data-action="borrow"]').isDisabled());
 await page.locator('[data-action="reserve"]').click();
 await page.locator('#role').selectOption('admin');await page.locator('[data-action="restock"][data-id="3"]').click();
 await page.locator('#role').selectOption('student');
 await page.goto('http://127.0.0.1:4174/#catalogue');
 await page.locator('[data-action="detail"][data-id="3"]').click();assert(await page.locator('[data-action="borrow"]').isEnabled());
 await page.locator('[data-action="borrow"]').click();
 await page.goto('http://127.0.0.1:4174/#loans');
 assert.equal(await page.locator('.loan-row').count(),3);
 await page.locator('[data-action="return-dialog"]').last().click();await page.locator('#return-condition').selectOption('damaged');await page.locator('[data-action="return"]').click();
 assert.equal(await page.locator('.loan-row').count(),2);
 await page.goto('http://127.0.0.1:4174/#navigator');await page.locator('#route-book').selectOption('7');assert((await page.locator('#route-info').innerText()).includes('C2'));
 await page.locator('[data-action="map-play"]').click();await page.screenshot({path:'preview-navigator.png',fullPage:true});
 await page.goto('http://127.0.0.1:4174/#math');
 for(let i=0;i<6;i++){await page.locator(`[data-action="lab-unit"][data-value="${i}"]`).click();assert((await page.locator('#lab-output').innerText()).length>20)}
 await page.locator('#opt-rate').fill('0.6');assert((await page.locator('#lab-output').innerText()).includes('Divergent'));
 await page.locator('[data-action="theme"]').click();assert.equal(await page.locator('html').getAttribute('data-theme'),'dark');
 await page.goto('http://127.0.0.1:4174/#home');await page.screenshot({path:'preview-dark.png',fullPage:true});
 await page.setViewportSize({width:390,height:844});await page.waitForTimeout(350);await page.screenshot({path:'preview-mobile.png',fullPage:true});
 for(const route of ['home','catalogue','loans','reservations','navigator','math','notifications']){await page.goto('http://127.0.0.1:4174/#'+route);const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth);assert.equal(overflow,false,route+' should fit mobile width');}
 await page.reload();assert.equal(await page.locator('html').getAttribute('data-theme'),'dark');
 assert.deepEqual(errors,[]);console.log('PASS: browser flows, damaged-copy restock/borrow/return, navigation, 6 math tabs, dark theme, persistence, mobile widths; no runtime errors.');await browser.close();
})().catch(e=>{console.error(e);process.exit(1)});


