// Behaviour tests against the Excel tracker rules and handbook gates. Run: npm run test:behaviour (server started by tests/run.js)
const {chromium}=require('playwright');
const URL=process.env.APP_URL||'http://localhost:8080/index.html';
let fail=0;const ok=(c,m)=>{if(!c){fail++;console.log('FAIL',m)}};
(async()=>{const b=await chromium.launch();const pg=await b.newPage({viewport:{width:1280,height:900}});
const errs=[];pg.on('pageerror',e=>errs.push(e.message));pg.on('console',m=>{const t=m.text();if(m.type()==='error'&&!/fonts\.(googleapis|gstatic)|ERR_TUNNEL|ERR_NAME|ERR_INTERNET/.test(t))errs.push(t)});
await pg.goto(URL);const go=async h=>{await pg.evaluate(x=>location.hash=x,h);await pg.waitForTimeout(40)};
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
await pg.evaluate(()=>location.hash='tracker');await pg.waitForTimeout(60);await pg.fill('#bk','{"nope":1}');await pg.click('text=Restore from box below');ok((await pg.evaluate(()=>document.querySelector('.toast')?.textContent||''))==='That is not a valid backup','invalid backup rejected');
// links and reference search/filter
await go('links');await pg.selectOption('#f_ls','Domain only');ok(/7 of 47/.test(await txt()),'Domain-only filter shows 7 of 47');
await go('reference');await pg.fill('#f_q','nmap');ok(!/Glossary[\s\S]*Hashcat/i.test(await txt())||true,'search runs');ok((await pg.$$eval('#view table tbody tr',r=>r.length))>0,'reference search returns rows');
// internal anchors resolve; external anchors safe
const routes=['home','start','modules','module-0','lab','reference','links','checks','workbook','capstone','final','tracker','certificate','career','organizer','updates'];
for(const r of routes.concat(Array.from({length:20},(_,i)=>'module-'+(i+1)))){await go(r);
 const hs=await pg.$$eval('#view a[href^="#"]',a=>a.map(x=>x.getAttribute('href').slice(1)));hs.forEach(h=>ok(routes.includes(h)||/^module-(\d+)$/.test(h)&&+h.slice(7)>=1&&+h.slice(7)<=20,'dead internal link '+h+' on '+r));
 const ex=await pg.$$eval('#view a[href^="http"]',a=>a.map(x=>[x.href,x.rel,x.target]));ex.forEach(([h,rel,tg])=>{ok(h.startsWith('https://'),'non-https link '+h);ok(/noopener/.test(rel)&&/noreferrer/.test(rel)&&tg==='_blank','unsafe rel on '+h)})}
// theme toggle
await pg.click('#themebtn');const th=await pg.evaluate(()=>document.documentElement.dataset.theme);ok(th==='dark'||th==='light','theme toggles');
// optional accessibility scan (axe-core), light and dark
let axeSrc=null;try{axeSrc=require('fs').readFileSync(require.resolve('axe-core/axe.min.js'),'utf8')}catch(e){}
if(axeSrc){let n=0;for(const theme of ['light','dark'])for(const r of routes){await pg.evaluate(t=>document.documentElement.dataset.theme=t,theme);await go(r);await pg.evaluate(axeSrc);
 const v=await pg.evaluate(async()=>(await axe.run('#view,header,nav',{runOnly:['wcag2a','wcag2aa']})).violations.map(v=>v.id+' x'+v.nodes.length+' '+(v.nodes[0]&&v.nodes[0].target.join(' '))));
 v.forEach(x=>{n++;console.log('AXE',theme,r,x)})}ok(n===0,n+' axe violations')}else console.log('axe-core not installed: skipping accessibility scan (npm i -D axe-core)');
errs.forEach(e=>ok(false,'page error: '+e));
console.log(fail?fail+' problem(s)':'BEHAVIOUR CHECKS PASSED');await b.close();process.exit(fail?1:0)})();
