import { useCallback, useState } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTranslation } from "react-i18next";

import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { useAppProfile } from "@/common/app/AppProfileContext";
import type { ScheduleBlock } from "@/common/db/types";
import { BottomTabInset, Spacing } from "@/constants/theme";
import { ScreenContentColumn } from "@/constants/scroll-layout";

import { BlockEditor, type BlockEditorDraft } from "./block-editor";
import { WeekGrid } from "./week-grid";
import { useScheduleBlocks } from "../hooks/use-schedule-blocks";

export function ScheduleScreen() {
  const { t } = useTranslation();
  const profile = useAppProfile();
  const { blocks, lastPickedColor, createBlock, updateBlock, removeBlock } =
    useScheduleBlocks();

  const [editorVisible, setEditorVisible] = useState(false);
  const [editingBlock, setEditingBlock] = useState<ScheduleBlock | null>(null);
  const [draftSeed, setDraftSeed] = useState<{ weekday: number; hour: number } | null>(
    null,
  );

  const handleCellPress = useCallback(
    (weekday: number, hour: number, cellBlocks: ScheduleBlock[]) => {
      if (cellBlocks.length > 0) {
        setEditingBlock(cellBlocks[0]);
        setDraftSeed(null);
      } else {
        setEditingBlock(null);
        setDraftSeed({ weekday, hour });
      }

      setEditorVisible(true);
    },
    [],
  );

  const handleCloseEditor = useCallback(() => {
    setEditorVisible(false);
    setEditingBlock(null);
    setDraftSeed(null);
  }, []);

  const handleSave = useCallback(
    async (draft: BlockEditorDraft) => {
      const input = {
        weekday: draft.weekday,
        startHour: draft.startHour,
        endHour: draft.endHour,
        label: draft.label,
        color: draft.color,
      };

      if (editingBlock) {
        await updateBlock(editingBlock.id, input);
        return;
      }

      await createBlock(input);
    },
    [createBlock, editingBlock, updateBlock],
  );

  const handleDelete = useCallback(
    async (id: string) => {
      await removeBlock(id);
    },
    [removeBlock],
  );

  const editorBlock = editingBlock;

  const createDefaults = draftSeed
    ? {
        weekday: draftSeed.weekday,
        startHour: draftSeed.hour,
        endHour: Math.min(draftSeed.hour + 1, 24),
      }
    : undefined;

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea} edges={["top"]}>
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <View style={ScreenContentColumn}>
            <ThemedText type="title" style={styles.title}>
              {t("schedule.title")}
            </ThemedText>
            <ThemedText type="default" themeColor="textSecondary" style={styles.subtitle}>
              {t("schedule.gridHint")}
            </ThemedText>
            <WeekGrid
              blocks={blocks}
              weekStartsOn={profile.weekStartsOn}
              onCellPress={handleCellPress}
            />
          </View>
        </ScrollView>
      </SafeAreaView>

      <BlockEditor
        visible={editorVisible}
        block={editorBlock}
        createDefaults={createDefaults}
        defaultColor={lastPickedColor}
        onClose={handleCloseEditor}
        onDelete={editingBlock ? handleDelete : undefined}
        onSave={handleSave}
      />
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: BottomTabInset + Spacing.three,
    paddingTop: Spacing.three,
  },
  title: {
    textAlign: "center",
    marginBottom: Spacing.two,
  },
  subtitle: {
    textAlign: "center",
    marginBottom: Spacing.three,
  },
});
