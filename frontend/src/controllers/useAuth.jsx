import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  fetchCurrentAccount,
  signIn as signInRequest,
  signOut as signOutRequest,
  signUp as signUpRequest,
} from '../models/authModel';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [account, setAccount] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  useEffect(() => {
    let active = true;

    fetchCurrentAccount()
      .then((user) => {
        if (active) setAccount(user);
      })
      .catch(() => {
        signOutRequest();
        if (active) setAccount(null);
      })
      .finally(() => {
        if (active) setAuthLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const signUp = useCallback(async (payload) => {
    const created = await signUpRequest(payload);
    setAccount(created);
    return created;
  }, []);

  const signIn = useCallback(async (payload) => {
    const loggedIn = await signInRequest(payload);
    setAccount(loggedIn);
    return loggedIn;
  }, []);

  const signOut = useCallback(() => {
    signOutRequest();
    setAccount(null);
  }, []);

  return (
    <AuthContext.Provider value={{ account, authLoading, signUp, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used inside an AuthProvider.');
  }
  return context;
}
