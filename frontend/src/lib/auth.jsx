import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { api } from "./api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(Boolean(localStorage.getItem("api-pulse-token")));

  useEffect(() => {
    let mounted = true;

    async function loadUser() {
      if (!localStorage.getItem("api-pulse-token")) {
        setIsLoading(false);
        return;
      }

      try {
        const payload = await api.me();
        if (mounted) setUser(payload.user);
      } catch {
        localStorage.removeItem("api-pulse-token");
      } finally {
        if (mounted) setIsLoading(false);
      }
    }

    loadUser();

    return () => {
      mounted = false;
    };
  }, []);

  const value = useMemo(
    () => ({
      user,
      isLoading,
      login: async (credentials) => {
        const payload = await api.login(credentials);
        localStorage.setItem("api-pulse-token", payload.token);
        setUser(payload.user);
        return payload.user;
      },
      register: async (credentials) => {
        const payload = await api.register(credentials);
        localStorage.setItem("api-pulse-token", payload.token);
        setUser(payload.user);
        return payload.user;
      },
      logout: () => {
        localStorage.removeItem("api-pulse-token");
        setUser(null);
      }
    }),
    [user, isLoading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
}

