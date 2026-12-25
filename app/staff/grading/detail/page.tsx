import type { Metadata } from "next";
import { Suspense } from "react";
import { GradingDetail } from "@/components/staff/grading-detail";
import { StaffPage } from "@/components/staff/staff-page";

export const metadata: Metadata = { title: "ให้คะแนน" };

// เว็บเป็นไฟล์ HTML ล้วน จึงรับ id ทาง ?id= แทน path
export default function StaffGradingDetailPage() {
  return (
    <StaffPage title="ให้คะแนน" roles={["regis", "academic"]}>
      <Suspense>
        <GradingDetail />
      </Suspense>
    </StaffPage>
  );
}
