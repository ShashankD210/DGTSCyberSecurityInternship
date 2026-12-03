const AUTH_KEY = 'cyberint.auth.v1';
const USERS_KEY = 'cyberint.users.v1';
const SESSION_KEY = 'cyberint.session.v1';

// Optional Firebase sync
let firebaseSync = null;
try {
  firebaseSync = window.FirebaseDB;
} catch (e) {}

async function hashPassword(password, salt = null) {
  const encoder = new TextEncoder();
  const saltBytes = salt || crypto.getRandomValues(new Uint8Array(16));
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    encoder.encode(password),
    { name: 'PBKDF2' },
    false,
    ['deriveBits']
  );
  const hash = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt: saltBytes, iterations: 100000, hash: 'SHA-256' },
    keyMaterial,
    256
  );
  const hashArray = new Uint8Array(hash);
  const combined = new Uint8Array(saltBytes.length + hashArray.length);
  combined.set(saltBytes);
  combined.set(hashArray, saltBytes.length);
  return btoa(String.fromCharCode(...combined));
}

async function verifyPassword(password, storedHash) {
  try {
    const combined = new Uint8Array(atob(storedHash).split('').map(c => c.charCodeAt(0)));
    const salt = combined.slice(0, 16);
    const hash = await hashPassword(password, salt);
    return hash === storedHash;
  } catch {
    return false;
  }
}

function getUsers() {
  try {
    return JSON.parse(localStorage.getItem(USERS_KEY)) || {};
  } catch {
    return {};
  }
}

function saveUsers(users) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
  // Attempt cloud sync for user data (non-blocking)
  if (firebaseSync?.isEnabled?.()) {
    const session = getSession();
    if (session?.username) {
      firebaseSync.sync(session.username, { users }).catch(() => {});
    }
  }
}

function getSession() {
  try {
    const s = sessionStorage.getItem(SESSION_KEY);
    return s ? JSON.parse(s) : null;
  } catch {
    return null;
  }
}

function setSession(user) {
  sessionStorage.setItem(SESSION_KEY, JSON.stringify(user));
}

function clearSession() {
  sessionStorage.removeItem(SESSION_KEY);
}

function getCurrentUser() {
  return getSession();
}

function requireAuth() {
  const user = getCurrentUser();
  if (!user) {
    if (!location.pathname.endsWith('login.html')) {
      location.href = 'login.html';
    }
    return null;
  }
  return user;
}

function isSuperadmin() {
  const user = getCurrentUser();
  return user?.role === 'superadmin';
}

function isParticipant() {
  const user = getCurrentUser();
  return user?.role === 'participant' || user?.role === 'superadmin';
}

async function login(username, password) {
  const users = getUsers();
  const user = users[username.toLowerCase()];
  if (!user) return { ok: false, error: 'Invalid username or password' };
  const valid = await verifyPassword(password, user.hash);
  if (!valid) return { ok: false, error: 'Invalid username or password' };
  const sessionUser = { username: user.username, role: user.role, name: user.name };
  setSession(sessionUser);
  return { ok: true, user: sessionUser };
}

async function signup(username, password, role) {
  const users = getUsers();
  const key = username.toLowerCase();
  if (users[key]) return { ok: false, error: 'Username already exists' };
  if (role === 'superadmin' && Object.values(users).some(u => u.role === 'superadmin')) {
    return { ok: false, error: 'Superadmin already exists' };
  }
  const hash = await hashPassword(password);
  users[key] = { username, hash, role, name: username, created: new Date().toISOString() };
  saveUsers(users);
  const sessionUser = { username, role, name: username };
  setSession(sessionUser);
  return { ok: true, user: sessionUser };
}

async function resetPassword(username, newPassword) {
  const users = getUsers();
  const key = username.toLowerCase();
  if (!users[key]) return { ok: false, error: 'User not found' };
  users[key].hash = await hashPassword(newPassword);
  saveUsers(users);
  return { ok: true };
}

function logout() {
  clearSession();
  location.href = 'login.html';
}

function getAllUsers() {
  const users = getUsers();
  return Object.values(users).map(u => ({ username: u.username, role: u.role, name: u.name, created: u.created }));
}

function deleteUser(username) {
  const users = getUsers();
  const key = username.toLowerCase();
  if (!users[key]) return { ok: false, error: 'User not found' };
  if (users[key].role === 'superadmin') return { ok: false, error: 'Cannot delete superadmin' };
  delete users[key];
  saveUsers(users);
  return { ok: true };
}

function updateUserRole(username, newRole) {
  const users = getUsers();
  const key = username.toLowerCase();
  if (!users[key]) return { ok: false, error: 'User not found' };
  if (users[key].role === 'superadmin' && newRole !== 'superadmin') {
    return { ok: false, error: 'Cannot demote superadmin' };
  }
  users[key].role = newRole;
  saveUsers(users);
  return { ok: true };
}

function initDefaultUsers() {
  const users = getUsers();
  if (Object.keys(users).length === 0) {
    hashPassword('admin123').then(hash => {
      users.admin = { username: 'admin', hash, role: 'superadmin', name: 'Administrator', created: new Date().toISOString() };
      return hashPassword('learn123');
    }).then(hash => {
      users.learner = { username: 'learner', hash, role: 'participant', name: 'Demo Learner', created: new Date().toISOString() };
      saveUsers(users);
    });
  }
}

initDefaultUsers();

export {
  login, signup, logout, resetPassword,
  getCurrentUser, requireAuth, isSuperadmin, isParticipant,
  getAllUsers, deleteUser, updateUserRole
};