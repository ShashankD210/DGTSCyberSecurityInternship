'use strict';

// Post-deployment smoke test for the Cloudflare Pages production site.
// Override DEPLOYMENT_URL when validating a non-production Pages deployment.
const base = (process.env.DEPLOYMENT_URL || 'https://dgts-cyber-internship.pages.dev').replace(/\/+$/, '');
const requiredHeaders = [
  'content-security-policy',
  'strict-transport-security',
  'x-content-type-options',
  'referrer-policy',
  'permissions-policy',
  'cross-origin-opener-policy'
];
const routes = ['/landing.html', '/login.html', '/index.html', '/assets/session-ui.js'];

function fail(message) {
  console.error(`FAIL: ${message}`);
  process.exitCode = 1;
}

async function request(path, options = {}) {
  const response = await fetch(new URL(path, base), {
    ...options,
    signal: AbortSignal.timeout(15000),
    headers: { 'user-agent': 'DGTS-Deployment-Smoke-Test/1.0' }
  });
  return response;
}

async function retryRequest(path, options) {
  let lastError;
  for (let attempt = 1; attempt <= 8; attempt += 1) {
    try {
      const response = await request(path, options);
      if (response.ok || (options?.redirect === 'manual' && response.status >= 300 && response.status < 400)) {
        return response;
      }
      lastError = new Error(`HTTP ${response.status}`);
    } catch (error) {
      lastError = error;
    }
    if (attempt < 8) await new Promise(resolve => setTimeout(resolve, 10000));
  }
  throw lastError || new Error('Request failed');
}

(async () => {
  console.log(`Checking deployed site: ${base}`);

  try {
    const root = await retryRequest('/', { redirect: 'manual' });
    const location = root.headers.get('location') || '';
    if (![301, 302, 307, 308].includes(root.status) || !location.includes('/landing.html')) {
      fail(`/ should redirect to /landing.html (received ${root.status}, location: ${location || 'none'})`);
    } else {
      console.log('PASS: root route redirects to landing page');
    }
  } catch (error) {
    fail(`root route check: ${error.message}`);
  }

  for (const route of routes) {
    try {
      const response = await retryRequest(route);
      if (!response.ok) {
        fail(`${route} returned HTTP ${response.status}`);
        continue;
      }
      console.log(`PASS: ${route} returned HTTP ${response.status}`);

      for (const header of requiredHeaders) {
        if (!response.headers.get(header)) fail(`${route} is missing response header: ${header}`);
      }

      if (route.endsWith('.html')) {
        const body = await response.text();
        if (!body.trim()) fail(`${route} returned an empty document`);
      }
      if (route.endsWith('.js')) {
        const body = await response.text();
        if (!body.includes('session')) fail(`${route} does not appear to contain the session UI asset`);
      }
    } catch (error) {
      fail(`${route} request failed: ${error.message}`);
    }
  }

  if (process.exitCode) {
    console.error('Deployment smoke test failed. Review Pages routing, artifact contents and response headers.');
  } else {
    console.log('Deployment smoke test passed: routes and security headers are present.');
  }
})().catch(error => {
  fail(error.message);
});
