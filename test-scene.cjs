const {chromium}=require('C:/Program Files/WindowsApps/OpenAI.CodexPrimaryRuntime.v26-1123-915-0_26.1123.915.0_x64__3k8sg7r9htsxt/dependencies/node/node_modules/playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true});
 try{
 const page=await browser.newPage({viewport:{width:1500,height:1100}}),errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://127.0.0.1:4174');await page.locator('#login-password').fill('Student@1234');await page.locator('#login-form').evaluate(f=>f.requestSubmit());
 await page.goto('http://127.0.0.1:4174/#navigator');
 await page.locator('#route-book').selectOption('2');
 const original=await page.evaluate(()=>JSON.stringify({loans:state.loans,books:state.books}));
 await page.screenshot({path:'preview-scene-selected.png',fullPage:true});
 await page.locator('[data-action="map-pick"]').click();
 assert(await page.locator('#route-book').isDisabled());
 await page.waitForFunction(()=>map.carryingBook?.id===2&&!map.busy,{},{timeout:30000});
 await page.screenshot({path:'preview-scene-carry.png',fullPage:true});
 await page.locator('[data-action="map-return"]').click();
 await page.waitForFunction(()=>!map.carryingBook&&!map.busy,{},{timeout:30000});
 assert.equal(await page.evaluate(()=>JSON.stringify({loans:state.loans,books:state.books})),original,'visual preview must not change inventory or loans');
 await page.screenshot({path:'preview-scene-returned.png',fullPage:true});
 await page.locator('#route-book').selectOption('3');await page.locator('[data-action="map-pick"]').click();
 assert.equal(await page.evaluate(()=>map.carryingBook),null,'damaged last copy cannot be picked up');
 await page.locator('#route-book').selectOption('5');await page.locator('[data-action="map-pick"]').click();
 await page.goto('http://127.0.0.1:4174/#home');await page.waitForTimeout(500);
 await page.goto('http://127.0.0.1:4174/#navigator');assert.equal(await page.evaluate(()=>map.busy),false);
 await page.emulateMedia({reducedMotion:'reduce'});await page.locator('#route-book').selectOption('2');await page.locator('[data-action="map-pick"]').click();await page.waitForFunction(()=>!!map.carryingBook&&!map.busy);
 await page.locator('[data-action="map-return"]').click();await page.waitForFunction(()=>!map.carryingBook&&!map.busy);
 await page.locator('[data-action="theme"]').click();await page.screenshot({path:'preview-scene-dark.png',fullPage:true});
 await page.setViewportSize({width:390,height:844});await page.screenshot({path:'preview-scene-mobile.png',fullPage:true});assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
 assert.deepEqual(errors,[]);console.log('PASS: pick-up and return animations, carrying and busy states, damaged-stock guard, unchanged loans, cancellation, reduced motion, dark/mobile layouts, no runtime errors.');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
