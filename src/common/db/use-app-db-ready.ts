import { useMigrations } from "drizzle-orm/expo-sqlite/migrator";
import { useEffect, useState } from "react";

import migrations from "../../../drizzle/migrations";

import { db } from "./client";
import { ensureProfile } from "./ensure-profile";

export type AppDbReadyState =
  | { status: "migrating" }
  | { status: "migrationError"; error: Error }
  | { status: "seeding" }
  | { status: "ready" };

export function useAppDbReady(): AppDbReadyState {
  const { success, error } = useMigrations(db, migrations);
  const [profileReady, setProfileReady] = useState(false);
  const [seedError, setSeedError] = useState<Error | null>(null);

  useEffect(() => {
    if (!success) {
      return;
    }

    let cancelled = false;

    ensureProfile(db)
      .then(() => {
        if (!cancelled) {
          setProfileReady(true);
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

  if (!profileReady) {
    return { status: "seeding" };
  }

  return { status: "ready" };
}
