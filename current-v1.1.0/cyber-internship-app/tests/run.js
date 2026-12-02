// Starts a static server, runs the smoke test against it, then stops the server. Run: npm test
const http = require('http'), fs = require('fs'), path = require('path'), { spawn } = require('child_process');
const root = path.join(__dirname, '..');
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json' };
const srv = http.createServer((req, res) => {
  const p = path.join(root, decodeURIComponent(req.url.split('?')[0]).replace(/\/$/, '/index.html'));
  if (!p.startsWith(root) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'Content-Type': types[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(res);
}).listen(0, () => {
  const url = `http://localhost:${srv.address().port}/index.html`;
  const child = spawn(process.execPath, [path.join(__dirname, process.argv[2] || 'smoke.test.js')], { stdio: 'inherit', env: { ...process.env, APP_URL: url } });
  child.on('exit', code => { srv.close(); process.exit(code || 0); });
});
