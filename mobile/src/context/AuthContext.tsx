import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

import { authenticate, destroySession, setSessionCookie } from '../api/client';
import type { OdooSession } from '../api/types';

type AuthState = {
  session: OdooSession | null;
  loading: boolean;
  error: string | null;
  signIn: (login: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
};

const SESSION_KEY = 'besupply.session';
const COOKIE_KEY = 'besupply.cookie';

const AuthContext = createContext<AuthState | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<OdooSession | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const [raw, cookie] = await Promise.all([
          AsyncStorage.getItem(SESSION_KEY),
          SecureStore.getItemAsync(COOKIE_KEY),
        ]);
        if (raw) setSession(JSON.parse(raw));
        if (cookie) setSessionCookie(cookie);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const signIn = useCallback(async (login: string, password: string) => {
    setError(null);
    setLoading(true);
    try {
      const result = await authenticate(login, password);
      if (!result.uid) {
        throw new Error('Invalid email or password.');
      }
      const next: OdooSession = {
        uid: result.uid,
        name: result.name,
        username: result.username,
        partnerId: result.partner_id,
        sessionId: result.session_id,
      };
      setSession(next);
      await AsyncStorage.setItem(SESSION_KEY, JSON.stringify(next));
      if (result.session_id) {
        await SecureStore.setItemAsync(COOKIE_KEY, result.session_id);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Sign in failed');
      throw e;
    } finally {
      setLoading(false);
    }
  }, []);

  const signOut = useCallback(async () => {
    try {
      await destroySession();
    } catch {
      // Ignore; we're clearing local state regardless.
    }
    setSession(null);
    await Promise.all([
      AsyncStorage.removeItem(SESSION_KEY),
      SecureStore.deleteItemAsync(COOKIE_KEY),
    ]);
  }, []);

  const value = useMemo<AuthState>(
    () => ({ session, loading, error, signIn, signOut }),
    [session, loading, error, signIn, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthState {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
