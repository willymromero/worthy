import { createContext, useContext, type ReactNode } from "react";

import type { UserProfile } from "@/common/db/types";

const AppProfileContext = createContext<UserProfile | null>(null);

type AppProfileProviderProps = {
  profile: UserProfile;
  children: ReactNode;
};

export function AppProfileProvider({ profile, children }: AppProfileProviderProps) {
  return (
    <AppProfileContext.Provider value={profile}>{children}</AppProfileContext.Provider>
  );
}

export function useAppProfile(): UserProfile {
  const profile = useContext(AppProfileContext);

  if (!profile) {
    throw new Error("useAppProfile must be used within AppProfileProvider");
  }

  return profile;
}
