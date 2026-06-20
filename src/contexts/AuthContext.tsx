import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
  type ReactNode,
} from "react";
import { useLocation } from "react-router-dom";
import type { User, AuthResponse, RegisterData } from "../types/user";
import { FF_NETLIFY } from "../config/features";
import { MOCK_USER } from "../data/mockUser";

const API_BASE = import.meta.env.VITE_API_URL || "";

/* Limpiar legacy localStorage (migración de httpOnly cookie) */
localStorage.removeItem("tl-access-token");
localStorage.removeItem("tl-user");

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  isAuthenticated: boolean;
  accessToken: string | null;
  login: (email: string, password: string) => Promise<AuthResponse>;
  register: (data: RegisterData) => Promise<AuthResponse>;
  logout: () => Promise<void>;
  refreshToken: () => Promise<AuthResponse | null>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const location = useLocation();
  const isBusinessRoute = location.pathname.startsWith("/gestionar");

  const refreshTokenFn = useCallback(async () => {
    const res = await fetch(`${API_BASE}/api/auth/refresh`, {
      method: "POST",
      credentials: "include",
    });
    if (!res.ok) {
      setUser(null);
      setAccessToken(null);
      return null;
    }
    const data = await res.json();
    if (!data.user) {
      setUser(null);
      setAccessToken(null);
      return null;
    }
    setUser(data.user);
    if (data.accessToken) setAccessToken(data.accessToken);
    return data;
  }, []);

  /* Boot: restaurar sesión o auto-autenticar en modo mock */
  useEffect(() => {
    if (FF_NETLIFY) {
      setUser(MOCK_USER);
      setLoading(false);
      return;
    }
    /* Si estamos en ruta de comercio, no hace falta restaurar sesión de cliente */
    if (isBusinessRoute) {
      setLoading(false);
      return;
    }
    refreshTokenFn().finally(() => setLoading(false));
  }, [isBusinessRoute]);

  const login = useCallback(async (_email: string, _password: string) => {
    if (FF_NETLIFY) {
      // En modo mock cualquier credencial funciona
      setUser(MOCK_USER);
      return { user: MOCK_USER } as AuthResponse;
    }
    const res = await fetch(`${API_BASE}/api/auth/login`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ email: _email, password: _password }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Error al iniciar sesión");
    setUser(data.user);
    if (data.accessToken) setAccessToken(data.accessToken);
    return data as AuthResponse;
  }, []);

  const register = useCallback(async (_data: RegisterData) => {
    if (FF_NETLIFY) {
      setUser(MOCK_USER);
      return { user: MOCK_USER } as AuthResponse;
    }
    const res = await fetch(`${API_BASE}/api/auth/register`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      credentials: "include",
      body: JSON.stringify(_data),
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.error || "Error al registrarse");
    setUser(json.user);
    if (json.accessToken) setAccessToken(json.accessToken);
    return json as AuthResponse;
  }, []);

  const logout = useCallback(async () => {
    await fetch(`${API_BASE}/api/auth/logout`, {
      method: "POST",
      credentials: "include",
    });
    setUser(null);
    setAccessToken(null);
  }, []);

  const refreshProfile = useCallback(async () => {
    const res = await fetch(`${API_BASE}/api/auth/me`, {
      credentials: "include",
    });
    if (res.ok) {
      const data = await res.json();
      setUser(data);
    }
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      loading,
      isAuthenticated: !!user,
      accessToken,
      login,
      register,
      logout,
      refreshToken: refreshTokenFn,
      refreshProfile,
    }),
    [user, loading, accessToken, login, register, logout, refreshTokenFn, refreshProfile],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth debe usarse dentro de AuthProvider");
  return ctx;
}
