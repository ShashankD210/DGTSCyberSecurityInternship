import { login, signup, resetPassword, logout, requireAuth, isSuperadmin } from './auth.js';

const loginForm = document.getElementById('login-form');
const loginError = document.getElementById('login-error');
const signupLink = document.getElementById('signup-link');
const forgotLink = document.getElementById('forgot-link');
const signupModal = document.getElementById('signup-modal');
const forgotModal = document.getElementById('forgot-modal');
const signupForm = document.getElementById('signup-form');
const forgotForm = document.getElementById('forgot-form');
const modalCloseBtns = document.querySelectorAll('.modal-close');
const modalBackdrops = document.querySelectorAll('.modal-backdrop');

function showError(message) {
  loginError.textContent = message;
  loginError.hidden = false;
}

function clearError() {
  loginError.hidden = true;
  loginError.textContent = '';
}

function openModal(modal) {
  modal.hidden = false;
  document.body.style.overflow = 'hidden';
  const firstInput = modal.querySelector('input, select');
  if (firstInput) firstInput.focus();
}

function closeModal(modal) {
  modal.hidden = true;
  document.body.style.overflow = '';
  const form = modal.querySelector('form');
  if (form) form.reset();
}

function closeAllModals() {
  [signupModal, forgotModal].forEach(m => closeModal(m));
}

signupLink.addEventListener('click', e => { e.preventDefault(); openModal(signupModal); });
forgotLink.addEventListener('click', e => { e.preventDefault(); openModal(forgotModal); });

modalCloseBtns.forEach(btn => btn.addEventListener('click', () => closeAllModals()));
modalBackdrops.forEach(bg => bg.addEventListener('click', () => closeAllModals()));

document.addEventListener('keydown', e => {
  if (e.key === 'Escape') closeAllModals();
});

loginForm.addEventListener('submit', async e => {
  e.preventDefault();
  clearError();
  const fd = new FormData(loginForm);
  const username = fd.get('username').trim();
  const password = fd.get('password');
  if (!username || !password) return showError('Please enter both username and password');
  const result = await login(username, password);
  if (result.ok) {
    location.href = 'index.html';
  } else {
    showError(result.error);
  }
});

signupForm.addEventListener('submit', async e => {
  e.preventDefault();
  const fd = new FormData(signupForm);
  const username = fd.get('username').trim();
  const password = fd.get('password');
  const role = fd.get('role');
  if (!username || !password || !role) return;
  const btn = signupForm.querySelector('button[type=submit]');
  btn.disabled = true;
  btn.textContent = 'Creating...';
  const result = await signup(username, password, role);
  btn.disabled = false;
  btn.textContent = 'Create Account';
  if (result.ok) {
    closeModal(signupModal);
    location.href = 'index.html';
  } else {
    alert(result.error);
  }
});

forgotForm.addEventListener('submit', async e => {
  e.preventDefault();
  const fd = new FormData(forgotForm);
  const username = fd.get('username').trim();
  const password = fd.get('password');
  if (!username || !password) return alert('Please fill all fields');
  const result = await resetPassword(username, password);
  if (result.ok) {
    closeModal(forgotModal);
    alert('Password reset. You can now log in.');
  } else {
    alert(result.error);
  }
});

if (requireAuth()) {
  location.href = 'index.html';
}