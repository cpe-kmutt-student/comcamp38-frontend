import type { Metadata } from "next";
import { RequireAuth } from "@/components/auth/require-auth";
import { ApplicationDataProvider } from "@/lib/application-data";

export const metadata: Metadata = {
  title: "ใบสมัคร",
  robots: { index: false },
};

export default function ApplicationLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <RequireAuth>
      <ApplicationDataProvider>{children}</ApplicationDataProvider>
    </RequireAuth>
  );
}
