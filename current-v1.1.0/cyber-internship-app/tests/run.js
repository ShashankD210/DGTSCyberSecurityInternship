// Start a dependency-free local static server, run one Playwright suite, and always stop the server.
// Usage: npm test [optional-test-file.js]
const { spawn } = require('child_process');
const path = require('path');
const http = require('http');
const { safeLogText } = require('./safe-log');

const root = path.join(__dirname, '..');
const testFile = path.join(__dirname, process.argv[2] || 'smoke.test.js');
const port = Number(process.env.TEST_PORT || 8765);
const url = `http://127.0.0.1:${port}/index.html`;

let server;
let testProcess;
let stopping = false;

function stop(code) {
  if (stopping) return;
  stopping = true;
  if (testProcess && !testProcess.killed) testProcess.kill('SIGTERM');
  if (server && !server.killed) server.kill('SIGTERM');
  process.exitCode = code;
}

function waitForServer(attempt = 0) {
  const req = http.get(url, res => {
    res.resume();
    if (res.statusCode !== 200) return retry(new Error(`HTTP ${res.statusCode}`), attempt);
    console.log(`Test server ready at ${url}`);
    runSuite();
  });
  req.on('error', err => retry(err, attempt));
  req.setTimeout(1000, () => req.destroy(new Error('server readiness timeout')));
}

function retry(err, attempt) {
  if (attempt >= 40) {
    console.error('Static server did not become ready:', safeLogText(err.message));
    stop(1);
    return;
  }
  setTimeout(() => waitForServer(attempt + 1), 250);
}

function runSuite() {
  testProcess = spawn(process.execPath, [testFile], {
    cwd: root,
    stdio: 'inherit',
    env: { ...process.env, APP_URL: url }
  });
  testProcess.on('error', err => {
    console.error('Could not start test suite:', safeLogText(err.message));
    stop(1);
  });
  testProcess.on('exit', (code, signal) => {
    if (signal) {
      console.error(`Test suite terminated by ${safeLogText(signal)}`);
      stop(1);
    } else {
      stop(code ?? 1);
    }
  });
}

server = spawn('python3', ['-m', 'http.server', String(port), '--bind', '127.0.0.1', '--directory', root], {
  cwd: root,
  stdio: 'ignore'
});
server.on('error', err => {
  console.error('Could not start Python static server:', safeLogText(err.message));
  stop(1);
});
server.on('exit', code => {
  if (!stopping) {
    console.error(`Static server exited unexpectedly (code ${safeLogText(code)})`);
    stop(1);
  }
});

process.on('SIGINT', () => stop(130));
process.on('SIGTERM', () => stop(143));
waitForServer();
