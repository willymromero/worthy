import { getLocalDateInZone } from "@/common/utils/timezone";

import type { BackupV1 } from "../types/backup-v1";

export function serializeBackup(backup: BackupV1): string {
  return `${JSON.stringify(backup, null, 2)}\n`;
}

export function getBackupFilename(timezone: string, instant: Date = new Date()): string {
  const localDate = getLocalDateInZone(timezone, instant);
  return `worthy-backup-v1-${localDate}.json`;
}
