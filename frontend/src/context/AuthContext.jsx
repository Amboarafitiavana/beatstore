import { createContext, useContext, useState } from "react";
import * as authService from "../lib/authService";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => authService.getStoredUser());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  async function login(username, password) {
    setLoading(true);
    setError(null);
    try {
      const decoded = await authService.login(username, password);
      setUser(decoded);
      return decoded;
    } catch (err) {
      setError(authService.formatApiError(err));
      throw err;
    } finally {
      setLoading(false);
    }
  }

  async function register(username, email, password) {
    setLoading(true);
    setError(null);
    try {
      const decoded = await authService.register(username, email, password);
      setUser(decoded);
      return decoded;
    } catch (err) {
      setError(authService.formatApiError(err));
      throw err;
    } finally {
      setLoading(false);
    }
  }

  function logout() {
    authService.logout();
    setUser(null);
  }

  const value = {
    user,
    isAuthenticated: Boolean(user),
    isAdmin: Boolean(user?.is_staff),
    loading,
    error,
    login,
    register,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth() doit être utilisé à l'intérieur d'un <AuthProvider>");
  }
  return ctx;
}
