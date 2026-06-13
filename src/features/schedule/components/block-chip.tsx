import { StyleSheet, View } from "react-native";

import { ThemedText } from "@/components/themed-text";
import { Spacing } from "@/constants/theme";

import type { HourBlockChip } from "@/features/today/types/hour-rating";

type BlockChipProps = {
  block: HourBlockChip;
};

export function BlockChip({ block }: BlockChipProps) {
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
};

export function BlockChipRow({ blocks }: BlockChipRowProps) {
  if (blocks.length === 0) {
    return null;
  }

  return (
    <View style={styles.row}>
      {blocks.map((block) => (
        <BlockChip key={block.id} block={block} />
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
  chip: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.one,
    borderWidth: 1,
    borderRadius: Spacing.one,
    paddingHorizontal: Spacing.one,
    paddingVertical: Spacing.half,
    maxWidth: "100%",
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
