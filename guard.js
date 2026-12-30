// Frame-busting + Nonce generator + UI brute-force lock
if (window.top !== window.self) {
  window.top.location = window.self.location;
}

const LOCK_KEY = 'sc_admin_lock_until';
const FAIL_KEY = 'sc_admin_fails';
const MAX_FAILS = 3;
const LOCK_MS = 15 * 60 * 1000;

export function makeNonce() {
  const bytes = new Uint8Array(18);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('');
}

export function getLockRemainingMs() {
  const until = Number(localStorage.getItem(LOCK_KEY) || 0);
  const left = until - Date.now();
  if (left <= 0) {
    localStorage.removeItem(LOCK_KEY);
    return 0;
  }
  return left;
}

export function recordAuthFail() {
  const fails = Number(localStorage.getItem(FAIL_KEY) || 0) + 1;
  if (fails >= MAX_FAILS) {
    localStorage.setItem(LOCK_KEY, String(Date.now() + LOCK_MS));
    localStorage.setItem(FAIL_KEY, '0');
    return true;
  }
  localStorage.setItem(FAIL_KEY, String(fails));
  return false;
}

export function clearAuthFails() {
  localStorage.removeItem(FAIL_KEY);
  localStorage.removeItem(LOCK_KEY);
}