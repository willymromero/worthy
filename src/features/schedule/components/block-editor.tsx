import { useMemo, useState } from "react";
import { Modal, Pressable, StyleSheet, View } from "react-native";
import { useTranslation } from "react-i18next";

import { ThemedText } from "@/components/themed-text";
import { ThemedTextInput } from "@/components/themed-text-input";
import { ThemedView } from "@/components/themed-view";
import type { ScheduleBlock } from "@/common/db/types";
import { Radius, Spacing } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";

import {
  BLOCK_PRESET_KEYS,
  getPresetDefaultColor,
  type BlockPresetKey,
} from "../constants/block-color-presets";
import { BlockColorPicker } from "./block-color-picker";

export type BlockEditorDraft = {
  weekday: number;
  startHour: number;
  endHour: number;
  label: string;
  color: string;
};

type BlockEditorProps = {
  visible: boolean;
  block: ScheduleBlock | null;
  createDefaults?: {
    weekday: number;
    startHour: number;
    endHour: number;
  };
  defaultColor: string;
  onClose: () => void;
  onSave: (draft: BlockEditorDraft) => Promise<void>;
  onDelete?: () => Promise<void>;
};

type BlockEditorFormProps = {
  initialDraft: BlockEditorDraft;
  isEditing: boolean;
  onClose: () => void;
  onSave: (draft: BlockEditorDraft) => Promise<void>;
  onDelete?: () => Promise<void>;
};

