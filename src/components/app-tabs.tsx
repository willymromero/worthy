import { NativeTabs } from "expo-router/unstable-native-tabs";
import { useTranslation } from "react-i18next";

import { TAB_ROUTES } from "@/constants/tab-routes";
import { useTheme } from "@/hooks/use-theme";

export default function AppTabs() {
  const theme = useTheme();
  const { t } = useTranslation();

  return (
    <NativeTabs
      disableTransparentOnScrollEdge
      backgroundColor={theme.tabBar}
      indicatorColor={theme.tabBarActive}
      labelStyle={{
        color: theme.tabBarInactive,
        selected: { color: theme.accentOnPrimary },
      }}
      iconColor={{
        default: theme.tabBarInactive,
        selected: theme.accentOnPrimary,
      }}
    >
      <NativeTabs.Trigger name={TAB_ROUTES.today}>
        <NativeTabs.Trigger.Label>{t("tabs.today")}</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          src={require("@/assets/images/tabIcons/home.png")}
          renderingMode="template"
        />
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name={TAB_ROUTES.schedule}>
        <NativeTabs.Trigger.Label>{t("tabs.schedule")}</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          src={require("@/assets/images/tabIcons/explore.png")}
          renderingMode="template"
        />
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name={TAB_ROUTES.options}>
        <NativeTabs.Trigger.Label>{t("tabs.options")}</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          src={require("@/assets/images/tabIcons/explore.png")}
          renderingMode="template"
        />
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
