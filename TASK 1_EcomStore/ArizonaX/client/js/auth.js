const USERS_KEY = 'users';
const CURRENT_USER_KEY = 'arizonaxCurrentUser';

const UsersManager = {
  getAll() {
    try { return JSON.parse(localStorage.getItem(USERS_KEY) || '[]'); }
    catch { return []; }
  },

  saveAll(users) {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  },

  register(name, email, password) {
    const users = this.getAll();
    if (users.find(u => u.email === email)) {
      throw new Error('Email already registered');
    }
    const user = { id: Date.now(), name, email, password };
    users.push(user);
    this.saveAll(users);
    return user;
  },

  login(email, password) {
    const users = this.getAll();
    if (users.length === 0) throw new Error('No account found');
    const user = users.find(u => u.email === email);
    if (!user) throw new Error('User not registered');
    if (user.password !== password) throw new Error('Incorrect password');
    return user;
  },

  setCurrentUser(user) {
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify({ _id: user.id, username: user.name, name: user.name, email: user.email }));
  },

  getCurrentUser() {
    try { return JSON.parse(localStorage.getItem(CURRENT_USER_KEY)); }
    catch { return null; }
  },

  clearCurrentUser() {
    localStorage.removeItem(CURRENT_USER_KEY);
    localStorage.removeItem('arizonaxToken');
  },
};

const authElements = {
  messageToast: document.getElementById('messageToast'),
  loginForm: document.getElementById('loginPageForm'),
  registerForm: document.getElementById('registerPageForm'),
  loginEmail: document.getElementById('pageLoginEmail'),
  loginPassword: document.getElementById('pageLoginPassword'),
  registerUsername: document.getElementById('pageRegisterUsername'),
  registerEmail: document.getElementById('pageRegisterEmail'),
  registerPassword: document.getElementById('pageRegisterPassword'),
  registerConfirm: document.getElementById('pageRegisterConfirm'),
};

const apiRequest = async (endpoint, options = {}) => {
  const url = `/api/${endpoint}`;
  const headers = { 'Content-Type': 'application/json' };
  const token = localStorage.getItem('arizonaxToken');
  if (token && !token.startsWith('local-')) headers.Authorization = `Bearer ${token}`;
  if (options.body) options.body = JSON.stringify(options.body);
  const response = await fetch(url, { headers, ...options });
  const contentType = response.headers.get('content-type') || '';
  const text = await response.text();
  let data;
  if (contentType.includes('application/json')) {
    data = JSON.parse(text || '{}');
  } else {
    throw new Error('Unexpected server response');
  }
  if (!response.ok) throw new Error(data.message || `Request failed ${response.status}`);
  return data;
};

const showMessage = (msg) => {
  authElements.messageToast.textContent = msg;
  authElements.messageToast.classList.remove('hidden');
  setTimeout(() => authElements.messageToast.classList.add('hidden'), 2800);
};

const handleAuthSuccess = (user, redirectPage) => {
  UsersManager.setCurrentUser(user);
  showMessage('Authentication successful! Redirecting...');
  setTimeout(() => window.location.assign(redirectPage), 1200);
};

const handleBackendAuthSuccess = (user, token, redirectPage) => {
  localStorage.setItem(CURRENT_USER_KEY, JSON.stringify({ _id: user.id, username: user.name, name: user.name, email: user.email }));
  localStorage.setItem('arizonaxToken', token);
  showMessage('Authentication successful! Redirecting...');
  setTimeout(() => window.location.assign(redirectPage), 1200);
};

const syncBackendAccount = async (name, email, password) => {
  try {
    const data = await apiRequest('auth/register', { method: 'POST', body: { username: name, email, password, confirmPassword: password } });
    return data;
  } catch (registerErr) {
    const data = await apiRequest('auth/login', { method: 'POST', body: { email, password } });
    return data;
  }
};

const loginPage = async (event) => {
  event.preventDefault();
  const email = authElements.loginEmail.value.trim();
  const password = authElements.loginPassword.value;

  if (!email || !password) {
    return showMessage('Please enter both email and password.');
  }

  try {
    const data = await apiRequest('auth/login', { method: 'POST', body: { email, password } });
    const user = { id: data._id, name: data.username || data.name, email: data.email };
    return handleBackendAuthSuccess(user, data.token, 'index.html');
  } catch (apiErr) {
    try {
      const localUser = UsersManager.login(email, password);
      const synced = await syncBackendAccount(localUser.name, localUser.email, localUser.password);
      const user = { id: synced._id, name: synced.username || localUser.name, email: synced.email || localUser.email };
      return handleBackendAuthSuccess(user, synced.token, 'index.html');
    } catch (localErr) {
      return showMessage(apiErr.message || localErr.message);
    }
  }
};

const registerPage = async (event) => {
  event.preventDefault();
  const username = authElements.registerUsername.value.trim();
  const email = authElements.registerEmail.value.trim();
  const password = authElements.registerPassword.value;
  const confirmPassword = authElements.registerConfirm.value;

  if (!username || !email || !password || !confirmPassword) {
    return showMessage('Please complete all fields.');
  }

  if (password !== confirmPassword) {
    return showMessage('Passwords must match.');
  }

  try {
    const data = await apiRequest('auth/register', { method: 'POST', body: { username, email, password, confirmPassword } });
    const user = { id: data._id, name: data.username || username, email: data.email };
    return handleBackendAuthSuccess(user, data.token, 'index.html');
  } catch (err) {
    try {
      const localUser = UsersManager.register(username, email, password);
      const synced = await syncBackendAccount(localUser.name, localUser.email, localUser.password);
      const user = { id: synced._id, name: synced.username || localUser.name, email: synced.email || localUser.email };
      return handleBackendAuthSuccess(user, synced.token, 'index.html');
    } catch (fallbackErr) {
      return showMessage(err.message || fallbackErr.message);
    }
  }
};

if (authElements.loginForm) {
  authElements.loginForm.addEventListener('submit', loginPage);
}

if (authElements.registerForm) {
  authElements.registerForm.addEventListener('submit', registerPage);
}
