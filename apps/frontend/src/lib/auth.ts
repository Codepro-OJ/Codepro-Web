export interface User {
  id?: number;
  username: string;
  role?: string;
  rating?: number | null;
  is_staff?: boolean;
  is_superuser?: boolean;
  is_admin?: boolean;
  [field: string]: unknown;
}

export function getToken(): string {
  return localStorage.getItem('token') || '';
}

/** Cached profile for display only. The server decides every permission. */
export function getUser(): User | null {
  try {
    const user = JSON.parse(localStorage.getItem('user') || 'null');
    if (user?.username) return user;
  } catch { /* A damaged cache counts as signed out. */ }
  const username = localStorage.getItem('username');
  return username ? { username, role: localStorage.getItem('role') || 'user' } : null;
}

export function getUsername(): string {
  return getUser()?.username || '';
}

export function isPlatformAdmin(user: User | null): boolean {
  return Boolean(user && (user.role === 'admin' || user.is_staff || user.is_superuser || user.is_admin));
}

const clearCookie = (name: string) => {
  document.cookie = `${name}=; path=/; max-age=0; expires=Thu, 01 Jan 1970 00:00:00 GMT`;
};

export function setSession(user: User, token?: string) {
  const admin = isPlatformAdmin(user);
  localStorage.setItem('user', JSON.stringify(user));
  localStorage.setItem('username', user.username);
  localStorage.setItem('role', admin ? 'admin' : user.role || 'user');
  if (token) localStorage.setItem('token', token);
  document.cookie = `role=${admin ? 'admin' : 'user'}; path=/; max-age=86400; SameSite=Lax`;
  if (admin) document.cookie = 'is_admin=true; path=/; max-age=86400; SameSite=Lax';
  else ['is_admin', 'admin_token'].forEach(clearCookie);
}

export function clearSession() {
  ['user', 'username', 'role', 'token'].forEach(key => localStorage.removeItem(key));
  sessionStorage.clear();
  ['role', 'is_admin', 'admin_token', 'cp_session'].forEach(clearCookie);
}

export function logout() {
  clearSession();
  window.location.href = '/frontend/html/auth/login.html';
}

export function loginUrl(): string {
  return `/frontend/html/auth/login.html?next=${encodeURIComponent(location.pathname + location.search)}`;
}
