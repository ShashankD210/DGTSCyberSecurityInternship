/* Optional authenticated API transport.
 * No credentials are persisted here. A managed-auth integration must inject a
 * short-lived access-token getter after provider initialization and explicit opt-in.
 * This module is inert until configure() is called by trusted application code.
 */
(function (root) {
  'use strict';

  var MAX_RESPONSE_BYTES = 128 * 1024;
  var REQUEST_TIMEOUT_MS = 10000;
  var apiBase = null;
  var getAccessToken = null;

  function normalizeBaseUrl(value) {
    var parsed;
    try { parsed = new URL(value); } catch (_) {
      throw new Error('API base URL must be a valid HTTPS origin.');
    }
    var localHttp = parsed.protocol === 'http:' &&
      (parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1');
    if ((!localHttp && parsed.protocol !== 'https:') ||
        parsed.username || parsed.password || parsed.pathname !== '/' ||
        parsed.search || parsed.hash) {
      throw new Error('API base URL must be an HTTPS origin without credentials, path, query or fragment.');
    }
    return parsed.origin;
  }

  function configure(options) {
    if (!options || typeof options !== 'object' ||
        typeof options.baseUrl !== 'string' ||
        typeof options.getAccessToken !== 'function') {
      throw new Error('API configuration requires baseUrl and getAccessToken.');
    }
    apiBase = normalizeBaseUrl(options.baseUrl);
    getAccessToken = options.getAccessToken;
    return true;
  }

  function disable() {
    apiBase = null;
    getAccessToken = null;
  }

  async function readJson(response) {
    var declared = Number(response.headers.get('content-length') || 0);
    if (declared > MAX_RESPONSE_BYTES) throw new Error('API response exceeded the allowed size.');
    if (!response.body) return null;
    var reader = response.body.getReader();
    var chunks = [];
    var total = 0;
    try {
      while (true) {
        var part = await reader.read();
        if (part.done) break;
        total += part.value.byteLength;
        if (total > MAX_RESPONSE_BYTES) {
          await reader.cancel();
          throw new Error('API response exceeded the allowed size.');
        }
        chunks.push(part.value);
      }
    } finally {
      reader.releaseLock();
    }
    var bytes = new Uint8Array(total);
    var offset = 0;
    chunks.forEach(function (chunk) {
      bytes.set(chunk, offset);
      offset += chunk.byteLength;
    });
    var text = new TextDecoder().decode(bytes);
    if (!text) return null;
    try { return JSON.parse(text); } catch (_) {
      throw new Error('API returned an invalid response.');
    }
  }

  async function request(path, options) {
    if (!apiBase || typeof getAccessToken !== 'function') {
      throw new Error('Authenticated cloud access is not configured.');
    }
    var token = await getAccessToken();
    if (typeof token !== 'string' || !token || token.length > 16384) {
      throw new Error('A valid managed-auth access token is required.');
    }
    var controller = new AbortController();
    var timeout = setTimeout(function () { controller.abort(); }, REQUEST_TIMEOUT_MS);
    try {
      var response = await fetch(apiBase + path, {
        method: options.method || 'GET',
        mode: 'cors',
        credentials: 'omit',
        cache: 'no-store',
        redirect: 'error',
        signal: controller.signal,
        headers: {
          authorization: 'Bearer ' + token,
          accept: 'application/json',
          ...(options.body ? { 'content-type': 'application/json' } : {})
        },
        ...(options.body ? { body: JSON.stringify(options.body) } : {})
      });
      if (response.status === 204) return null;
      var payload = await readJson(response);
      if (!response.ok) {
        var safeCode = typeof payload?.error === 'string' &&
          /^[a-z0-9_]{1,64}$/.test(payload.error) ? payload.error : 'request_failed';
        var error = new Error('API request failed: ' + safeCode);
        error.status = response.status;
        error.code = safeCode;
        throw error;
      }
      return payload;
    } finally {
      clearTimeout(timeout);
    }
  }

  root.CyberInternshipAPI = Object.freeze({
    configure: configure,
    disable: disable,
    isConfigured: function () { return Boolean(apiBase && getAccessToken); },
    getProfile: function () { return request('/v1/profile', {}); },
    getProgress: function () { return request('/v1/progress', {}); },
    saveProgress: function (progress) {
      if (!progress || typeof progress !== 'object' || Array.isArray(progress) ||
          progress.schema_version !== 1 || !progress.data ||
          typeof progress.data !== 'object' || Array.isArray(progress.data)) {
        return Promise.reject(new Error('Progress must use the version 1 data envelope.'));
      }
      return request('/v1/progress', { method: 'PUT', body: { progress: progress } });
    },
    deleteProgress: function () { return request('/v1/progress', { method: 'DELETE' }); }
  });
})(window);
