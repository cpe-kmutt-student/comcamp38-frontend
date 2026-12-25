import type { Metadata } from "next";
import { EmailsView } from "@/components/staff/emails-view";
import { StaffPage } from "@/components/staff/staff-page";

export const metadata: Metadata = { title: "คิวอีเมล" };

export default function StaffEmailsPage() {
  return (
    <StaffPage title="คิวอีเมล" roles={[]}>
      <EmailsView />
    </StaffPage>
  );
}
