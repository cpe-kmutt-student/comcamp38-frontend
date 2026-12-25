import type { Metadata } from "next";
import { Suspense } from "react";
import { GradingList } from "@/components/staff/grading-list";
import { StaffPage } from "@/components/staff/staff-page";

export const metadata: Metadata = { title: "ตรวจคำตอบ" };

export default function StaffGradingPage() {
  return (
    <StaffPage title="ตรวจคำตอบ" roles={["regis", "academic"]}>
      <Suspense>
        <GradingList />
      </Suspense>
    </StaffPage>
  );
}
