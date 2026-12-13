"use client";
/* eslint-disable react-hooks/set-state-in-effect -- data fetching on mount */

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { api } from "./api";
import type { AuthResponse, User } from "./types";

const KEY = "skillconnect_token";
const USER_KEY = "skillconnect_user";

type Ctx = {
  token: string | null;
  user: User | null;
  loading: boolean;
  signIn: (r: AuthResponse) => Promise<void>;
  signOut: () => void;
  refreshUser: () => Promise<void>;
};

const AuthContext = createContext<Ctx>(null as unknown as Ctx);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    try {
      const t = localStorage.getItem(KEY);
      const u = localStorage.getItem(USER_KEY);
      if (t && u) {
        setToken(t);
        setUser(JSON.parse(u));
      }
    } catch {}
    setLoading(false);
  }, []);

  const signIn = useCallback(async (r: AuthResponse) => {
    localStorage.setItem(KEY, r.token);
    localStorage.setItem(USER_KEY, JSON.stringify(r.user));
    setToken(r.token);
    setUser(r.user);
  }, []);

  const signOut = useCallback(() => {
    localStorage.removeItem(KEY);
    localStorage.removeItem(USER_KEY);
    setToken(null);
    setUser(null);
  }, []);

  const refreshUser = useCallback(async () => {
    if (!token) return;
    setUser(await api<User>("/me", token));
  }, [token]);

  return (
    <AuthContext.Provider value={{ token, user, loading, signIn, signOut, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}
