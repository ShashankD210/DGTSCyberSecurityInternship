'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { validateDeploymentTarget } = require('../scripts/verify-pages-deployment');

test('production smoke test accepts only the canonical production origin', () => {
  assert.equal(
    validateDeploymentTarget('https://dgts-cyber-internship.pages.dev/', 'production'),
    'https://dgts-cyber-internship.pages.dev'
  );
  assert.throws(
    () => validateDeploymentTarget('https://preview.dgts-cyber-internship.pages.dev/', 'production'),
    /canonical production/
  );
});

test('staging smoke test accepts a dedicated Pages preview hostname only', () => {
  assert.equal(
    validateDeploymentTarget('https://staging.dgts-cyber-internship.pages.dev/', 'staging'),
    'https://staging.dgts-cyber-internship.pages.dev'
  );
  assert.throws(
    () => validateDeploymentTarget('https://dgts-cyber-internship.pages.dev/', 'staging'),
    /dedicated non-production/
  );
});

test('deployment target rejects non-HTTPS and URL components', () => {
  for (const url of [
    'http://staging.dgts-cyber-internship.pages.dev/',
    'https://user:pass@staging.dgts-cyber-internship.pages.dev/',
    'https://staging.dgts-cyber-internship.pages.dev:8443/',
    'https://staging.dgts-cyber-internship.pages.dev/path',
    'https://staging.dgts-cyber-internship.pages.dev/?x=1',
    'https://staging.dgts-cyber-internship.pages.dev/#fragment'
  ]) {
    assert.throws(() => validateDeploymentTarget(url, 'staging'));
  }
});

test('deployment target rejects unknown environment names', () => {
  assert.throws(
    () => validateDeploymentTarget('https://dgts-cyber-internship.pages.dev/', 'preview'),
    /DEPLOYMENT_ENV/
  );
});
