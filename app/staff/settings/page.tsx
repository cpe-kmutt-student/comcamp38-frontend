import type { Metadata } from "next";
import { SettingsView } from "@/components/staff/settings-view";
import { StaffPage } from "@/components/staff/staff-page";

export const metadata: Metadata = { title: "วันรับสมัคร" };

export default function StaffSettingsPage() {
  return (
    <StaffPage title="วันรับสมัคร" roles={[]}>
      <SettingsView />
    </StaffPage>
  );
}
