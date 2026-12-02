// Builds the single-file page used for artifact-style hosting (no CSP meta, no manifest, no service worker).
// Usage: node scripts/build-hosted.js [out.html]   (default: ../hosted/index.html)
const fs=require('fs'),path=require('path');const root=path.join(__dirname,'..');
const rd=p=>fs.readFileSync(path.join(root,p),'utf8');
const idx=rd('index.html'),css=rd('assets/styles.css');
const a=css.indexOf('/* Standalone-page reset'),b=css.indexOf('/* v1.1:');
const css2=a>=0&&b>a?css.slice(0,a)+css.slice(b):css;
const body=idx.slice(idx.indexOf('<body>')+6,idx.indexOf('<noscript>')).trim();
const fonts=idx.match(/<link rel="preconnect"[^>]*>\s*<link rel="stylesheet" href="https:\/\/fonts[^>]*>/)[0];
const title=idx.match(/<title>.*?<\/title>/)[0];
const out=`${title}\n<meta name="claude:viewport-fit-sides" content="cover">\n${fonts}\n<style>\n${css2.trim()}\n</style>\n${body}\n<script>\n${rd('assets/data.js').trim()}\n${rd('assets/app.js').trim()}\n</script>\n`;
const dest=process.argv[2]||path.join(root,'..','hosted','index.html');fs.mkdirSync(path.dirname(dest),{recursive:true});fs.writeFileSync(dest,out);console.log('wrote',dest,out.length,'bytes');
