import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { googleLogout } from "@react-oauth/google";
import { TOKEN_KEY, USER_KEY, readStoredSession, type SessionUser } from "../lib/api";

type AuthValue = {
  isAuthenticated: boolean;
  user: SessionUser | null;
  signIn: (token: string, user: SessionUser) => void;
  signOut: () => void;
};

const AuthContext = createContext<AuthValue | undefined>(undefined);

type Props = { children: ReactNode };

/**
 * Owns the session. The JWT lives in localStorage so a refresh keeps you signed in,
 * and the display name is kept beside it so chrome never has to decode the token.
 */
export const AuthProvider = ({ children }: Props) => {
  const [user, setUser] = useState<SessionUser | null>(() => readStoredSession());
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() =>
    Boolean(localStorage.getItem(TOKEN_KEY)),
  );

  // Keeps two tabs in step when one of them signs out.
  useEffect(() => {
    const sync = () => setIsAuthenticated(Boolean(localStorage.getItem(TOKEN_KEY)));
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);

  const signIn = useCallback((token: string, nextUser: SessionUser) => {
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(USER_KEY, JSON.stringify(nextUser));
    setUser(nextUser);
    setIsAuthenticated(true);
  }, []);

  const signOut = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    googleLogout();
    setUser(null);
    setIsAuthenticated(false);
  }, []);

  const value = useMemo(
    () => ({ isAuthenticated, user, signIn, signOut }),
    [isAuthenticated, user, signIn, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
};
