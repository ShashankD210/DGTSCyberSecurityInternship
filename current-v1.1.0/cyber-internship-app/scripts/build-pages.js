// Build a minimal, multi-file Cloudflare Pages artifact without publishing tests/docs.
const fs = require('fs');
const path = require('path');

const appRoot = path.join(__dirname, '..');
const outputDir = path.join(appRoot, '..', 'pages-dist');
const files = [
  'index.html',
  'landing.html',
  'login.html',
  '404.html',
  'robots.txt',
  'manifest.webmanifest',
  'sw.js',
  '_headers',
  '_redirects'
];
const directories = ['assets', 'content', '.well-known'];

for (const file of files) {
  const source = path.join(appRoot, file);
  if (!fs.existsSync(source) || !fs.statSync(source).isFile()) {
    throw new Error(`Required deployment file missing: ${file}`);
  }
}
for (const dir of directories) {
  const source = path.join(appRoot, dir);
  if (!fs.existsSync(source) || !fs.statSync(source).isDirectory()) {
    throw new Error(`Required deployment directory missing: ${dir}`);
  }
}

fs.rmSync(outputDir, { recursive: true, force: true });
fs.mkdirSync(outputDir, { recursive: true });
for (const file of files) {
  fs.copyFileSync(path.join(appRoot, file), path.join(outputDir, file));
}
for (const dir of directories) {
  fs.cpSync(path.join(appRoot, dir), path.join(outputDir, dir), { recursive: true });
}

console.log(`Cloudflare Pages artifact ready: ${outputDir}`);
console.log(`Copied ${files.length} files and ${directories.length} directories; tests/docs/source tooling excluded.`);
