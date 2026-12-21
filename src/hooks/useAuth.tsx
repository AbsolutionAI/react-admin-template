import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

/**
 * Demo-only authentication for this template.
 *
 * These credentials are public and ship in the UI/README on purpose: the check
 * runs entirely in the browser and protects nothing real. Replace it with a
 * real backend session/token check before using this template in production.
 */
export const DEMO_CREDENTIALS = {
  email: "admin@demo.com",
  password: "password",
} as const;

export const AUTH_STORAGE_KEY = "auth";

/** Returns true only for the documented demo credentials (email is case/space-insensitive). */
export function validateCredentials(email: string, password: string): boolean {
  return (
    email.trim().toLowerCase() === DEMO_CREDENTIALS.email &&
    password === DEMO_CREDENTIALS.password
  );
}

function readStoredAuth(): boolean {
  try {
    return localStorage.getItem(AUTH_STORAGE_KEY) === "true";
  } catch {
    return false;
  }
}

function writeStoredAuth(value: boolean) {
  try {
    if (value) localStorage.setItem(AUTH_STORAGE_KEY, "true");
    else localStorage.removeItem(AUTH_STORAGE_KEY);
  } catch {
    // Storage unavailable (e.g. blocked): auth still works for this session.
  }
}

interface AuthContextValue {
  isAuthenticated: boolean;
  /** Validates credentials; on success sets reactive auth state and persists it. */
  login: (email: string, password: string) => boolean;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(readStoredAuth);

  // Keep tabs in sync if the user logs in/out in another tab.
  useEffect(() => {
    function onStorage(e: StorageEvent) {
      if (e.key === AUTH_STORAGE_KEY || e.key === null) {
        setIsAuthenticated(readStoredAuth());
      }
    }
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const login = useCallback((email: string, password: string) => {
    if (!validateCredentials(email, password)) return false;
    writeStoredAuth(true);
    setIsAuthenticated(true);
    return true;
  }, []);

  const logout = useCallback(() => {
    writeStoredAuth(false);
    setIsAuthenticated(false);
  }, []);

  const value = useMemo(
    () => ({ isAuthenticated, login, logout }),
    [isAuthenticated, login, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within an AuthProvider");
  return ctx;
}
