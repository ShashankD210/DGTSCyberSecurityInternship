// Smoke test. Usage: from the project root, run `python3 -m http.server 8080 &` then `node tests/smoke.test.js`
// Requires: npm i playwright (and a Chromium install). Fails on JS errors and CSP violations.
const {chromium}=require('playwright');
const http = require('http');
const URL=process.env.APP_URL||'http://localhost:8080/index.html';
const LOGIN_URL=URL.replace('index.html','login.html');

// Verify server is reachable
function checkServer(url) {
  return new Promise((resolve, reject) => {
    const req = http.get(url, (res) => {
      resolve(res.statusCode);
    });
    req.on('error', reject);
    req.setTimeout(5000, () => reject(new Error('timeout')));
  });
}

async function login(pg,user='learner',pass='learn123'){
  // Verify server before browser tries
  await checkServer(LOGIN_URL);
  for(let i=0;i<10;i++){
    try{
      console.log(`Attempt ${i+1}: Navigating to ${LOGIN_URL}`);
      await pg.goto(LOGIN_URL, { waitUntil: 'domcontentloaded', timeout: 30000 });
      console.log('Page loaded, waiting for form');
      await pg.waitForSelector('#username', { timeout: 10000 });
      console.log('Form found, filling credentials');
      await pg.fill('#username',user);
      await pg.fill('#password',pass);
      await Promise.all([
        pg.waitForURL('**/index.html**', { timeout: 30000 }),
        pg.click('button[type=submit]')
      ]);
      console.log('Login successful');
      return;
    }catch(e){
      console.log(`Attempt ${i+1} failed:`, e.message);
      if(i===9)throw e;
      await new Promise(r=>setTimeout(r,2000));
    }
  }
}
(async()=>{const b=await chromium.launch({ args: ['--no-sandbox', '--disable-setuid-sandbox'], headless: true });const pg=await b.newPage({viewport:{width:1280,height:900}});
const errs=[];pg.on('pageerror',e=>errs.push('pageerror: '+e.message));
pg.on('console',m=>{const t=m.text();console.log('BROWSER CONSOLE ['+m.type()+']:', t);if(m.type()==='error'&&!/fonts\.(googleapis|gstatic)|ERR_TUNNEL|ERR_NAME|ERR_INTERNET/.test(t))errs.push('console: '+t)});
pg.on('requestfailed', req => console.log('REQUEST FAILED:', req.url(), req.failure()?.errorText));
pg.on('response', res => console.log('RESPONSE:', res.url(), res.status()));
// Collect errors in page
await pg.evaluate(() => { window.__testErrors = []; window.addEventListener('error', e => window.__testErrors.push(e.message)); });
await login(pg);
console.log('Session after login:', await pg.evaluate(() => sessionStorage.getItem('cyberint.session.v1')));
  // Debug first route
  await pg.evaluate(h=>location.hash=h,'home');
  await pg.waitForTimeout(200);
  const viewContent = await pg.$eval('#view', e => e.innerHTML);
  console.log('Home view HTML length:', viewContent.length);
  console.log('Home view preview:', viewContent.substring(0, 500));
  // Check if V object exists
  const vKeys = await pg.evaluate(() => Object.keys(window.V || {}));
  console.log('V keys:', vKeys);
  // Check getCurrentUser
  const user = await pg.evaluate(() => {
    try {
      const s = sessionStorage.getItem('cyberint.session.v1');
      return s ? JSON.parse(s) : null;
    } catch(e) { return e.message; }
  });
  console.log('getCurrentUser result:', user);
  // Check for JS errors
  const errors = await pg.evaluate(() => window.__testErrors || []);
  console.log('Page errors:', errors);
  // Check if render function exists
  const hasRender = await pg.evaluate(() => typeof window.render === 'function');
  console.log('render function exists:', hasRender);
  // Check S object
  const sKeys = await pg.evaluate(() => Object.keys(window.S || {}));
  console.log('S keys:', sKeys);
  // Check if app.js variables are global
  const hasKEY = await pg.evaluate(() => typeof window.KEY !== 'undefined');
  console.log('KEY global:', hasKEY);
  const hasDollar = await pg.evaluate(() => typeof window.$ !== 'undefined');
  console.log('$ global:', hasDollar);
  // Try to execute app.js code directly
  const appJsContent = await pg.evaluate(() => {
    const scripts = document.querySelectorAll('script[src*="app.js"]');
    return scripts.length;
  });
  console.log('app.js script tags:', appJsContent);
  // Check document.scripts
  const scriptInfo = await pg.evaluate(() => {
    const scripts = Array.from(document.scripts);
    return scripts.map(s => ({ src: s.src, type: s.type, text: s.text?.substring(0, 50) }));
  });
  console.log('All scripts:', JSON.stringify(scriptInfo, null, 2));
  // Try to eval app.js content
  const appJsText = await pg.evaluate(async () => {
    const resp = await fetch('assets/app.js');
    return resp.text();
  });
  console.log('app.js first 200 chars:', appJsText.substring(0, 200));
  // Try to execute a simple test
  const testGlobal = await pg.evaluate(() => {
    try {
      // This should create a global if not in strict mode
      var testVar = 'hello';
      return window.testVar;
    } catch(e) {
      return 'Error: ' + e.message;
    }
  });
  console.log('Global var test:', testGlobal);
  // Check if app.js code actually ran by looking for a specific global
  const appJsRan = await pg.evaluate(() => window.__appJsLoaded);
  console.log('app.js loaded flag:', appJsRan);
const routes=['home','start','modules','module-0','module-1','module-20','lab','reference','links','checks','workbook','capstone','final','tracker','certificate','career','organizer','updates','search','flash','log','extras','secrets'];
let fail=0;
for(const r of routes){await pg.evaluate(h=>location.hash=h,r);await pg.waitForTimeout(60);
 const bad=await pg.$eval('#view',e=>e.innerText.length<200||/Something went wrong/.test(e.innerText));if(bad){fail++;console.log('FAIL route',r)}}
// module progress
await pg.evaluate(()=>location.hash='module-1');await pg.selectOption('#m_1_status','Completed');await pg.fill('#m_1_hours','5');
const hdr=await pg.$eval('#tp',e=>e.innerText);if(!/1\/20/.test(hdr)){fail++;console.log('FAIL progress header',hdr)}
// persistence
await pg.reload();await pg.evaluate(()=>location.hash='home');await pg.waitForTimeout(100);
if(!/1\/20/.test(await pg.$eval('#tp',e=>e.innerText))){fail++;console.log('FAIL persistence')}
// final assessment scoring: choose the correct answers from content file
const fa=require('../content/final-assessment.json').part1;
await pg.evaluate(()=>location.hash='final');
for(let i=0;i<20;i++)await pg.check(`input[name=fa${i}] >> nth=${fa[i].correctIndex}`);
await pg.click('text=Submit Part 1');
if(!/20 \/ 20/.test(await pg.$eval('#view',e=>e.innerText))){fail++;console.log('FAIL final scoring')}
// XSS probe: HTML typed into a field must render as text
await pg.evaluate(()=>location.hash='workbook');await pg.click('text=2. Journal');
await pg.fill('#f_jw','<img src=x onerror=window.__xss=1>');await pg.click('text=Add entry');
if(await pg.evaluate(()=>window.__xss===1)){fail++;console.log('FAIL xss executed')}
if(await pg.evaluate(()=>document.querySelector('#view img[src=x]')!==null)){fail++;console.log('FAIL xss injected element')}
// State fuzz: every leaf in saved state replaced by an XSS payload (simulates a hostile backup); nothing may become an element
await pg.evaluate(()=>{for(let n=1;n<=20;n++)mm(n);[1,2,3,4].forEach(w=>{S.kc[w]=S.kc[w]||{ans:{},got:{},att:[]};S.kc[w].att.push({s:4,d:'2026-12-01'});S.kc[w].got[0]='y'});S.jr.push({d:'2026-12-01',m:'x',w:'x',l:'x',b:'x',n:'x'});
 const P='<img src=x onerror=window.__xss=1>';const mp=o=>Array.isArray(o)?o.map(mp):(o&&typeof o==='object')?Object.fromEntries(Object.entries(o).map(([k,v])=>[k,mp(v)])):P;S=mp(S);});
const stateRoutes=routes.concat(['module-5']);
for(const r of stateRoutes){await pg.evaluate(h=>location.hash=h,r);await pg.waitForTimeout(40);
 if(await pg.evaluate(()=>document.querySelector('#view img[src=x],#nav img[src=x],#tp img[src=x]')!==null||window.__xss===1)){fail++;console.log('FAIL hostile-state injection on',r)}}
// mobile overflow
const m=await b.newPage({viewport:{width:390,height:800}});await login(m);
for(const r of routes){await m.evaluate(h=>location.hash=h,r);await m.waitForTimeout(40);
 if(await m.evaluate(()=>document.documentElement.scrollWidth>innerWidth)){fail++;console.log('FAIL hscroll',r)}}
errs.forEach(e=>{fail++;console.log(e)});
console.log(fail?`${fail} problem(s)`:'ALL CHECKS PASSED');await b.close();process.exit(fail?1:0)})();
