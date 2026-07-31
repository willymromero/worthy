import { backupV1Schema, parseBackupV1, type BackupV1 } from "../types/backup-v1";

export class UnsupportedSchemaError extends Error {
  readonly version: number | null;

  constructor(version: number | null) {
    super(
      version === null
        ? "Backup file is missing schemaVersion"
        : `Unsupported backup schema version: ${version}`,
    );
    this.name = "UnsupportedSchemaError";
    this.version = version;
  }
}

export function detectSchemaVersion(raw: unknown): number | null {
  if (typeof raw !== "object" || raw === null) {
    return null;
  }

  const version = (raw as { schemaVersion?: unknown }).schemaVersion;

  return typeof version === "number" ? version : null;
}

export function migrateBackup(raw: unknown): BackupV1 {
  const version = detectSchemaVersion(raw);

  if (version !== 1) {
    throw new UnsupportedSchemaError(version);
  }

  return parseBackupV1(raw);
}

export function migrateBackupSafe(raw: unknown) {
  try {
    return { success: true as const, data: migrateBackup(raw) };
  } catch (error) {
    return { success: false as const, error };
  }
}

export function isBackupV1(value: unknown): value is BackupV1 {
  return backupV1Schema.safeParse(value).success;
}
