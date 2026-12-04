// Session UI bootstrap. Loaded after auth.js; all identity checks remain demo-only.
const user = requireAuth();
if (user) {
  const menu = document.getElementById('user-menu');
  const name = document.createElement('span');
  name.className = 'user-name';
  name.textContent = user.name + ' (' + user.role + ')';
  menu.appendChild(name);

  const logoutButton = document.createElement('button');
  logoutButton.className = 'btn sm';
  logoutButton.id = 'logoutbtn';
  logoutButton.textContent = 'Logout';
  logoutButton.setAttribute('aria-label', 'Sign out');
  logoutButton.addEventListener('click', logout);
  menu.appendChild(logoutButton);

  if (isSuperadmin()) {
    const usersLink = document.createElement('a');
    usersLink.className = 'btn sm';
    usersLink.href = '#users';
    usersLink.textContent = 'Users';
    menu.appendChild(usersLink);
  }
}
