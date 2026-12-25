import type { Metadata } from "next";
import { ApplicationList } from "@/components/staff/application-list";
import { StaffPage } from "@/components/staff/staff-page";

export const metadata: Metadata = { title: "ใบสมัครทั้งหมด" };

export default function StaffApplicationsPage() {
  return (
    <StaffPage title="ใบสมัคร" roles={["regis"]}>
      <ApplicationList />
    </StaffPage>
  );
}
