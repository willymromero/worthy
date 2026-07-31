import Constants from "expo-constants";
import * as DocumentPicker from "expo-document-picker";
import {
  cacheDirectory,
  EncodingType,
  readAsStringAsync,
  writeAsStringAsync,
} from "expo-file-system/legacy";
import * as Sharing from "expo-sharing";
import { useCallback, useState } from "react";
import { Alert, Platform } from "react-native";
import { useTranslation } from "react-i18next";

import { useAppProfile, useReloadAppSession } from "@/common/app/AppProfileContext";
import { db } from "@/common/db/client";
import { exportBackup } from "@/features/backup/api/export-backup";
import {
  importBackupFromJson,
  parseBackupJson,
} from "@/features/backup/api/import-backup";
import {
  getBackupFilename,
  serializeBackup,
} from "@/features/backup/api/serialize-backup";
import { UnsupportedSchemaError } from "@/features/backup/mappers/migrate-backup";
import type { ImportMode } from "@/features/backup/types/backup-v1";

function getAppVersion(): string {
  return Constants.expoConfig?.version ?? "1.0.0";
}

function getErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof UnsupportedSchemaError) {
    return fallback;
  }

  if (error instanceof Error && error.message) {
    return error.message;
  }

  return fallback;
}

export function useBackupActions() {
  const { t } = useTranslation();
  const profile = useAppProfile();
  const reloadSession = useReloadAppSession();
  const [isExporting, setIsExporting] = useState(false);
  const [isImporting, setIsImporting] = useState(false);

  const runImport = useCallback(
    async (raw: string, mode: ImportMode) => {
      setIsImporting(true);

      try {
        await importBackupFromJson(db, raw, mode);
        await reloadSession();
        Alert.alert(t("options.backup.importSuccessTitle"), t("options.backup.importSuccessMessage"));
      } catch (error) {
        const message = getErrorMessage(error, t("options.backup.errorValidation"));
        Alert.alert(t("options.backup.errorTitle"), message);
      } finally {
        setIsImporting(false);
      }
    },
    [reloadSession, t],
  );

  const promptImportMode = useCallback(
    (raw: string) => {
      Alert.alert(t("options.backup.importModeTitle"), t("options.backup.importModeMessage"), [
        { text: t("options.backup.importModeCancel"), style: "cancel" },
        {
          text: t("options.backup.importModeMerge"),
          onPress: () => {
            void runImport(raw, "merge");
          },
        },
        {
          text: t("options.backup.importModeReplace"),
          style: "destructive",
          onPress: () => {
            void runImport(raw, "replace");
          },
        },
      ]);
    },
    [runImport, t],
  );

  const exportBackupFile = useCallback(async () => {
    setIsExporting(true);

    try {
      const backup = await exportBackup(db, { appVersion: getAppVersion() });
      const contents = serializeBackup(backup);
      const filename = getBackupFilename(profile.timezone);
      const directory = cacheDirectory;

      if (!directory) {
        Alert.alert(t("options.backup.errorTitle"), t("options.backup.errorSharingUnavailable"));
        return;
      }

      const uri = `${directory}${filename}`;

      await writeAsStringAsync(uri, contents, {
        encoding: EncodingType.UTF8,
      });

      if (Platform.OS === "web") {
        Alert.alert(t("options.backup.exportSuccessTitle"), t("options.backup.exportWebMessage"));
        return;
      }

      const canShare = await Sharing.isAvailableAsync();

      if (!canShare) {
        Alert.alert(t("options.backup.errorTitle"), t("options.backup.errorSharingUnavailable"));
        return;
      }

      await Sharing.shareAsync(uri, {
        mimeType: "application/json",
        dialogTitle: t("options.backup.export"),
      });
    } catch (error) {
      const message = getErrorMessage(error, t("options.backup.errorValidation"));
      Alert.alert(t("options.backup.errorTitle"), message);
    } finally {
      setIsExporting(false);
    }
  }, [profile.timezone, t]);

  const importBackupFile = useCallback(async () => {
    if (Platform.OS === "web") {
      Alert.alert(t("options.backup.errorTitle"), t("options.backup.errorWebImport"));
      return;
    }

    setIsImporting(true);

    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: "application/json",
        copyToCacheDirectory: true,
        multiple: false,
      });

      if (result.canceled || !result.assets[0]) {
        return;
      }

      const raw = await readAsStringAsync(result.assets[0].uri, {
        encoding: EncodingType.UTF8,
      });

      try {
        parseBackupJson(raw);
      } catch (error) {
        if (error instanceof UnsupportedSchemaError) {
          Alert.alert(
            t("options.backup.errorTitle"),
            t("options.backup.errorUnsupportedVersion"),
          );
          return;
        }

        if (error instanceof Error && error.message === "Invalid JSON") {
          Alert.alert(t("options.backup.errorTitle"), t("options.backup.errorInvalidJson"));
          return;
        }

        Alert.alert(t("options.backup.errorTitle"), t("options.backup.errorValidation"));
        return;
      }

      promptImportMode(raw);
    } catch (error) {
      const message = getErrorMessage(error, t("options.backup.errorValidation"));
      Alert.alert(t("options.backup.errorTitle"), message);
    } finally {
      setIsImporting(false);
    }
  }, [promptImportMode, t]);

  return {
    exportBackupFile,
    importBackupFile,
    isExporting,
    isImporting,
  };
}
