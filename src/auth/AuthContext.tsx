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
  /** null = not yet determined, true = must log in, false = authenticated */
  needsLogin: boolean | null;
  username: string | null;
}

interface AuthContextValue extends AuthState {
  login: (username: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);


export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>({
    needsLogin: null, // unknown until first API call
    username: null,
  });

  // Register 401 handler: any API call that gets 401 triggers login screen.
  useEffect(() => {
    setAuthErrorHandler(() => {
      setSessionToken(null);
      setState({ needsLogin: true, username: null });
    });
    return () => setAuthErrorHandler(null);
  }, []);

  // On mount, probe whether auth is needed by making a lightweight API call.
  // In production the proxy adds the token, so this succeeds → no login screen.
  // In dev without a session, this 401s → login screen appears.
  useEffect(() => {
    if (state.needsLogin !== null) return;
    // Always probe relative — the Vite proxy or nginx handles routing.
    // Never use BASE here: it may point to an unreachable address.
    fetch("/api/venue_bookings_stage/list", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: "{}",
    }).then((res) => {
      setState({ needsLogin: res.status === 401, username: null });
    }).catch(() => {
      // Network error (unreachable, CORS, etc.) — show login screen.
      setState({ needsLogin: true, username: null });
    });
  }, [state.needsLogin]);

  const login = useCallback(async (username: string, password: string) => {
    const res = await fetch("/api/auth/login", {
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
    setState({ needsLogin: false, username });
  }, []);

  const logout = useCallback(() => {
    setSessionToken(null);
    setState({ needsLogin: true, username: null });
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
