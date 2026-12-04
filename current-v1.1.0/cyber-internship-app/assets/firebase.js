// Cloud sync is intentionally disabled in this static demo build.
// The previous implementation signed users in anonymously and keyed documents
// by a mutable username. That is not an authenticated ownership model.
// Re-enable only after integrating Firebase Authentication and UID-based rules.
var firebaseEnabled = false;
function initFirebase() {
  console.warn('Cloud sync is disabled until verified Firebase Authentication is configured.');
  return Promise.resolve(false);
}
async function syncToCloud() {
  return { ok: false, error: 'Cloud sync disabled: secure UID-based authentication is not configured.' };
}
async function loadFromCloud() {
  return { ok: false, error: 'Cloud sync disabled: secure UID-based authentication is not configured.' };
}
const STORAGE_KEYS = {
  auth: 'cyberint.auth.v1',
  users: 'cyberint.users.v1',
  session: 'cyberint.session.v1',
  app: 'cyberint.v1',
  theme: 'cyberint.v1.theme'
};
function getLocal(key) {
  try { return JSON.parse(localStorage.getItem(key)) || null; } catch { return null; }
}
function setLocal(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); return true; } catch { return false; }
}
window.FirebaseDB = {
  init: initFirebase,
  sync: syncToCloud,
  load: loadFromCloud,
  isEnabled: () => false,
  getLocal,
  setLocal,
  keys: STORAGE_KEYS
};
