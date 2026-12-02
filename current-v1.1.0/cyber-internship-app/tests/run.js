// Starts a static server using npx serve, runs the smoke test against it, then stops the server. Run: npm test
const { spawn } = require('child_process');
const path = require('path');
const root = path.join(__dirname, '..');

// Use npx serve which works reliably with Playwright
const py = spawn('npx', ['serve', '-l', '0', '-s', root], { cwd: root, stdio: ['ignore', 'pipe', 'pipe'] });

let port = null;
let buffer = '';

function checkOutput(data) {
  buffer += data.toString();
  const lines = buffer.split('\n');
  buffer = lines.pop() || '';
  for (const line of lines) {
    const match = line.match(/Accepting connections at http:\/\/localhost:(\d+)/) || line.match(/Local:.*http:\/\/127\.0\.0\.1:(\d+)/) || line.match(/Local:.*http:\/\/localhost:(\d+)/);
    if (match) {
      port = parseInt(match[1], 10);
      const url = `http://localhost:${port}/index.html`;
      console.log(`Test server running at ${url}`);
      // Small delay to ensure server is fully ready
      setTimeout(() => {
        const child = spawn(process.execPath, [path.join(__dirname, process.argv[2] || 'smoke.test.js')], { 
          stdio: 'inherit', 
          env: { ...process.env, APP_URL: url } 
        });
        child.on('exit', code => { 
          py.kill(); 
          process.exit(code || 0); 
        });
      }, 1000);
      return true;
    }
  }
  return false;
}

py.stdout.on('data', checkOutput);
py.stderr.on('data', checkOutput);

py.on('error', (err) => {
  console.error('Failed to start serve:', err);
  process.exit(1);
});

py.on('exit', (code) => {
  if (port === null) {
    console.error('Serve exited before port was detected');
    process.exit(1);
  }
});