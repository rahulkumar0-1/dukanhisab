import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { mockAuthApi, type Session } from '../../data/api/mockAuthApi';

interface AuthState {
  session: Session | null;
  restoreStatus: 'loading' | 'ready' | 'error';
  busy: boolean;
  retryRestore: () => void;
  signIn: (email: string, password: string) => Promise<boolean>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [restoreStatus, setRestoreStatus] = useState<AuthState['restoreStatus']>('loading');
  const [restoreAttempt, setRestoreAttempt] = useState(0);
  const [busy, setBusy] = useState(false);
  const pendingAction = useRef(false);

  useEffect(() => {
    let active = true;
    mockAuthApi.getSession().then((saved) => {
      if (!active) return;
      setSession(saved);
      setRestoreStatus('ready');
    }).catch(() => {
      if (active) setRestoreStatus('error');
    });
    return () => { active = false; };
  }, [restoreAttempt]);

  function retryRestore() {
    setRestoreStatus('loading');
    setRestoreAttempt((attempt) => attempt + 1);
  }

  async function signIn(email: string, password: string) {
    if (pendingAction.current) return false;
    pendingAction.current = true;
    setBusy(true);
    try {
      const nextSession = await mockAuthApi.signIn(email, password);
      setSession(nextSession);
      return nextSession !== null;
    } finally {
      pendingAction.current = false;
      setBusy(false);
    }
  }

  async function signOut() {
    if (pendingAction.current) return;
    pendingAction.current = true;
    setBusy(true);
    try {
      await mockAuthApi.signOut();
      setSession(null);
    } finally {
      pendingAction.current = false;
      setBusy(false);
    }
  }

  return (
    <AuthContext.Provider value={{ session, restoreStatus, busy, retryRestore, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const auth = useContext(AuthContext);
  if (!auth) throw new Error('useAuth must be used inside AuthProvider');
  return auth;
}
