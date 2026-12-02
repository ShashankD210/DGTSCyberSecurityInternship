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
      await pg.goto(LOGIN_URL, { waitUntil: 'networkidle', timeout: 30000 });
      await pg.fill('#username',user);
      await pg.fill('#password',pass);
      await Promise.all([
        pg.waitForURL('**/index.html**', { timeout: 30000 }),
        pg.click('button[type=submit]')
      ]);
      return;
    }catch(e){
      if(i===9)throw e;
      await new Promise(r=>setTimeout(r,2000));
    }
  }
}
(async()=>{const b=await chromium.launch({ args: ['--no-sandbox', '--disable-setuid-sandbox'] });const pg=await b.newPage({viewport:{width:1280,height:900}});
const errs=[];pg.on('pageerror',e=>errs.push('pageerror: '+e.message));
pg.on('console',m=>{const t=m.text();if(m.type()==='error'&&!/fonts\.(googleapis|gstatic)|ERR_TUNNEL|ERR_NAME|ERR_INTERNET/.test(t))errs.push('console: '+t)});
await login(pg);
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
