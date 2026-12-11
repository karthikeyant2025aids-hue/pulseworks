import { useEffect, useState } from "react";
import AuthContext from "./AuthContextValue";
import * as authService from "../services/authService";

const TOKEN_KEY = "ai-chat-session";

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY));
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(Boolean(localStorage.getItem(TOKEN_KEY)));

  useEffect(() => {
    if (!token) return undefined;

    let active = true;
    authService.getCurrentUser(token)
      .then((currentUser) => {
        if (active) setUser(currentUser);
      })
      .catch(() => {
        if (active) {
          localStorage.removeItem(TOKEN_KEY);
          setToken(null);
          setUser(null);
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [token]);

  const acceptSession = (session) => {
    localStorage.setItem(TOKEN_KEY, session.token);
    setToken(session.token);
    setUser(session.user);
  };

  const signIn = async (email, password) => {
    acceptSession(await authService.login(email, password));
  };

  const signUp = async (email, password) => {
    acceptSession(await authService.register(email, password));
  };

  const signOut = async () => {
    const currentToken = token;
    localStorage.removeItem(TOKEN_KEY);
    setToken(null);
    setUser(null);

    if (currentToken) {
      try {
        await authService.logout(currentToken);
      } catch {
        // The local session is cleared even if the server is unreachable.
      }
    }
  };

  return <AuthContext.Provider value={{ token, user, isLoading, signIn, signUp, signOut }}>
    {children}
  </AuthContext.Provider>;
}
