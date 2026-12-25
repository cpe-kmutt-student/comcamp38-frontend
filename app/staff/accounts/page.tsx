import type { Metadata } from "next";
import { AccountsView } from "@/components/staff/accounts-view";
import { StaffPage } from "@/components/staff/staff-page";

export const metadata: Metadata = { title: "สิทธิ์ทีมงาน" };

export default function StaffAccountsPage() {
  return (
    <StaffPage title="สิทธิ์ทีมงาน" roles={[]}>
      <AccountsView />
    </StaffPage>
  );
}
