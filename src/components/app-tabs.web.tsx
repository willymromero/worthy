import {
  Tabs,
  TabList,
  TabTrigger,
  TabSlot,
  TabTriggerSlotProps,
  TabListProps,
} from "expo-router/ui";
import { Pressable, View, StyleSheet } from "react-native";
import { useTranslation } from "react-i18next";

import { TAB_ROUTES } from "@/constants/tab-routes";
import { ThemedText } from "./themed-text";

import { MaxContentWidth, Radius, Shadows, Spacing } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";

export default function AppTabs() {
  const { t } = useTranslation();

  return (
    <Tabs>
      <TabSlot style={{ height: "100%" }} />
      <TabList asChild>
        <CustomTabList>
          <TabTrigger name={TAB_ROUTES.today} href="/" asChild>
            <TabButton>{t("tabs.today")}</TabButton>
          </TabTrigger>
          <TabTrigger name={TAB_ROUTES.schedule} href="/schedule" asChild>
            <TabButton>{t("tabs.schedule")}</TabButton>
          </TabTrigger>
          <TabTrigger name={TAB_ROUTES.options} href="/options" asChild>
            <TabButton>{t("tabs.options")}</TabButton>
          </TabTrigger>
        </CustomTabList>
      </TabList>
    </Tabs>
  );
}

export function TabButton({ children, isFocused, ...props }: TabTriggerSlotProps) {
  const theme = useTheme();

  return (
    <Pressable {...props} style={({ pressed }) => pressed && styles.pressed}>
      <View
        style={[
          styles.tabButtonView,
          isFocused && { backgroundColor: theme.tabBarActive },
        ]}
      >
        <ThemedText
          type="smallBold"
          style={{ color: isFocused ? theme.accentOnPrimary : theme.tabBarInactive }}
        >
          {children}
        </ThemedText>
      </View>
    </Pressable>
  );
}

export function CustomTabList(props: TabListProps) {
  const theme = useTheme();

  return (
    <View {...props} style={styles.tabListContainer}>
      <View style={[styles.innerContainer, { backgroundColor: theme.tabBar }, Shadows.dock]}>
        {props.children}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  tabListContainer: {
    position: "absolute",
    width: "100%",
    padding: Spacing.three,
    justifyContent: "center",
    alignItems: "center",
    flexDirection: "row",
  },
  innerContainer: {
    paddingVertical: Spacing.two,
    paddingHorizontal: Spacing.three,
    borderRadius: Radius.xl,
    flexDirection: "row",
    alignItems: "center",
    flexGrow: 1,
    gap: Spacing.one,
    maxWidth: MaxContentWidth,
  },
  pressed: {
    opacity: 0.85,
  },
  tabButtonView: {
    paddingVertical: Spacing.two,
    paddingHorizontal: Spacing.three,
    borderRadius: Radius.lg,
    minWidth: 88,
    alignItems: "center",
  },
});
