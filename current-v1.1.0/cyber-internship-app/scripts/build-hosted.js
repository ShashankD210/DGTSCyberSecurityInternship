const fs=require('fs'),path=require('path');const root=path.join(__dirname,'..');
const rd=p=>fs.readFileSync(path.join(root,p),'utf8');
const wr=(p,c)=>{fs.mkdirSync(path.dirname(p),{recursive:true});fs.writeFileSync(p,c);};
const idx=rd('index.html'),css=rd('assets/styles.css');
const a=css.indexOf('/* Standalone-page reset'),b=css.indexOf('/* v1.1:');
const css2=a>=0&&b>a?css.slice(0,a)+css.slice(b):css;
const body=idx.slice(idx.indexOf('<body>')+6,idx.indexOf('<noscript>')).trim();
const fonts=idx.match(/<link rel="preconnect"[^>]*>\s*<link rel="stylesheet" href="https:\/\/fonts[^>]*>/)[0];
const title=idx.match(/<title>.*?<\/title>/)[0];
const out=`${title}\n<meta name="claude:viewport-fit-sides" content="cover">\n${fonts}\n<style>\n${css2.trim()}\n</style>\n${body}\n<script>\n${rd('assets/data.js').trim()}\n${rd('assets/app.js').trim()}\n</script>\n`;
const dest=process.argv[2]||path.join(root,'..','hosted','index.html');wr(dest,out);console.log('wrote',dest,out.length,'bytes');
// Copy public landing page, login.html and 404.html to hosted output
const hostedDir=path.dirname(dest);
wr(path.join(hostedDir,'landing.html'),rd('landing.html'));
wr(path.join(hostedDir,'login.html'),rd('login.html'));
wr(path.join(hostedDir,'sw.js'),rd('sw.js'));
wr(path.join(hostedDir,'404.html'),rd('404.html'));
// Copy assets directory
const assetsSrc=path.join(root,'assets');const assetsDst=path.join(hostedDir,'assets');
fs.mkdirSync(assetsDst,{recursive:true});
for(const f of fs.readdirSync(assetsSrc)){const s=path.join(assetsSrc,f);if(fs.statSync(s).isFile())fs.copyFileSync(s,path.join(assetsDst,f));}
console.log('copied login.html, 404.html, assets to',hostedDir);

// Copy Cloudflare Pages configuration alongside the generated site.
for (const name of ['_headers', '_redirects']) {
  const source = path.join(root, name);
  if (fs.existsSync(source)) fs.copyFileSync(source, path.join(hostedDir, name));
}
