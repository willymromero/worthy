import { Pressable, StyleSheet, TextInput, View } from "react-native";

import { ThemedText } from "@/components/themed-text";
import { Fonts, Radius, Spacing } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";

import { BLOCK_COLOR_SWATCHES } from "../constants/block-color-presets";

type BlockColorPickerProps = {
  color: string;
  onChange: (color: string) => void;
  customLabel: string;
};

export function BlockColorPicker({
  color,
  onChange,
  customLabel,
}: BlockColorPickerProps) {
  const theme = useTheme();

  return (
    <View style={styles.container}>
      <View style={styles.swatchRow}>
        {BLOCK_COLOR_SWATCHES.map((swatch) => {
          const selected = color.toLowerCase() === swatch.toLowerCase();

          return (
            <Pressable
              key={swatch}
              accessibilityLabel={swatch}
              accessibilityRole="button"
              accessibilityState={{ selected }}
              onPress={() => onChange(swatch)}
              style={[
                styles.swatch,
                { backgroundColor: swatch },
                selected && { borderColor: theme.text, borderWidth: 2 },
              ]}
            />
          );
        })}
      </View>

      <ThemedText type="small" themeColor="textSecondary">
        {customLabel}
      </ThemedText>
      <TextInput
        accessibilityLabel={customLabel}
        autoCapitalize="none"
        autoCorrect={false}
        onChangeText={onChange}
        placeholder="#RRGGBB"
        placeholderTextColor={theme.textSecondary}
        style={[
          styles.hexInput,
          {
            borderColor: theme.borderSubtle,
            color: theme.text,
            backgroundColor: theme.backgroundElement,
          },
        ]}
        value={color}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: Spacing.two,
  },
  swatchRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.two,
  },
  swatch: {
    width: 32,
    height: 32,
    borderRadius: Radius.sm,
  },
  hexInput: {
    borderWidth: 1,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
    fontSize: 16,
    fontFamily: Fonts.sans,
  },
});
