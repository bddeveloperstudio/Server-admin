import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js';
import { getAuth, signInWithEmailAndPassword, signOut, onAuthStateChanged } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js';
import { makeNonce, getLockRemainingMs, recordAuthFail, clearAuthFails } from './guard.js';

const SERVER_URL = 'https://js-signalcraft-server.onrender.com';
const OWNER_EMAIL = 'jszakir21@gmail.com';

// আপনার Firebase Web Config (Console থেকে বসান)
const firebaseConfig = {
  apiKey: 'REPLACE_API_KEY',
  authDomain: 'REPLACE_AUTH_DOMAIN',
  projectId: 'REPLACE_PROJECT_ID'
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

const $ = (id) => document.getElementById(id);
let maintenanceMode = false;

function setBadge(ok, text) {
  const el = $('srvBadge');
  el.textContent = text;
  el.classList.toggle('ok', ok);
}

function showLog(obj) {
  $('outBox').textContent = typeof obj === 'string' ? obj : JSON.stringify(obj, null, 2);
}

async function authedFetch(path, method = 'GET', body = null) {
  const user = auth.currentUser;
  if (!user) throw new Error('Not signed in');
  const token = await user.getIdToken(true);
  const headers = { Authorization: `Bearer ${token}` };
  if (method !== 'GET') {
    headers['Content-Type'] = 'application/json';
    headers['X-Request-Nonce'] = makeNonce();
  }
  const res = await fetch(`${SERVER_URL}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined
  });
  const data = await res.json().catch(() => ({ ok: false, error: 'Non-JSON response' }));
  if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
  return data;
}

function checkLockUI() {
  const rem = getLockRemainingMs();
  const notice = $('lockNotice');
  if (rem > 0) {
    notice.textContent = `Too many failed attempts. Locked for ${Math.ceil(rem / 60000)} min.`;
    notice.classList.remove('hidden');
    $('loginBtn').disabled = true;
    return true;
  }
  notice.classList.add('hidden');
  $('loginBtn').disabled = false;
  return false;
}

$('loginBtn').addEventListener('click', async () => {
  if (checkLockUI()) return;
  const email = $('emailInput').value.trim().toLowerCase();
  const pass = $('passInput').value;
  if (email !== OWNER_EMAIL) {
    $('authMsg').textContent = 'Only jszakir21@gmail.com is allowed.';
    return;
  }
  try {
    $('authMsg').textContent = 'Verifying...';
    await signInWithEmailAndPassword(auth, email, pass);
    clearAuthFails();
    $('authMsg').textContent = '';
  } catch (e) {
    const locked = recordAuthFail();
    $('authMsg').textContent = locked ? 'Locked for 15 minutes.' : (e.message || 'Login failed');
    checkLockUI();
  }
});

$('logoutBtn').addEventListener('click', () => signOut(auth));

$('checkBtn').addEventListener('click', async () => {
  try {
    const data = await authedFetch('/api/session');
    $('healthText').textContent = `Live as ${data.admin}`;
    setBadge(true, 'LIVE');
    showLog(data);
  } catch (e) {
    $('healthText').textContent = e.message;
    setBadge(false, 'LOCKED');
    showLog(e.message);
  }
});

$('lockdownBtn').addEventListener('click', async () => {
  try {
    maintenanceMode = !maintenanceMode;
    const data = await authedFetch('/api/config', 'PUT', { adsEnabled: !maintenanceMode });
    $('lockStateText').textContent = maintenanceMode ? 'Maintenance ON' : 'Normal';
    showLog(data);
  } catch (e) {
    maintenanceMode = !maintenanceMode;
    showLog(e.message);
  }
});

$('exportBtn').addEventListener('click', async () => {
  try {
    const cfg = await authedFetch('/api/config');
    const tools = await authedFetch('/api/tools');
    const blob = new Blob([JSON.stringify({ cfg, tools }, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'signalcraft-server-backup.json';
    a.click();
    showLog('Backup downloaded.');
  } catch (e) {
    showLog(e.message);
  }
});

onAuthStateChanged(auth, async (user) => {
  checkLockUI();
  if (user && (user.email || '').toLowerCase() === OWNER_EMAIL) {
    $('loginBox').classList.add('hidden');
    $('panelBox').classList.remove('hidden');
    $('checkBtn').click();
  } else {
    $('loginBox').classList.remove('hidden');
    $('panelBox').classList.add('hidden');
    setBadge(false, 'OFFLINE');
  }
});