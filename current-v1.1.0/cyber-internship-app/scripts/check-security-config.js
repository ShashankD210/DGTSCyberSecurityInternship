const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const headersPath = path.join(root, '_headers');
const rulesPath = path.resolve(root, '..', '..', 'firestore.rules');

function fail(message) {
  console.error('SECURITY CONFIG CHECK FAILED: ' + message);
  process.exitCode = 1;
}

if (!fs.existsSync(headersPath)) {
  fail('Cloudflare Pages _headers file is missing');
} else {
  const headers = fs.readFileSync(headersPath, 'utf8');
  const required = ['Content-Security-Policy:', 'Strict-Transport-Security:', 'X-Content-Type-Options: nosniff', 'Referrer-Policy:', 'Permissions-Policy:'];
  for (const value of required) {
    if (!headers.includes(value)) fail('Missing required header: ' + value);
  }
  const csp = headers.match(/Content-Security-Policy:\s*([^\n]+)/i)?.[1] || '';
  if (!csp) {
    fail('CSP directive is empty or missing');
  } else {
    const scriptSrc = csp.split(';').map((part) => part.trim()).find((part) => /^script-src\b/i.test(part)) || '';
    if (/\bunsafe-(?:inline|eval)\b/i.test(scriptSrc)) fail('CSP script-src must not allow unsafe-inline or unsafe-eval');
    if (/^default-src\s+\*/i.test(csp) || /^script-src\b[^;]*\*/im.test(csp)) fail('CSP must not use wildcard default-src or script-src');
  }
}

if (!fs.existsSync(rulesPath)) {
  fail('Root firestore.rules file is missing');
} else {
  const rules = fs.readFileSync(rulesPath, 'utf8');
  if (!/allow\s+(?:read\s*,\s*write|read|write)\s*:\s*if\s+false\s*;/i.test(rules)) {
    fail('Firestore must remain deny-all until authenticated ownership rules are implemented');
  }
}

if (!process.exitCode) console.log('Security configuration checks passed.');
