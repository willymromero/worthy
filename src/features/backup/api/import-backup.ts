import type { AppDatabase } from "@/common/db/ensure-profile";

import { importBackupToDb, type ImportBackupResult } from "../mappers/backup-to-db";
import { migrateBackup } from "../mappers/migrate-backup";
import type { BackupV1, ImportMode } from "../types/backup-v1";

export type { ImportBackupResult };

export function parseBackupJson(raw: string): BackupV1 {
  let parsed: unknown;

  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new Error("Invalid JSON");
  }

  return migrateBackup(parsed);
}

export async function importBackup(
  database: AppDatabase,
  backup: BackupV1,
  mode: ImportMode,
): Promise<ImportBackupResult> {
  return importBackupToDb(database, backup, mode);
}

export async function importBackupFromJson(
  database: AppDatabase,
  raw: string,
  mode: ImportMode,
): Promise<ImportBackupResult> {
  const backup = parseBackupJson(raw);
  return importBackup(database, backup, mode);
}
