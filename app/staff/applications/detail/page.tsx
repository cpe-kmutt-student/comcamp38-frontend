import type { Metadata } from "next";
import { Suspense } from "react";
import { ApplicationDetail } from "@/components/staff/application-detail";
import { StaffPage } from "@/components/staff/staff-page";

export const metadata: Metadata = { title: "ตรวจใบสมัคร" };

// เว็บเป็นไฟล์ HTML ล้วน จึงรับ id ทาง ?id= แทน path
export default function StaffApplicationPage() {
  return (
    <StaffPage title="ตรวจใบสมัคร" roles={["regis"]}>
      <Suspense>
        <ApplicationDetail />
      </Suspense>
    </StaffPage>
  );
}
