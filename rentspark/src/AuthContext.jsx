import React, { useEffect, useMemo, useState } from 'react';
import { AuthContext } from './auth';

const STORAGE_KEY = 'rentspark_user';

function readStoredUser() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

/**
 * Dummy auth only: a logged-in user is `{ name }`, mirrored to localStorage so
 * the state survives route changes and reloads. No OTP, tokens or backend.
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
      login: () => setUser({ name: 'User' }),
      logout: () => setUser(null),
    }),
    [user]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
