'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { safeLogText } = require('./safe-log');

test('flattens carriage returns and newlines to prevent forged log entries', () => {
  assert.equal(safeLogText('first line\r\nsecond line'), 'first line second line');
});

test('removes terminal control characters and Unicode line separators', () => {
  assert.equal(safeLogText('safe\u001b[31mred\u001b[0m\u2028next'), 'safe [31mred [0m next');
});

test('handles Error objects and nullish values', () => {
  assert.equal(safeLogText(new Error('failure\nforged')), 'failure forged');
  assert.equal(safeLogText(null), '');
});

test('limits untrusted log messages to 500 characters', () => {
  assert.equal(safeLogText('x'.repeat(600)).length, 500);
});
