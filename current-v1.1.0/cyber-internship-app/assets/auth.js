var AUTH_KEY = 'cyberint.auth.v1';
var USERS_KEY = 'cyberint.users.v1';
var SESSION_KEY = 'cyberint.session.v1';

// Legacy browser-local authentication is retained only for compatibility/demo use.
// It is not a trusted security boundary. Do not use these roles to authorize server data.
async function hashPassword(password, salt = null) {
  const encoder = new TextEncoder();
  const saltBytes = salt || crypto.getRandomValues(new Uint8Array(16));
  const keyMaterial = await crypto.subtle.importKey('raw', encoder.encode(password), { name: 'PBKDF2' }, false, ['deriveBits']);
  const hash = await crypto.subtle.deriveBits({ name: 'PBKDF2', salt: saltBytes, iterations: 310000, hash: 'SHA-256' }, keyMaterial, 256);
  const bytes = new Uint8Array(saltBytes.length + hash.byteLength);
  bytes.set(saltBytes); bytes.set(new Uint8Array(hash), saltBytes.length);
  return btoa(String.fromCharCode(...bytes));
}
async function verifyPassword(password, storedHash) {
  try {
    const combined = Uint8Array.from(atob(storedHash), c => c.charCodeAt(0));
    if (combined.length !== 48) return false;
    const salt = combined.slice(0, 16);
    const candidate = await hashPassword(password, salt);
    const a = atob(candidate), b = atob(storedHash);
    if (a.length !== b.length) return false;
    let diff = 0; for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
    return diff === 0;
  } catch { return false; }
}
function getUsers() { try { return JSON.parse(localStorage.getItem(USERS_KEY)) || {}; } catch { return {}; } }
function saveUsers(users) { localStorage.setItem(USERS_KEY, JSON.stringify(users)); }
function getSession() { try { const s = sessionStorage.getItem(SESSION_KEY); return s ? JSON.parse(s) : null; } catch { return null; } }
function setSession(user) { sessionStorage.setItem(SESSION_KEY, JSON.stringify(user)); }
function clearSession() { sessionStorage.removeItem(SESSION_KEY); }
function getCurrentUser() { return getSession(); }
function requireAuth() {
  const user = getCurrentUser();
  if (!user || !user.username) {
    if (!location.pathname.endsWith('login.html')) location.href = 'login.html';
    return null;
  }
  return user;
}
function isSuperadmin() { return getCurrentUser()?.role === 'superadmin'; }
function isParticipant() { const role = getCurrentUser()?.role; return role === 'participant' || role === 'superadmin'; }
async function login(username, password) {
  const users = getUsers(), user = users[username.toLowerCase()];
  if (!user || !(await verifyPassword(password, user.hash))) return { ok: false, error: 'Invalid username or password' };
  const sessionUser = { username: user.username, role: user.role, name: user.name };
  setSession(sessionUser); return { ok: true, user: sessionUser };
}
async function signup(username, password) {
  const users = getUsers(), key = username.toLowerCase();
  if (users[key]) return { ok: false, error: 'Username already exists' };
  if (!/^[a-zA-Z0-9_-]{3,30}$/.test(username)) return { ok: false, error: 'Username must be 3–30 valid characters' };
  if (typeof password !== 'string' || password.length < 12) return { ok: false, error: 'Use a password with at least 12 characters' };
  const hash = await hashPassword(password);
  users[key] = { username, hash, role: 'participant', name: username, created: new Date().toISOString() };
  saveUsers(users);
  const sessionUser = { username, role: 'participant', name: username };
  setSession(sessionUser); return { ok: true, user: sessionUser };
}
// Password reset via username alone was unsafe. Reset is deliberately disabled until
// verified email-based provider authentication is integrated.
async function resetPassword() { return { ok: false, error: 'Password recovery is unavailable in this demo. Contact the platform administrator.' }; }
function logout() { clearSession(); location.href = 'login.html'; }
function getAllUsers() { return Object.values(getUsers()).map(u => ({ username: u.username, role: u.role, name: u.name, created: u.created })); }
function deleteUser(username) {
  const users = getUsers(), key = username.toLowerCase();
  if (!users[key]) return { ok: false, error: 'User not found' };
  if (users[key].role === 'superadmin') return { ok: false, error: 'Cannot delete superadmin' };
  delete users[key]; saveUsers(users); return { ok: true };
}
function updateUserRole(username, newRole) {
  if (!['participant', 'superadmin'].includes(newRole)) return { ok: false, error: 'Invalid role' };
  const users = getUsers(), key = username.toLowerCase();
  if (!users[key]) return { ok: false, error: 'User not found' };
  if (users[key].role === 'superadmin' && newRole !== 'superadmin') return { ok: false, error: 'Cannot demote superadmin' };
  users[key].role = newRole; saveUsers(users); return { ok: true };
}
// No predictable demo accounts are created automatically. Provision local test users manually.
