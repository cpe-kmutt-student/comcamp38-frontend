import type { Metadata } from "next";
import { HelpView } from "@/components/staff/help-view";
import { StaffPage } from "@/components/staff/staff-page";

export const metadata: Metadata = { title: "คำถามจากน้อง" };

export default function StaffHelpPage() {
  return (
    <StaffPage title="คำถามจากน้อง" roles={["regis"]}>
      <HelpView />
    </StaffPage>
  );
}
