import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { useQueryClient } from "@tanstack/react-query";
import api, { getStoredToken, setStoredToken } from "../api/client";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setTokenState] = useState(() => getStoredToken());
  const [user, setUser] = useState(null);
  const [initializing, setInitializing] = useState(!!getStoredToken());
  const queryClient = useQueryClient();

  const clearAuth = useCallback(() => {
    setStoredToken(null);
    setTokenState(null);
    setUser(null);
  }, []);

  // the axios interceptor fires this when any request comes back 401
  useEffect(() => {
    window.addEventListener("auth:unauthorized", clearAuth);
    return () => window.removeEventListener("auth:unauthorized", clearAuth);
  }, [clearAuth]);

  // hydrate the current user whenever we have a token but no profile yet
  useEffect(() => {
    if (!token) {
      setInitializing(false);
      return;
    }
    let cancelled = false;
    setInitializing(true);
    api
      .get("/auth/me")
      .then(({ data }) => {
        if (cancelled) return;
        setUser({
          email: data.email,
          role: data.role,
          deactivation: data.deactivation,
        });
      })
      .catch(() => {
        if (!cancelled) clearAuth();
      })
      .finally(() => {
        if (!cancelled) setInitializing(false);
      });
    return () => {
      cancelled = true;
    };
  }, [token, clearAuth]);

  const setToken = useCallback((newToken) => {
    setStoredToken(newToken);
    setTokenState(newToken);
  }, []);

  const logout = useCallback(async () => {
    try {
      await api.post("/auth/logout");
    } catch {
      // ignore network/auth errors - we clear local state regardless
    }
    clearAuth();
    queryClient.clear();
  }, [clearAuth, queryClient]);

  const value = {
    token,
    user,
    setUser,
    setToken,
    logout,
    initializing,
    isAuthenticated: !!token && !!user,
    isAdmin: user?.role === "admin",
    isManager: user?.role === "manager",
  };

  return (
    <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
  );
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
};
