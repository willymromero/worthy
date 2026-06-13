import { useMigrations } from "drizzle-orm/expo-sqlite/migrator";
import { useEffect, useState } from "react";

import migrations from "../../../drizzle/migrations";

import { db } from "./client";
import { ensureProfile } from "./ensure-profile";
import { syncProfileTimezone } from "./sync-profile-timezone";
import type { UserProfile } from "./types";

export type AppDbReadyState =
  | { status: "migrating" }
  | { status: "migrationError"; error: Error }
  | { status: "seeding" }
  | { status: "ready"; profile: UserProfile };

export function useAppDbReady(): AppDbReadyState {
  const { success, error } = useMigrations(db, migrations);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [seedError, setSeedError] = useState<Error | null>(null);

  useEffect(() => {
    if (!success) {
      return;
    }

    let cancelled = false;

    ensureProfile(db)
      .then(() => syncProfileTimezone(db))
      .then((syncedProfile) => {
        if (!cancelled) {
          setProfile(syncedProfile);
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setSeedError(err instanceof Error ? err : new Error(String(err)));
        }
      });

    return () => {
      cancelled = true;
    };
  }, [success]);

  if (error) {
    return { status: "migrationError", error };
  }

  if (seedError) {
    return { status: "migrationError", error: seedError };
  }

  if (!success) {
    return { status: "migrating" };
  }

  if (!profile) {
    return { status: "seeding" };
  }

  return { status: "ready", profile };
}
