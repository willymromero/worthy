import {
  createContext,
  useCallback,
  useContext,
  useState,
  type ReactNode,
} from "react";
import { View } from "react-native";

import { db } from "@/common/db/client";
import type { UserProfile } from "@/common/db/types";
import { syncProfileTimezone } from "@/common/db/sync-profile-timezone";
import { setAppLocale } from "@/common/i18n";
import { resetAppData } from "@/features/options/api/reset-app-data";

type AppProfileContextValue = {
  profile: UserProfile;
  sessionKey: number;
  resetSession: () => Promise<void>;
  reloadSession: () => Promise<void>;
};

const AppProfileContext = createContext<AppProfileContextValue | null>(null);

type AppProfileProviderProps = {
  initialProfile: UserProfile;
  children: ReactNode;
};

export function AppProfileProvider({ initialProfile, children }: AppProfileProviderProps) {
  const [profile, setProfile] = useState(initialProfile);
  const [sessionKey, setSessionKey] = useState(0);

  const resetSession = useCallback(async () => {
    const nextProfile = await resetAppData(db);
    setProfile(nextProfile);
    setSessionKey((key) => key + 1);
    await setAppLocale(nextProfile.locale);
  }, []);

  const reloadSession = useCallback(async () => {
    const nextProfile = await syncProfileTimezone(db);
    setProfile(nextProfile);
    setSessionKey((key) => key + 1);
    await setAppLocale(nextProfile.locale);
  }, []);

  return (
    <AppProfileContext.Provider value={{ profile, sessionKey, resetSession, reloadSession }}>
      <View key={sessionKey} style={{ flex: 1 }}>
        {children}
      </View>
    </AppProfileContext.Provider>
  );
}

export function useAppProfile(): UserProfile {
  const context = useContext(AppProfileContext);

  if (!context) {
    throw new Error("useAppProfile must be used within AppProfileProvider");
  }

  return context.profile;
}

export function useResetAppSession(): () => Promise<void> {
  const context = useContext(AppProfileContext);

  if (!context) {
    throw new Error("useResetAppSession must be used within AppProfileProvider");
  }

  return context.resetSession;
}

export function useReloadAppSession(): () => Promise<void> {
  const context = useContext(AppProfileContext);

  if (!context) {
    throw new Error("useReloadAppSession must be used within AppProfileProvider");
  }

  return context.reloadSession;
}
