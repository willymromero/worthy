import { StyleSheet } from "react-native";
import { useTranslation } from "react-i18next";

import { ThemedText } from "@/components/themed-text";

import type { DayProgress as DayProgressType } from "../types/hour-rating";

type DayProgressProps = {
  progress: DayProgressType;
};

export function DayProgress({ progress }: DayProgressProps) {
  const { t } = useTranslation();

  return (
    <ThemedText type="default" style={styles.progress}>
      {t("today.progress", { rated: progress.rated, total: progress.total })}
    </ThemedText>
  );
}

const styles = StyleSheet.create({
  progress: {
    textAlign: "center",
  },
});
