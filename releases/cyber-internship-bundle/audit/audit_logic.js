const fs=require('fs'),vm=require('vm');
const S=process.argv[2],root=process.argv[3];
const ctx={};vm.createContext(ctx);
vm.runInContext(fs.readFileSync(root+'/assets/data.js','utf8')+';this.o={L,M,KC,FA,CHEATS,GLOSS}',ctx);const o=ctx.o;
let bad=0;const fail=m=>{bad++;console.log('FAIL',m)};
// 1. Final assessment answer key
const fin=fs.readFileSync(S+'/txt/13_Final_Assessment.md','utf8');
const keyPart=fin.split('# Answer key')[1].split('Score:')[0];
const key={};[...keyPart.matchAll(/^(\d+)\\\. ([A-D])\. (.*)$/gm)].forEach(m=>key[+m[1]]=[m[2],m[3].replace(/\\/g,'')]);
console.log('final key entries',Object.keys(key).length);
o.FA.forEach((q,i)=>{const k=key[i+1];const L='ABCD'[q[2]];if(!k||k[0]!==L||k[1].trim()!==q[1][q[2]].trim())fail('FA Q'+(i+1)+' key '+(k&&k[0])+' app '+L)});
// question text and options order vs source
const qs=[...fin.split('# Part 2')[0].matchAll(/\*\*(\d+)\. (.*?)\*\*\n\n((?:> [A-D]\. .*\n>?\n?)+)/g)];
console.log('final questions parsed',qs.length);
qs.forEach(m=>{const i=+m[1]-1;const opts=[...m[3].matchAll(/> ([A-D])\. (.*)/g)].map(x=>x[2].replace(/\\/g,'').trim());const q=o.FA[i];
 if(q[0]!==m[2].replace(/\\/g,'').trim())fail('FA text '+(i+1));if(JSON.stringify(opts)!==JSON.stringify(q[1].map(s=>s.trim())))fail('FA options '+(i+1)+' '+JSON.stringify(opts))});
// 2. Knowledge check Q/A order vs workbook
const wb=fs.readFileSync(S+'/txt/03_Learner_Workbook.md','utf8');
const [qpart,apart]=wb.split('# 5. Finding write-up')[0].split('# 4. Knowledge checks')[1]?[wb.split('# 4. Knowledge checks')[1].split('# 5. Finding write-up')[0],wb.split('## Week 1\n')[1]]:[];
for(let w=1;w<=4;w++){
 const qsec=wb.split(`## Week ${w} knowledge check`)[1].split('Score:')[0];
 const qq=[...qsec.matchAll(/^\d+\.\s+(.*)$/gm)].map(m=>m[1].replace(/\\/g,'').trim());
 if(JSON.stringify(qq)!==JSON.stringify(o.KC[w].q.map(s=>s.trim())))fail('KC Q week '+w);
 const asec=wb.split('# 9. Answer key')[1].split(new RegExp(`## Week ${w}\\n`))[1].split(/\n## |\n# /)[0];
 const aa=[...asec.matchAll(/^\d+\.\s+(.*)$/gm)].map(m=>m[1].replace(/\\/g,'').trim());
 if(JSON.stringify(aa)!==JSON.stringify(o.KC[w].a.map(s=>s.trim())))fail('KC A week '+w+' '+aa.length);
}
// 3. Per-module links: handbook URLs per module vs app
const hb=fs.readFileSync(S+'/txt/01_Self-Paced_Cybersecurity_Internship_Handbook.md','utf8');
const parts=hb.split(/\*\*Module (\d+): /).slice(1);
for(let i=0;i<parts.length;i+=2){const n=+parts[i];const body=parts[i+1].split(/\n## |\n# |\*\*Module \d+:/)[0];
 const urls=[...body.matchAll(/\]\((https?:\/\/[^)]+)\)/g)].map(m=>m[1]);const uniq=[...new Set(urls)];
 const app=o.M[n-1].links.map(k=>o.L[k][1]);
 if(JSON.stringify(uniq.sort())!==JSON.stringify(app.slice().sort()))fail('Module '+n+' links src='+uniq.length+' app='+app.length+' '+JSON.stringify(uniq.filter(u=>!app.includes(u)))+JSON.stringify(app.filter(u=>!uniq.includes(u))));}
// 4. Link table vs Excel resources
const xl=fs.readFileSync(S+'/xlsx_dump.txt','utf8').split('\n');
const urls=Object.values(o.L).map(l=>l[1]);const xurls=xl.filter(s=>/^https?:\/\//.test(s));
console.log('links app',urls.length,'excel',xurls.length);
xurls.forEach(u=>{if(!urls.includes(u))fail('excel url missing in app '+u)});urls.forEach(u=>{if(!xurls.includes(u))fail('app url not in excel '+u)});
// 5. Pace-planner / module table vs Excel
const topics=xl.filter(s=>o.M.some(m=>m.t===s));console.log('module topics found in excel',topics.length);
console.log(bad?bad+' FAILURES':'LOGIC AUDIT OK');
