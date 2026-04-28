import { v4 as uuidv4 } from 'uuid';
import type { User } from './types';

const USERS_KEY = 'taskflow_users';
const SESSION_KEY = 'taskflow_session';

function getUsers(): User[] {
  if (typeof window === 'undefined') return [];
  const data = localStorage.getItem(USERS_KEY);
  return data ? JSON.parse(data) : [];
}

function saveUsers(users: User[]): void {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

/**
 * Simple hash function for passwords.
 * Not cryptographically secure — for demo purposes only.
 */
function simpleHash(str: string): string {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash; // Convert to 32bit integer
  }
  // Add a salt-like prefix and convert to base36
  return 'h_' + Math.abs(hash).toString(36) + '_' + str.length.toString(36);
}

export function register(username: string, password: string): { success: boolean; error?: string; user?: User } {
  const users = getUsers();
  
  if (username.trim().length < 3) {
    return { success: false, error: 'Kullanıcı adı en az 3 karakter olmalıdır.' };
  }
  
  if (password.length < 4) {
    return { success: false, error: 'Şifre en az 4 karakter olmalıdır.' };
  }
  
  const existing = users.find(u => u.username.toLowerCase() === username.toLowerCase());
  if (existing) {
    return { success: false, error: 'Bu kullanıcı adı zaten kullanılıyor.' };
  }

  const user: User = {
    id: uuidv4(),
    username: username.trim(),
    passwordHash: simpleHash(password),
    createdAt: new Date().toISOString(),
  };

  users.push(user);
  saveUsers(users);
  
  // Auto-login
  localStorage.setItem(SESSION_KEY, JSON.stringify({ userId: user.id, username: user.username }));

  return { success: true, user };
}

export function login(username: string, password: string): { success: boolean; error?: string; user?: User } {
  const users = getUsers();
  const user = users.find(u => u.username.toLowerCase() === username.toLowerCase());

  if (!user) {
    return { success: false, error: 'Kullanıcı bulunamadı.' };
  }

  if (user.passwordHash !== simpleHash(password)) {
    return { success: false, error: 'Şifre yanlış.' };
  }

  localStorage.setItem(SESSION_KEY, JSON.stringify({ userId: user.id, username: user.username }));
  return { success: true, user };
}

export function logout(): void {
  localStorage.removeItem(SESSION_KEY);
}

export function getCurrentUser(): { userId: string; username: string } | null {
  if (typeof window === 'undefined') return null;
  const data = localStorage.getItem(SESSION_KEY);
  if (!data) return null;
  try {
    return JSON.parse(data);
  } catch {
    return null;
  }
}

export function isAuthenticated(): boolean {
  return getCurrentUser() !== null;
}
