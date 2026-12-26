"use client";

import { settingsNavItem } from "@/config/navigation";
import { SettingsTabs } from "@/components/layout/settings-tabs";

export default function SettingsLayout({ children }: { children: React.ReactNode }) {
  return <SettingsTabs item={settingsNavItem}>{children}</SettingsTabs>;
}
