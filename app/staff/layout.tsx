import type { Metadata } from "next";
import { RequireAuth } from "@/components/auth/require-auth";
import { QueryProvider } from "@/lib/query-provider";
import { StaffFiltersProvider } from "@/lib/staff-filters";

export const metadata: Metadata = { title: "ทีมงาน" };

export default function StaffLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <RequireAuth>
      <QueryProvider>
        <StaffFiltersProvider>{children}</StaffFiltersProvider>
      </QueryProvider>
    </RequireAuth>
  );
}
