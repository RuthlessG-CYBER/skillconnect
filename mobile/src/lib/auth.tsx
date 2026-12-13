import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { Platform } from "react-native";
import * as SecureStore from "expo-secure-store";
import { api } from "./api";
import type { AuthResponse, User } from "./types";

const KEY = "skillconnect_token";

const store = {
  async get() {
    if (Platform.OS === "web") return localStorage.getItem(KEY);
    return SecureStore.getItemAsync(KEY);
  },
  async set(v: string) {
    if (Platform.OS === "web") localStorage.setItem(KEY, v);
    else await SecureStore.setItemAsync(KEY, v);
  },
  async clear() {
    if (Platform.OS === "web") localStorage.removeItem(KEY);
    else await SecureStore.deleteItemAsync(KEY);
  },
};

type Ctx = {
  token: string | null;
  user: User | null;
  loading: boolean;
  signIn: (r: AuthResponse) => Promise<void>;
  signOut: () => Promise<void>;
  refreshUser: () => Promise<void>;
};

const AuthContext = createContext<Ctx>(null as unknown as Ctx);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const t = await store.get();
        if (t) {
          const me = await api<User>("/me", t);
          setToken(t);
          setUser(me);
        }
      } catch {
        await store.clear();
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const signIn = useCallback(async (r: AuthResponse) => {
    await store.set(r.token);
    setToken(r.token);
    setUser(r.user);
  }, []);

  const signOut = useCallback(async () => {
    await store.clear();
    setToken(null);
    setUser(null);
  }, []);

  const refreshUser = useCallback(async () => {
    if (!token) return;
    setUser(await api<User>("/me", token));
  }, [token]);

  return (
    <AuthContext.Provider
      value={{ token, user, loading, signIn, signOut, refreshUser }}
    >
      {children}
    </AuthContext.Provider>
  );
}
