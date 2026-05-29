"use client";

import { STORAGE_KEY } from "@/dal/utils";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

interface AuthTokenContextValue {
  token: string | null;
  setToken: (token: string | null) => void;
  ready: boolean;
}

const AuthTokenContext = createContext<AuthTokenContextValue | null>(null);

export function AuthTokenProvider({ children }: { children: ReactNode }) {
  const [token, setTokenState] = useState<string | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setTokenState(localStorage.getItem(STORAGE_KEY));
    setReady(true);
  }, []);

  const setToken = useCallback((next: string | null) => {
    setTokenState(next);
    if (next) {
      localStorage.setItem(STORAGE_KEY, next);
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
  }, []);

  useEffect(() => {
    function onStorage(event: StorageEvent) {
      if (event.key === STORAGE_KEY) {
        setTokenState(event.newValue);
      }
    }
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const value = useMemo(
    () => ({ token, setToken, ready }),
    [token, setToken, ready],
  );

  return <AuthTokenContext value={value}>{children}</AuthTokenContext>;
}

export function useAuthToken() {
  const context = useContext(AuthTokenContext);
  if (!context) {
    throw new Error("useAuthToken must be used within an AuthTokenProvider");
  }
  return context;
}
