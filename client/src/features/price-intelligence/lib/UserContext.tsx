import { createContext, useCallback, useContext, useState, type ReactNode } from "react";
import type { CurrentUser } from "@/features/price-intelligence/data/user";
import { getCurrentUser } from "@/features/price-intelligence/services/priceIntelligence";
import { useAsync } from "@/features/price-intelligence/lib/useAsync";

interface UserState {
  /** `undefined` while it loads (or if it could not be loaded). */
  user: CurrentUser | undefined;
  loading: boolean;
  /** Loads the user again (after the profile was edited). */
  reload: () => void;
}

const UserContext = createContext<UserState>({ user: undefined, loading: true, reload: () => undefined });

/** Loads the signed-in user once for the whole app (header, account menu, Inrity AI greeting). */
export function UserProvider({ children }: { children: ReactNode }) {
  const [version, setVersion] = useState(0);
  const { data, loading } = useAsync(getCurrentUser, [version]);
  const reload = useCallback(() => setVersion((v) => v + 1), []);
  return <UserContext.Provider value={{ user: data, loading, reload }}>{children}</UserContext.Provider>;
}

export const useCurrentUser = () => useContext(UserContext);