function clampHour(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function BlockEditorForm({
  initialDraft,
  isEditing,
  onClose,
  onSave,
  onDelete,
}: BlockEditorFormProps) {
  const { t } = useTranslation();
  const theme = useTheme();
  const [draft, setDraft] = useState<BlockEditorDraft>(initialDraft);
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const applyPreset = (preset: BlockPresetKey) => {
    setDraft((current) => ({
      ...current,
      label: t(`schedule.presets.${preset}`),
      color: getPresetDefaultColor(preset),
    }));
  };

  const handleSave = async () => {
    setIsSaving(true);
    setError(null);

    try {
      await onSave(draft);
      onClose();
    } catch (saveError) {
      setError(
        saveError instanceof Error ? saveError.message : t("schedule.editor.invalidColor"),
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!onDelete) {
      return;
    }

    setIsSaving(true);
    try {
      await onDelete();
      onClose();
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <ThemedView style={styles.container}>
      <View style={styles.content}>
        <ThemedText type="title">
          {isEditing ? t("schedule.editor.editTitle") : t("schedule.editor.createTitle")}
        </ThemedText>

        <View style={styles.field}>
          <ThemedText type="default">{t("schedule.editor.label")}</ThemedText>
          <ThemedTextInput
            accessibilityLabel={t("schedule.editor.label")}
            onChangeText={(label) => setDraft((current) => ({ ...current, label }))}
            value={draft.label}
          />
        </View>

        <View style={styles.hourRow}>
          <View style={styles.hourField}>
            <ThemedText type="default">{t("schedule.editor.startHour")}</ThemedText>
            <View style={styles.stepper}>
              <Pressable
                accessibilityRole="button"
                onPress={() =>
                  setDraft((current) => ({
                    ...current,
                    startHour: clampHour(current.startHour - 1, 0, 23),
                  }))
                }
              >
                <ThemedText type="subtitle">−</ThemedText>
              </Pressable>
              <ThemedText type="default">{String(draft.startHour).padStart(2, "0")}:00</ThemedText>
              <Pressable
                accessibilityRole="button"
                onPress={() =>
                  setDraft((current) => ({
                    ...current,
                    startHour: clampHour(current.startHour + 1, 0, 23),
                  }))
                }
              >
                <ThemedText type="subtitle">+</ThemedText>
              </Pressable>
            </View>
          </View>

          <View style={styles.hourField}>
            <ThemedText type="default">{t("schedule.editor.endHour")}</ThemedText>
            <View style={styles.stepper}>
              <Pressable
                accessibilityRole="button"
                onPress={() =>
                  setDraft((current) => ({
                    ...current,
                    endHour: clampHour(current.endHour - 1, 1, 24),
                  }))
                }
              >
                <ThemedText type="subtitle">−</ThemedText>
              </Pressable>
              <ThemedText type="default">{String(draft.endHour).padStart(2, "0")}:00</ThemedText>
              <Pressable
                accessibilityRole="button"
                onPress={() =>
                  setDraft((current) => ({
                    ...current,
                    endHour: clampHour(current.endHour + 1, 1, 24),
                  }))
                }
              >
                <ThemedText type="subtitle">+</ThemedText>
              </Pressable>
            </View>
          </View>
        </View>

        <View style={styles.field}>
          <ThemedText type="default">{t("schedule.editor.color")}</ThemedText>
          <BlockColorPicker
            color={draft.color}
            customLabel={t("schedule.editor.customColor")}
            onChange={(color) => setDraft((current) => ({ ...current, color }))}
          />
        </View>

        <View style={styles.presetRow}>
          {BLOCK_PRESET_KEYS.map((preset) => (
            <Pressable
              key={preset}
              accessibilityRole="button"
              onPress={() => applyPreset(preset)}
              style={[styles.presetButton, { borderColor: theme.borderSubtle }]}
            >
              <ThemedText type="small">{t(`schedule.presets.${preset}`)}</ThemedText>
            </Pressable>
          ))}
        </View>

        {error ? (
          <ThemedText type="small" style={{ color: theme.destructive }}>
            {error}
          </ThemedText>
        ) : null}

        <View style={styles.actions}>
          {isEditing && onDelete ? (
            <Pressable
              accessibilityRole="button"
              disabled={isSaving}
              onPress={() => {
                void handleDelete();
              }}
              style={[styles.deleteButton, { borderColor: theme.borderSubtle }]}
            >
              <ThemedText type="default">{t("schedule.editor.delete")}</ThemedText>
            </Pressable>
          ) : null}
          <Pressable
            accessibilityRole="button"
            disabled={isSaving}
            onPress={() => {
              void handleSave();
            }}
            style={[styles.saveButton, { backgroundColor: theme.accentPrimary }]}
          >
            <ThemedText type="default" style={{ color: theme.accentOnPrimary }}>
              {t("schedule.editor.save")}
            </ThemedText>
          </Pressable>
        </View>

        <Pressable accessibilityRole="button" onPress={onClose}>
          <ThemedText type="default" themeColor="textSecondary">
            {t("schedule.editor.cancel")}
          </ThemedText>
        </Pressable>
      </View>
    </ThemedView>
  );
}

export function BlockEditor({
  visible,
  block,
  createDefaults,
  defaultColor,
  onClose,
  onSave,
  onDelete,
}: BlockEditorProps) {
  const isEditing = block !== null;

  const initialDraft = useMemo<BlockEditorDraft>(
    () => ({
      weekday: block?.weekday ?? createDefaults?.weekday ?? 1,
      startHour: block?.startHour ?? createDefaults?.startHour ?? 7,
      endHour: block?.endHour ?? createDefaults?.endHour ?? 8,
      label: block?.label ?? "",
      color: block?.color ?? defaultColor,
    }),
    [block, createDefaults, defaultColor],
  );

  const formKey =
    block?.id ?? `new-${createDefaults?.weekday ?? "x"}-${createDefaults?.startHour ?? "y"}`;

  const handleDelete = onDelete && block
    ? async () => {
        await onDelete(block.id);
      }
    : undefined;

  return (
    <Modal animationType="slide" visible={visible} onRequestClose={onClose}>
      {visible ? (
        <BlockEditorForm
          key={formKey}
          initialDraft={initialDraft}
          isEditing={isEditing}
          onClose={onClose}
          onDelete={handleDelete}
          onSave={onSave}
        />
      ) : null}
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    padding: Spacing.four,
  },
  content: {
    gap: Spacing.three,
  },
  field: {
    gap: Spacing.one,
  },
  hourRow: {
    flexDirection: "row",
    gap: Spacing.three,
  },
  hourField: {
    flex: 1,
    gap: Spacing.one,
  },
  stepper: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: Spacing.two,
  },
  presetRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.two,
  },
  presetButton: {
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.one,
    borderRadius: Radius.pill,
    borderWidth: 1,
  },
  actions: {
    flexDirection: "row",
    gap: Spacing.two,
    justifyContent: "flex-end",
  },
  saveButton: {
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.two,
    borderRadius: Radius.pill,
  },
  deleteButton: {
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
    borderRadius: Radius.pill,
    borderWidth: 1,
  },
});
