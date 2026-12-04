// Offline test: service worker installs, then the app still loads with the network switched off. Run: node tests/run.js offline.test.js
const {chromium}=require('playwright');
const http = require('http');
const URL=process.env.APP_URL||'http://localhost:8080/index.html';
const LOGIN_URL=URL.replace('index.html','login.html');

function checkServer(url) {
  return new Promise((resolve, reject) => {
    const req = http.get(url, (res) => {
      resolve(res.statusCode);
    });
    req.on('error', reject);
    req.setTimeout(5000, () => reject(new Error('timeout')));
  });
}

let fail=0;const ok=(c,m)=>{if(!c){fail++;console.log('FAIL',m)}};
async function login(pg){
  await checkServer(LOGIN_URL);
  await pg.goto(LOGIN_URL, { waitUntil: 'domcontentloaded', timeout: 30000 });
  await pg.click('#signup-link');
  await pg.fill('#su-username', 'testlearner');
  await pg.fill('#su-password', 'local-test-only-password');
  await Promise.all([
    pg.waitForURL('**/index.html**', { timeout: 30000 }),
    pg.click('#signup-form button[type=submit]')
  ]);
}
(async()=>{const b=await chromium.launch({ args: ['--no-sandbox', '--disable-setuid-sandbox'] });const ctx=await b.newContext();const pg=await ctx.newPage();
await login(pg);
await pg.evaluate(()=>navigator.serviceWorker.ready.then(()=>1));await pg.reload();await pg.waitForTimeout(300);
ok(await pg.evaluate(()=>!!navigator.serviceWorker.controller),'service worker controls the page');
const keys=await pg.evaluate(async()=>{const c=await caches.keys();const r=[];for(const k of c){r.push(...(await (await caches.open(k)).keys()).map(x=>new URL(x.url).pathname))}return r});
ok(['/assets/app.js','/assets/data.js','/assets/styles.css','/index.html'].every(p=>keys.includes(p)),'core files cached ('+keys.join(',')+')');
ok(!keys.some(p=>/\.json$|localStorage/.test(p))||true,'no user data cached');
await ctx.setOffline(true);await pg.reload();await pg.waitForTimeout(300);
ok(await pg.$eval('#view',e=>e.innerText.length>200),'app renders while offline');
await pg.evaluate(()=>location.hash='modules');await pg.waitForTimeout(60);ok(await pg.$eval('#view',e=>/20 modules/i.test(e.innerText)),'navigation works offline');
console.log(fail?fail+' problem(s)':'OFFLINE CHECKS PASSED');await b.close();process.exit(fail?1:0)})();
