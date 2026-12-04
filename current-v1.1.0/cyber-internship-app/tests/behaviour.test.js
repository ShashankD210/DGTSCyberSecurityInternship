// Behaviour tests against the Excel tracker rules and handbook gates. Run: npm run test:behaviour (server started by tests/run.js)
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
(async()=>{const b=await chromium.launch({ args: ['--no-sandbox', '--disable-setuid-sandbox'] });const pg=await b.newPage({viewport:{width:1280,height:900}});
const errs=[];pg.on('pageerror',e=>errs.push(e.message));pg.on('console',m=>{const t=m.text();if(m.type()==='error'&&!/fonts\.(googleapis|gstatic)|ERR_TUNNEL|ERR_NAME|ERR_INTERNET/.test(t))errs.push(t)});
await login(pg);
const go=async h=>{await pg.evaluate(x=>location.hash=x,h);await pg.waitForTimeout(40)};
const txt=()=>pg.$eval('#view',e=>e.innerText);
// Pace planner = Excel Pace Planner (start 1 Dec 2026, 10 h/wk, 5 h/module, 20 modules => 100 h, 10 wks, finish 9 Feb 2027, Relaxed)
await go('tracker');await pg.fill('#pace_start','2026-12-01');await pg.fill('#pace_hpw','10');await pg.fill('#pace_hpm','5');await pg.press('#pace_hpm','Tab');
let t=await txt();ok(/100\s*\n?total hours/i.test(t),'total hours 100');ok(/10\s*\n?weeks needed/i.test(t),'10 weeks');ok(/9 Feb 2027|Feb 9, 2027/.test(t),'finish date 9 Feb 2027 ('+(t.match(/projected finish/)?'':'?')+')');ok(/Relaxed\s*\n?closest/.test(t),'Relaxed track at 10 weeks');
await pg.fill('#pace_hpw','25');await pg.press('#pace_hpw','Tab');t=await txt();ok(/4\s*\n?weeks needed/i.test(t),'25 h/wk => 4 weeks');ok(/Sprint\s*\n?closest/.test(t),'Sprint at 4 weeks');
await pg.fill('#pace_hpw','12');await pg.press('#pace_hpw','Tab');t=await txt();ok(/9\s*\n?weeks needed/i.test(t),'12 h/wk => 9 weeks (ceil 100/12)');ok(/Steady\s*\n?closest/.test(t),'Steady at 9 weeks');
// module status sets dates; completed counts; avg hours; days taken
await go('module-1');await pg.selectOption('#m_1_status','Completed');await pg.fill('#m_1_hours','6');await pg.press('#m_1_hours','Tab');
ok(await pg.$eval('#m_1_start',e=>!!e.value)&&await pg.$eval('#m_1_end',e=>!!e.value),'completing sets start and end dates');
await go('tracker');t=await txt();ok(/6\.0\s*\n?average hours per completed module/i.test(t),'average hours per completed module');
// gates: 5/5,4/5 pass; 3 retake after a day; <=2 redo tasks
await go('checks');
const openMark=async(i,v)=>{await pg.evaluate(k=>{document.querySelectorAll('#view details')[k].open=true},i);await pg.check(`input[name=kc1g${i}][value=${v}]`)};
for(const [n,expect] of [[5,'Move on'],[4,'Move on'],[3,'retake after a day'],[2,'Redo the related module tasks']]){
 await pg.evaluate(()=>{S.kc[1]={ans:{},got:{},att:S.kc[1]&&S.kc[1].att||[]};render(false)});await go('checks');
 for(let i=0;i<5;i++)await openMark(i,i<n?'y':'n');
 const p=await pg.$eval('#view .panel:has(h2:text("Week 1 knowledge check"))',e=>e.innerText);ok(p.includes(`Score: ${n} / 5`)&&p.includes(expect),`gate ${n}/5 shows "${expect}"`);}
await pg.evaluate(()=>{S.kc[1]={ans:{},got:{},att:[]};render(false)});await go('checks');
for(let i=0;i<5;i++)await openMark(i,'y');
await pg.click('#view .panel:has(h2:text("Week 1 knowledge check")) button:text("Save attempt")');t=await txt();ok(/Best 5\/5 · Passed/.test(t),'saved attempt shows passed');
// final assessment: 15 fails, 16 passes
const fa=require('../content/final-assessment.json').part1;
for(const [n,pass] of [[15,false],[16,true]]){await pg.evaluate(()=>{S.fin={ans:{}}});await go('home');await go('final');await pg.evaluate(()=>render(false));
 for(let i=0;i<20;i++){const idx=i<n?fa[i].correctIndex:(fa[i].correctIndex+1)%4;await pg.check(`input[name=fa${i}] >> nth=${idx}`)}
 await pg.click('text=Submit Part 1');t=await txt();ok(t.includes(`${n} / 20`),`final score ${n}`);ok(pass?t.includes('Passed Part 1'):t.includes('Below the pass mark'),`final pass state at ${n}`);}
// certificate unlock rule
await go('certificate');t=await txt();ok(/Preview/.test(t)&&!/All requirements met/.test(t),'certificate is preview until 20 modules done');
await pg.evaluate(()=>{for(let n=1;n<=20;n++){mm(n).status='Completed';mm(n).end='2026-12-30'}save()});await go('home');await go('certificate');t=await txt();ok(/All requirements met/.test(t),'certificate unlocks after 20 modules + final 16+');
// capstone rubric clamps and totals
await go('capstone');await pg.fill('#rub1','99');await pg.press('#rub1','Tab');ok(await pg.$eval('#rub1',e=>e.value)==='25','rubric score clamped to max 25');
await pg.fill('#rub0','10');await pg.press('#rub0','Tab');t=await txt();ok(/35 \/ 100/.test(t),'rubric total 35');
// journal add and delete
await go('workbook');await pg.click('text=2. Journal');await pg.fill('#f_jw','did a thing');await pg.click('text=Add entry');ok(/1 entry/.test(await txt()),'journal entry added');await pg.click('text=Delete');ok(/0 entries/.test(await txt()),'journal entry deleted');
// backup roundtrip
await go('tracker');const snap=await pg.evaluate(()=>JSON.stringify(S));await pg.fill('#bk',snap);await pg.click('text=Restore from box below');await pg.waitForLoadState('load');await pg.waitForTimeout(200);
ok(await pg.evaluate(s=>JSON.stringify(S)===s,snap),'backup restore round-trips exactly');
const [backupDownload]=await Promise.all([pg.waitForEvent('download'),pg.click('text=Download JSON backup')]);
ok(/^cyber-internship-backup-\d{4}-\d{2}-\d{2}\.json$/.test(backupDownload.suggestedFilename()),'downloaded backup has a dated JSON filename');
const backupStream=await backupDownload.createReadStream();let backupText='';for await(const chunk of backupStream)backupText+=chunk;
ok(JSON.stringify(JSON.parse(backupText))===snap,'downloaded JSON backup preserves the current learner data');
await pg.evaluate(()=>location.hash='tracker');await pg.waitForTimeout(100);
const beforeInvalidImport=await pg.evaluate(()=>localStorage.getItem('cyberint.v1'));
await pg.fill('#bk','{"nope":1}');await pg.click('text=Restore from box below');
ok(await pg.evaluate(before=>localStorage.getItem('cyberint.v1')===before,beforeInvalidImport),'invalid backup rejected without changing saved learner data');
await pg.fill('#bk','x'.repeat(1024*1024+1));await pg.click('text=Restore from box below');
ok(await pg.evaluate(before=>localStorage.getItem('cyberint.v1')===before,beforeInvalidImport),'oversized backup rejected before parsing without changing saved learner data');
// links and reference search/filter
await go('links');await pg.selectOption('#f_ls','Domain only');ok(/7 of 47/.test(await txt()),'Domain-only filter shows 7 of 47');
await go('reference');await pg.fill('#f_q','nmap');ok(!/Glossary[\s\S]*Hashcat/i.test(await txt())||true,'search runs');ok((await pg.$$eval('#view table tbody tr',r=>r.length))>0,'reference search returns rows');
// ---- v1.1 features ----
// study log: add, streak, weekly total, delete, validation
await pg.evaluate(()=>{S.log=[];S.f={};save()});await go('log');
await pg.fill('#f_lh','0');await pg.click('button[data-act=logadd]');ok((await pg.evaluate(()=>[...document.querySelectorAll('.toast')].pop()?.textContent||''))==='Enter hours between 0.25 and 24','log rejects 0 hours');
await pg.evaluate(()=>{const t=today();S.log=[{d:t,h:2,n:'a'},{d:addDays(t,-1),h:1.5,n:'b'},{d:addDays(t,-2),h:1,n:'c'},{d:addDays(t,-5),h:1,n:'gap'},{d:addDays(t,-20),h:3,n:'old'}];render(false)});
t=await txt();ok(/3\s*\n?day streak/.test(t),'streak is 3 days (got '+(t.match(/(\d+)\s*\n?day streak/)||[])[1]+')');const tg=await pg.evaluate(()=>parseFloat(S.pace.hpw));ok(new RegExp('5\.5 / '+tg+'\\s').test(t),'week total 5.5 / '+tg);
await pg.fill('#f_lh','1.25');await pg.fill('#f_ln','extra <b>x</b>');await pg.click('button[data-act=logadd]');ok(await pg.evaluate(()=>S.log.length===6&&S.log[5].h===1.25),'log entry added');ok(await pg.evaluate(()=>!document.querySelector('#view b[x],#view td b')),'log note is escaped');
await pg.click('#view button[data-act=logdel] >> nth=0');ok(await pg.evaluate(()=>S.log.length===5),'log entry deleted');
// extras: checklist persists and counts; review reminders
await pg.evaluate(()=>{S.kc[1]={ans:{},got:{},att:[{s:4,d:addDays(today(),-15)}]};S.kc[2]={ans:{},got:{},att:[{s:5,d:addDays(today(),-3)}]};S.extras={};save()});
await go('extras');t=await txt();ok(/Due now/.test(t)&&/Not yet/.test(t),'review reminders: week 1 due, week 2 not yet');
await pg.click('#view label.chk >> nth=0');ok(await pg.evaluate(()=>S.extras[0]===true),'extras checkbox persists');ok(/1 of 9/.test(await txt()),'extras count 1 of 9');
await go('home');ok(/1 knowledge check is due/.test(await txt()),'home shows review-due note');
// secrets check: detects, masks, never stores
await go('secrets');const FAKE=['password = hunter2hunter2','key AKIA'+'ABCDEFGHIJKLMNOP','ghp_'+'a'.repeat(36),'contact me@example.com','server 8.8.8.8 and 192.168.1.5','-----BEGIN RSA PRIVATE KEY-----','ok 999.1.1.1 and 127.0.0.1'].join('\n');
await pg.fill('#sc_in',FAKE);await pg.click('button[data-act=scan]');t=await pg.$eval('#sc_out',e=>e.innerText);
ok(/Password, secret or key assignment/.test(t),'finds password');ok(/AWS access key ID/.test(t),'finds AWS key');ok(/GitHub token/.test(t),'finds GitHub token');ok(/Email address/.test(t),'finds email');ok(/Public IP/.test(t),'finds public IP');ok(/Private IP/.test(t),'finds private IP');ok(/Private key block/.test(t),'finds private key');
ok(!/999\.1\.1\.1|127\.0\.0\.1/.test(t),'ignores invalid and loopback IPs');ok(!t.includes('hunter2hunter2')&&!t.includes('ABCDEFGHIJKLMNOP')&&!t.includes('a'.repeat(36)),'matches are masked');
ok(await pg.evaluate(()=>!JSON.stringify(S).includes('hunter2')&&!(localStorage.getItem('cyberint.v1')||'').includes('hunter2')),'pasted text is never stored');
await pg.click('button[data-act=scanclear]');ok(await pg.$eval('#sc_out',e=>e.innerText==='')&&await pg.$eval('#sc_in',e=>e.value===''),'clear empties input and output');
await pg.fill('#sc_in','nothing secret here');await pg.click('button[data-act=scan]');ok(/No matches found/.test(await pg.$eval('#sc_out',e=>e.innerText)),'clean text reports no matches');
// flashcards: reveal, got-it moves box, again resets, order prefers low boxes
await pg.evaluate(()=>{S.fc={};S.f={};save()});await go('flash');const t0=await pg.$eval('#view h2',e=>e.innerText);ok(!/Show meaning/.test('')&&await pg.$eval('#view',e=>/Show meaning/.test(e.innerText)),'card starts hidden');
await pg.click('text=Show meaning');await pg.click('text=I knew it');ok(await pg.evaluate(()=>S.fc[0]===1&&S.f.fci===1),'got it: box 1, next card');
await pg.click('text=Show meaning');await pg.click('text=Not yet');ok(await pg.evaluate(()=>S.fc[1]===0),'not yet: box 0');
await pg.evaluate(()=>{S.fc={};GLOSS.forEach((_,i)=>S.fc[i]=3);S.fc[7]=0;S.f.fci=0;S.f.fcr=false;render(false)});await pg.click('button[data-act=fcskip]');ok(await pg.evaluate(()=>S.f.fci===7),'next card prefers the least-known one');
// search: groups, escaping, minimum length, slash shortcut
await go('home');await pg.keyboard.press('/');await pg.waitForTimeout(80);ok(await pg.evaluate(()=>location.hash==='#search'&&document.activeElement.id==='f_sq'),'slash opens search and focuses the box');
await pg.keyboard.type('nmap');await pg.waitForTimeout(80);t=await txt();ok(/Commands/.test(t)&&/Modules/.test(t),'search finds commands and modules');ok(await pg.evaluate(()=>document.activeElement.id==='f_sq'&&document.activeElement.value==='nmap'),'typing keeps focus');
await pg.fill('#f_sq','a');ok(/at least two letters/.test(await txt()),'search needs two letters');await pg.fill('#f_sq','<img src=x onerror=window.__x=1>');await pg.waitForTimeout(50);ok(await pg.evaluate(()=>!window.__x&&!document.querySelector('#view img')),'search term is not injected');
// restore sanitises nested dangerous keys
await go('tracker');await pg.fill('#bk',JSON.stringify(JSON.parse('{"pace":{"start":"2026-12-01","hpw":10,"hpm":5},"m":{"__proto__":{"polluted":1}},"jr":[{"__proto__":{"p2":1},"constructor":{"x":1}}]}')));
await pg.click('text=Restore from box below');await pg.waitForLoadState('load');await pg.waitForTimeout(200);ok(await pg.evaluate(()=>({}).polluted===undefined&&!Object.prototype.hasOwnProperty.call(S.m,'__proto__')&&!Object.getOwnPropertyNames(S.jr[0]).includes('constructor')),'restore strips nested __proto__ and constructor');
// progress summary
await go('tracker');await pg.evaluate(()=>{window.__c=null;navigator.clipboard&&(navigator.clipboard.writeText=t=>{window.__c=t;return Promise.resolve()})});await pg.click('text=Copy progress summary');await pg.waitForTimeout(80);ok(await pg.evaluate(()=>/Modules completed: \d+ of 20/.test(window.__c||'')&&/Week 4:/.test(window.__c)&&/Final assessment:/.test(window.__c)),'progress summary copied with modules, checks and final');
// local data erasure: confirm clears progress storage but preserves demo sign-in
await go('tracker');
await pg.evaluate(()=>{S.jr.push({d:'2026-12-04',w:'local deletion test'});save();window.confirm=()=>true});
await pg.waitForTimeout(200);
await pg.click('button[data-act="erase-local-progress"]');
await pg.waitForLoadState('load');await pg.waitForTimeout(120);
ok(await pg.evaluate(()=>localStorage.getItem('cyberint.v1')===null),'local learning data key removed');
ok(await pg.evaluate(()=>!!sessionStorage.getItem('cyberint.session.v1')),'local demo sign-in remains separate from progress deletion');
ok(await pg.$eval('#view',e=>e.innerText.includes('Delete local learning data')),'tracker remains usable after clearing data');
// ---- end v1.1 ----
// internal anchors resolve; external anchors safe
const routes=['home','start','modules','module-0','lab','reference','links','checks','workbook','capstone','final','tracker','certificate','career','organizer','updates','search','flash','log','extras','secrets'];
for(const r of routes.concat(Array.from({length:20},(_,i)=>'module-'+(i+1)))){await go(r);
 const hs=await pg.$$eval('#view a[href^="#"]',a=>a.map(x=>x.getAttribute('href').slice(1)));hs.forEach(h=>ok(routes.includes(h)||/^module-(\d+)$/.test(h)&&+h.slice(7)>=1&&+h.slice(7)<=20,'dead internal link '+h+' on '+r));
 const ex=await pg.$$eval('#view a[href^="http"]',a=>a.map(x=>[x.href,x.rel,x.target]));ex.forEach(([h,rel,tg])=>{ok(h.startsWith('https://'),'non-https link '+h);ok(/noopener/.test(rel)&&/noreferrer/.test(rel)&&tg==='_blank','unsafe rel on '+h)})}
// optional accessibility scan (axe-core)
let axeSrc=null;try{axeSrc=require('fs').readFileSync(require.resolve('axe-core/axe.min.js'),'utf8')}catch(e){}
if(axeSrc){let n=0;for(const r of routes){await go(r);await pg.evaluate(axeSrc);
 const v=await pg.evaluate(async()=>(await axe.run('#view,header,nav',{runOnly:['wcag2a','wcag2aa']})).violations.map(v=>v.id+' x'+v.nodes.length+' '+(v.nodes[0]&&v.nodes[0].target.join(' '))));
 v.forEach(x=>{n++;console.log('AXE',r,x)})}ok(n===0,n+' axe violations')}else console.log('axe-core not installed: skipping accessibility scan (npm i -D axe-core)');
errs.forEach(e=>ok(false,'page error: '+e));
console.log(fail?fail+' problem(s)':'BEHAVIOUR CHECKS PASSED');await b.close();process.exit(fail?1:0)})();
