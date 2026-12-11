const {chromium}=require('C:/Users/DARSHAN N/AppData/Local/Programs/Antigravity IDE/_/resources/app/node_modules/playwright-core');
const {pathToFileURL}=require('node:url');
(async()=>{
 const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true});
 try{
 const page=await browser.newPage({viewport:{width:1440,height:1080},deviceScaleFactor:1});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 const base=pathToFileURL(process.cwd()+'/dist/index.html').href;
 const shot=async(name)=>{await page.evaluate(()=>document.fonts.ready);await page.waitForTimeout(250);await page.screenshot({path:'preview-'+name+'.png',fullPage:true});console.log('Saved '+name)};
 await page.goto(base);await shot('login');
 await page.locator('#login-name').fill('Darshan');
 await page.locator('#login-student-id').fill('STU-2026-021');
 await page.locator('#login-password').fill('Student@1234');await page.locator('.login-submit').click();
 await page.waitForSelector('#mini-map');await shot('desktop');
 await page.locator('[data-action=theme]').click();await shot('dark');
 await page.setViewportSize({width:390,height:844});await shot('mobile');
 await page.locator('[data-action=logout]').click();await shot('login-mobile');
 await page.setViewportSize({width:1500,height:1100});
 await page.locator('[data-action=theme]').click();
 await page.locator('#login-name').fill('Darshan');await page.locator('#login-student-id').fill('STU-2026-021');await page.locator('#login-password').fill('Student@1234');await page.locator('.login-submit').click();
 await page.goto(base+'#navigator');await page.locator('#route-book').selectOption('7');await shot('navigator');
 await page.locator('#route-book').selectOption('2');await shot('scene-selected');
 await page.locator('[data-action=map-pick]').click();await page.waitForFunction(()=>map.carryingBook?.id===2&&!map.busy,{},{timeout:30000});await shot('scene-carry');
 await page.locator('[data-action=map-return]').click();await page.waitForFunction(()=>!map.carryingBook&&!map.busy,{},{timeout:30000});await shot('scene-returned');
 await page.locator('[data-action=theme]').click();await shot('scene-dark');
 await page.setViewportSize({width:390,height:844});await shot('scene-mobile');
 if(errors.length)throw Error(errors.join('\n'));
 console.log('All 11 previews refreshed without page errors.');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});