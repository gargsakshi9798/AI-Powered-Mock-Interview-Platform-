import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { authApi } from "../services/api";

const AuthContext = createContext(null);

// ─── Helpers ──────────────────────────────────────────────────────────────────

function persistSession(token, user) {
  localStorage.setItem("token", token);
  localStorage.setItem("user", JSON.stringify(user));
}

function clearSession() {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
}

function loadSession() {
  const token = localStorage.getItem("token");
  const raw   = localStorage.getItem("user");
  if (!token || !raw) return { token: null, user: null };
  try {
    return { token, user: JSON.parse(raw) };
  } catch {
    return { token: null, user: null };
  }
}

// ─── Provider ─────────────────────────────────────────────────────────────────

export function AuthProvider({ children }) {
  const initial = loadSession();

  const [user,    setUser]    = useState(initial.user);
  const [token,   setToken]   = useState(initial.token);
  const [loading, setLoading] = useState(!!initial.token); // verify token on mount

  // On mount: if page was refreshed (sessionStorage flag missing), log out.
  // sessionStorage survives SPA navigation but is wiped on hard refresh/tab close.
  useEffect(() => {
    const isAlive = sessionStorage.getItem("__app_alive");

    if (!isAlive && initial.token) {
      // Hard refresh detected — clear auth
      clearSession();
      setUser(null);
      setToken(null);
      setLoading(false);
      sessionStorage.setItem("__app_alive", "1");
      return;
    }

    // Mark session as alive for subsequent SPA navigations
    sessionStorage.setItem("__app_alive", "1");

    if (!initial.token) { setLoading(false); return; }

    // Verify token is still valid
    authApi.getMe()
      .then(({ data }) => {
        setUser(data.user);
        localStorage.setItem("user", JSON.stringify(data.user));
      })
      .catch(() => {
        clearSession();
        setUser(null);
        setToken(null);
      })
      .finally(() => setLoading(false));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ─── Actions ────────────────────────────────────────────────────────────────

  const register = useCallback(async ({ name, email, password }) => {
    const { data } = await authApi.register({ name, email, password });
    persistSession(data.token, data.user);
    setToken(data.token);
    setUser(data.user);
    return data.user;
  }, []);

  const login = useCallback(async ({ email, password }) => {
    const { data } = await authApi.login({ email, password });
    persistSession(data.token, data.user);
    setToken(data.token);
    setUser(data.user);
    return data.user;
  }, []);

  const logout = useCallback(() => {
    clearSession();
    setToken(null);
    setUser(null);
  }, []);

  // ─── Value ──────────────────────────────────────────────────────────────────

  const value = useMemo(() => ({
    user,
    token,
    loading,
    isAuthenticated: !!user,
    isCandidate:     user?.role === "candidate",
    isAdmin:         user?.role === "admin",
    register,
    login,
    logout
  }), [user, token, loading, register, login, logout]);

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

// ─── Hook ─────────────────────────────────────────────────────────────────────

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside <AuthProvider>");
  return context;
}
