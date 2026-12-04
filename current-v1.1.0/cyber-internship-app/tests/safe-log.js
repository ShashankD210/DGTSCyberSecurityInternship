'use strict';

// Keep untrusted values on one terminal line and prevent control-sequence injection.
function safeLogText(value) {
  const message = value instanceof Error ? value.message : String(value ?? '');
  return message
    .replace(/[\u0000-\u001f\u007f-\u009f\u2028\u2029]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 500);
}

module.exports = { safeLogText };
