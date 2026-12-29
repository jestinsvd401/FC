"use client";

import { usePathname } from "next/navigation";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

export type AuthSessionUser = {
  displayName: string;
  email: string;
  role: string;
  staffStatus: string;
};

type AuthSessionValue = {
  user: AuthSessionUser | null;
  ready: boolean;
  refresh: () => void;
};

const AuthSessionContext = createContext<AuthSessionValue>({
  user: null,
  ready: false,
  refresh: () => undefined,
});

export function AuthSessionProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [user, setUser] = useState<AuthSessionUser | null>(null);
  const [ready, setReady] = useState(false);

  const refresh = useCallback(() => {
    void fetch("/api/auth/me", { credentials: "include", cache: "no-store" })
      .then((response) => (response.ok ? response.json() : null))
      .then((data: { item?: Partial<AuthSessionUser> } | null) => {
        if (data?.item?.role) {
          setUser({
            displayName: data.item.displayName ?? "",
            email: data.item.email ?? "",
            role: data.item.role,
            staffStatus: data.item.staffStatus ?? "ADMITTED",
          });
        } else {
          setUser(null);
        }
      })
      .catch(() => setUser(null))
      .finally(() => setReady(true));
  }, []);

  useEffect(() => {
    refresh();
  }, [pathname, refresh]);

  const value = useMemo(() => ({ user, ready, refresh }), [user, ready, refresh]);

  return <AuthSessionContext.Provider value={value}>{children}</AuthSessionContext.Provider>;
}

export function useAuthSession() {
  return useContext(AuthSessionContext);
}
