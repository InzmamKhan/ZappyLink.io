import { apiRequest, getStoredToken, setStoredToken } from './apiClient';

export function validateSignUpForm({ name, mail, password }) {
  const errors = {};
  const trimmedName = (name || '').trim();
  const trimmedMail = (mail || '').trim();
  const rawPassword = password || '';

  if (!trimmedName) {
    errors.name = 'Name is required.';
  } else if (trimmedName.length < 2) {
    errors.name = 'Name must be at least 2 characters.';
  } else if (/\d/.test(trimmedName)) {
    errors.name = 'Name must not contain numbers.';
  } else if (!/^[A-Za-z][A-Za-z\s.'-]*$/.test(trimmedName)) {
    errors.name = 'Name contains invalid characters.';
  }

  if (!trimmedMail) {
    errors.mail = 'Email is required.';
  } else if (!trimmedMail.includes('@') || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedMail)) {
    errors.mail = 'Please enter a valid email address containing "@".';
  }

  if (!rawPassword) {
    errors.password = 'Password is required.';
  } else if (rawPassword.length < 8) {
    errors.password = 'Password must be at least 8 characters.';
  } else if (!/(?=.*[A-Za-z])(?=.*\d)/.test(rawPassword)) {
    errors.password = 'Password must include at least one letter and one number.';
  }

  return errors;
}

export async function signUp({ name, mail, password }) {
  const payload = {
    Name: name.trim(),
    mail: mail.trim(),
    password,
    purpose: 'Signup',
  };
  const data = await apiRequest('/api/auth/signup', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  setStoredToken(data.token);
  return data.account;
}

export async function signIn({ nameOrMail, password }) {
  const payload = {
    NameOrMail: nameOrMail.trim(),
    password,
  };
  const data = await apiRequest('/api/auth/signin', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  setStoredToken(data.token);
  return data.account;
}

export async function fetchCurrentAccount() {
  if (!getStoredToken()) {
    return null;
  }
  return apiRequest('/api/auth/me', { method: 'GET' });
}

export function signOut() {
  setStoredToken(null);
}
