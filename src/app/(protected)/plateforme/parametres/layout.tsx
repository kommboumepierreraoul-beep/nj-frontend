"use client";

import { platformSettingsNavItem } from "@/config/navigation";
import { SettingsTabs } from "@/components/layout/settings-tabs";

export default function SettingsLayout({ children }: { children: React.ReactNode }) {
  return <SettingsTabs item={platformSettingsNavItem}>{children}</SettingsTabs>;
}
