'use strict';

// Post-deployment smoke test for Cloudflare Pages.
// DEPLOYMENT_ENV is explicit in CI so a staging URL cannot accidentally target production.
const PRODUCTION_HOST = 'dgts-cyber-internship.pages.dev';
const DEFAULT_PRODUCTION_URL = `https://${PRODUCTION_HOST}`;
const requiredHeaders = [
  'content-security-policy',
  'strict-transport-security',
  'x-content-type-options',
  'referrer-policy',
  'permissions-policy',
  'cross-origin-opener-policy'
];
const routes = ['/landing.html', '/login.html', '/index.html', '/assets/session-ui.js'];

function validateDeploymentTarget(rawUrl, environment = 'production') {
  if (!['production', 'staging'].includes(environment)) {
    throw new Error('DEPLOYMENT_ENV must be production or staging');
  }
  let target;
  try {
    target = new URL(rawUrl);
  } catch {
    throw new Error('DEPLOYMENT_URL must be an absolute HTTPS URL');
  }
  if (target.protocol !== 'https:' || target.username || target.password ||
      target.port || target.pathname !== '/' || target.search || target.hash) {
    throw new Error('DEPLOYMENT_URL must be a clean HTTPS origin without credentials, port, path, query or fragment');
  }
  const host = target.hostname.toLowerCase();
  if (environment === 'production' && host !== PRODUCTION_HOST) {
    throw new Error('Production smoke tests must target the canonical production Pages hostname');
  }
  if (environment === 'staging' &&
      (!host.endsWith('.pages.dev') || host === PRODUCTION_HOST)) {
    throw new Error('Staging smoke tests must target a dedicated non-production *.pages.dev hostname');
  }
  return target.origin;
}

function fail(message) {
  console.error(`FAIL: ${message}`);
  process.exitCode = 1;
}

async function request(base, path, options = {}) {
  return fetch(new URL(path, base), {
    ...options,
    signal: AbortSignal.timeout(15000),
    headers: { 'user-agent': 'DGTS-Deployment-Smoke-Test/1.0' }
  });
}

async function retryRequest(base, path, options) {
  let lastError;
  for (let attempt = 1; attempt <= 8; attempt += 1) {
    try {
      const response = await request(base, path, options);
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

async function runSmoke(base) {
  console.log(`Checking deployed site: ${base}`);
  try {
    const root = await retryRequest(base, '/', { redirect: 'manual' });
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
      const response = await retryRequest(base, route);
      if (!response.ok) {
        fail(`${route} returned HTTP ${response.status}`);
        continue;
      }
      console.log(`PASS: ${route} returned HTTP ${response.status}`);
      for (const header of requiredHeaders) {
        if (!response.headers.get(header)) fail(`${route} is missing response header: ${header}`);
      }
      if (route.endsWith('.html') && !(await response.text()).trim()) {
        fail(`${route} returned an empty document`);
      }
      if (route.endsWith('.js') && !(await response.text()).includes('session')) {
        fail(`${route} does not appear to contain the session UI asset`);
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
}

if (require.main === module) {
  const environment = process.env.DEPLOYMENT_ENV || 'production';
  const rawUrl = process.env.DEPLOYMENT_URL || DEFAULT_PRODUCTION_URL;
  try {
    const base = validateDeploymentTarget(rawUrl, environment);
    runSmoke(base).catch(error => fail(error.message));
  } catch (error) {
    fail(error.message);
  }
}

module.exports = { validateDeploymentTarget };
