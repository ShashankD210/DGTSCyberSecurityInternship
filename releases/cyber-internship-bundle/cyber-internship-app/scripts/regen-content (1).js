// Regenerates content/*.json from assets/data.js. Run: npm run regen
const fs = require('fs'), path = require('path'), vm = require('vm');
const root = path.join(__dirname, '..');
const ctx = {}; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(root, 'assets/data.js'), 'utf8') +
  ';this.out={L,WEEKS,M,KC,FA,FLOG,CHEATS,GLOSS,IQ,ROLES,CERTS,CAPS,RUBRIC,SKILLS,PORT,ETHICS}', ctx);
const o = ctx.out, w = (f, x) => fs.writeFileSync(path.join(root, 'content', f), JSON.stringify(x, null, 1) + '\n');
w('modules.json', { weeks: o.WEEKS, modules: o.M });
w('knowledge-checks.json', o.KC);
w('final-assessment.json', { passMark: 16, part1: o.FA.map(q => ({ question: q[0], options: q[1], correctIndex: q[2] })), part2: { logTask: o.FLOG } });
w('cheatsheets.json', o.CHEATS.map(c => ({ section: c[0], commands: c[1].map(x => ({ command: x[0], purpose: x[1] })), note: c[2] })));
w('glossary.json', o.GLOSS.map(g => ({ term: g[0], meaning: g[1] })));
w('interview-questions.json', o.IQ.map(q => ({ question: q[0], outline: q[1] })));
w('links.json', Object.entries(o.L).map(([id, l]) => ({ id, title: l[0], url: l[1], notes: l[2], status: l[3], checked: '2026-11-27' })));
w('capstone.json', { options: o.CAPS, rubric: o.RUBRIC.map(r => ({ criterion: r[0], points: r[1], fullMarks: r[2] })) });
w('tracker-defaults.json', { skills: o.SKILLS, portfolio: o.PORT, paceDefaults: { hoursPerWeek: 10, hoursPerModule: 5 }, tracks: { Sprint: 'about 25 h/week, 4 weeks', Steady: 'about 12 h/week, 8 weeks', Relaxed: 'about 8 h/week, 12 weeks' } });
w('career.json', { roles: o.ROLES, certifications: o.CERTS.map(c => ({ goal: c[0], option: c[1], notes: c[2], link: c[3] })), ethics: o.ETHICS });
console.log('content/*.json regenerated');
