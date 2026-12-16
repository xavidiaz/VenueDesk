import {
  createContext,
  useContext,
  useState,
  useCallback,
  useEffect,
  type ReactNode,
} from "react";
import { setSessionToken, setAuthErrorHandler } from "../api/client.ts";

interface AuthState {
  token: string | null;
  username: string | null;
}

interface AuthContextValue extends AuthState {
  login: (username: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

/** Static env token — when set, skip login entirely. */
const ENV_TOKEN = import.meta.env.VITE_OBOP_TOKEN ?? "";
const BASE = import.meta.env.VITE_OBOP_URL ?? "";

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>(() => {
    if (ENV_TOKEN) {
      setSessionToken(ENV_TOKEN);
      return { token: ENV_TOKEN, username: "env" };
    }
    return { token: null, username: null };
  });

  // On 401 from any API call, clear the token and show login screen.
  // This handles: expired sessions AND env tokens that don't work
  // (e.g. dev-admin against OBOP without --dev-auth).
  useEffect(() => {
    setAuthErrorHandler(() => {
      setSessionToken(null);
      setState({ token: null, username: null });
    });
    return () => setAuthErrorHandler(null);
  }, []);

  const login = useCallback(async (username: string, password: string) => {
    const res = await fetch(`${BASE}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    });

    if (!res.ok) {
      const body = await res.json().catch(() => ({ error: res.statusText }));
      throw new Error(body.error ?? "Login failed");
    }

    const data: { token?: string; mfa_required?: boolean } = await res.json();

    if (data.mfa_required) {
      throw new Error("MFA is not supported in the dev login screen");
    }

    if (!data.token) {
      throw new Error("No token in login response");
    }

    setSessionToken(data.token);
    setState({ token: data.token, username });
  }, []);

  const logout = useCallback(() => {
    setSessionToken(null);
    setState({ token: null, username: null });
  }, []);

  return (
    <AuthContext.Provider value={{ ...state, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
