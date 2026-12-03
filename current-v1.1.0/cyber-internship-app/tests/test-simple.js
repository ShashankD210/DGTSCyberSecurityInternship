const {chromium}=require('playwright');
(async()=>{
  const b=await chromium.launch({ args: ['--no-sandbox', '--disable-setuid-sandbox'], headless: true });
  const pg=await b.newPage({viewport:{width:1280,height:900}});
  pg.on('console',m=>console.log('CONSOLE:', m.type(), m.text()));
  pg.on('pageerror',e=>console.log('PAGEERROR:', e.message));
  await pg.goto('http://127.0.0.1:8080/index.html', { waitUntil: 'domcontentloaded', timeout: 30000 });
  await pg.waitForTimeout(3000);
  console.log('KEY:', await pg.evaluate(() => window.KEY));
  console.log('appJsLoaded:', await pg.evaluate(() => window.__appJsLoaded));
  await b.close();
})();
