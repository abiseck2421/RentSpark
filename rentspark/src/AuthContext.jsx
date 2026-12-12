import React, { useEffect, useMemo, useState } from 'react';
import { AuthContext } from './auth';

const STORAGE_KEY = 'rentspark_user';
const NAME_FALLBACK = 'Guest';

function clean(value) {
  return typeof value === 'string' ? value.trim() : '';
}

/**
 * Accepts either a profile object (`{ name, email, phone }`) or a bare name
 * string and returns a normalized user, or null when nothing usable remains.
 */
function normalizeUser(input) {
  const source = typeof input === 'string' ? { name: input } : input || {};
  const id = Number.isInteger(source.id) ? source.id : null;
  const name = clean(source.name);
  const email = clean(source.email);
  const phone = clean(source.phone);

  if (!name && !email && !phone) return null;
  return { id, name, email, phone };
}

function readStoredUser() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? normalizeUser(JSON.parse(raw)) : null;
  } catch {
    return null;
  }
}

/**
 * Dummy auth only: a logged-in user is `{ name, email, phone }`, mirrored to
 * localStorage so the state survives route changes and reloads. No OTP,
 * tokens or backend.
 */
export function AuthProvider({ children }) {
  const [user, setUser] = useState(readStoredUser);

  useEffect(() => {
    try {
      if (user) {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
      } else {
        window.localStorage.removeItem(STORAGE_KEY);
      }
    } catch {
      // Storage unavailable: the state still works in-memory for this session.
    }
  }, [user]);

  const value = useMemo(
    () => ({
      user,
      // `profile` may be `{ name, email, phone }` or just the display name.
      login: (profile) => setUser(normalizeUser(profile) ?? { name: NAME_FALLBACK, email: '', phone: '' }),
      // Merge a partial update (e.g. the edited display name) into the user.
      updateUser: (patch) =>
        setUser((prev) => (prev ? { ...prev, ...(patch || {}) } : prev)),
      logout: () => setUser(null),
    }),
    [user]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
