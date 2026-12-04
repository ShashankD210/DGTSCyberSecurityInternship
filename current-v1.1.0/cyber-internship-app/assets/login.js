const loginForm = document.getElementById('login-form');
const loginError = document.getElementById('login-error');
const signupLink = document.getElementById('signup-link');
const signupModal = document.getElementById('signup-modal');
const signupForm = document.getElementById('signup-form');
const modalCloseBtns = document.querySelectorAll('.modal-close');
const modalBackdrops = document.querySelectorAll('.modal-backdrop');
function showError(message) { loginError.textContent = message; loginError.hidden = false; }
function clearError() { loginError.hidden = true; loginError.textContent = ''; }
function openModal(modal) { modal.hidden = false; document.body.style.overflow = 'hidden'; modal.querySelector('input')?.focus(); }
function closeModal(modal) { modal.hidden = true; document.body.style.overflow = ''; modal.querySelector('form')?.reset(); }
function closeAllModals() { closeModal(signupModal); }
signupLink.addEventListener('click', e => { e.preventDefault(); openModal(signupModal); });
if (location.hash === '#signup') openModal(signupModal);
modalCloseBtns.forEach(btn => btn.addEventListener('click', closeAllModals));
modalBackdrops.forEach(bg => bg.addEventListener('click', closeAllModals));
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeAllModals(); });
loginForm.addEventListener('submit', async e => {
  e.preventDefault(); clearError();
  const fd = new FormData(loginForm), username = String(fd.get('username') || '').trim(), password = String(fd.get('password') || '');
  if (!username || !password) return showError('Please enter both username and password');
  const result = await login(username, password);
  if (result.ok) location.href = 'index.html'; else showError(result.error);
});
signupForm.addEventListener('submit', async e => {
  e.preventDefault();
  const fd = new FormData(signupForm), username = String(fd.get('username') || '').trim(), password = String(fd.get('password') || '');
  const btn = signupForm.querySelector('button[type=submit]'); btn.disabled = true; btn.textContent = 'Creating…';
  try {
    const result = await signup(username, password);
    if (result.ok) { closeModal(signupModal); location.href = 'index.html'; }
    else showError(result.error);
  } finally { btn.disabled = false; btn.textContent = 'Create learner account'; }
});
if (requireAuth()) location.href = 'index.html';
