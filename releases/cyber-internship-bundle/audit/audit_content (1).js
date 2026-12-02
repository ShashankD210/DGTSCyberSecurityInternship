const fs=require('fs'),vm=require('vm'),path=require('path');
const S=process.argv[2],root=process.argv[3];
const ctx={};vm.createContext(ctx);
vm.runInContext(fs.readFileSync(root+'/assets/data.js','utf8')+';this.o={L,WEEKS,M,KC,FA,FLOG,CHEATS,GLOSS,IQ,ROLES,CERTS,CAPS,RUBRIC,SKILLS,PORT,ETHICS}',ctx);
const o=ctx.o;
const norm=s=>String(s).replace(/[‘’]/g,"'").replace(/[“”]/g,'"').replace(/\\(.)/g,'$1').replace(/\{\.underline\}/g,'').replace(/\*\*/g,'').replace(/\s+/g,' ').trim();
let src='';
const dir=S+'/txt/';
for(const f of fs.readdirSync(dir)){ if(f==='handbook_pdf.txt'||f==='handbook_pdf_raw.txt')continue; src+=' '+fs.readFileSync(dir+f,'utf8'); }
src+=' '+fs.readFileSync(S+'/xlsx_dump.txt','utf8');
const N=norm(src);
const miss=[];let total=0;
function chk(label,s){ if(typeof s!=='string'||s.length<4)return; total++; const n=norm(s); if(!N.includes(n)) miss.push(label+': '+s.slice(0,110)); }
function walk(label,v){ if(Array.isArray(v))v.forEach((x,i)=>walk(label,x)); else if(v&&typeof v==='object')Object.entries(v).forEach(([k,x])=>walk(label,x)); else chk(label,v); }
['WEEKS','M','KC','FA','CHEATS','GLOSS','IQ','ROLES','CERTS','CAPS','RUBRIC','SKILLS','PORT','ETHICS'].forEach(k=>walk(k,o[k]));
Object.entries(o.L).forEach(([k,l])=>l.forEach((s,i)=>chk('L.'+k+'.'+i,s)));
chk('FLOG',o.FLOG.split('\n')[0]);
console.log('strings checked',total,'not found verbatim',miss.length);miss.forEach(m=>console.log(' -',m));
