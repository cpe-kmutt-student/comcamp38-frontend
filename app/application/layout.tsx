import type { Metadata } from "next";
import { RequireAuth } from "@/components/auth/require-auth";
import { QueryProvider } from "@/lib/query-provider";

export const metadata: Metadata = {
  title: "ใบสมัคร",
};

export default function ApplicationLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <RequireAuth>
      <QueryProvider>{children}</QueryProvider>
    </RequireAuth>
  );
}
