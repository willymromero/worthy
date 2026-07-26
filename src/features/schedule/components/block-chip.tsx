import { StyleSheet, View } from "react-native";

import { ThemedText } from "@/components/themed-text";
import { Radius, Spacing } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";

import type { HourBlockChip } from "@/features/today/types/hour-rating";

type BlockChipProps = {
  block: HourBlockChip;
  variant?: "outline" | "solid";
};

export function BlockChip({ block, variant = "outline" }: BlockChipProps) {
  const theme = useTheme();

  if (variant === "solid") {
    return (
      <View
        accessibilityLabel={block.label}
        accessibilityRole="text"
        style={[styles.solidChip, { backgroundColor: block.color }]}
      >
        <ThemedText
          type="small"
          numberOfLines={1}
          style={[styles.label, styles.solidLabel, { color: theme.accentOnPrimary }]}
        >
          {block.label}
        </ThemedText>
      </View>
    );
  }

  return (
    <View
      accessibilityLabel={block.label}
      accessibilityRole="text"
      style={[styles.chip, { borderColor: block.color }]}
    >
      <View style={[styles.dot, { backgroundColor: block.color }]} />
      <ThemedText type="small" numberOfLines={1} style={styles.label}>
        {block.label}
      </ThemedText>
    </View>
  );
}

type BlockChipRowProps = {
  blocks: HourBlockChip[];
  variant?: "outline" | "solid";
  direction?: "row" | "column";
  align?: "start" | "end" | "center";
};

export function BlockChipRow({
  blocks,
  variant = "outline",
  direction = "row",
  align = "start",
}: BlockChipRowProps) {
  if (blocks.length === 0) {
    return null;
  }

  return (
    <View
      style={[
        direction === "column" ? styles.column : styles.row,
        align === "end" && styles.alignEnd,
        align === "center" && styles.alignCenter,
      ]}
    >
      {blocks.map((block) => (
        <BlockChip key={block.id} block={block} variant={variant} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.one,
  },
  column: {
    flexDirection: "column",
    gap: Spacing.one,
    minWidth: 0,
  },
  alignEnd: {
    alignItems: "flex-end",
  },
  alignCenter: {
    alignItems: "center",
  },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.one,
    borderWidth: 1,
    borderRadius: Radius.sm,
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.half,
    maxWidth: "100%",
  },
  solidChip: {
    borderRadius: Radius.pill,
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.half,
    maxWidth: "100%",
  },
  solidLabel: {
    fontWeight: "600",
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  label: {
    flexShrink: 1,
  },
});
